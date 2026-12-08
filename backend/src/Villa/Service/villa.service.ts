import { z } from "zod"
import { CreateVilla, DeleteVilla, getVilla, getVillaById, UpdateVilla } from "../Repository/villa.repository.js"

const villaPriceSchema = z.object({
    dayType: z.enum(["WEEKDAY", "FRIDAY", "SATURDAY"]),
    price: z.number().int().positive("Harga harus berupa angka bulat positif.")
})

const villaDataSchema = z.object({
    name: z.string().trim().min(1, "Nama villa wajib diisi.").max(150),
    location: z.preprocess(
        (value) => typeof value === "string" && value.trim() === "" ? null : value,
        z.string().trim().max(300).nullable().optional()
    ),
    coordinate: z.string().trim().default(""),
    guests: z.number().int().gt(0, "Jumlah tamu harus berupa angka bulat positif."),
    beds: z.number().int().nonnegative().nullable().optional(),
    bedrooms: z.number().int().gt(0, "Jumlah kamar harus berupa angka bulat positif."),
    bathrooms: z.number().int().gt(0, "Jumlah kamar mandi harus berupa angka bulat positif."),
    facilities: z.array(z.string().trim().min(1).max(100)).max(50),
    images: z.array(z.string().trim().check(z.url("URL gambar tidak valid."))).max(30),
    prices: z.array(villaPriceSchema).length(3, "Harga WEEKDAY, FRIDAY, dan SATURDAY wajib diisi.").refine(
        (prices) => {
            const dayTypes = new Set(prices.map((p) => p.dayType))
            return dayTypes.size === 3 && dayTypes.has("WEEKDAY") && dayTypes.has("FRIDAY") && dayTypes.has("SATURDAY")
        },
        { message: "Harga WEEKDAY, FRIDAY, dan SATURDAY wajib diisi satu kali." }
    )
}).strict()

const updateVillaDataSchema = z.object({
    name: z.string().trim().min(1, "Nama villa wajib diisi.").max(150),
    location: z.preprocess(
        (value) => typeof value === "string" && value.trim() === "" ? null : value,
        z.string().trim().max(300).nullable().optional()
    ),
    coordinate: z.string().trim().default(""),
    guests: z.number().int().gt(0, "Jumlah tamu harus berupa angka bulat positif."),
    beds: z.number().int().nonnegative().nullable().optional(),
    bedrooms: z.number().int().gt(0, "Jumlah kamar harus berupa angka bulat positif."),
    bathrooms: z.number().int().gt(0, "Jumlah kamar mandi harus berupa angka bulat positif."),
    facilities: z.array(z.string().trim().min(1).max(100)).max(50),
    images: z.array(z.string().trim().check(z.url("URL gambar tidak valid."))).max(30),
    prices: z.array(villaPriceSchema).min(1).max(3).refine(
        (prices) => {
            const dayTypes = prices.map((p) => p.dayType)
            return new Set(dayTypes).size === dayTypes.length
        },
        { message: "Setiap tipe hari harus unik." }
    )
}).strict().partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "Minimal satu data villa harus diubah." }
)

const villaIdSchema = z.string().cuid("ID villa tidak valid.")

export class VillaValidationError extends Error {}

type VillaData = z.infer<typeof villaDataSchema>
type UpdateVillaData = {
    name?: string
    location?: string | null
    coordinate?: string
    guests?: number
    beds?: number | null
    bedrooms?: number
    bathrooms?: number
    facilities?: string[]
    images?: string[]
    prices?: { dayType: "WEEKDAY" | "FRIDAY" | "SATURDAY"; price: number }[]
}

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value)

    if (result.success) {
        return result.data
    }

    const message = result.error.issues
        .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
        .join(" ")

    throw new VillaValidationError(message)
}

const ensureVillaExists = async (id: string) => {
    const villa = await getVillaById(id)

    if (!villa) {
        throw new Error("Villa tidak ditemukan.")
    }
}

export const GetVillasService = async () => {
    return await getVilla()
}

export const GetVillaByIdService = async (id: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, id)
    const villa = await getVillaById(villaId)

    if (!villa) {
        throw new Error("Villa tidak ditemukan.")
    }

    return villa
}

export const CreateVillaService = async (body: unknown) => {
    const data: VillaData = parseOrThrow(villaDataSchema, body)
    return await CreateVilla({
        ...data,
        location: data.location ?? null,
        beds: data.beds ?? null
    })
}

export const UpdateVillaService = async (id: unknown, body: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, id)
    const parsedData = parseOrThrow(updateVillaDataSchema, body)
    const data: UpdateVillaData = {}

    if (parsedData.name !== undefined) data.name = parsedData.name
    if (parsedData.location !== undefined) data.location = parsedData.location
    if (parsedData.coordinate !== undefined) data.coordinate = parsedData.coordinate
    if (parsedData.guests !== undefined) data.guests = parsedData.guests
    if (parsedData.beds !== undefined) data.beds = parsedData.beds
    if (parsedData.bedrooms !== undefined) data.bedrooms = parsedData.bedrooms
    if (parsedData.bathrooms !== undefined) data.bathrooms = parsedData.bathrooms
    if (parsedData.facilities !== undefined) data.facilities = parsedData.facilities
    if (parsedData.images !== undefined) data.images = parsedData.images
    if (parsedData.prices !== undefined) data.prices = parsedData.prices

    await ensureVillaExists(villaId)
    return await UpdateVilla(data, villaId)
}

export const DeleteVillaService = async (id: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, id)

    await ensureVillaExists(villaId)
    return await DeleteVilla(villaId)
}
