import "dotenv/config"
import cors from "cors"

const devUrl = process.env.DEV_URL ?? "http://localhost:3031"
const prodUrl = process.env.PROD_URL

const method = ['GET','POST','PUT','PATCH','DELETE']

const allowedOrigins = [
    devUrl,
    ...(prodUrl ? [prodUrl] : [])
]

export const configCors = cors({
    origin: allowedOrigins,
    methods: method,
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
})