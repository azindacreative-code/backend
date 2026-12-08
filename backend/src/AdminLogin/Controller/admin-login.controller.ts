import express from "express"
import type {Request, Response, Router} from "express"

import { LoginHandler, CreateAdminHandler } from "../Handler/admin-login.handler.js"
import { requireAdminSession, } from "../../midlewere/admin-auth.middleware.js"

const router: Router = express.Router()

router.post("/auth/admin", (req: Request, res: Response):Promise<void> => LoginHandler(req, res))
router.get("/auth/admin/session", requireAdminSession, (_req: Request, res: Response) => {
    res.status(200).json({ authenticated: true })
})

router.post("/developer/create-admin", (req: Request, res: Response) => CreateAdminHandler(req, res))

export default router