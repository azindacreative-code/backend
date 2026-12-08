import type {Request, Response} from "express"
import type { DataBodyLoginAdmin } from "../../type/main.js"
import { LoginService,CreateAdminService } from "../Service/admin-login.service.js"

export const LoginHandler = async(req: Request, res: Response) => {
    const {name, email, password} = req.body
    if (typeof password !== "string" || !password.trim()) {
        res.status(400).json({
            message : "password must be a non-empty string"
        })
        return
    }

    if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
            message : "name must be a non-empty string"
        })
        return
    }

    if (typeof email !== "string" || !email.trim()) {
        res.status(400).json({
            message : "email must be a non-empty string"
        })
        return
    }

    try {

        const data:DataBodyLoginAdmin  = {
            name : name,
            email : email,
            password : password
        }

        // ! MASUKAN SERVICE
        const result = await LoginService(data)
        const {accsesToken, refreshToken, admin} = result

        res.cookie("accsessToken", accsesToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 15 * 60 * 1000,
            path : "/"
        })

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            succses : true,
            message : "Succses  login",
            data : {
                admin : {
                    id : admin.id,
                    name : admin.name,
                    email : admin.email
                }
            }
        })

    }catch (error) {
        if (error instanceof Error) {
            res.status(401).json({
                message : error.message
            })
            return
        }

        res.status(500).json({
            message : "server internal error"
        })
        return
    }
}

export const CreateAdminHandler = async(req: Request, res: Response) => {
    const {name, email, password} = req.body
    if (typeof password !== "string" || !password.trim()) {
        return res.status(404).json({
            message : "password must be a non-empty string"
        })
    }

    if (typeof name !== "string" || !name.trim()) {
        return res.status(404).json({
            message : "name must be a non-empty string"
        })
    }

    if (typeof email !== "string" || !email.trim()) {
        return res.status(404).json({
            message : "email must be a non-empty string"
        })
    }

    try {
        const data = {
            name : name,
            email : email,
            password : password
        }

        const result = await CreateAdminService(data) 

        return res.status(201).json({
            message : result
        })
    }catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                message : error.message
            })
        }

        return res.status(500).json({
            message : "server internal error"
        })
    }
}