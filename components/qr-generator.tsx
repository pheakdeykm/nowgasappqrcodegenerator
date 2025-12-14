"use client"

import { useState, useMemo, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { QrCode } from "lucide-react"
import { QRInputForm } from "@/components/qr/qr-input-form"
import { QRCanvasPreview } from "@/components/qr/qr-canvas-preview"
import { QRCustomizer } from "@/components/qr/qr-customizer"
import { QRHistory } from "@/components/qr/qr-history"
import { useQRHistory } from "@/hooks/use-qr-history"
import { useDebounce } from "@/hooks/use-debounce"
import type { QRType, QRStyle, WifiData, AppLinkData, QRHistoryItem } from "@/lib/qr-types"
import { DEFAULT_STYLE } from "@/lib/qr-types"

export function QRGenerator() {
    // Form state
    const [content, setContent] = useState("")
    const [activeTab, setActiveTab] = useState<QRType>("url")
    const [wifiData, setWifiData] = useState<WifiData>({ ssid: "", password: "", encryption: "WPA" })
    const [appLinkData, setAppLinkData] = useState<AppLinkData>({
        androidUrl: "",
        iosUrl: "",
        fallbackUrl: "",
    })
    const [style, setStyle] = useState<QRStyle>(DEFAULT_STYLE)

    // History hook
    const { history, isLoaded, saveToHistory, deleteFromHistory, clearHistory } = useQRHistory()

    // Debounce content for QR generation (prevents excessive re-renders)
    const debouncedContent = useDebounce(content, 200)
    const debouncedWifiData = useDebounce(wifiData, 200)
    const debouncedAppLinkData = useDebounce(appLinkData, 200)

    // Memoized QR content calculation
    const qrContent = useMemo(() => {
        switch (activeTab) {
            case "wifi":
                if (!debouncedWifiData.ssid) return ""
                return `WIFI:T:${debouncedWifiData.encryption};S:${debouncedWifiData.ssid};P:${debouncedWifiData.password};;`
            case "email":
                return debouncedContent ? `mailto:${debouncedContent}` : ""
            case "phone":
                return debouncedContent ? `tel:${debouncedContent}` : ""
            case "applink":
                if (!debouncedAppLinkData.androidUrl && !debouncedAppLinkData.iosUrl) return ""
                const params = new URLSearchParams()
                if (debouncedAppLinkData.androidUrl) params.set("android", debouncedAppLinkData.androidUrl)
                if (debouncedAppLinkData.iosUrl) params.set("ios", debouncedAppLinkData.iosUrl)
                if (debouncedAppLinkData.fallbackUrl) params.set("fallback", debouncedAppLinkData.fallbackUrl)
                return `${typeof window !== "undefined" ? window.location.origin : ""}/redirect?${params.toString()}`
            default:
                return debouncedContent
        }
    }, [activeTab, debouncedContent, debouncedWifiData, debouncedAppLinkData])

    // Validation
    const hasValidContent = useMemo(() => {
        return qrContent.length > 0 && qrContent !== "mailto:" && qrContent !== "tel:"
    }, [qrContent])

    // Memoized handlers
    const handleSave = useCallback(() => {
        if (!hasValidContent) return
        saveToHistory({
            content: qrContent,
            type: activeTab,
            style: { ...style },
        })
    }, [hasValidContent, qrContent, activeTab, style, saveToHistory])

    const handleLoadFromHistory = useCallback((item: QRHistoryItem) => {
        setActiveTab(item.type)
        if (item.style) {
            setStyle(item.style)
        }

        // Parse content based on type
        if (item.type === "wifi") {
            const match = item.content.match(/WIFI:T:(.+);S:(.+);P:(.*);;/)
            if (match) {
                setWifiData({ encryption: match[1], ssid: match[2], password: match[3] })
            }
        } else if (item.type === "email") {
            setContent(item.content.replace("mailto:", ""))
        } else if (item.type === "phone") {
            setContent(item.content.replace("tel:", ""))
        } else if (item.type === "applink") {
            try {
                const url = new URL(item.content)
                const params = url.searchParams
                setAppLinkData({
                    androidUrl: params.get("android") || "",
                    iosUrl: params.get("ios") || "",
                    fallbackUrl: params.get("fallback") || "",
                })
            } catch {
                setContent(item.content)
            }
        } else {
            setContent(item.content)
        }
    }, [])

    const handleTabChange = useCallback((tab: QRType) => {
        setActiveTab(tab)
        // Clear content when switching tabs
        setContent("")
    }, [])

    return (
        <div className="grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
            {/* Left Column - Input and Customization */}
            <div className="space-y-6">
                {/* Generator Input */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-card-foreground">
                            <QrCode className="h-5 w-5 text-primary" />
                            Create QR Code
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <QRInputForm
                            activeTab={activeTab}
                            onTabChange={handleTabChange}
                            content={content}
                            onContentChange={setContent}
                            wifiData={wifiData}
                            onWifiDataChange={setWifiData}
                            appLinkData={appLinkData}
                            onAppLinkDataChange={setAppLinkData}
                        />
                    </CardContent>
                </Card>

                {/* Customizer */}
                <QRCustomizer style={style} onStyleChange={setStyle} />
            </div>

            {/* Right Column - Preview and History */}
            <div className="space-y-6">
                {/* Preview */}
                <QRCanvasPreview content={qrContent} style={style} hasValidContent={hasValidContent} onSave={handleSave} />

                {/* History */}
                <QRHistory
                    history={history}
                    isLoaded={isLoaded}
                    onLoad={handleLoadFromHistory}
                    onDelete={deleteFromHistory}
                    onClear={clearHistory}
                />
            </div>
        </div>
    )
}
