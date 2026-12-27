const PRODUCTION_APP_URL = "https://photoview.io"
const ARCHIVE_PREVIEW_HOST = "photoview-archive-preview.vercel.app"

function normalizeHttpUrl(value: string, environment: string | undefined) {
  const url = new URL(value)

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use http or https.")
  }

  if (environment === "production" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use https in production.")
  }

  url.hash = ""
  url.pathname = url.pathname.replace(/\/+$/, "") || "/"
  url.search = ""
  return url.toString().replace(/\/$/, "")
}

export function getAppUrl(request?: Request, environment = process.env.NODE_ENV) {
  if (request && process.env.VERCEL_ENV === "preview") {
    const requestUrl = new URL(request.url)
    const allowedPreviewHosts = new Set([
      ARCHIVE_PREVIEW_HOST,
      process.env.VERCEL_BRANCH_URL?.trim().toLowerCase(),
      process.env.VERCEL_URL?.trim().toLowerCase(),
    ].filter((host): host is string => Boolean(host)))

    if (allowedPreviewHosts.has(requestUrl.hostname.toLowerCase())) {
      return normalizeHttpUrl(requestUrl.origin, environment)
    }
  }

  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim()

  if (configuredUrl) return normalizeHttpUrl(configuredUrl, environment)
  if (environment === "production") return PRODUCTION_APP_URL
  if (request) return normalizeHttpUrl(new URL(request.url).origin, environment)
  return "http://localhost:3000"
}
