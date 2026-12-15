import type { AnalyticsRangeDays, AnalyticsWebsiteRow, PlatformAnalyticsData } from "@/lib/admin-platform-analytics"

function emptyTrend(days: number) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date()
    date.setUTCHours(0, 0, 0, 0)
    date.setUTCDate(date.getUTCDate() - (days - index - 1))
    return { date: date.toISOString().slice(0, 10), pageViews: 0, visitors: 0 }
  })
}

export function getPlatformAnalyticsPreviewFixture(rangeDays: AnalyticsRangeDays): PlatformAnalyticsData {
  const graphRangeDays: AnalyticsRangeDays = 90
  const trend = emptyTrend(graphRangeDays).map((point, index) => ({
    ...point,
    pageViews: 115 + Math.round(Math.sin(index * 0.72) * 34) + index * 4,
    visitors: 62 + Math.round(Math.sin(index * 0.72) * 17) + index * 2,
  }))
  const uploadTrend = trend.map((point, index) => ({ date: point.date, value: Math.round((0.35 + ((index * 13) % 17) / 10) * 100) / 100 }))
  const latestVisit = new Date().toISOString()
  const websiteRows: AnalyticsWebsiteRow[] = [
    { averageDurationMs: 174000, bounceRate: 31.2, domain: "melbendiumpressofficial.com", id: "preview-1", lastVisitAt: latestVisit, name: "Melbendium Press", owner: "Mitch Russo", pageViews: 1842, pageViews7Days: 482, pageViews30Days: 1842, pageViews90Days: 5104, publishedAt: "2026-10-28T14:00:00.000Z", sessions: 1106, status: "ACTIVE", visitors: 876, workspace: "Mitch Russo Photography" },
    { averageDurationMs: 221000, bounceRate: 24.8, domain: "travelandnight.photoview.io", id: "preview-2", lastVisitAt: latestVisit, name: "Travel & Night", owner: "Mitch Russo", pageViews: 1376, pageViews7Days: 376, pageViews30Days: 1376, pageViews90Days: 4208, publishedAt: "2026-11-03T14:00:00.000Z", sessions: 792, status: "ACTIVE", visitors: 641, workspace: "Mitch Russo Photography" },
    { averageDurationMs: 143000, bounceRate: 38.1, domain: "madvisionphotography.photoview.io", id: "preview-3", lastVisitAt: latestVisit, name: "Mad Vision Photography", owner: "Subscriber", pageViews: 914, pageViews7Days: 231, pageViews30Days: 914, pageViews90Days: 2771, publishedAt: "2026-11-15T14:00:00.000Z", sessions: 554, status: "ACTIVE", visitors: 463, workspace: "Mad Vision Photography" },
    { averageDurationMs: 96000, bounceRate: 44.6, domain: "gift-of-sight.photoview.io", id: "preview-4", lastVisitAt: latestVisit, name: "Gift of Sight", owner: "Subscriber", pageViews: 626, pageViews7Days: 154, pageViews30Days: 626, pageViews90Days: 1809, publishedAt: "2026-11-21T14:00:00.000Z", sessions: 381, status: "ACTIVE", visitors: 329, workspace: "Gift of Sight" },
    { averageDurationMs: 0, bounceRate: 0, domain: "Not published", id: "preview-5", lastVisitAt: null, name: "Commercial Casebook", owner: "Subscriber", pageViews: 0, pageViews7Days: 0, pageViews30Days: 0, pageViews90Days: 0, publishedAt: null, sessions: 0, status: "DRAFT", visitors: 0, workspace: "Commercial Work" },
  ]
  return {
    activeWebsites: 68,
    averageDurationMs: 156000,
    bounceRate: 34.7,
    browserRows: [{ label: "Chrome", value: 2878 }, { label: "Safari", value: 1914 }, { label: "Edge", value: 384 }, { label: "Firefox", value: 248 }],
    cancellationTrend: trend.map((point, index) => ({ date: point.date, value: index % 9 === 3 ? 2 : index % 6 === 1 ? 1 : 0 })),
    conversionRows: [{ label: "SIGNUP_CLICK", value: 146 }, { label: "PRICING_CLICK", value: 119 }, { label: "CHECKOUT_START", value: 47 }, { label: "SITE_PUBLISHED", value: 18 }, { label: "SHARE_CLICK", value: 312 }],
    deviceRows: [{ label: "DESKTOP", value: 3096 }, { label: "MOBILE", value: 2114 }, { label: "TABLET", value: 214 }],
    estimatedMrrCents: 184700,
    estimatedMrrTrend: trend.map((point, index) => ({ date: point.date, value: 137900 + index * 1613 })),
    liveSubscribers: 61,
    pageViews: 5424,
    paidActivationTrend: trend.map((point, index) => ({ date: point.date, value: index % 5 === 0 ? 2 : index % 3 === 0 ? 1 : 0 })),
    graphRangeDays,
    rangeDays,
    referrerRows: [{ label: "Direct / unknown", value: 2319 }, { label: "google.com", value: 1382 }, { label: "facebook.com", value: 674 }, { label: "instagram.com", value: 526 }, { label: "photoview.io", value: 311 }],
    sessions: 3278,
    signupTrend: trend.map((point, index) => ({ date: point.date, value: 2 + ((index * 7) % 6) })),
    sitesBuiltTrend: trend.map((point, index) => ({ date: point.date, value: index % 4 === 0 ? 3 : index % 2 === 0 ? 1 : 0 })),
    sitesPublishedTrend: trend.map((point, index) => ({ date: point.date, value: index % 5 === 0 ? 2 : index % 3 === 0 ? 1 : 0 })),
    topPageRows: [{ label: "/", value: 1764 }, { label: "/site/travel-and-night", value: 938 }, { label: "/articles", value: 614 }, { label: "/g/sloss-furnaces", value: 526 }, { label: "/pricing", value: 418 }],
    trend,
    unattributedPageViews: 884,
    uniqueVisitors: 2614,
    uploadGb: Math.round(uploadTrend.reduce((sum, point) => sum + point.value, 0) * 100) / 100,
    uploadTrend,
    websiteRows,
  }
}
