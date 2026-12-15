import "server-only"

import { getPrismaClient } from "@/lib/db"
import { replaceBreakdownMetric } from "@/lib/admin-platform-analytics-ranges"
import { isAnalyticsEligibleAccount } from "@/lib/admin-platform-analytics-scope"

export type AnalyticsRangeDays = 7 | 30 | 90
export type AnalyticsBreakdownRange = AnalyticsRangeDays | "all"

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

export type AnalyticsBreakdownRanges = Record<AnalyticsBreakdownRange, AnalyticsBreakdownRow[]>

export type AnalyticsWebsiteRow = {
  averageDurationMs: number
  bounceRate: number
  domain: string
  id: string
  lastVisitAt: string | null
  name: string
  owner: string
  pageViews: number
  pageViews7Days: number
  pageViews30Days: number
  pageViews90Days: number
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
  conversionRowsByRange: AnalyticsBreakdownRanges
  deviceRows: AnalyticsBreakdownRow[]
  estimatedMrrCents: number
  estimatedMrrTrend: AnalyticsMetricPoint[]
  liveSubscribers: number
  pageViews: number
  paidActivationTrend: AnalyticsMetricPoint[]
  rangeDays: AnalyticsRangeDays
  graphRangeDays: AnalyticsRangeDays
  referrerRows: AnalyticsBreakdownRow[]
  referrerRowsByRange: AnalyticsBreakdownRanges
  sessions: number
  signupTrend: AnalyticsMetricPoint[]
  sitesBuiltTrend: AnalyticsMetricPoint[]
  sitesPublishedTrend: AnalyticsMetricPoint[]
  topPageRows: AnalyticsBreakdownRow[]
  topPageRowsByRange: AnalyticsBreakdownRanges
  totalStorageGb: number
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
type BreakdownRangeQueryRow = {
  label: string
  value7: bigint | number
  value30: bigint | number
  value90: bigint | number
  valueAll: bigint | number
}
type TrendQueryRow = { date: Date | string; pageViews: bigint | number; visitors: bigint | number }
type MetricQueryRow = { date: Date | string; value: bigint | number }
type WebsiteQueryRow = {
  averageDurationMs: number | null
  bounceSessions: bigint | number
  lastVisitAt: Date | null
  pageViews: bigint | number
  pageViews7Days: bigint | number
  pageViews30Days: bigint | number
  pageViews90Days: bigint | number
  sessions: bigint | number
  visitors: bigint | number
  websiteId: string
}

function numberValue(value: bigint | number | null | undefined) {
  if (typeof value === "bigint") return Number(value)
  return value ?? 0
}

function breakdownRanges(rows: BreakdownRangeQueryRow[]): AnalyticsBreakdownRanges {
  const values = (key: keyof Omit<BreakdownRangeQueryRow, "label">) => rows
    .map((row) => ({ label: row.label, value: numberValue(row[key]) }))
    .filter((row) => row.value > 0)
    .sort((left, right) => right.value - left.value)
  return {
    7: values("value7"),
    30: values("value30"),
    90: values("value90"),
    all: values("valueAll"),
  }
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

export async function getPlatformAnalytics(rangeDays: AnalyticsRangeDays, graphRangeDays: AnalyticsRangeDays = 90): Promise<PlatformAnalyticsData> {
  const prisma = getPrismaClient()
  const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000)
  const graphSince = new Date(Date.now() - graphRangeDays * 24 * 60 * 60 * 1000)
  const since7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const since30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const since90Days = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)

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
          accessDisabledAt: true,
          deletionScheduledAt: true,
          members: {
            orderBy: { createdAt: "asc" },
            select: { role: true, user: { select: { email: true, name: true } } },
          },
          name: true,
          slug: true,
          subscription: { select: { cancelAtPeriodEnd: true, status: true } },
        },
      },
    },
    where: {
      deletedAt: null,
      status: { not: "DELETED" },
      workspace: {
        accessDisabledAt: null,
        deletionScheduledAt: null,
        subscription: {
          cancelAtPeriodEnd: false,
          status: { in: ["ACTIVE", "TRIALING"] },
        },
      },
    },
  })
  const eligibleWebsites = websites.filter((website) => isAnalyticsEligibleAccount(website.workspace))

  const [
    pageViewRows,
    sessionRows,
    visitorRows,
    durationRows,
    bounceRows,
    trendRows,
    deviceRows,
    browserRows,
    referrerRangeRows,
    topPageRangeRows,
    conversionRangeRows,
    sitePublishedOutcomeRows,
    totalStorageRows,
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
      WHERE "createdAt" >= ${graphSince} AND "eventType" = 'PAGE_VIEW'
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
    prisma.$queryRaw<BreakdownRangeQueryRow[]>`
      SELECT CASE
        WHEN "referrer" IS NULL OR "referrer" = '' THEN 'Direct / unknown'
        ELSE REGEXP_REPLACE(REGEXP_REPLACE("referrer", '^https?://', ''), '/.*$', '')
      END AS label,
        COUNT(*) FILTER (WHERE "createdAt" >= ${since7Days})::bigint AS "value7",
        COUNT(*) FILTER (WHERE "createdAt" >= ${since30Days})::bigint AS "value30",
        COUNT(*) FILTER (WHERE "createdAt" >= ${since90Days})::bigint AS "value90",
        COUNT(*)::bigint AS "valueAll"
      FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW'
      GROUP BY label ORDER BY "valueAll" DESC
    `,
    prisma.$queryRaw<BreakdownRangeQueryRow[]>`
      SELECT path AS label,
        COUNT(*) FILTER (WHERE "createdAt" >= ${since7Days})::bigint AS "value7",
        COUNT(*) FILTER (WHERE "createdAt" >= ${since30Days})::bigint AS "value30",
        COUNT(*) FILTER (WHERE "createdAt" >= ${since90Days})::bigint AS "value90",
        COUNT(*)::bigint AS "valueAll"
      FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW'
      GROUP BY path ORDER BY "valueAll" DESC
    `,
    prisma.$queryRaw<BreakdownRangeQueryRow[]>`
      SELECT "eventType" AS label,
        COUNT(*) FILTER (WHERE "createdAt" >= ${since7Days})::bigint AS "value7",
        COUNT(*) FILTER (WHERE "createdAt" >= ${since30Days})::bigint AS "value30",
        COUNT(*) FILTER (WHERE "createdAt" >= ${since90Days})::bigint AS "value90",
        COUNT(*)::bigint AS "valueAll"
      FROM "AnalyticsEvent"
      WHERE "eventType" IN (
        'SIGNUP_CLICK', 'PRICING_CLICK', 'CHECKOUT_START', 'COUPON_APPLY',
        'LEAD_CAPTURE', 'TRIAL_STARTED', 'SITE_PUBLISHED', 'PAID_CONVERSION',
        'SHARE_CLICK', 'DOWNLOAD_CLICK'
      )
      GROUP BY "eventType" ORDER BY "valueAll" DESC
    `,
    prisma.$queryRaw<Array<{ value7: bigint | number; value30: bigint | number; value90: bigint | number; valueAll: bigint | number }>>`
      SELECT
        COUNT(*) FILTER (WHERE w."activatedAt" >= ${since7Days})::bigint AS "value7",
        COUNT(*) FILTER (WHERE w."activatedAt" >= ${since30Days})::bigint AS "value30",
        COUNT(*) FILTER (WHERE w."activatedAt" >= ${since90Days})::bigint AS "value90",
        COUNT(*)::bigint AS "valueAll"
      FROM "Website" w
      JOIN "Workspace" ws ON ws.id = w."workspaceId"
      JOIN "Subscription" s ON s."workspaceId" = ws.id
      WHERE w."deletedAt" IS NULL AND w."activatedAt" IS NOT NULL AND w.status <> 'DELETED'
        AND ws."accessDisabledAt" IS NULL AND ws."deletionScheduledAt" IS NULL
        AND s.status IN ('ACTIVE', 'TRIALING') AND s."cancelAtPeriodEnd" = false
    `,
    prisma.$queryRaw<AverageRow[]>`
      SELECT COALESCE(SUM("bytes" + "displayBytes" + "thumbnailBytes"), 0)::float / 1073741824.0 AS value
      FROM "Photo"
    `,
    prisma.$queryRaw<CountRow[]>`
      SELECT COUNT(*)::bigint AS count
      FROM "Subscription" s
      JOIN "Workspace" ws ON ws.id = s."workspaceId"
      WHERE s.status IN ('ACTIVE', 'TRIALING')
        AND s."cancelAtPeriodEnd" = false
        AND ws."accessDisabledAt" IS NULL
        AND ws."deletionScheduledAt" IS NULL
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "TrialSignup" WHERE "createdAt" >= ${graphSince}
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "Subscription" WHERE "createdAt" >= ${graphSince} AND status = 'ACTIVE'
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date,
        (SUM(GREATEST("bytesDelta", 0))::float8 / 1073741824.0) AS value
      FROM "StorageUsageEvent"
      WHERE "createdAt" >= ${graphSince} AND type IN ('ORIGINAL_UPLOADED', 'IMPORTED')
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', w."createdAt") AS date, COUNT(*)::bigint AS value
      FROM "Website" w
      JOIN "Workspace" ws ON ws.id = w."workspaceId"
      JOIN "Subscription" s ON s."workspaceId" = ws.id
      WHERE w."createdAt" >= ${graphSince}
        AND w."deletedAt" IS NULL AND w.status <> 'DELETED'
        AND ws."accessDisabledAt" IS NULL AND ws."deletionScheduledAt" IS NULL
        AND s.status IN ('ACTIVE', 'TRIALING') AND s."cancelAtPeriodEnd" = false
      GROUP BY DATE_TRUNC('day', w."createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', w."activatedAt") AS date, COUNT(*)::bigint AS value
      FROM "Website" w
      JOIN "Workspace" ws ON ws.id = w."workspaceId"
      JOIN "Subscription" s ON s."workspaceId" = ws.id
      WHERE w."activatedAt" >= ${graphSince}
        AND w."deletedAt" IS NULL AND w.status <> 'DELETED'
        AND ws."accessDisabledAt" IS NULL AND ws."deletionScheduledAt" IS NULL
        AND s.status IN ('ACTIVE', 'TRIALING') AND s."cancelAtPeriodEnd" = false
      GROUP BY DATE_TRUNC('day', w."activatedAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS date, COUNT(*)::bigint AS value
      FROM "CancellationSurvey" WHERE "createdAt" >= ${graphSince}
      GROUP BY DATE_TRUNC('day', "createdAt") ORDER BY date ASC
    `,
    prisma.$queryRaw<AverageRow[]>`
      SELECT COALESCE(SUM(
        CASE WHEN s."billingCycle" = 'ANNUAL' AND p."annualPriceCents" IS NOT NULL
          THEN p."annualPriceCents" / 12.0 ELSE p."monthlyPriceCents" END
      ), 0)::float AS value
      FROM "Subscription" s
      JOIN "Plan" p ON p.id = s."planId"
      JOIN "Workspace" ws ON ws.id = s."workspaceId"
      WHERE s.status = 'ACTIVE' AND s."cancelAtPeriodEnd" = false AND s."createdAt" < ${graphSince}
        AND ws."accessDisabledAt" IS NULL AND ws."deletionScheduledAt" IS NULL
    `,
    prisma.$queryRaw<MetricQueryRow[]>`
      SELECT DATE_TRUNC('day', s."createdAt") AS date,
        SUM(CASE WHEN s."billingCycle" = 'ANNUAL' AND p."annualPriceCents" IS NOT NULL
          THEN p."annualPriceCents" / 12.0 ELSE p."monthlyPriceCents" END)::float AS value
      FROM "Subscription" s
      JOIN "Plan" p ON p.id = s."planId"
      JOIN "Workspace" ws ON ws.id = s."workspaceId"
      WHERE s.status = 'ACTIVE' AND s."cancelAtPeriodEnd" = false AND s."createdAt" >= ${graphSince}
        AND ws."accessDisabledAt" IS NULL AND ws."deletionScheduledAt" IS NULL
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
        WHERE ae."createdAt" >= ${since90Days}
      ), page_sessions AS (
        SELECT "resolvedWebsiteId", "sessionId", COUNT(*) AS views
        FROM resolved_events
        WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_VIEW' AND "resolvedWebsiteId" IS NOT NULL AND "sessionId" IS NOT NULL
        GROUP BY "resolvedWebsiteId", "sessionId"
      ), durations AS (
        SELECT "resolvedWebsiteId", AVG("durationMs")::float AS duration
        FROM resolved_events
        WHERE "createdAt" >= ${since} AND "eventType" = 'PAGE_EXIT' AND "resolvedWebsiteId" IS NOT NULL AND "durationMs" IS NOT NULL
        GROUP BY "resolvedWebsiteId"
      )
      SELECT re."resolvedWebsiteId" AS "websiteId",
        COUNT(*) FILTER (WHERE re."createdAt" >= ${since} AND re."eventType" = 'PAGE_VIEW')::bigint AS "pageViews",
        COUNT(*) FILTER (WHERE re."createdAt" >= ${since7Days} AND re."eventType" = 'PAGE_VIEW')::bigint AS "pageViews7Days",
        COUNT(*) FILTER (WHERE re."createdAt" >= ${since30Days} AND re."eventType" = 'PAGE_VIEW')::bigint AS "pageViews30Days",
        COUNT(*) FILTER (WHERE re."createdAt" >= ${since90Days} AND re."eventType" = 'PAGE_VIEW')::bigint AS "pageViews90Days",
        COUNT(DISTINCT re."sessionId") FILTER (WHERE re."createdAt" >= ${since} AND re."eventType" = 'PAGE_VIEW')::bigint AS sessions,
        COUNT(DISTINCT re."visitorId") FILTER (WHERE re."createdAt" >= ${since} AND re."eventType" = 'PAGE_VIEW')::bigint AS visitors,
        MAX(re."createdAt") FILTER (WHERE re."createdAt" >= ${since} AND re."eventType" = 'PAGE_VIEW') AS "lastVisitAt",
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
  const trend = emptyTrend(graphRangeDays).map((point) => {
    const stored = trendMap.get(point.date)
    return stored ? {
      date: point.date,
      pageViews: numberValue(stored.pageViews),
      visitors: numberValue(stored.visitors),
    } : point
  })
  const sessions = numberValue(sessionRows[0]?.count)
  const bounceSessions = numberValue(bounceRows[0]?.count)
  const estimatedMrrTrend = fillMetricTrend(graphRangeDays, mrrAdditionRows, true, Math.round(openingMrrRows[0]?.value ?? 0))
  const uploadTrend = fillMetricTrend(graphRangeDays, uploadTrendRows)
  const referrerRowsByRange = breakdownRanges(referrerRangeRows)
  const topPageRowsByRange = breakdownRanges(topPageRangeRows)
  const rawConversionRowsByRange = breakdownRanges(conversionRangeRows)
  const canonicalPublished = sitePublishedOutcomeRows[0]
  const conversionRowsByRange = replaceBreakdownMetric(rawConversionRowsByRange, "SITE_PUBLISHED", {
    7: numberValue(canonicalPublished?.value7),
    30: numberValue(canonicalPublished?.value30),
    90: numberValue(canonicalPublished?.value90),
    all: numberValue(canonicalPublished?.valueAll),
  })

  return {
    activeWebsites: eligibleWebsites.filter((website) => website.status === "ACTIVE").length,
    averageDurationMs: Math.round(durationRows[0]?.value ?? 0),
    bounceRate: sessions > 0 ? Math.round((bounceSessions / sessions) * 1000) / 10 : 0,
    browserRows: browserRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    cancellationTrend: fillMetricTrend(graphRangeDays, cancellationTrendRows),
    conversionRows: conversionRowsByRange[rangeDays],
    conversionRowsByRange,
    deviceRows: deviceRows.map((row) => ({ label: row.label, value: numberValue(row.value) })),
    estimatedMrrCents: Math.round(estimatedMrrTrend.at(-1)?.value ?? 0),
    estimatedMrrTrend,
    graphRangeDays,
    liveSubscribers: numberValue(liveSubscriberRows[0]?.count),
    pageViews: numberValue(pageViewRows[0]?.count),
    paidActivationTrend: fillMetricTrend(graphRangeDays, paidActivationTrendRows),
    rangeDays,
    referrerRows: referrerRowsByRange[rangeDays].slice(0, 8),
    referrerRowsByRange,
    sessions,
    signupTrend: fillMetricTrend(graphRangeDays, signupTrendRows),
    sitesBuiltTrend: fillMetricTrend(graphRangeDays, sitesBuiltTrendRows),
    sitesPublishedTrend: fillMetricTrend(graphRangeDays, sitesPublishedTrendRows),
    topPageRows: topPageRowsByRange[rangeDays].slice(0, 10),
    topPageRowsByRange,
    totalStorageGb: Math.round((totalStorageRows[0]?.value ?? 0) * 100) / 100,
    trend,
    unattributedPageViews,
    uniqueVisitors: numberValue(visitorRows[0]?.count),
    uploadGb: Math.round(uploadTrend.reduce((sum, point) => sum + point.value, 0) * 100) / 100,
    uploadTrend,
    websiteRows: eligibleWebsites.map((website) => {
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
        pageViews7Days: numberValue(metrics?.pageViews7Days),
        pageViews30Days: numberValue(metrics?.pageViews30Days),
        pageViews90Days: numberValue(metrics?.pageViews90Days),
        publishedAt: website.publishedAt?.toISOString() ?? null,
        sessions: websiteSessions,
        status: website.status,
        visitors: numberValue(metrics?.visitors),
        workspace: website.workspace.name,
      }
    }),
  }
}
