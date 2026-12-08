import "dotenv/config"
import bcrypt from "bcrypt"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./src/generated/prisma/client.js"

const conn = process.env.SEED_DB_URL
if (!conn) throw new Error("SEED_DB_URL is required")

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: conn }) })

const main = async () => {
    const email = "Admin@gmail.com"
    const name = "Admin"
    const password = "Admin123@"

    const passwordHash = await bcrypt.hash(password, 12)
    const existing = await prisma.admin.findFirst({ where: { email } })

    if (existing) {
        const updated = await prisma.admin.update({
            where: { id: existing.id },
            data: { name, passwordHash },
        })
        console.log("UPDATED:", updated.id, updated.email, updated.role)
    } else {
        const created = await prisma.admin.create({
            data: { name, email, passwordHash },
        })
        console.log("CREATED:", created.id, created.email, created.role)
    }

    const all = await prisma.admin.findMany({
        select: { id: true, name: true, email: true, role: true },
    })
    console.log("ALL ADMINS:", all)

    await prisma.$disconnect()
}

main().catch(async (e) => {
    console.error("FAILED:", e)
    process.exit(1)
})
