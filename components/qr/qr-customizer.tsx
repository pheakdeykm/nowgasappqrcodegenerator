"use client"

import type React from "react"

import { memo, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Palette, Upload, X } from "lucide-react"
import type { QRStyle } from "@/lib/qr-types"
import { PRESET_COLORS } from "@/lib/qr-types"

interface QRCustomizerProps {
    style: QRStyle
    onStyleChange: (style: QRStyle) => void
}

export const QRCustomizer = memo(function QRCustomizer({ style, onStyleChange }: QRCustomizerProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                alert("Logo file must be less than 2MB")
                return
            }

            const reader = new FileReader()
            reader.onload = (event) => {
                onStyleChange({ ...style, logoUrl: event.target?.result as string })
            }
            reader.readAsDataURL(file)
        }
    }

    const removeLogo = () => {
        onStyleChange({ ...style, logoUrl: undefined })
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    const applyPreset = (preset: (typeof PRESET_COLORS)[number]) => {
        onStyleChange({ ...style, fgColor: preset.fg, bgColor: preset.bg })
    }

    return (
        <Card className="bg-card border-border">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                    <Palette className="h-5 w-5 text-primary" />
                    Customize
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Color Presets */}
                <div className="space-y-3">
                    <Label className="text-sm font-medium">Color Presets</Label>
                    <div className="grid grid-cols-4 gap-2">
                        {PRESET_COLORS.map((preset) => (
                            <button
                                key={preset.name}
                                onClick={() => applyPreset(preset)}
                                className="group relative h-10 rounded-md border border-border overflow-hidden transition-all hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-background focus:outline-none focus:ring-2 focus:ring-primary"
                                title={preset.name}
                            >
                                <div className="absolute inset-0 flex">
                                    <div className="w-1/2 h-full" style={{ backgroundColor: preset.bg }} />
                                    <div className="w-1/2 h-full" style={{ backgroundColor: preset.fg }} />
                                </div>
                                <span className="sr-only">{preset.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Custom Colors */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="fg-color" className="text-sm">
                            Foreground
                        </Label>
                        <div className="flex items-center gap-2">
                            <input
                                id="fg-color"
                                type="color"
                                value={style.fgColor}
                                onChange={(e) => onStyleChange({ ...style, fgColor: e.target.value })}
                                className="w-10 h-10 rounded-md border border-border cursor-pointer"
                            />
                            <input
                                type="text"
                                value={style.fgColor}
                                onChange={(e) => onStyleChange({ ...style, fgColor: e.target.value })}
                                className="flex-1 h-10 px-3 rounded-md bg-input border border-border text-foreground text-sm font-mono"
                                placeholder="#000000"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bg-color" className="text-sm">
                            Background
                        </Label>
                        <div className="flex items-center gap-2">
                            <input
                                id="bg-color"
                                type="color"
                                value={style.bgColor}
                                onChange={(e) => onStyleChange({ ...style, bgColor: e.target.value })}
                                className="w-10 h-10 rounded-md border border-border cursor-pointer"
                            />
                            <input
                                type="text"
                                value={style.bgColor}
                                onChange={(e) => onStyleChange({ ...style, bgColor: e.target.value })}
                                className="flex-1 h-10 px-3 rounded-md bg-input border border-border text-foreground text-sm font-mono"
                                placeholder="#ffffff"
                            />
                        </div>
                    </div>
                </div>

                {/* Size Slider */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <Label className="text-sm">Size</Label>
                        <span className="text-sm text-muted-foreground">{style.size}px</span>
                    </div>
                    <Slider
                        value={[style.size]}
                        onValueChange={([value]) => onStyleChange({ ...style, size: value })}
                        min={100}
                        max={400}
                        step={10}
                        className="w-full"
                    />
                </div>

                {/* Error Correction Level */}
                <div className="space-y-3">
                    <Label className="text-sm">Error Correction</Label>
                    <div className="grid grid-cols-4 gap-2">
                        {(["L", "M", "Q", "H"] as const).map((level) => (
                            <Button
                                key={level}
                                variant={style.errorLevel === level ? "default" : "outline"}
                                size="sm"
                                onClick={() => onStyleChange({ ...style, errorLevel: level })}
                                className="text-xs"
                            >
                                {level}
                                <span className="sr-only">
                  {level === "L" ? "Low" : level === "M" ? "Medium" : level === "Q" ? "Quartile" : "High"}
                </span>
                            </Button>
                        ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Higher levels allow more damage but increase QR density. Use H for logos.
                    </p>
                </div>

                {/* Logo Upload */}
                <div className="space-y-3">
                    <Label className="text-sm">Logo (optional)</Label>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                        id="logo-upload"
                    />
                    {style.logoUrl ? (
                        <div className="flex items-center gap-3 p-3 rounded-md bg-secondary/50 border border-border">
                            <img
                                src={style.logoUrl || "/placeholder.svg"}
                                alt="Logo preview"
                                className="w-10 h-10 rounded object-cover"
                            />
                            <span className="flex-1 text-sm text-foreground truncate">Logo uploaded</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={removeLogo}
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                                <X className="h-4 w-4" />
                                <span className="sr-only">Remove logo</span>
                            </Button>
                        </div>
                    ) : (
                        <Button variant="outline" className="w-full bg-transparent" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Logo
                        </Button>
                    )}
                    {style.logoUrl && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-sm">Logo Size</Label>
                                <span className="text-sm text-muted-foreground">{style.logoSize}px</span>
                            </div>
                            <Slider
                                value={[style.logoSize]}
                                onValueChange={([value]) => onStyleChange({ ...style, logoSize: value })}
                                min={20}
                                max={80}
                                step={5}
                                className="w-full"
                            />
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
})
