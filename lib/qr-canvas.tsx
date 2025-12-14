import QRCode from "qrcode"
import type { QRStyle } from "@/lib/qr-types"

interface GenerateQRCanvasOptions {
    content: string
    style: QRStyle
    scale?: number // Pixels per QR module (higher = sharper)
}

interface GenerateQRCanvasResult {
    canvas: HTMLCanvasElement
    dataUrl: string
    moduleCount: number
}

/**
 * Generates a pixel-perfect QR code using canvas
 * Uses integer pixel values to avoid anti-aliasing artifacts
 */
export async function generateQRCanvas({
                                           content,
                                           style,
                                           scale = 10,
                                       }: GenerateQRCanvasOptions): Promise<GenerateQRCanvasResult> {
    // Create canvas with proper pixel alignment
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d", { alpha: false })

    if (!ctx) {
        throw new Error("Failed to get canvas context")
    }

    // Generate QR code data
    const qrData = await QRCode.create(content, {
        errorCorrectionLevel: style.errorLevel,
    })

    const moduleCount = qrData.modules.size
    const margin = 4 // Quiet zone (4 modules is standard)
    const totalModules = moduleCount + margin * 2

    // Calculate canvas size (integer pixels only for crisp rendering)
    const canvasSize = totalModules * scale
    canvas.width = canvasSize
    canvas.height = canvasSize

    // Disable image smoothing for crisp pixels
    ctx.imageSmoothingEnabled = false

    // Fill background
    ctx.fillStyle = style.bgColor
    ctx.fillRect(0, 0, canvasSize, canvasSize)

    // Draw QR modules with exact pixel alignment
    ctx.fillStyle = style.fgColor
    for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
            if (qrData.modules.get(row, col)) {
                const x = (col + margin) * scale
                const y = (row + margin) * scale
                ctx.fillRect(x, y, scale, scale)
            }
        }
    }

    // Add logo if provided
    if (style.logoUrl) {
        await addLogoToCanvas(ctx, style.logoUrl, canvasSize, style.logoSize, scale, style.bgColor)
    }

    return {
        canvas,
        dataUrl: canvas.toDataURL("image/png", 1.0),
        moduleCount,
    }
}

/**
 * Adds a logo to the center of the QR canvas with proper background clearing
 */
async function addLogoToCanvas(
    ctx: CanvasRenderingContext2D,
    logoUrl: string,
    canvasSize: number,
    logoSize: number,
    scale: number,
    bgColor: string,
): Promise<void> {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.crossOrigin = "anonymous"

        img.onload = () => {
            // Calculate logo dimensions (proportional to canvas)
            const logoScale = (logoSize / 200) * 0.3 // 30% of canvas at logoSize 200
            const targetLogoSize = Math.floor(canvasSize * logoScale)

            // Ensure logo size is aligned to scale for pixel-perfect rendering
            const alignedLogoSize = Math.floor(targetLogoSize / scale) * scale

            // Center position
            const logoX = Math.floor((canvasSize - alignedLogoSize) / 2)
            const logoY = Math.floor((canvasSize - alignedLogoSize) / 2)

            // Clear area behind logo (with padding)
            const padding = Math.floor(scale * 1.5)
            ctx.fillStyle = bgColor
            ctx.fillRect(logoX - padding, logoY - padding, alignedLogoSize + padding * 2, alignedLogoSize + padding * 2)

            // Draw logo
            ctx.drawImage(img, logoX, logoY, alignedLogoSize, alignedLogoSize)

            resolve()
        }

        img.onerror = () => {
            // Silently fail logo loading - QR still works
            resolve()
        }

        img.src = logoUrl
    })
}

/**
 * Exports QR code at a specific resolution for download
 * Higher resolution = better print quality
 */
export async function exportQRAtResolution(content: string, style: QRStyle, targetSize: number): Promise<string> {
    // Calculate scale needed for target size
    const qrData = await QRCode.create(content, {
        errorCorrectionLevel: style.errorLevel,
    })

    const moduleCount = qrData.modules.size
    const margin = 4
    const totalModules = moduleCount + margin * 2

    // Calculate scale to achieve target size (round up for quality)
    const scale = Math.ceil(targetSize / totalModules)

    const result = await generateQRCanvas({
        content,
        style,
        scale,
    })

    // If canvas is larger than target, resize with high-quality scaling
    if (result.canvas.width !== targetSize) {
        const resizedCanvas = document.createElement("canvas")
        resizedCanvas.width = targetSize
        resizedCanvas.height = targetSize
        const resizedCtx = resizedCanvas.getContext("2d", { alpha: false })

        if (resizedCtx) {
            // Use pixelated rendering for crisp downscaling
            resizedCtx.imageSmoothingEnabled = false
            resizedCtx.drawImage(result.canvas, 0, 0, targetSize, targetSize)
            return resizedCanvas.toDataURL("image/png", 1.0)
        }
    }

    return result.dataUrl
}

/**
 * Generates SVG version of QR code (truly scalable)
 */
export async function exportQRAsSVG(content: string, style: QRStyle): Promise<string> {
    const qrData = await QRCode.create(content, {
        errorCorrectionLevel: style.errorLevel,
    })

    const moduleCount = qrData.modules.size
    const margin = 4
    const moduleSize = 10 // Base size for each module
    const totalSize = (moduleCount + margin * 2) * moduleSize

    // Build SVG path for all dark modules (single path for efficiency)
    let pathData = ""
    for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
            if (qrData.modules.get(row, col)) {
                const x = (col + margin) * moduleSize
                const y = (row + margin) * moduleSize
                pathData += `M${x},${y}h${moduleSize}v${moduleSize}h-${moduleSize}z `
            }
        }
    }

    // Create SVG with shape-rendering for crisp edges
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 ${totalSize} ${totalSize}" shape-rendering="crispEdges">
  <rect width="100%" height="100%" fill="${style.bgColor}"/>
  <path fill="${style.fgColor}" d="${pathData.trim()}"/>
  ${style.logoUrl ? generateLogoSVG(style.logoUrl, style.logoSize, totalSize, style.bgColor) : ""}
</svg>`

    return svg
}

/**
 * Generates SVG elements for logo embedding
 */
function generateLogoSVG(logoUrl: string, logoSize: number, totalSize: number, bgColor: string): string {
    const logoScale = (logoSize / 200) * 0.3
    const size = Math.floor(totalSize * logoScale)
    const x = Math.floor((totalSize - size) / 2)
    const y = Math.floor((totalSize - size) / 2)
    const padding = 5

    return `
  <rect x="${x - padding}" y="${y - padding}" width="${size + padding * 2}" height="${size + padding * 2}" fill="${bgColor}"/>
  <image x="${x}" y="${y}" width="${size}" height="${size}" href="${logoUrl}" preserveAspectRatio="xMidYMid slice"/>`
}

/**
 * Validates if content is suitable for QR code generation
 */
export function validateQRContent(content: string): { valid: boolean; error?: string } {
    if (!content || content.trim().length === 0) {
        return { valid: false, error: "Content cannot be empty" }
    }

    // QR codes have data limits based on error correction level
    // Using conservative estimate for alphanumeric
    const maxLength = 2000
    if (content.length > maxLength) {
        return { valid: false, error: `Content too long (max ${maxLength} characters)` }
    }

    return { valid: true }
}
