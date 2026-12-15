const canonicalOrigin = "https://photoview.io"

function isSpecializedResponse(pathname: string) {
  return (
    pathname === "/embed" ||
    pathname.startsWith("/embed/") ||
    pathname === "/api" ||
    pathname.startsWith("/api/")
  )
}

export function publicPageSecurityHeaders(pathname: string): Record<string, string> {
  if (isSpecializedResponse(pathname)) return {}

  return {
    "Access-Control-Allow-Origin": canonicalOrigin,
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Frame-Options": "DENY",
  }
}
