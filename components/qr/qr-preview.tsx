"use client"

import { memo, useRef, useCallback, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Copy, Check, ImageIcon, Save } from "lucide-react"
import type { QRStyle } from "@/lib/qr-types"

interface QRPreviewProps {
    content: string
    style: QRStyle
    hasValidContent: boolean
    onSave: () => void
}

export const QRPreview = memo(function QRPreview({ content, style, hasValidContent, onSave }: QRPreviewProps) {
    const qrRef = useRef<HTMLDivElement>(null)
    const [copied, setCopied] = useState(false)
    const [downloading, setDownloading] = useState(false)

    const downloadQR = useCallback(
        async (format: "png" | "svg") => {
            if (!qrRef.current || !hasValidContent) return

            setDownloading(true)

            try {
                const svg = qrRef.current.querySelector("svg")
                if (!svg) return

                if (format === "svg") {
                    const svgData = new XMLSerializer().serializeToString(svg)
                    const blob = new Blob([svgData], { type: "image/svg+xml" })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement("a")
                    a.href = url
                    a.download = `qrcode-${Date.now()}.svg`
                    a.click()
                    URL.revokeObjectURL(url)
                } else {
                    const canvas = document.createElement("canvas")
                    const ctx = canvas.getContext("2d")
                    const svgData = new XMLSerializer().serializeToString(svg)
                    const img = new Image()

                    await new Promise<void>((resolve, reject) => {
                        img.onload = () => {
                            const scale = 2 // Higher resolution
                            canvas.width = style.size * scale
                            canvas.height = style.size * scale
                            ctx?.drawImage(img, 0, 0, style.size * scale, style.size * scale)
                            resolve()
                        }
                        img.onerror = reject
                        img.crossOrigin = "anonymous"
                        img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)))
                    })

                    const url = canvas.toDataURL("image/png", 1.0)
                    const a = document.createElement("a")
                    a.href = url
                    a.download = `qrcode-${Date.now()}.png`
                    a.click()
                }
            } catch (error) {
                console.error("Failed to download QR code:", error)
            } finally {
                setDownloading(false)
            }
        },
        [hasValidContent, style.size],
    )

    const copyToClipboard = useCallback(async () => {
        if (!hasValidContent) return

        try {
            await navigator.clipboard.writeText(content)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (error) {
            console.error("Failed to copy to clipboard:", error)
        }
    }, [content, hasValidContent])

    return (
        <Card className="bg-card border-border">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                    <ImageIcon className="h-5 w-5 text-primary" />
                    Preview
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* QR Code Display */}
                <div
                    ref={qrRef}
                    className="flex items-center justify-center p-6 rounded-lg border-2 border-dashed border-border bg-secondary/30 min-h-[280px]"
                    style={{ backgroundColor: hasValidContent ? style.bgColor : undefined }}
                >
                    {hasValidContent ? (
                        <QRCodeSVG
                            value={content}
                            size={style.size}
                            fgColor={style.fgColor}
                            bgColor={style.bgColor}
                            level={style.errorLevel}
                            includeMargin={true}
                            imageSettings={
                                style.logoUrl
                                    ? {
                                        src: style.logoUrl,
                                        height: style.logoSize,
                                        width: style.logoSize,
                                        excavate: true,
                                    }
                                    : undefined
                            }
                        />
                    ) : (
                        <div className="text-center text-muted-foreground">
                            <ImageIcon className="h-16 w-16 mx-auto mb-3 opacity-30" />
                            <p className="text-sm">Enter content to generate QR code</p>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        onClick={() => downloadQR("png")}
                        disabled={!hasValidContent || downloading}
                        className="flex items-center gap-2"
                    >
                        <Download className="h-4 w-4" />
                        PNG
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => downloadQR("svg")}
                        disabled={!hasValidContent || downloading}
                        className="flex items-center gap-2"
                    >
                        <Download className="h-4 w-4" />
                        SVG
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        onClick={copyToClipboard}
                        disabled={!hasValidContent}
                        className="flex items-center gap-2 bg-transparent"
                    >
                        {copied ? (
                            <>
                                <Check className="h-4 w-4" />
                                Copied!
                            </>
                        ) : (
                            <>
                                <Copy className="h-4 w-4" />
                                Copy Link
                            </>
                        )}
                    </Button>
                    <Button onClick={onSave} disabled={!hasValidContent} className="flex items-center gap-2">
                        <Save className="h-4 w-4" />
                        Save to History
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
})
