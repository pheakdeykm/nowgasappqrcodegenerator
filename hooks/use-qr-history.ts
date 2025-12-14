"use client"

import { useState, useEffect, useCallback } from "react"
import type { QRHistoryItem } from "@/lib/qr-types"
import { STORAGE_KEY, MAX_HISTORY_ITEMS } from "@/lib/qr-types"

export function useQRHistory() {
    const [history, setHistory] = useState<QRHistoryItem[]>([])
    const [isLoaded, setIsLoaded] = useState(false)

    // Load history from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY)
            if (stored) {
                const parsed = JSON.parse(stored)
                // Validate the data structure
                if (Array.isArray(parsed)) {
                    setHistory(parsed)
                }
            }
        } catch (error) {
            console.error("Failed to load QR history:", error)
        } finally {
            setIsLoaded(true)
        }
    }, [])

    // Memoized save function
    const saveToHistory = useCallback((item: Omit<QRHistoryItem, "id" | "createdAt">) => {
        const newItem: QRHistoryItem = {
            ...item,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
        }

        setHistory((prev) => {
            const updated = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS)
            // Persist to localStorage
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
            } catch (error) {
                console.error("Failed to save QR history:", error)
            }
            return updated
        })

        return newItem
    }, [])

    // Memoized delete function
    const deleteFromHistory = useCallback((id: string) => {
        setHistory((prev) => {
            const updated = prev.filter((item) => item.id !== id)
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
            } catch (error) {
                console.error("Failed to update QR history:", error)
            }
            return updated
        })
    }, [])

    // Memoized clear function
    const clearHistory = useCallback(() => {
        setHistory([])
        try {
            localStorage.removeItem(STORAGE_KEY)
        } catch (error) {
            console.error("Failed to clear QR history:", error)
        }
    }, [])

    return {
        history,
        isLoaded,
        saveToHistory,
        deleteFromHistory,
        clearHistory,
    }
}
