import type { Request, Response } from "express"
import {
    CreateBlockedDateService,
    DeleteBlockedDateService,
    GetBlockedDateByIdService,
    GetBlockedDatesService,
    UpdateBlockedDateService
} from "../Service/villa.service.js"

const getErrorMessage = (error: unknown) => {
    return error instanceof Error ? error.message : "Terjadi kesalahan pada server."
}

export const GetBlockedDatesHandler = async (req: Request, res: Response) => {
    try {
        const blockedDates = await GetBlockedDatesService(req.params.villaId)
        res.status(200).json({ success: true, data: blockedDates })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const GetBlockedDateByIdHandler = async (req: Request, res: Response) => {
    try {
        const blockedDate = await GetBlockedDateByIdService(req.params.villaId, req.params.id)
        res.status(200).json({ success: true, data: blockedDate })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const CreateBlockedDateHandler = async (req: Request, res: Response) => {
    try {
        const blockedDate = await CreateBlockedDateService(req.params.villaId, req.body)
        res.status(201).json({ success: true, message: "Blocked date berhasil dibuat.", data: blockedDate })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const UpdateBlockedDateHandler = async (req: Request, res: Response) => {
    try {
        const blockedDate = await UpdateBlockedDateService(req.params.villaId, req.params.id, req.body)
        res.status(200).json({ success: true, message: "Blocked date berhasil diubah.", data: blockedDate })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}

export const DeleteBlockedDateHandler = async (req: Request, res: Response) => {
    try {
        await DeleteBlockedDateService(req.params.villaId, req.params.id)
        res.status(200).json({ success: true, message: "Blocked date berhasil dihapus." })
    } catch (error) {
        res.status(400).json({ success: false, message: getErrorMessage(error) })
    }
}
