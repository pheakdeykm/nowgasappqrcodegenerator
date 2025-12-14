"use client"
import { memo } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Link, Mail, Phone, Wifi, Smartphone, Type } from "lucide-react"
import type { QRType, WifiData, AppLinkData } from "@/lib/qr-types"

interface QRInputFormProps {
    activeTab: QRType
    onTabChange: (tab: QRType) => void
    content: string
    onContentChange: (content: string) => void
    wifiData: WifiData
    onWifiDataChange: (data: WifiData) => void
    appLinkData: AppLinkData
    onAppLinkDataChange: (data: AppLinkData) => void
}

export const QRInputForm = memo(function QRInputForm({
                                                         activeTab,
                                                         onTabChange,
                                                         content,
                                                         onContentChange,
                                                         wifiData,
                                                         onWifiDataChange,
                                                         appLinkData,
                                                         onAppLinkDataChange,
                                                     }: QRInputFormProps) {
    return (
        <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as QRType)}>
            <TabsList className="grid grid-cols-6 bg-secondary">
                <TabsTrigger value="url" className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Link className="h-4 w-4" />
                    <span className="hidden sm:inline">URL</span>
                </TabsTrigger>
                <TabsTrigger value="text" className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Type className="h-4 w-4" />
                    <span className="hidden sm:inline">Text</span>
                </TabsTrigger>
                <TabsTrigger value="email" className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Mail className="h-4 w-4" />
                    <span className="hidden sm:inline">Email</span>
                </TabsTrigger>
                <TabsTrigger value="phone" className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Phone className="h-4 w-4" />
                    <span className="hidden sm:inline">Phone</span>
                </TabsTrigger>
                <TabsTrigger value="wifi" className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Wifi className="h-4 w-4" />
                    <span className="hidden sm:inline">WiFi</span>
                </TabsTrigger>
                <TabsTrigger value="applink" className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <Smartphone className="h-4 w-4" />
                    <span className="hidden sm:inline">App</span>
                </TabsTrigger>
            </TabsList>

            <TabsContent value="url" className="mt-4">
                <div className="space-y-2">
                    <Label htmlFor="url-input">Website URL</Label>
                    <Input
                        id="url-input"
                        type="url"
                        placeholder="https://example.com"
                        value={content}
                        onChange={(e) => onContentChange(e.target.value)}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                </div>
            </TabsContent>

            <TabsContent value="text" className="mt-4">
                <div className="space-y-2">
                    <Label htmlFor="text-input">Plain Text</Label>
                    <textarea
                        id="text-input"
                        placeholder="Enter any text content..."
                        value={content}
                        onChange={(e) => onContentChange(e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                </div>
            </TabsContent>

            <TabsContent value="email" className="mt-4">
                <div className="space-y-2">
                    <Label htmlFor="email-input">Email Address</Label>
                    <Input
                        id="email-input"
                        type="email"
                        placeholder="hello@example.com"
                        value={content}
                        onChange={(e) => onContentChange(e.target.value)}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                </div>
            </TabsContent>

            <TabsContent value="phone" className="mt-4">
                <div className="space-y-2">
                    <Label htmlFor="phone-input">Phone Number</Label>
                    <Input
                        id="phone-input"
                        type="tel"
                        placeholder="+1 234 567 8900"
                        value={content}
                        onChange={(e) => onContentChange(e.target.value)}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                </div>
            </TabsContent>

            <TabsContent value="wifi" className="mt-4 space-y-3">
                <div className="space-y-2">
                    <Label htmlFor="wifi-ssid">Network Name (SSID)</Label>
                    <Input
                        id="wifi-ssid"
                        placeholder="Network Name (SSID)"
                        value={wifiData.ssid}
                        onChange={(e) => onWifiDataChange({ ...wifiData, ssid: e.target.value })}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="wifi-password">Password</Label>
                    <Input
                        id="wifi-password"
                        type="password"
                        placeholder="Password"
                        value={wifiData.password}
                        onChange={(e) => onWifiDataChange({ ...wifiData, password: e.target.value })}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="wifi-encryption">Security Type</Label>
                    <select
                        id="wifi-encryption"
                        value={wifiData.encryption}
                        onChange={(e) => onWifiDataChange({ ...wifiData, encryption: e.target.value })}
                        className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                        <option value="WPA">WPA/WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">No Password</option>
                    </select>
                </div>
            </TabsContent>

            <TabsContent value="applink" className="mt-4 space-y-4">
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <p className="text-sm text-foreground">
                        Create a single QR code that automatically redirects users to the correct app store based on their device.
                    </p>
                </div>
                <div className="space-y-3">
                    <div className="space-y-2">
                        <Label htmlFor="ios-url" className="text-sm text-foreground flex items-center gap-2">
                            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                                <path d="M17.9 17.39c-.26.8-.7 1.54-1.3 2.21-.6.67-1.35 1-2.25 1-.65 0-1.35-.2-2.1-.6-.75-.4-1.4-.6-1.95-.6-.6 0-1.25.2-1.95.6-.7.4-1.35.6-1.65.6.3 0 .9-.2 1.8-.65.85-.4 1.55-.6 2.1-.55 1.55.1 2.7.75 3.45 1.95-1.4.85-2.1 2.05-2.1 3.6 0 1.2.4 2.2 1.2 3 .35.35.75.65 1.2.85-.1.3-.2.55-.3.8zM13 3.5c0 .95-.3 1.85-.9 2.7-.75.95-1.65 1.5-2.65 1.4-.05-.35 0-.7.05-1.05.1-.7.35-1.35.75-1.95.4-.6.9-1.1 1.5-1.45.6-.35 1.15-.55 1.65-.6.05.3.05.6 0 .95z" />
                            </svg>
                            iOS App Store URL
                        </Label>
                        <Input
                            id="ios-url"
                            placeholder="https://apps.apple.com/app/your-app/id123456789"
                            value={appLinkData.iosUrl}
                            onChange={(e) => onAppLinkDataChange({ ...appLinkData, iosUrl: e.target.value })}
                            className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="android-url" className="text-sm text-foreground flex items-center gap-2">
                            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                                <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C13.85 1.23 12.95 1 12 1c-.96 0-1.86.23-2.66.63L7.85.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31C6.97 3.26 6 5.01 6 7h12c0-1.99-.97-3.75-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z" />
                            </svg>
                            Google Play Store URL
                        </Label>
                        <Input
                            id="android-url"
                            placeholder="https://play.google.com/store/apps/details?id=com.your.app"
                            value={appLinkData.androidUrl}
                            onChange={(e) => onAppLinkDataChange({ ...appLinkData, androidUrl: e.target.value })}
                            className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="fallback-url" className="text-sm text-muted-foreground">
                            Fallback URL (optional - for desktop users)
                        </Label>
                        <Input
                            id="fallback-url"
                            placeholder="https://yourwebsite.com"
                            value={appLinkData.fallbackUrl}
                            onChange={(e) => onAppLinkDataChange({ ...appLinkData, fallbackUrl: e.target.value })}
                            className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                    </div>
                </div>
            </TabsContent>
        </Tabs>
    )
})
