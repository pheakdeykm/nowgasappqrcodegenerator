import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const android = searchParams.get("android")
    const ios = searchParams.get("ios")
    const fallback = searchParams.get("fallback")

    const userAgent = request.headers.get("user-agent") || ""
    const isAndroid = /android/i.test(userAgent)
    const isIOS = /iphone|ipad|ipod/i.test(userAgent)

    let redirectUrl: string | null = null

    if (isAndroid && android) {
        redirectUrl = android
    } else if (isIOS && ios) {
        redirectUrl = ios
    } else if (fallback) {
        redirectUrl = fallback
    } else if (android) {
        redirectUrl = android
    } else if (ios) {
        redirectUrl = ios
    }

    if (redirectUrl) {
        return NextResponse.redirect(redirectUrl)
    }

    // Fallback HTML page if no redirect URL
    return new NextResponse(
        `<!DOCTYPE html>
    <html>
      <head>
        <title>App Download</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #f5f5f5; }
          .container { text-align: center; padding: 2rem; }
          h1 { margin-bottom: 1rem; }
          .links { display: flex; gap: 1rem; justify-content: center; margin-top: 1.5rem; }
          a { padding: 0.75rem 1.5rem; background: #000; color: #fff; text-decoration: none; border-radius: 8px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Download Our App</h1>
          <p>Choose your platform:</p>
          <div class="links">
            ${ios ? `<a href="${ios}">App Store</a>` : ""}
            ${android ? `<a href="${android}">Google Play</a>` : ""}
          </div>
        </div>
      </body>
    </html>`,
        { headers: { "Content-Type": "text/html" } },
    )
}
