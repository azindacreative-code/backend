import express from "express"
import type { Router } from "express"
import { requireAdminRole, requireAdminSession, requireTrustedOrigin } from "../../midlewere/admin-auth.middleware.js"
import { requireApiKey } from "../../middlewares/api-key.middleware.js"
import {
    CreateBlockedDateHandler,
    DeleteBlockedDateHandler,
    GetBlockedDateByIdHandler,
    GetBlockedDatesHandler,
    UpdateBlockedDateHandler
} from "../Handler/villa.handler.js"

const router: Router = express.Router()

router.get("/villas/:villaId/blocked-dates", GetBlockedDatesHandler)

router.use(requireAdminSession)
router.use(requireTrustedOrigin)

router.post("/villas/:villaId/blocked-dates", requireAdminRole("SUPER_ADMIN", "ADMIN"), CreateBlockedDateHandler)
router.get("/villas/:villaId/blocked-dates/:id", requireAdminRole("SUPER_ADMIN", "ADMIN"), GetBlockedDateByIdHandler)
router.patch("/villas/:villaId/blocked-dates/:id", requireAdminRole("SUPER_ADMIN", "ADMIN"), UpdateBlockedDateHandler)
router.delete("/villas/:villaId/blocked-dates/:id", requireAdminRole("SUPER_ADMIN", "ADMIN"), DeleteBlockedDateHandler)

export default router
