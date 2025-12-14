import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
    title: "QR Code Generator - Create Free QR Codes Instantly",
    description:
        "Generate permanent, customizable QR codes for URLs, WiFi, email, phone numbers, and app store links. Free, fast, and works offline with local history.",
    keywords: ["QR code", "QR generator", "free QR code", "WiFi QR", "URL QR code", "app store QR"],
    authors: [{ name: "QR Generator" }],
    creator: "QR Generator",
    openGraph: {
        title: "QR Code Generator - Create Free QR Codes Instantly",
        description: "Generate permanent, customizable QR codes for URLs, WiFi, email, phone numbers, and app store links.",
        type: "website",
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        title: "QR Code Generator - Create Free QR Codes Instantly",
        description: "Generate permanent, customizable QR codes for URLs, WiFi, email, phone numbers, and app store links.",
    },
    robots: {
        index: true,
        follow: true,
    },
    generator: "v0.app",
}

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    ],
}

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
        <body className="font-sans antialiased bg-background text-foreground">
        {children}
        <Analytics />
        </body>
        </html>
    )
}
