import "dotenv/config"
import { Client } from "pg"

const raw = process.env.DATABASE_URL || ""
const base = raw.replace(/\?.*$/, "")

const tryConnect = async (label: string, conn: string) => {
    const c = new Client({ connectionString: conn })
    try {
        await c.connect()
        const r = await c.query("select current_user, current_database()")
        console.log("OK", label, r.rows[0])
        await c.end()
        return true
    } catch (e: any) {
        console.log("FAIL", label, e.message)
        try { await c.end() } catch {}
        return false
    }
}

const main = async () => {
    console.log("raw:", raw)
    await tryConnect("disable", base + "?sslmode=disable")
    await tryConnect("prefer", base + "?sslmode=prefer")
}

main()
