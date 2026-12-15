import type { AnalyticsMetricPoint, AnalyticsRangeDays, AnalyticsTrendPoint, AnalyticsWebsiteRow } from "@/lib/admin-platform-analytics"

export function analyticsSeriesForRange<T extends AnalyticsMetricPoint | AnalyticsTrendPoint>(rows: T[], range: AnalyticsRangeDays) {
  return rows.slice(-range)
}

export function websitePageViewsForRange(row: AnalyticsWebsiteRow, range: AnalyticsRangeDays) {
  if (range === 7) return row.pageViews7Days
  if (range === 90) return row.pageViews90Days
  return row.pageViews30Days
}
