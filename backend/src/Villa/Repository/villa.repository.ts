import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"
import type { VillaType } from "../../type/main.js"

const villaInclude = { prices: true } as const

export const getVillaById = async (id: string) => {
    return await prisma.villa.findFirst({
        where: { id },
        include: villaInclude
    })
}

export const getVilla = async () => {
    return await prisma.villa.findMany({
        include: villaInclude
    })
}

export const CreateVilla = async (data: VillaType) => {
    return await prisma.villa.create({
        data: {
            name: data.name,
            location: data.location ?? null,
            coordinate: data.coordinate,
            guests: data.guests,
            beds: data.beds ?? null,
            bedrooms: data.bedrooms,
            bathrooms: data.bathrooms,
            facilities: data.facilities,
            images: data.images,
            prices: {
                create: data.prices.map((p) => ({
                    dayType: p.dayType,
                    price: p.price
                }))
            }
        },
        include: villaInclude
    })
}

export const UpdateVilla = async (data: Partial<VillaType>, id: string) => {
    const { prices, ...villaFields } = data

    const updateData: Record<string, unknown> = {}
    if (villaFields.name !== undefined) updateData.name = villaFields.name
    if (villaFields.location !== undefined) updateData.location = villaFields.location
    if (villaFields.coordinate !== undefined) updateData.coordinate = villaFields.coordinate
    if (villaFields.guests !== undefined) updateData.guests = villaFields.guests
    if (villaFields.beds !== undefined) updateData.beds = villaFields.beds
    if (villaFields.bedrooms !== undefined) updateData.bedrooms = villaFields.bedrooms
    if (villaFields.bathrooms !== undefined) updateData.bathrooms = villaFields.bathrooms
    if (villaFields.facilities !== undefined) updateData.facilities = villaFields.facilities
    if (villaFields.images !== undefined) updateData.images = villaFields.images

    if (prices !== undefined && prices.length > 0) {
        updateData.prices = {
            upsert: prices.map((p) => ({
                where: { villaId_dayType: { villaId: id, dayType: p.dayType } },
                update: { price: p.price },
                create: { dayType: p.dayType, price: p.price }
            }))
        }
    }

    return await prisma.villa.update({
        where: { id },
        data: updateData,
        include: villaInclude
    })
}

export const DeleteVilla = async (id: string) => {
    return await prisma.villa.delete({
        where: { id }
    })
}
