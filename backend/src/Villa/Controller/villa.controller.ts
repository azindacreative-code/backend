import express from "express"
import rateLimit from "express-rate-limit"
import type { Router } from "express"
import { requireAdminRole, requireAdminSession, requireTrustedOrigin } from "../../midlewere/admin-auth.middleware.js"
import { requireApiKey } from "../../middlewares/api-key.middleware.js"
import { CreateVillaHandler, DeleteVillaHandler, GetVillaByIdHandler, GetVillasHandler, UpdateVillaHandler } from "../Handler/villa.handler.js"

const router: Router = express.Router()

const villasRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 100
})

router.get("/villas", villasRateLimit, GetVillasHandler)
router.get("/villas/:id", villasRateLimit, GetVillaByIdHandler)

router.use(requireAdminSession)
router.use(requireTrustedOrigin)

router.post("/villas", requireAdminRole("SUPER_ADMIN", "ADMIN"), CreateVillaHandler)
router.patch("/villas/:id", requireAdminRole("SUPER_ADMIN", "ADMIN"), UpdateVillaHandler)
router.delete("/villas/:id", requireAdminRole("SUPER_ADMIN", "ADMIN"), DeleteVillaHandler)

export default router
