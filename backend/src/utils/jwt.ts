import jwt from "jsonwebtoken"
import dotenv from "dotenv"

dotenv.config()

const JWT_SECRET = process.env.JWT_TOKEN

if (!JWT_SECRET){
    throw new Error("misisng JWT token")
}

export const generateAccsesToken = (adminid: string) => {
    return jwt.sign(
        {sub: adminid},
        JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "15m"
        }
    )
}

export const generateRefreshToken = (adminid: string) => {
    return jwt.sign(
        {sub: adminid},
        JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: "7d"
        }
    )
}

export const verifyAccsesToken = (token: string) => {
    return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] })
}