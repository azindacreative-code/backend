import bcrypt from "bcrypt";
import type { DataBodyLoginAdmin } from "../../type/main.js";
import { getAdmin, addAdmin } from "../Repository/admin-login.repository.js";
import { generateAccsesToken, generateRefreshToken } from "../../utils/jwt.js";


export const LoginService = async (data: DataBodyLoginAdmin) => {
    const { email, password, name } = data
    if (!email.trim() || !password.trim() || !name.trim()) {
        throw new Error("Email, nama, dan password wajib diisi")
    }

    const findAccount = await getAdmin(email)
    if (!findAccount) {
        throw new Error("Email, nama, atau password salah")
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        findAccount.passwordHash
    )

    if (!isPasswordValid || name.trim() !== findAccount.name.trim()) {
        throw new Error("Email, nama, atau password salah")
    }

    const accsesToken = generateAccsesToken(findAccount.id)
    const refreshToken = generateRefreshToken(findAccount.id)

    return {
        accsesToken,
        refreshToken,
        admin : {
            id : findAccount.id,
            name : findAccount.name,
            email : findAccount.email
        }
    }
}

export const CreateAdminService = async (data : DataBodyLoginAdmin) => {
    const {email, name, password} = data

    const bcrypt_pass = await bcrypt.hash(password, 12)
    const new_data = {
        email : email,
        name : name,
        password : bcrypt_pass
    }

    const result = await addAdmin(new_data)
    
    return result.message
}