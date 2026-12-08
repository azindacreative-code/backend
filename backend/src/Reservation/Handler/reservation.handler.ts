import type { Request, Response } from "express"
import {
    CreateReservationService,
    GetReservationByIdService,
    GetReservationsService,
    GetReservationStatsService,
    UpdateReservationDatesService,
    UpdateReservationStatusService
} from "../Service/reservation.service.js"

const getErrorMessage = (error: unknown) => {
    return error instanceof Error ? error.message : "Terjadi kesalahan pada server."
}

export const CreateReservationHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await CreateReservationService(req.body)
        res.status(201).json({ success: true, message: "Reservasi berhasil dibuat.", data: reservation })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const GetReservationByIdHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await GetReservationByIdService(req.params.id)
        res.status(200).json({ success: true, data: reservation })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const GetReservationsHandler = async (req: Request, res: Response) => {
    try {
        const reservations = await GetReservationsService(req.query)
        res.status(200).json({ success: true, data: reservations.data, pagination: reservations.pagination, total: reservations.total })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const UpdateReservationStatusHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await UpdateReservationStatusService(req.params.id, req.body)
        res.status(200).json({ success: true, message: "Status reservasi berhasil diubah.", data: reservation })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const UpdateReservationDatesHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await UpdateReservationDatesService(req.params.id, req.body)
        res.status(200).json({ success: true, message: "Tanggal reservasi berhasil diubah.", data: reservation })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const GetReservationStatsHandler = async (_req: Request, res: Response) => {
    try {
        const stats = await GetReservationStatsService()
        res.status(200).json({ success: true, data: stats })
    } catch (error) {
        res.status(500).json({ success: false, message: getErrorMessage(error) })
    }
}
