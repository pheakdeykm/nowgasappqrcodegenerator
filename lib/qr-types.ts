export interface QRHistoryItem {
    id: string
    content: string
    type: QRType
    createdAt: string
    style: QRStyle
}

export interface QRStyle {
    fgColor: string
    bgColor: string
    size: number
    errorLevel: "L" | "M" | "Q" | "H"
    logoUrl?: string
    logoSize: number
}

export interface WifiData {
    ssid: string
    password: string
    encryption: string
}

export interface AppLinkData {
    androidUrl: string
    iosUrl: string
    fallbackUrl: string
}

export type QRType = "url" | "email" | "phone" | "wifi" | "applink" | "text"

export const DEFAULT_STYLE: QRStyle = {
    fgColor: "#000000",
    bgColor: "#ffffff",
    size: 200,
    errorLevel: "H",
    logoSize: 40,
}

export const PRESET_COLORS = [
    { fg: "#000000", bg: "#ffffff", name: "Classic" },
    { fg: "#1e3a5f", bg: "#e8f4f8", name: "Ocean" },
    { fg: "#2d5016", bg: "#f0f7e6", name: "Forest" },
    { fg: "#7c2d12", bg: "#fef3e2", name: "Autumn" },
    { fg: "#581c87", bg: "#faf5ff", name: "Purple" },
    { fg: "#0f172a", bg: "#f8fafc", name: "Slate" },
    { fg: "#14b8a6", bg: "#0f172a", name: "Neon" },
    { fg: "#f97316", bg: "#1c1917", name: "Fire" },
] as const

export const STORAGE_KEY = "qr-code-history"
export const MAX_HISTORY_ITEMS = 20
