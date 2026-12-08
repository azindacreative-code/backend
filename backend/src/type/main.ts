export interface DataBodyLoginAdmin {
    name : string
    email : string
    password : string
}

type PaymentMethod = "BANK_TRANSFER" | "QRIS" | "E_WALLET" | "CASH"
export type StatusReservation = "PENDING" | "CONFIRMED" | "CANCELLED"

export interface ReservationType {
    villaId : string
    name : string 
    email : string 
    checkIn : Date
    checkOut : Date
    phoneNum : string
    guestCount :number
    notes? : string
    estimateTotal : number
    paymentMethod : PaymentMethod
    status : StatusReservation
    expiredAt : Date
}

export type DayType = "WEEKDAY" | "FRIDAY" | "SATURDAY"

export interface VillaPriceInput {
    dayType: DayType
    price: number
}

export interface VillaType {
    name: string
    location: string | null
    coordinate: string
    guests: number
    beds: number | null
    bedrooms: number
    bathrooms: number
    facilities: string[]
    images: string[]
    prices: VillaPriceInput[]
}

export interface VillaBlockedDatesType {
    villaId : string
    startDate : Date
    endDate : Date
    reason? : string
}