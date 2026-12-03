export function getSafeWebsiteActionUrl(value: unknown, fallback = "") {
  if (typeof value !== "string") return fallback
  const candidate = value.trim()
  if (!candidate) return fallback

  if (/^#[a-zA-Z0-9_-]+$/.test(candidate)) return candidate
  if (candidate.startsWith("/") && !candidate.startsWith("//") && !/[\r\n\\]/.test(candidate)) return candidate

  try {
    const url = new URL(candidate)
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
      return url.toString()
    }
  } catch {
    // Invalid and scriptable URLs are replaced with the caller's safe fallback.
  }

  return fallback
}

export function getSafeWebsiteTripLinkUrl(value: unknown, fallback = "") {
  const safeUrl = getSafeWebsiteActionUrl(value, fallback)
  if (!safeUrl || safeUrl.startsWith("/") || safeUrl.startsWith("#")) return safeUrl

  try {
    const url = new URL(safeUrl)
    const isPhotoViewAppHost = url.hostname === "photoview.io" || url.hostname === "www.photoview.io"
    if (url.protocol === "https:" && isPhotoViewAppHost && url.pathname.startsWith("/s/")) {
      return `${url.pathname}${url.search}${url.hash}`
    }
  } catch {
    return fallback
  }

  return safeUrl
}
