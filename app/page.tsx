import { QRGenerator } from "@/components/qr-generator"
import { Suspense } from "react"

function QRGeneratorFallback() {
    return (
        <div className="grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
            <div className="space-y-6">
                <div className="h-[400px] rounded-lg bg-card border border-border animate-pulse" />
                <div className="h-[300px] rounded-lg bg-card border border-border animate-pulse" />
            </div>
            <div className="space-y-6">
                <div className="h-[400px] rounded-lg bg-card border border-border animate-pulse" />
                <div className="h-[300px] rounded-lg bg-card border border-border animate-pulse" />
            </div>
        </div>
    )
}

export default function Home() {
    return (
        <main className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8 md:py-16">
                <header className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">QR Code Generator</h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
                        Generate permanent QR codes that never expire. Customize colors, add logos, and save your history locally.
                    </p>
                </header>
                <Suspense fallback={<QRGeneratorFallback />}>
                    <QRGenerator />
                </Suspense>
            </div>

            <footer className="border-t border-border mt-16 py-8">
                <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                    <p>Your QR codes are generated locally and never sent to any server.</p>
                    <p className="mt-2">History is stored in your browser and persists across sessions.</p>
                </div>
            </footer>
        </main>
    )
}
