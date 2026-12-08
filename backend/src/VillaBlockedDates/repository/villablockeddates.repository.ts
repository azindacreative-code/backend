import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"

export type BlockedDateData = {
    startDate: Date
    endDate: Date
    reason?: string | null
}

export const getBlockedDatesByVillaId = async (villaId: string) => {
    const [blockedDates, reservations] = await Promise.all([
        prisma.villaBlockedDates.findMany({ where: { villaId } }),
        prisma.reservation.findMany({
            where: {
                villaId,
                OR: [
                    { status: "CONFIRMED" },
                    { status: "PENDING", expiredAt: { gt: new Date() } }
                ]
            },
            select: {
                id: true,
                villaId: true,
                checkIn: true,
                checkOut: true,
                createdAt: true
            }
        })
    ])

    return [
        ...blockedDates.map((blockedDate) => ({
            ...blockedDate,
            source: "BLOCKED_DATE" as const
        })),
        ...reservations.map((reservation) => ({
            id: reservation.id,
            villaId: reservation.villaId,
            startDate: reservation.checkIn,
            endDate: reservation.checkOut,
            reason: "Reservasi aktif",
            createdAt: reservation.createdAt,
            source: "RESERVATION" as const
        }))
    ].sort((first, second) => first.startDate.getTime() - second.startDate.getTime())
}

export const getBlockedDateByVillaIdAndId = async (villaId: string, id: string) => {
    return await prisma.villaBlockedDates.findFirst({
        where: { id, villaId }
    })
}

export const hasBlockedDateOverlap = async (
    villaId: string,
    startDate: Date,
    endDate: Date,
    excludeId?: string
) => {
    return await prisma.villaBlockedDates.count({
        where: {
            villaId,
            startDate: { lt: endDate },
            endDate: { gt: startDate },
            ...(excludeId ? { id: { not: excludeId } } : {})
        }
    }) > 0
}

export const hasActiveReservationOverlap = async (villaId: string, startDate: Date, endDate: Date) => {
    return await prisma.reservation.count({
        where: {
            villaId,
            checkIn: { lt: endDate },
            checkOut: { gt: startDate },
            OR: [
                { status: "CONFIRMED" },
                { status: "PENDING", expiredAt: { gt: new Date() } }
            ]
        }
    }) > 0
}

export const createBlockedDate = async (villaId: string, data: BlockedDateData) => {
    return await prisma.villaBlockedDates.create({
        data: { villaId, ...data }
    })
}

export const updateBlockedDate = async (id: string, data: BlockedDateData) => {
    return await prisma.villaBlockedDates.update({
        where: { id },
        data
    })
}

export const deleteBlockedDate = async (id: string) => {
    return await prisma.villaBlockedDates.delete({
        where: { id }
    })
}
