import type { NextFunction, Request, Response } from "express"

export const requireApiKey = (req: Request, res: Response, next: NextFunction) => {
    const apiKey = req.get("x-api-key")

    if (!apiKey || apiKey !== process.env.INTERNAL_API_KEY) {
        res.status(401).json({ error: "Unauthorized" })
        return
    }

    next()
}
