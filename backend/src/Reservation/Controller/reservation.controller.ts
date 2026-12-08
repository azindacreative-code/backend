import express, { type Router } from "express"
import rateLimit from "express-rate-limit"

import {
    requireAdminRole,
    requireAdminSession,
    requireTrustedOrigin
} from "../../midlewere/admin-auth.middleware.js"

import {
    CreateReservationHandler,
    GetReservationByIdHandler,
    GetReservationsHandler,
    GetReservationStatsHandler,
    UpdateReservationDatesHandler,
    UpdateReservationStatusHandler
} from "../Handler/reservation.handler.js"

export const ReservationPublicRouter: Router = express.Router()
export const ReservationAdminRouter: Router = express.Router()

const createReservationRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    message: { message: "Terlalu banyak permintaan. Coba lagi dalam satu menit." }
})

ReservationPublicRouter.post(
    "/reservations",
    createReservationRateLimit,
    CreateReservationHandler
)

ReservationPublicRouter.get(
    "/reservations/:id",
    GetReservationByIdHandler
)


ReservationAdminRouter.use(requireAdminSession)
ReservationAdminRouter.use(requireTrustedOrigin)

ReservationAdminRouter.get(
    "/reservations/stats",
    requireAdminRole("SUPER_ADMIN", "ADMIN"),
    GetReservationStatsHandler
)

ReservationAdminRouter.get(
    "/reservations",
    requireAdminRole("SUPER_ADMIN", "ADMIN"),
    GetReservationsHandler
)

ReservationAdminRouter.get(
    "/reservations/:id",
    requireAdminRole("SUPER_ADMIN", "ADMIN"),
    GetReservationByIdHandler
)

ReservationAdminRouter.patch(
    "/reservations/:id/status",
    requireAdminRole("SUPER_ADMIN", "ADMIN"),
    UpdateReservationStatusHandler
)

ReservationAdminRouter.patch(
    "/reservations/:id/dates",
    requireAdminRole("SUPER_ADMIN", "ADMIN"),
    UpdateReservationDatesHandler
)