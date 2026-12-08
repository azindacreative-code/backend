import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"
import type { DataBodyLoginAdmin } from "../../type/main.js"

export const getAdmin = async (email: string) => {
    const result = await prisma.admin.findFirst({
        where: {
            email : email
        }
    })
    return result
}

export const getAdminSessionById = async (id: string) => {
    return await prisma.admin.findUnique({
        where: { id },
        select: {
            id: true,
            role: true
        }
    })
}

export const addAdmin = async (data: DataBodyLoginAdmin) => {
    await prisma.admin.create({
        data : {
            email : data.email,
            name : data.name,
            passwordHash : data.password
        }
    })

    return {
        message : "succses create admin"
    }
}