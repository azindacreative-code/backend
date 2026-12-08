import type { NextFunction, Request, Response } from "express"
import { getAdminSessionById } from "../AdminLogin/Repository/admin-login.repository.js"
import { verifyAccsesToken } from "../utils/jwt.js"

declare global {
    namespace Express {
        interface Request {
            admin?: {
                id: string
                role: "SUPER_ADMIN" | "ADMIN" | "STAFF"
            }
        }
    }
}

type AdminRole = "SUPER_ADMIN" | "ADMIN" | "STAFF"

const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"])

//process.env.DEV_URL ?? "http://localhost:3031", process.env.PROD_URL

const getTrustedOrigins = () => {
    return [process.env.DEV_URL? process.env.DEV_URL : process.env.PROD_URL]
        .filter((origin): origin is string => Boolean(origin))
}

export const requireAdminSession = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.accsessToken

    if (typeof token !== "string" || !token) {
        res.status(401).json({ message: "Sesi admin tidak ditemukan. Silakan login kembali." })
        return
    }

    let adminId: string

    try {
        const payload = verifyAccsesToken(token)

        if (typeof payload === "string" || typeof payload.sub !== "string") {
            res.status(401).json({ message: "Sesi admin tidak valid. Silakan login kembali." })
            return
        }

        adminId = payload.sub
    } catch {
        res.status(401).json({ message: "Sesi admin telah berakhir. Silakan login kembali." })
        return
    }

    try {
        const admin = await getAdminSessionById(adminId)

        if (!admin) {
            res.status(401).json({ message: "Akun admin tidak ditemukan. Silakan login kembali." })
            return
        }

        req.admin = admin
        next()
    } catch {
        res.status(500).json({ message: "Gagal memverifikasi sesi admin." })
    }
}

export const requireTrustedOrigin = (req: Request, res: Response, next: NextFunction) => {
    if (!unsafeMethods.has(req.method)) {
        next()
        return
    }

    const origin = req.get("origin")

    if (!origin || !getTrustedOrigins().includes(origin)) {
        res.status(403).json({ message: "Origin request tidak diizinkan." })
        return
    }

    next()
}

export const requireAdminRole = (...allowedRoles: AdminRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.admin || !allowedRoles.includes(req.admin.role)) {
            res.status(403).json({ message: "Anda tidak memiliki izin untuk mengakses endpoint ini." })
            return
        }

        next()
    }
}
