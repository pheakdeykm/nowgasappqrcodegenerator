"use client"

import { memo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { History, Trash2, RotateCcw, Clock } from "lucide-react"
import type { QRHistoryItem } from "@/lib/qr-types"

interface QRHistoryProps {
    history: QRHistoryItem[]
    isLoaded: boolean
    onLoad: (item: QRHistoryItem) => void
    onDelete: (id: string) => void
    onClear: () => void
}

const TYPE_LABELS: Record<string, string> = {
    url: "URL",
    text: "Text",
    email: "Email",
    phone: "Phone",
    wifi: "WiFi",
    applink: "App Link",
}

function formatDate(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    })
}

function truncateContent(content: string, maxLength = 40): string {
    if (content.length <= maxLength) return content
    return content.slice(0, maxLength) + "..."
}

export const QRHistory = memo(function QRHistory({ history, isLoaded, onLoad, onDelete, onClear }: QRHistoryProps) {
    return (
        <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                    <History className="h-5 w-5 text-primary" />
                    History
                </CardTitle>
                {history.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={onClear} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4 mr-1" />
                        Clear
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                {!isLoaded ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <Clock className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">No history yet</p>
                        <p className="text-xs mt-1">Generated QR codes will appear here</p>
                    </div>
                ) : (
                    <ScrollArea className="h-[400px] pr-4">
                        <div className="space-y-2">
                            {history.map((item) => (
                                <div
                                    key={item.id}
                                    className="group flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-transparent hover:border-border hover:bg-secondary/50 transition-colors"
                                >
                                    {/* Color Preview */}
                                    <div
                                        className="w-8 h-8 rounded flex-shrink-0 border border-border"
                                        style={{
                                            background: `linear-gradient(135deg, ${item.style?.bgColor || "#fff"} 50%, ${item.style?.fgColor || "#000"} 50%)`,
                                        }}
                                    />

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                      <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                        {TYPE_LABELS[item.type] || item.type}
                      </span>
                                            <span className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
                                        </div>
                                        <p className="text-sm text-foreground truncate mt-1" title={item.content}>
                                            {truncateContent(item.content)}
                                        </p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => onLoad(item)}
                                            className="h-8 w-8"
                                            title="Load this QR code"
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            <span className="sr-only">Load</span>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => onDelete(item.id)}
                                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                            title="Delete from history"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Delete</span>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                )}
            </CardContent>
        </Card>
    )
})
