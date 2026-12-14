import "server-only"

import { getPrismaClient } from "@/lib/db"

export type AnalyticsRangeDays = 7 | 30 | 90

export type AnalyticsTrendPoint = {
  date: string
  pageViews: number
  visitors: number
}

export type AnalyticsMetricPoint = {
  date: string
  value: number
}

export type AnalyticsBreakdownRow = {
  label: string
  value: number
}

export type AnalyticsWebsiteRow = {
  averageDurationMs: number
  bounceRate: number
  domain: string
  id: string
  lastVisitAt: string | null
  name: string
  owner: string
  pageViews: number
  publishedAt: string | null
  sessions: number
  status: string
  visitors: number
  workspace: string
}

export type PlatformAnalyticsData = {
  activeWebsites: number
  averageDurationMs: number
  bounceRate: number
  browserRows: AnalyticsBreakdownRow[]
  cancellationTrend: AnalyticsMetricPoint[]
  conversionRows: AnalyticsBreakdownRow[]
  deviceRows: AnalyticsBreakdownRow[]
  estimatedMrrCents: number
  estimatedMrrTrend: AnalyticsMetricPoint[]
  liveSubscribers: number
  pageViews: number
  paidActivationTrend: AnalyticsMetricPoint[]
  rangeDays: AnalyticsRangeDays
  referrerRows: AnalyticsBreakdownRow[]
  sessions: number
  signupTrend: AnalyticsMetricPoint[]
  sitesBuiltTrend: AnalyticsMetricPoint[]
  sitesPublishedTrend: AnalyticsMetricPoint[]
  topPageRows: AnalyticsBreakdownRow[]
  trend: AnalyticsTrendPoint[]
  uniqueVisitors: number
  unattributedPageViews: number
  uploadGb: number
  uploadTrend: AnalyticsMetricPoint[]
  websiteRows: AnalyticsWebsiteRow[]
}

type CountRow = { count: bigint | number }
type AverageRow = { value: number | null }
type BreakdownQueryRow = { label: string; value: bigint | number }
type TrendQueryRow = { date: Date | string; pageViews: bigint | number; visitors: bigint | number }
type MetricQueryRow = { date: Date | string; value: bigint | number }
type WebsiteQueryRow = {
  averageDurationMs: number | null
  bounceSessions: bigint | number
  lastVisitAt: Date | null
  pageViews: bigint | number
  sessions: bigint | number
  visitors: bigint | number
  websiteId: string
}

function numberValue(value: bigint | number | null | undefined) {
  if (typeof value === "bigint") return Number(value)
  return value ?? 0
}

function isoDate(value: Date | string) {
  return (value instanceof Date ? value : new Date(value)).toISOString().slice(0, 10)
}

function emptyTrend(days: number) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date()
    date.setUTCHours(0, 0, 0, 0)
    date.setUTCDate(date.getUTCDate() - (days - index - 1))
    return { date: date.toISOString().slice(0, 10), pageViews: 0, visitors: 0 }
  })
}

function fillMetricTrend(days: number, rows: MetricQueryRow[], cumulative = false, startingValue = 0) {
  const rowMap = new Map(rows.map((row) => [isoDate(row.date), numberValue(row.value)]))
  let runningValue = startingValue
  return emptyTrend(days).map((point) => {
    const value = rowMap.get(point.date) ?? 0
    if (cumulative) runningValue += value
    return { date: point.date, value: cumulative ? runningValue : value }
  })
}

