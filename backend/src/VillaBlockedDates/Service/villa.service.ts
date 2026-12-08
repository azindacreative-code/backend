import { z } from "zod"
import { getVillaById } from "../../Villa/Repository/villa.repository.js"
import {
    createBlockedDate,
    deleteBlockedDate,
    getBlockedDateByVillaIdAndId,
    getBlockedDatesByVillaId,
    hasActiveReservationOverlap,
    hasBlockedDateOverlap,
    updateBlockedDate,
    type BlockedDateData
} from "../repository/villablockeddates.repository.js"

const cuidSchema = z.string().regex(/^c[a-z0-9]{24}$/, "ID tidak valid.")
const villaIdSchema = cuidSchema
const blockedDateIdSchema = cuidSchema
const dateSchema = z.coerce.date({ error: "Tanggal tidak valid." })

const blockedDateFieldsSchema = z.object({
    startDate: dateSchema,
    endDate: dateSchema,
    reason: z.string().trim().min(1, "Alasan tidak boleh kosong.").max(500).nullable().optional()
}).strict()

const blockedDateSchema = blockedDateFieldsSchema.refine(
    (data) => data.startDate < data.endDate,
    { message: "startDate harus lebih kecil dari endDate.", path: ["endDate"] }
)

const updateBlockedDateSchema = blockedDateFieldsSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "Minimal satu data blocked date harus diubah." }
)

type BlockedDateInput = z.infer<typeof blockedDateSchema>
type UpdateBlockedDateInput = z.infer<typeof updateBlockedDateSchema>

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value)

    if (result.success) return result.data

    throw new Error(result.error.issues
        .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
        .join(" "))
}

const ensureVillaExists = async (villaId: string) => {
    const villa = await getVillaById(villaId)

    if (!villa) throw new Error("Villa tidak ditemukan.")
}

const ensureNoOverlap = async (villaId: string, data: BlockedDateData, excludeId?: string) => {
    const [blockedDateOverlap, reservationOverlap] = await Promise.all([
        hasBlockedDateOverlap(villaId, data.startDate, data.endDate, excludeId),
        hasActiveReservationOverlap(villaId, data.startDate, data.endDate)
    ])

    if (blockedDateOverlap) {
        throw new Error("Periode blocked date bertabrakan dengan blocked date lain.")
    }

    if (reservationOverlap) {
        throw new Error("Periode blocked date bertabrakan dengan reservasi aktif.")
    }
}

const toData = (input: BlockedDateInput): BlockedDateData => ({
    startDate: input.startDate,
    endDate: input.endDate,
    ...(input.reason !== undefined ? { reason: input.reason } : {})
})

const mergeUpdateData = (current: BlockedDateData, input: UpdateBlockedDateInput): BlockedDateData => {
    const data: BlockedDateData = {
        startDate: input.startDate ?? current.startDate,
        endDate: input.endDate ?? current.endDate
    }
    const reason = input.reason !== undefined ? input.reason : current.reason

    if (reason !== undefined) data.reason = reason

    return data
}

export const GetBlockedDatesService = async (villaIdValue: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    await ensureVillaExists(villaId)
    return await getBlockedDatesByVillaId(villaId)
}

export const GetBlockedDateByIdService = async (villaIdValue: unknown, idValue: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const id = parseOrThrow(blockedDateIdSchema, idValue)
    await ensureVillaExists(villaId)

    const blockedDate = await getBlockedDateByVillaIdAndId(villaId, id)
    if (!blockedDate) throw new Error("Blocked date tidak ditemukan pada villa ini.")

    return blockedDate
}

export const CreateBlockedDateService = async (villaIdValue: unknown, body: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const data = toData(parseOrThrow(blockedDateSchema, body))
    await ensureVillaExists(villaId)
    await ensureNoOverlap(villaId, data)

    return await createBlockedDate(villaId, data)
}

export const UpdateBlockedDateService = async (villaIdValue: unknown, idValue: unknown, body: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const id = parseOrThrow(blockedDateIdSchema, idValue)
    const input = parseOrThrow(updateBlockedDateSchema, body)
    await ensureVillaExists(villaId)

    const blockedDate = await getBlockedDateByVillaIdAndId(villaId, id)
    if (!blockedDate) throw new Error("Blocked date tidak ditemukan pada villa ini.")

    const data = mergeUpdateData(blockedDate, input)
    if (data.startDate >= data.endDate) {
        throw new Error("startDate harus lebih kecil dari endDate.")
    }

    await ensureNoOverlap(villaId, data, id)
    return await updateBlockedDate(id, data)
}

export const DeleteBlockedDateService = async (villaIdValue: unknown, idValue: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const id = parseOrThrow(blockedDateIdSchema, idValue)
    await ensureVillaExists(villaId)

    const blockedDate = await getBlockedDateByVillaIdAndId(villaId, id)
    if (!blockedDate) throw new Error("Blocked date tidak ditemukan pada villa ini.")

    return await deleteBlockedDate(id)
}
