import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"
import type { Prisma, ReservationStatus } from "../../generated/prisma/client.js"

export type CreateReservationData = {
    villaId: string
    name: string
    email: string
    checkIn: Date
    checkOut: Date
    phoneNum: string
    guestCount: number
    notes?: string
    paymentMethod: "BANK_TRANSFER" | "QRIS" | "E_WALLET" | "CASH"
}

export type ReservationFilters = {
    page: number
    limit: number
    status?: ReservationStatus | undefined
    villaId?: string | undefined
    startDate?: Date | undefined
    endDate?: Date | undefined
    sortOrder: "asc" | "desc"
}

const isRetryableTransactionError = (error: unknown) => {
    return typeof error === "object" && error !== null && "code" in error && error.code === "P2034"
}

const getDayType = (date: Date): "WEEKDAY" | "FRIDAY" | "SATURDAY" => {
    const day = date.getUTCDay()
    if (day === 5) return "FRIDAY"
    if (day === 6) return "SATURDAY"
    return "WEEKDAY"
}

const calculateEstimateTotal = (
    checkIn: Date,
    checkOut: Date,
    priceMap: Record<string, number>
): number => {
    let total = 0
    const current = new Date(checkIn.getTime())

    while (current.getTime() < checkOut.getTime()) {
        const dayType = getDayType(current)
        const price = priceMap[dayType]
        if (price === undefined) {
            throw new Error(`Harga untuk tipe hari ${dayType} belum diatur pada villa ini.`)
        }
        total += price
        current.setUTCDate(current.getUTCDate() + 1)
    }

    return total
}

const reservationInclude = { villa: { include: { prices: true } } } as const

export const createReservation = async (data: CreateReservationData, expiredAt: Date) => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
            return await prisma.$transaction(async (tx) => {
                const villa = await tx.villa.findUnique({
                    where: { id: data.villaId },
                    include: { prices: true }
                })

                if (!villa) throw new Error("Villa tidak ditemukan.")
                if (data.guestCount > villa.guests) {
                    throw new Error("Jumlah tamu melebihi kapasitas villa.")
                }

                const priceMap: Record<string, number> = {}
                for (const p of villa.prices) {
                    priceMap[p.dayType] = p.price
                }

                if (!priceMap["WEEKDAY"] || !priceMap["FRIDAY"] || !priceMap["SATURDAY"]) {
                    throw new Error("Villa belum memiliki harga lengkap untuk semua tipe hari.")
                }

                const [blockedDate, existingReservation] = await Promise.all([
                    tx.villaBlockedDates.findFirst({
                        where: {
                            villaId: data.villaId,
                            startDate: { lt: data.checkOut },
                            endDate: { gt: data.checkIn }
                        }
                    }),
                    tx.reservation.findFirst({
                        where: {
                            villaId: data.villaId,
                            checkIn: { lt: data.checkOut },
                            checkOut: { gt: data.checkIn },
                            OR: [
                                { status: "CONFIRMED" },
                                { status: "PENDING", expiredAt: { gt: new Date() } }
                            ]
                        }
                    })
                ])

                if (blockedDate || existingReservation) {
                    throw new Error("Villa tidak tersedia pada periode tanggal yang dipilih.")
                }

                const estimateTotal = calculateEstimateTotal(data.checkIn, data.checkOut, priceMap)

                return await tx.reservation.create({
                    data: {
                        ...data,
                        estimateTotal,
                        status: "PENDING",
                        expiredAt
                    },
                    include: reservationInclude
                })
            }, { isolationLevel: "Serializable" })
        } catch (error) {
            if (!isRetryableTransactionError(error) || attempt === 2) throw error
        }
    }

    throw new Error("Gagal membuat reservasi. Silakan coba kembali.")
}

export const findReservationById = async (id: string) => {
    return await prisma.reservation.findUnique({
        where: { id },
        include: reservationInclude
    })
}

export const findReservations = async (filters: ReservationFilters) => {
    const where: Prisma.ReservationWhereInput = {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.villaId ? { villaId: filters.villaId } : {}),
        ...(filters.startDate || filters.endDate ? {
            checkIn: {
                ...(filters.startDate ? { gte: filters.startDate } : {}),
                ...(filters.endDate ? { lte: filters.endDate } : {})
            }
        } : {})
    }

    const [data, total] = await prisma.$transaction([
        prisma.reservation.findMany({
            where,
            include: reservationInclude,
            orderBy: { createdAt: filters.sortOrder },
            skip: (filters.page - 1) * filters.limit,
            take: filters.limit
        }),
        prisma.reservation.count({ where })
    ])

    return { data, total }
}

export const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    return await prisma.reservation.update({
        where: { id },
        data: { status },
        include: reservationInclude
    })
}

export const updateReservationDates = async (id: string, checkIn: Date, checkOut: Date) => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
            return await prisma.$transaction(async (tx) => {
                const reservation = await tx.reservation.findUnique({ where: { id } })

                if (!reservation) throw new Error("Reservasi tidak ditemukan.")
                if (
                    reservation.status === "CANCELLED" ||
                    (reservation.status === "PENDING" && reservation.expiredAt <= new Date())
                ) {
                    throw new Error("Reservasi tidak aktif dan tidak dapat diubah.")
                }

                const villa = await tx.villa.findUnique({
                    where: { id: reservation.villaId },
                    include: { prices: true }
                })

                if (!villa) throw new Error("Villa tidak ditemukan.")

                const priceMap: Record<string, number> = {}
                for (const p of villa.prices) {
                    priceMap[p.dayType] = p.price
                }

                const [blockedDate, overlappingReservation] = await Promise.all([
                    tx.villaBlockedDates.findFirst({
                        where: {
                            villaId: reservation.villaId,
                            startDate: { lt: checkOut },
                            endDate: { gt: checkIn }
                        }
                    }),
                    tx.reservation.findFirst({
                        where: {
                            id: { not: id },
                            villaId: reservation.villaId,
                            checkIn: { lt: checkOut },
                            checkOut: { gt: checkIn },
                            OR: [
                                { status: "CONFIRMED" },
                                { status: "PENDING", expiredAt: { gt: new Date() } }
                            ]
                        }
                    })
                ])

                if (blockedDate || overlappingReservation) {
                    throw new Error("Villa tidak tersedia pada periode tanggal yang dipilih.")
                }

                const estimateTotal = calculateEstimateTotal(checkIn, checkOut, priceMap)

                return await tx.reservation.update({
                    where: { id },
                    data: { checkIn, checkOut, estimateTotal },
                    include: reservationInclude
                })
            }, { isolationLevel: "Serializable" })
        } catch (error) {
            if (!isRetryableTransactionError(error) || attempt === 2) throw error
        }
    }

    throw new Error("Gagal mengubah tanggal reservasi. Silakan coba kembali.")
}

export const cancelExpiredPendingReservations = async () => {
    return await prisma.reservation.updateMany({
        where: {
            status: "PENDING",
            expiredAt: { lte: new Date() }
        },
        data: { status: "CANCELLED" }
    })
}

export const getReservationStats = async () => {
    return await prisma.reservation.groupBy({
        by: ["status"],
        _count: { _all: true }
    })
}