export async function getPlatformAnalytics(rangeDays: AnalyticsRangeDays): Promise<PlatformAnalyticsData> {
  const prisma = getPrismaClient()
  const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000)

  const websites = await prisma.website.findMany({
    orderBy: [{ status: "asc" }, { publishedAt: "desc" }],
    select: {
      customDomain: true,
      id: true,
      name: true,
      publishedAt: true,
      status: true,
      subdomain: true,
      workspace: {
        select: {
          members: {
            orderBy: { createdAt: "asc" },
            select: { role: true, user: { select: { email: true, name: true } } },
          },
          name: true,
          slug: true,
          subscription: { select: { status: true } },
        },
      },
    },
    where: { deletedAt: null },
  })

  const [
    pageViewRows,
    sessionRows,
    visitorRows,
    durationRows,
    bounceRows,
    trendRows,
    deviceRows,
    browserRows,
    referrerRows,
    topPageRows,
    conversionRows,
    liveSubscriberRows,
    signupTrendRows,
    paidActivationTrendRows,
    uploadTrendRows,
    sitesBuiltTrendRows,
    sitesPublishedTrendRows,
    cancellationTrendRows,
    openingMrrRows,
    mrrAdditionRows,
  ] = await Promise.all([
    prisma.$queryRaw<CountRow[]>`SELECT COUNT(*)::bigint AS count FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'`,
    prisma.$queryRaw<CountRow[]>`SELECT COUNT(DISTINCT "sessionId")::bigint AS count FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'`,
    prisma.$queryRaw<CountRow[]>`SELECT COUNT(DISTINCT "visitorId")::bigint AS count FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'`,
    prisma.$queryRaw<AverageRow[]>`SELECT AVG("durationMs")::float AS value FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_EXIT' AND "durationMs" IS NOT NULL`,
    prisma.$queryRaw<CountRow[]>`
      SELECT COUNT(*)::bigint AS count FROM (
        SELECT "sessionId" FROM "AnalyticsEvent"
        WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW' AND "sessionId" IS NOT NULL
        GROUP BY "sessionId" HAVING COUNT(*) = 1
      ) bounces
    `,
    prisma.$queryRaw<TrendQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date,
        COUNT(*)::bigint AS "pageViews",
        COUNT(DISTINCT "visitorId")::bigint AS visitors
      FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<BreakdownQueryRow[]>`
      SELECT COALESCE(NULLIF("deviceType", ''), 'Unknown') AS label, COUNT(*)::bigint AS value
      FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'
      GROUP BY label ORDER BY value DESC
    `,
    prisma.$queryRaw<BreakdownQueryRow[]>`
      SELECT CASE
        WHEN "userAgent" ILIKE '%Edg/%' THEN 'Edge'
        WHEN "userAgent" ILIKE '%OPR/%' OR "userAgent" ILIKE '%Opera%' THEN 'Opera'
        WHEN "userAgent" ILIKE '%Chrome/%' THEN 'Chrome'
        WHEN "userAgent" ILIKE '%Safari/%' THEN 'Safari'
        WHEN "userAgent" ILIKE '%Firefox/%' THEN 'Firefox'
        ELSE 'Other'
      END AS label, COUNT(*)::bigint AS value
      FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'
      GROUP BY label ORDER BY value DESC
    `,
    prisma.$queryRaw<BreakdownQueryRow[]>`
      SELECT CASE
        WHEN "referrer" IS NULL OR "referrer" = '' THEN 'Direct / unknown'
        ELSE REGEXP_REPLACE(REGEXP_REPLACE("referrer", '^https?://', ''), '/.*$', '')
      END AS label, COUNT(*)::bigint AS value
      FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'
      GROUP BY label ORDER BY value DESC LIMIT 8
    `,
    prisma.$queryRaw<BreakdownQueryRow[]>`
      SELECT path AS label, COUNT(*)::bigint AS value
      FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW'
      GROUP BY path ORDER BY value DESC LIMIT 10
    `,
    prisma.$queryRaw<BreakdownQueryRow[]>`
      SELECT "eventType" AS label, COUNT(*)::bigint AS value
      FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${since} AND "eventType" IN (
        'SIGNUP_CLICK', 'PRICING_CLICK', 'CHECKOUT_START', 'COUPON_APPLY',
        'LEAD_CAPTURE', 'TRIAL_STARTED', 'SITE_PUBLISHED', 'PAID_CONVERSION',
        'SHARE_CLICK', 'DOWNLOAD_CLICK'
      )
      GROUP BY "eventType" ORDER BY value DESC
    `,
    prisma.$queryRaw<CountRow[]>`
      SELECT COUNT(*)::bigint AS count FROM "Subscription"
      WHERE status IN ('ACTIVE', 'TRIALING')
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "TrialSignup" WHERE "createdAt" >= ${since}
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "Subscription" WHERE "createdAt" >= ${since} AND status = 'ACTIVE'
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date,
        (SUM(GREATEST("bytesDelta", 0))::float8 / 1073741824.0) AS value
      FROM "StorageUsageEvent"
      WHERE "createdAt" >= ${since} AND type IN ('ORIGINAL_UPLOADED', 'IMPORTED')
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "Website" WHERE "createdAt" >= ${since} AND "deletedAt" IS NULL
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "publishedAt") AS date, COUNT(*)::bigint AS value
      FROM "Website" WHERE "publishedAt" >= ${since} AND "deletedAt" IS NULL
      GROUP BY DATE_TRUNC('day', "publishedAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "CancellationSurvey" WHERE "createdAt" >= ${since}
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<AverageRow[]>`
      SELECT COALESCE(SUM(
        CASE WHEN s."billingCycle" = 'ANNUAL' AND p."annualPriceCents" IS NOT NULL
          THEN p."annualPriceCents" / 12.0 ELSE p."monthlyPriceCents" END
      ), 0)::float AS value
      FROM "Subscription" s JOIN "Plan" p ON p.id = s."planId"
      WHERE s.status = 'ACTIVE' AND s."createdAt" < ${since}
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', s."createdAt") AS date,
        SUM(CASE WHEN s."billingCycle" = 'ANNUAL' AND p."annualPriceCents" IS NOT NULL
          THEN p."annualPriceCents" / 12.0 ELSE p."monthlyPriceCents" END)::float AS value
      FROM "Subscription" s JOIN "Plan" p ON p.id = s."planId"
      WHERE s.status = 'ACTIVE' AND s."createdAt" >= ${since}
      GROUP BY DATE_TRUNC('day', s."createdAt") ORDER BY date ASC
    `,
  ])

  let websiteMetricRows: WebsiteQueryRow[] = []
  let unattributedPageViews = 0
  try {
    websiteMetricRows = await prisma.$queryRaw<WebsiteQueryRow[]>`
      WITH resolved_events AS (
        SELECT ae.*,
          COALESCE(ae."websiteId", path_site.id, domain_site.id) AS "resolvedWebsiteId"
        FROM "AnalyticsEvent" ae
        LEFT JOIN "Website" path_site ON ae."websiteId" IS NULL
          AND path_site."deletedAt" IS NULL
          AND path_site.subdomain IS NOT NULL
          AND ae.path LIKE '/site/' || path_site.subdomain || '%'
        LEFT JOIN "Website" domain_site ON ae."websiteId" IS NULL
          AND ae.host IS NOT NULL
          AND domain_site."deletedAt" IS NULL
          AND domain_site."customDomain" = ae.host
        WHERE ae."createdAt" >= ${since}
      ), page_sessions AS (
        SELECT "resolvedWebsiteId", "sessionId", COUNT(*) AS views
        FROM resolved_events
        WHERE "eventType" = 'PAGE_VIEW' AND "resolvedWebsiteId" IS NOT NULL AND "sessionId" IS NOT NULL
        GROUP BY "resolvedWebsiteId", "sessionId"
      ), durations AS (
        SELECT "resolvedWebsiteId", AVG("durationMs")::float AS duration
        FROM resolved_events
        WHERE "eventType" = 'PAGE_EXIT' AND "resolvedWebsiteId" IS NOT NULL AND "durationMs" IS NOT NULL
        GROUP BY "resolvedWebsiteId"
      )
      SELECT re."resolvedWebsiteId" AS "websiteId",
        COUNT(*) FILTER (WHERE re."eventType" = 'PAGE_VIEW')::bigint AS "pageViews",
        COUNT(DISTINCT re."sessionId") FILTER (WHERE re."eventType" = 'PAGE_VIEW')::bigint AS sessions,
        COUNT(DISTINCT re."visitorId") FILTER (WHERE re."eventType" = 'PAGE_VIEW')::bigint AS visitors,
        MAX(re."createdAt") FILTER (WHERE re."eventType" = 'PAGE_VIEW') AS "lastVisitAt",
        COALESCE(MAX(d.duration), 0)::float AS "averageDurationMs",
        COALESCE((SELECT COUNT(*) FROM page_sessions ps WHERE ps."resolvedWebsiteId" = re."resolvedWebsiteId" AND ps.views = 1), 0)::bigint AS "bounceSessions"
      FROM resolved_events re
      LEFT JOIN durations d ON d."resolvedWebsiteId" = re."resolvedWebsiteId"
      WHERE re."resolvedWebsiteId" IS NOT NULL
      GROUP BY re."resolvedWebsiteId"
    `
    const attributed = websiteMetricRows.reduce((sum, row) => sum + numberValue(row.pageViews), 0)
    unattributedPageViews = Math.max(0, numberValue(pageViewRows[0]?.count) - attributed)
  } catch {
    // The preview can render against the pre-migration schema. Website attribution
    // begins automatically once the additive analytics migration is deployed.
    websiteMetricRows = []
    unattributedPageViews = numberValue(pageViewRows[0]?.count)
  }

  const metricsByWebsite = new Map(websiteMetricRows.map((row) => [row.websiteId, row]))
  const trendMap = new Map(trendRows.map((row) => [isoDate(row.date), row]))
  const trend = emptyTrend(rangeDays).map((point) => {
    const stored = trendMap.get(point.date)
    return stored ? {
      date: point.date,
      pageViews: numberValue(stored.pageViews),
      visitors: numberValue(stored.visitors),
    } : point
  })
  const sessions = numberValue(sessionRows[0]?.count)
  const bounceSessions = numberValue(bounceRows[0]?.count)
  const estimatedMrrTrend = fillMetricTrend(rangeDays, mrrAdditionRows, true, Math.round(openingMrrRows[0]?.value ?? 0))
  const uploadTrend = fillMetricTrend(rangeDays, uploadTrendRows)

  return {
    activeWebsites: websites.filter((website) => website.status === "ACTIVE").length,
    averageDurationMs: Math.round(durationRows[0]?.value ?? 0),
    bounceRate: sessions > 0 ? Math.round((bounceSessions / sessions) * 1000) / 10 : 0,
    browserRows: browserRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    cancellationTrend: fillMetricTrend(rangeDays, cancellationTrendRows),
    conversionRows: conversionRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    deviceRows: deviceRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    estimatedMrrCents: Math.round(estimatedMrrTrend.at(-1)?.value ?? 0),
    estimatedMrrTrend,
    liveSubscribers: numberValue(liveSubscriberRows[0]?.count),
    pageViews: numberValue(pageViewRows[0]?.count),
    paidActivationTrend: fillMetricTrend(rangeDays, paidActivationTrendRows),
    rangeDays,
    referrerRows: referrerRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    sessions,
    signupTrend: fillMetricTrend(rangeDays, signupTrendRows),
    sitesBuiltTrend: fillMetricTrend(rangeDays, sitesBuiltTrendRows),
    sitesPublishedTrend: fillMetricTrend(rangeDays, sitesPublishedTrendRows),
    topPageRows: topPageRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    trend,
    unattributedPageViews,
    uniqueVisitors: numberValue(visitorRows[0]?.count),
    uploadGb: Math.round(uploadTrend.reduce((sum, point) => sum + point.value, 0) * 100) / 100,
    uploadTrend,
    websiteRows: websites.map((website) => {
      const metrics = metricsByWebsite.get(website.id)
      const websiteSessions = numberValue(metrics?.sessions)
      const ownerMembership = website.workspace.members.find((member) => member.role === "OWNER") ?? website.workspace.members[0]
      return {
        averageDurationMs: Math.round(metrics?.averageDurationMs ?? 0),
        bounceRate: websiteSessions > 0 ? Math.round((numberValue(metrics?.bounceSessions) / websiteSessions) * 1000) / 10 : 0,
        domain: website.customDomain || (website.subdomain ? `${website.subdomain}.photoview.io` : "Not published"),
        id: website.id,
        lastVisitAt: metrics?.lastVisitAt?.toISOString() ?? null,
        name: website.name,
        owner: ownerMembership?.user.name || ownerMembership?.user.email || "Unknown owner",
        pageViews: numberValue(metrics?.pageViews),
        publishedAt: website.publishedAt?.toISOString() ?? null,
        sessions: websiteSessions,
        status: website.status,
        visitors: numberValue(metrics?.visitors),
        workspace: website.workspace.name,
      }
    }),
  }
}
