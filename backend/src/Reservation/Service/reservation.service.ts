import { z } from "zod"
import type { ReservationStatus } from "../../generated/prisma/client.js"
import {
    createReservation,
    findReservationById,
    findReservations,
    getReservationStats,
    updateReservationDates,
    updateReservationStatus,
    type CreateReservationData,
    type ReservationFilters
} from "../Repository/reservation.repository.js"

const RESERVATION_EXPIRY_MINUTES = 30
const cuidSchema = z.string().regex(/^c[a-z0-9]{24}$/, "ID tidak valid.")
const dateSchema = z.coerce.date({ error: "Tanggal tidak valid." })

const createReservationSchema = z.object({
    villaId: cuidSchema,
    name: z.string().trim().min(1, "Nama wajib diisi.").max(150),
    email: z.email("Email tidak valid."),
    checkIn: dateSchema,
    checkOut: dateSchema,
    phoneNum: z.string().trim().min(1, "Nomor telepon wajib diisi.").max(30),
    guestCount: z.number().int().positive("Jumlah tamu harus berupa angka bulat positif."),
    notes: z.string().trim().max(1000).optional(),
    paymentMethod: z.enum(["BANK_TRANSFER", "QRIS", "E_WALLET", "CASH"])
}).strict().refine(
    (data) => data.checkIn < data.checkOut,
    { message: "checkIn harus lebih kecil dari checkOut.", path: ["checkOut"] }
)

const statusSchema = z.object({
    status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"])
}).strict()

const reservationDatesSchema = z.object({
    checkIn: dateSchema,
    checkOut: dateSchema
}).strict().refine(
    (data) => data.checkIn < data.checkOut,
    { message: "checkIn harus lebih kecil dari checkOut.", path: ["checkOut"] }
)

const listQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).optional(),
    villaId: cuidSchema.optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    sortOrder: z.enum(["asc", "desc"]).default("desc")
}).strict().refine(
    (data) => !data.startDate || !data.endDate || data.startDate <= data.endDate,
    { message: "startDate harus lebih kecil atau sama dengan endDate.", path: ["endDate"] }
)

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value)
    if (result.success) return result.data

    throw new Error(result.error.issues
        .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
        .join(" "))
}

export const CreateReservationService = async (body: unknown) => {
    const parsed = parseOrThrow(createReservationSchema, body)
    const data: CreateReservationData = {
        villaId: parsed.villaId,
        name: parsed.name,
        email: parsed.email,
        checkIn: parsed.checkIn,
        checkOut: parsed.checkOut,
        phoneNum: parsed.phoneNum,
        guestCount: parsed.guestCount,
        paymentMethod: parsed.paymentMethod,
        ...(parsed.notes !== undefined ? { notes: parsed.notes } : {})
    }
    const expiredAt = new Date(Date.now() + RESERVATION_EXPIRY_MINUTES * 60_000)

    return await createReservation(data, expiredAt)
}

export const GetReservationByIdService = async (idValue: unknown) => {
    const id = parseOrThrow(cuidSchema, idValue)
    const reservation = await findReservationById(id)

    if (!reservation) throw new Error("Reservasi tidak ditemukan.")
    return reservation
}

export const GetReservationsService = async (query: unknown) => {
    const filters: ReservationFilters = parseOrThrow(listQuerySchema, query)
    const result = await findReservations(filters)

    return {
        ...result,
        pagination: {
            page: filters.page,
            limit: filters.limit,
            totalPages: Math.ceil(result.total / filters.limit)
        }
    }
}

const allowedStatusTransitions: Record<ReservationStatus, ReservationStatus[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["CANCELLED"],
    CANCELLED: []
}

export const UpdateReservationStatusService = async (idValue: unknown, body: unknown) => {
    const id = parseOrThrow(cuidSchema, idValue)
    const { status } = parseOrThrow(statusSchema, body)
    const reservation = await findReservationById(id)

    if (!reservation) throw new Error("Reservasi tidak ditemukan.")
    if (!allowedStatusTransitions[reservation.status].includes(status)) {
        throw new Error(`Status reservasi tidak dapat diubah dari ${reservation.status} ke ${status}.`)
    }

    return await updateReservationStatus(id, status)
}

export const UpdateReservationDatesService = async (idValue: unknown, body: unknown) => {
    const id = parseOrThrow(cuidSchema, idValue)
    const { checkIn, checkOut } = parseOrThrow(reservationDatesSchema, body)

    return await updateReservationDates(id, checkIn, checkOut)
}

export const GetReservationStatsService = async () => {
    const stats = await getReservationStats()
    const totals: Record<ReservationStatus, number> = {
        PENDING: 0,
        CONFIRMED: 0,
        CANCELLED: 0
    }

    for (const stat of stats) totals[stat.status] = stat._count._all

    return totals
}
