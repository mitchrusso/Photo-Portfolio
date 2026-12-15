import type { AnalyticsBreakdownRanges, AnalyticsRangeDays, AnalyticsWebsiteRow, PlatformAnalyticsData } from "@/lib/admin-platform-analytics"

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
  const referrerRowsByRange: AnalyticsBreakdownRanges = {
    7: [{ label: "Direct / unknown", value: 531 }, { label: "google.com", value: 318 }, { label: "facebook.com", value: 142 }],
    30: [{ label: "Direct / unknown", value: 2319 }, { label: "google.com", value: 1382 }, { label: "facebook.com", value: 674 }, { label: "instagram.com", value: 526 }, { label: "photoview.io", value: 311 }],
    90: [{ label: "Direct / unknown", value: 6652 }, { label: "google.com", value: 4016 }, { label: "facebook.com", value: 1884 }, { label: "instagram.com", value: 1421 }, { label: "photoview.io", value: 887 }],
    all: [{ label: "Direct / unknown", value: 9861 }, { label: "google.com", value: 6284 }, { label: "facebook.com", value: 2942 }, { label: "instagram.com", value: 2238 }, { label: "photoview.io", value: 1304 }],
  }
  const topPageRowsByRange: AnalyticsBreakdownRanges = {
    7: [{ label: "/", value: 408 }, { label: "/site/travel-and-night", value: 214 }, { label: "/articles", value: 132 }],
    30: [{ label: "/", value: 1764 }, { label: "/site/travel-and-night", value: 938 }, { label: "/articles", value: 614 }, { label: "/g/sloss-furnaces", value: 526 }, { label: "/pricing", value: 418 }],
    90: [{ label: "/", value: 5021 }, { label: "/site/travel-and-night", value: 2690 }, { label: "/articles", value: 1762 }, { label: "/g/sloss-furnaces", value: 1510 }, { label: "/pricing", value: 1194 }],
    all: [{ label: "/", value: 7842 }, { label: "/site/travel-and-night", value: 4191 }, { label: "/articles", value: 2712 }, { label: "/g/sloss-furnaces", value: 2384 }, { label: "/pricing", value: 1881 }],
  }
  const conversionRowsByRange: AnalyticsBreakdownRanges = {
    7: [{ label: "SHARE_CLICK", value: 71 }, { label: "SIGNUP_CLICK", value: 31 }, { label: "SITE_PUBLISHED", value: 4 }],
    30: [{ label: "SHARE_CLICK", value: 312 }, { label: "SIGNUP_CLICK", value: 146 }, { label: "PRICING_CLICK", value: 119 }, { label: "CHECKOUT_START", value: 47 }, { label: "SITE_PUBLISHED", value: 18 }],
    90: [{ label: "SHARE_CLICK", value: 871 }, { label: "SIGNUP_CLICK", value: 394 }, { label: "PRICING_CLICK", value: 321 }, { label: "CHECKOUT_START", value: 128 }, { label: "SITE_PUBLISHED", value: 43 }],
    all: [{ label: "SHARE_CLICK", value: 1308 }, { label: "SIGNUP_CLICK", value: 587 }, { label: "PRICING_CLICK", value: 481 }, { label: "CHECKOUT_START", value: 192 }, { label: "SITE_PUBLISHED", value: 59 }],
  }
  return {
    activeWebsites: 68,
    averageDurationMs: 156000,
    bounceRate: 34.7,
    browserRows: [{ label: "Chrome", value: 2878 }, { label: "Safari", value: 1914 }, { label: "Edge", value: 384 }, { label: "Firefox", value: 248 }],
    cancellationTrend: trend.map((point, index) => ({ date: point.date, value: index % 9 === 3 ? 2 : index % 6 === 1 ? 1 : 0 })),
    conversionRows: conversionRowsByRange[rangeDays],
    conversionRowsByRange,
    deviceRows: [{ label: "DESKTOP", value: 3096 }, { label: "MOBILE", value: 2114 }, { label: "TABLET", value: 214 }],
    estimatedMrrCents: 184700,
    estimatedMrrTrend: trend.map((point, index) => ({ date: point.date, value: 137900 + index * 1613 })),
    liveSubscribers: 61,
    pageViews: 5424,
    paidActivationTrend: trend.map((point, index) => ({ date: point.date, value: index % 5 === 0 ? 2 : index % 3 === 0 ? 1 : 0 })),
    graphRangeDays,
    rangeDays,
    referrerRows: referrerRowsByRange[rangeDays],
    referrerRowsByRange,
    sessions: 3278,
    signupTrend: trend.map((point, index) => ({ date: point.date, value: 2 + ((index * 7) % 6) })),
    sitesBuiltTrend: trend.map((point, index) => ({ date: point.date, value: index % 4 === 0 ? 3 : index % 2 === 0 ? 1 : 0 })),
    sitesPublishedTrend: trend.map((point, index) => ({ date: point.date, value: index % 5 === 0 ? 2 : index % 3 === 0 ? 1 : 0 })),
    topPageRows: topPageRowsByRange[rangeDays],
    topPageRowsByRange,
    totalStorageGb: 37.02,
    trend,
    unattributedPageViews: 884,
    uniqueVisitors: 2614,
    uploadGb: Math.round(uploadTrend.reduce((sum, point) => sum + point.value, 0) * 100) / 100,
    uploadTrend,
    websiteRows,
  }
}
