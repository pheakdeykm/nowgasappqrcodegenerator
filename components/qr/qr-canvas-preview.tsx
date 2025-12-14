"use client"

import { memo, useCallback, useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Copy, Check, ImageIcon, Save, ZoomIn, ZoomOut } from "lucide-react"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { QRStyle } from "@/lib/qr-types"
import { generateQRCanvas, exportQRAtResolution, exportQRAsSVG } from "@/lib/qr-canvas"

interface QRCanvasPreviewProps {
    content: string
    style: QRStyle
    hasValidContent: boolean
    onSave: () => void
}

const EXPORT_SIZES = [
    { label: "Small (256px)", value: 256 },
    { label: "Medium (512px)", value: 512 },
    { label: "Large (1024px)", value: 1024 },
    { label: "XL (2048px)", value: 2048 },
    { label: "Print (4096px)", value: 4096 },
]

export const QRCanvasPreview = memo(function QRCanvasPreview({
                                                                 content,
                                                                 style,
                                                                 hasValidContent,
                                                                 onSave,
                                                             }: QRCanvasPreviewProps) {
    const [copied, setCopied] = useState(false)
    const [downloading, setDownloading] = useState(false)
    const [exportSize, setExportSize] = useState(1024)
    const [previewScale, setPreviewScale] = useState(1)
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
    const [isGenerating, setIsGenerating] = useState(false)

    // Generate QR code when content or style changes
    useEffect(() => {
        if (!hasValidContent || !content) {
            setQrDataUrl(null)
            return
        }

        let cancelled = false

        const generate = async () => {
            setIsGenerating(true)
            try {
                const result = await generateQRCanvas({
                    content,
                    style,
                    scale: 10, // High resolution internal rendering
                })
                if (!cancelled) {
                    setQrDataUrl(result.dataUrl)
                }
            } catch (error) {
                console.error("Failed to generate QR code:", error)
                if (!cancelled) {
                    setQrDataUrl(null)
                }
            } finally {
                if (!cancelled) {
                    setIsGenerating(false)
                }
            }
        }

        generate()

        return () => {
            cancelled = true
        }
    }, [content, style, hasValidContent])

    const downloadQR = useCallback(
        async (format: "png" | "svg") => {
            if (!hasValidContent) return

            setDownloading(true)

            try {
                let dataUrl: string
                let filename: string

                if (format === "svg") {
                    const svgContent = await exportQRAsSVG(content, style)
                    const blob = new Blob([svgContent], { type: "image/svg+xml" })
                    dataUrl = URL.createObjectURL(blob)
                    filename = `qrcode-${Date.now()}.svg`

                    const a = document.createElement("a")
                    a.href = dataUrl
                    a.download = filename
                    a.click()
                    URL.revokeObjectURL(dataUrl)
                } else {
                    // Export at selected resolution for crisp PNG
                    dataUrl = await exportQRAtResolution(content, style, exportSize)
                    filename = `qrcode-${exportSize}px-${Date.now()}.png`

                    const a = document.createElement("a")
                    a.href = dataUrl
                    a.download = filename
                    a.click()
                }
            } catch (error) {
                console.error("Failed to download QR code:", error)
            } finally {
                setDownloading(false)
            }
        },
        [hasValidContent, content, style, exportSize],
    )

    const copyImageToClipboard = useCallback(async () => {
        if (!hasValidContent || !qrDataUrl) return

        try {
            // Export at high resolution for clipboard
            const dataUrl = await exportQRAtResolution(content, style, exportSize)
            const response = await fetch(dataUrl)
            const blob = await response.blob()
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (error) {
            console.error("Failed to copy image to clipboard:", error)
            // Fallback to copying text
            try {
                await navigator.clipboard.writeText(content)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
            } catch {
                // Ignore
            }
        }
    }, [content, style, exportSize, hasValidContent, qrDataUrl])

    // Calculate display size
    const displaySize = Math.min(240, style.size) * previewScale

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
                    className="flex items-center justify-center p-6 rounded-lg border-2 border-dashed border-border bg-secondary/30 min-h-[280px] overflow-hidden"
                    style={{ backgroundColor: hasValidContent ? style.bgColor : undefined }}
                >
                    {isGenerating ? (
                        <div className="text-center text-muted-foreground">
                            <div className="h-16 w-16 mx-auto mb-3 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm">Generating QR code...</p>
                        </div>
                    ) : hasValidContent && qrDataUrl ? (
                        <img
                            src={qrDataUrl || "/placeholder.svg"}
                            alt="Generated QR Code"
                            width={displaySize}
                            height={displaySize}
                            className="max-w-full"
                            style={{
                                imageRendering: "pixelated",
                                width: displaySize,
                                height: displaySize,
                            }}
                        />
                    ) : (
                        <div className="text-center text-muted-foreground">
                            <ImageIcon className="h-16 w-16 mx-auto mb-3 opacity-30" />
                            <p className="text-sm">Enter content to generate QR code</p>
                        </div>
                    )}
                </div>

                {/* Preview Zoom */}
                {hasValidContent && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                <ZoomIn className="h-4 w-4" />
                Preview Zoom
              </span>
                            <span className="text-sm font-medium">{Math.round(previewScale * 100)}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ZoomOut className="h-4 w-4 text-muted-foreground" />
                            <Slider
                                value={[previewScale]}
                                onValueChange={([value]) => setPreviewScale(value)}
                                min={0.5}
                                max={2}
                                step={0.1}
                                className="flex-1"
                            />
                            <ZoomIn className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                )}

                {/* Export Size Selector */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Export Resolution</label>
                    <Select value={exportSize.toString()} onValueChange={(value) => setExportSize(Number(value))}>
                        <SelectTrigger className="bg-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {EXPORT_SIZES.map((size) => (
                                <SelectItem key={size.value} value={size.value.toString()}>
                                    {size.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                        Higher resolution = better print quality. 4096px recommended for large prints.
                    </p>
                </div>

                {/* Download Buttons */}
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        onClick={() => downloadQR("png")}
                        disabled={!hasValidContent || downloading || isGenerating}
                        className="flex items-center gap-2"
                    >
                        <Download className="h-4 w-4" />
                        PNG ({exportSize}px)
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => downloadQR("svg")}
                        disabled={!hasValidContent || downloading || isGenerating}
                        className="flex items-center gap-2"
                    >
                        <Download className="h-4 w-4" />
                        SVG (Vector)
                    </Button>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        onClick={copyImageToClipboard}
                        disabled={!hasValidContent || isGenerating}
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
                                Copy Image
                            </>
                        )}
                    </Button>
                    <Button onClick={onSave} disabled={!hasValidContent || isGenerating} className="flex items-center gap-2">
                        <Save className="h-4 w-4" />
                        Save to History
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
})
