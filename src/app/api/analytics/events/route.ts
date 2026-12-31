import { reportMarketingView, revokeSource } from "@/lib/marketing-attribution"
import { NextRequest, NextResponse } from "next/server"
import { createHmac } from "node:crypto"
import { getPrismaClient } from "@/lib/db"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"

const ignoredPathPrefixes = ["/admin", "/dashboard", "/account", "/login", "/register", "/api"]
const allowedEventTypes = new Set([
  "PAGE_VIEW",
  "PAGE_EXIT",
  "GALLERY_OPEN",
  "SHARE_CLICK",
  "DOWNLOAD_CLICK",
  "SIGNUP_CLICK",
  "PRICING_CLICK",
  "CHECKOUT_START",
  "COUPON_APPLY",
  "DASHBOARD_OPEN",
  "LEAD_CAPTURE",
])

function deviceTypeFromUserAgent(userAgent: string) {
  if (/ipad|tablet/i.test(userAgent)) return "TABLET"
  if (/mobi|iphone|android/i.test(userAgent)) return "MOBILE"
  return "DESKTOP"
}

function cleanString(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.slice(0, maxLength)
}

function galleryIdFromPath(path: string) {
  const match = path.match(/^\/g\/([^/?#]+)/)
  return match?.[1] ?? null
}

function normalizedHost(request: NextRequest) {
  const rawHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
    || request.headers.get("host")?.trim()
    || ""
  return rawHost.toLowerCase().replace(/:\d+$/, "").replace(/^www\./, "").slice(0, 253) || null
}

function siteSlugFromPath(path: string) {
  const match = path.match(/^\/site\/([^/?#]+)/)
  if (!match?.[1]) return null
  try {
    return decodeURIComponent(match[1]).trim().toLowerCase().slice(0, 120)
  } catch {
    return null
  }
}

async function resolveSiteAttribution(path: string, host: string | null) {
  const prisma = getPrismaClient()
  const appHosts = new Set([
    "photoview.io",
    "localhost",
    process.env.NEXT_PUBLIC_APP_URL?.replace(/^https?:\/\//, "").replace(/\/.*/, "").replace(/^www\./, "").toLowerCase(),
  ].filter((value): value is string => Boolean(value)))

  if (host && !appHosts.has(host)) {
    const website = await prisma.website.findFirst({
      select: { id: true, workspaceId: true },
      where: { customDomain: host, deletedAt: null },
    })
    if (website) return { websiteId: website.id, workspaceId: website.workspaceId }

    const workspace = await prisma.workspace.findFirst({
      select: { id: true },
      where: { customDomain: host },
    })
    if (workspace) return { websiteId: null, workspaceId: workspace.id }
  }

  const siteSlug = siteSlugFromPath(path)
  if (!siteSlug) return { websiteId: null, workspaceId: null }

  const website = await prisma.website.findFirst({
    select: { id: true, workspaceId: true },
    where: { subdomain: siteSlug, deletedAt: null },
  })
  if (website) return { websiteId: website.id, workspaceId: website.workspaceId }

  const workspace = await prisma.workspace.findFirst({
    select: { id: true },
    where: { OR: [{ slug: siteSlug }, { websiteSubdomain: siteSlug }] },
  })
  if (!workspace) return { websiteId: null, workspaceId: null }

  const primaryWebsite = await prisma.website.findFirst({
    orderBy: { createdAt: "asc" },
    select: { id: true },
    where: { deletedAt: null, workspaceId: workspace.id, OR: [{ isPrimary: true }, { subdomain: siteSlug }] },
  })
  return { websiteId: primaryWebsite?.id ?? null, workspaceId: workspace.id }
}

function cleanMetadata(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined
  const entries = Object.entries(value).slice(0, 20)
  const clean: Record<string, string | number | boolean | null> = {}
  for (const [rawKey, rawValue] of entries) {
    const key = rawKey.trim().slice(0, 80)
    if (!key) continue
    if (typeof rawValue === "string") clean[key] = rawValue.slice(0, 500)
    else if (typeof rawValue === "number" && Number.isFinite(rawValue)) clean[key] = rawValue
    else if (typeof rawValue === "boolean" || rawValue === null) clean[key] = rawValue
  }
  return Object.keys(clean).length > 0 ? clean : undefined
}

function anonymizedIp(request: NextRequest) {
  const rawIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim()
  const secret = process.env.AUTH_SECRET || process.env.CRON_SECRET
  if (!rawIp || !secret) return null
  return createHmac("sha256", secret).update(rawIp).digest("hex").slice(0, 32)
}

export async function POST(request: NextRequest) {
  const limit = await checkRequestRateLimit(`analytics:${requestClientKey(request)}`, 180, 60 * 1000)
  if (!limit.allowed) return NextResponse.json({ ok: true, skipped: true }, { status: 202 })

  let payload: Record<string, unknown>

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  const eventType = cleanString(payload.eventType, 40) ?? "PAGE_VIEW"
  const path = cleanString(payload.path, 300)

  if (!path || !path.startsWith("/") || /[\r\n]/.test(path)) {
    return NextResponse.json({ ok: true, skipped: true })
  }

  const isPassivePageEvent = eventType === "PAGE_VIEW" || eventType === "PAGE_EXIT"
  if (isPassivePageEvent && ignoredPathPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return NextResponse.json({ ok: true, skipped: true })
  }

  if (!allowedEventTypes.has(eventType)) {
    return NextResponse.json({ error: "Unsupported event" }, { status: 400 })
  }

  const userAgent = request.headers.get("user-agent") ?? ""
  const host = normalizedHost(request)
  const durationMs = typeof payload.durationMs === "number" && Number.isFinite(payload.durationMs)
    ? Math.max(0, Math.min(24 * 60 * 60 * 1000, Math.round(payload.durationMs)))
    : null

  let rowId = ""
  let attributedToSubscriber = true
  try {
    const prisma = getPrismaClient()
    const attribution = await resolveSiteAttribution(path, host)
    attributedToSubscriber = Boolean(attribution.websiteId || attribution.workspaceId)
    const saved = await prisma.analyticsEvent.create({
      select: { id: true },
      data: {
        deviceType: deviceTypeFromUserAgent(userAgent),
        durationMs,
        eventType,
        galleryId: galleryIdFromPath(path),
        host,
        ipAddress: anonymizedIp(request),
        metadata: cleanMetadata(payload.metadata),
        path,
        referrer: cleanString(payload.referrer, 500),
        sessionId: cleanString(payload.sessionId, 120),
        title: cleanString(payload.title, 200),
        userAgent: cleanString(userAgent, 500),
        visitorId: cleanString(payload.visitorId, 120),
        websiteId: attribution.websiteId,
        workspaceId: attribution.workspaceId,
      },
    })
    rowId = saved.id
  } catch (error) {
    console.error("Analytics event write failed", error)
    return NextResponse.json({ ok: false }, { status: 202 })
  }

  const response = NextResponse.json({ ok: true })
  if (!attributedToSubscriber) {
    try {
      reportMarketingView(request, payload, response, rowId)
    } catch {
      // Optional analytics must never change the existing response.
    }
  }
  return response
}

export async function DELETE(request: NextRequest) {
  return revokeSource(request)
}
