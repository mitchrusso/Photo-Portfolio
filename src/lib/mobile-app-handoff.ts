function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

export function mobileAppHandoffResponse(callbackUrl: string) {
  const safeCallbackUrl = escapeHtml(callbackUrl)
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex,nofollow" />
    <title>Open PhotoView Galleries</title>
    <style>
      :root { color-scheme: light; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      * { box-sizing: border-box; }
      body { align-items: center; background: #f7f3ec; color: #1d1d1b; display: flex; justify-content: center; margin: 0; min-height: 100vh; padding: 20px; }
      main { background: #fff; border: 1px solid #ded4c4; border-radius: 18px; box-shadow: 0 10px 35px rgba(45, 36, 25, .08); max-width: 520px; padding: 34px; width: 100%; }
      .eyebrow { color: #a66b13; font-size: 12px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; }
      h1 { font-size: 30px; letter-spacing: -.02em; line-height: 1.15; margin: 16px 0 0; }
      p { color: #655f56; font-size: 15px; line-height: 1.65; }
      a { background: #1f2a24; border-radius: 9px; color: #fff; display: block; font-size: 15px; font-weight: 700; margin-top: 26px; padding: 14px 18px; text-align: center; text-decoration: none; }
      .help { color: #7a7267; font-size: 12px; margin-top: 18px; }
    </style>
  </head>
  <body>
    <main>
      <div class="eyebrow">PhotoView Galleries</div>
      <h1>Your secure connection is ready</h1>
      <p>Tap the button below to return to PhotoView Galleries and finish signing in.</p>
      <a href="${safeCallbackUrl}">Open PhotoView Galleries</a>
      <p class="help">If the app does not open, make sure PhotoView Galleries is installed from TestFlight, then tap the button again.</p>
    </main>
  </body>
</html>`

  return new Response(html, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      "Content-Type": "text/html; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    },
    status: 200,
  })
}
