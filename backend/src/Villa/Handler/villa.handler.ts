import type { Request, Response } from "express"
import { CreateVillaService, DeleteVillaService, GetVillaByIdService, GetVillasService, UpdateVillaService, VillaValidationError } from "../Service/villa.service.js"

const getErrorMessage = (error: unknown) => {
    return error instanceof Error ? error.message : "Terjadi kesalahan pada server."
}

export const GetVillasHandler = async (_req: Request, res: Response) => {
    try {
        const villas = await GetVillasService()

        res.status(200).json({
            success: true,
            data: villas
        })
    } catch {
        res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server."
        })
    }
}

export const GetVillaByIdHandler = async (req: Request, res: Response) => {
    try {
        const villa = await GetVillaByIdService(req.params.id)

        res.status(200).json({
            success: true,
            data: villa
        })
    } catch (error) {
        res.status(400).json({
            success: false,
            message: getErrorMessage(error)
        })
    }
}

export const CreateVillaHandler = async (req: Request, res: Response) => {
    try {
        const villa = await CreateVillaService(req.body)

        res.status(201).json({
            success: true,
            message: "Villa berhasil dibuat.",
            data: villa
        })
    } catch (error) {
        if (error instanceof VillaValidationError) {
            res.status(400).json({
                success: false,
                message: error.message
            })
            return
        }

        console.error("Gagal menambahkan villa:", error)
        res.status(500).json({
            success: false,
            message: "Gagal menyimpan data villa."
        })
    }
}

export const UpdateVillaHandler = async (req: Request, res: Response) => {
    try {
        const villa = await UpdateVillaService(req.params.id, req.body)

        res.status(200).json({
            success: true,
            message: "Villa berhasil diubah.",
            data: villa
        })
    } catch (error) {
        res.status(400).json({
            success: false,
            message: getErrorMessage(error)
        })
    }
}

export const DeleteVillaHandler = async (req: Request, res: Response) => {
    try {
        await DeleteVillaService(req.params.id)

        res.status(200).json({
            success: true,
            message: "Villa berhasil dihapus."
        })
    } catch (error) {
        res.status(400).json({
            success: false,
            message: getErrorMessage(error)
        })
    }
}
