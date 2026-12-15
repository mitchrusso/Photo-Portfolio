import { auth } from "@/auth"
import type { NextAuthRequest } from "next-auth"
import { getCustomSiteHost } from "@/lib/custom-domain"
import { isAdminIdentity } from "@/lib/admin-access"
import { getPublicSiteSubdomain } from "@/lib/site-domain"
import { isSameOriginRequest } from "@/lib/request-origin"
import { adminAccessDeniedPath } from "@/lib/login-return-path"
import { publicPageSecurityHeaders } from "@/lib/public-page-security-headers"
import { type NextFetchEvent, type NextMiddleware, type NextRequest, NextResponse } from "next/server"

const SAME_ORIGIN_API_PREFIXES = [
  "/api/account",
  "/api/admin",
  "/api/ai",
  "/api/analytics",
  "/api/auth/request-magic-link",
  "/api/blob",
  "/api/cancel-survey",
  "/api/contact",
  "/api/feedback",
  "/api/gear",
  "/api/gallery-access",
  "/api/import/token",
  "/api/portfolio",
  "/api/secure-share",
  "/api/secure-share-links",
  "/api/social",
  "/api/storage",
  "/api/stripe/account-checkout",
  "/api/stripe/cancel-trial",
  "/api/stripe/comeback-checkout",
  "/api/stripe/customer-portal",
  "/api/trial",
  "/api/website",
]

function applyPublicPageSecurityHeaders(response: NextResponse, pathname: string) {
  for (const [name, value] of Object.entries(publicPageSecurityHeaders(pathname))) {
    response.headers.set(name, value)
  }
  return response
}

const authenticatedRequest: NextMiddleware = auth((req: NextAuthRequest, event: NextFetchEvent) => {
  void event
  const isLoggedIn = !!req.auth
  const isDevMode = process.env.NODE_ENV === "development"
  const pathname = req.nextUrl.pathname
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/")

  if (isDevMode && !isLoggedIn) {
    const devLoginUrl = new URL("/api/auth/dev-login", req.nextUrl.origin)
    devLoginUrl.searchParams.set("callbackUrl", `${req.nextUrl.pathname}${req.nextUrl.search}`)
    return NextResponse.redirect(devLoginUrl)
  }

  if (!isDevMode && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin)
    if (isAdminRoute) {
      loginUrl.searchParams.set("next", `${pathname}${req.nextUrl.search}`)
      loginUrl.searchParams.set("reason", "admin-required")
    } else if (pathname === "/dashboard" && req.nextUrl.searchParams.get("testimonial") === "1") {
      loginUrl.searchParams.set("testimonial", "1")
    }
    return NextResponse.redirect(loginUrl)
  }

  const isLocalAnalyticsPreview = isDevMode && (pathname === "/admin/analytics-preview" || pathname === "/admin/analytics")
  if (isAdminRoute && !isLocalAnalyticsPreview && !isAdminIdentity(req.auth?.user)) {
    const requestedAdminPath = `${pathname}${req.nextUrl.search}`
    return NextResponse.redirect(new URL(adminAccessDeniedPath(requestedAdminPath), req.nextUrl.origin))
  }

  return NextResponse.next()
})

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const pathname = req.nextUrl.pathname
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/")
  const isProtectedApiRoute = pathname.startsWith("/api/blob")
  const isProtectedRoute = pathname.startsWith("/dashboard") || isAdminRoute
  const publicSiteSubdomain = getPublicSiteSubdomain(req.headers.get("host"))
  const customSiteHost = getCustomSiteHost(req.headers.get("host"))
  const isUnsafeMethod = !["GET", "HEAD", "OPTIONS"].includes(req.method)
  const requiresSameOrigin = SAME_ORIGIN_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )

  if (isUnsafeMethod && requiresSameOrigin && !isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  }

  if (publicSiteSubdomain && pathname === "/") {
    const publishedSiteUrl = req.nextUrl.clone()
    publishedSiteUrl.pathname = `/site/${encodeURIComponent(publicSiteSubdomain)}`
    return applyPublicPageSecurityHeaders(NextResponse.rewrite(publishedSiteUrl), pathname)
  }

  if (customSiteHost && pathname === "/") {
    const publishedSiteUrl = req.nextUrl.clone()
    publishedSiteUrl.pathname = `/site-domain/${encodeURIComponent(customSiteHost)}`
    return applyPublicPageSecurityHeaders(NextResponse.rewrite(publishedSiteUrl), pathname)
  }

  // Public marketing, gallery, auth, and read-only API traffic never needs the
  // Auth.js middleware wrapper. Keeping it off these paths prevents per-user
  // CSRF cookies from being attached to otherwise shared-cacheable pages.
  if (!isProtectedRoute && !isProtectedApiRoute) {
    return applyPublicPageSecurityHeaders(NextResponse.next(), pathname)
  }

  return authenticatedRequest(req, event)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
