import dotenv from "dotenv"
import type {NextFunction, Request, Response} from "express"
dotenv.config

export const developerMiddlewere = async(req: Request, res: Response, next : NextFunction) => {
    const developer_secret_key = process.env.DEV_SECRET_KEY

    if (!developer_secret_key || Object.keys(developer_secret_key).length === 0) {
        return res.status(404).json({
            message : "mising dev key secret"
        })
    }

    const secret_header = req.headers["x-developer-secret"]

    if (secret_header !== developer_secret_key) {
        return res.status(403).json({
            message : "Forbidden accses"
        })
    }

    next()
}