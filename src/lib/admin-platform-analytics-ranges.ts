import type { AnalyticsBreakdownRange, AnalyticsBreakdownRanges, AnalyticsMetricPoint, AnalyticsRangeDays, AnalyticsTrendPoint, AnalyticsWebsiteRow } from "@/lib/admin-platform-analytics"

export function analyticsSeriesForRange<T extends AnalyticsMetricPoint | AnalyticsTrendPoint>(rows: T[], range: AnalyticsRangeDays) {
  return rows.slice(-range)
}

export function websitePageViewsForRange(row: AnalyticsWebsiteRow, range: AnalyticsRangeDays) {
  if (range === 7) return row.pageViews7Days
  if (range === 90) return row.pageViews90Days
  return row.pageViews30Days
}

export function replaceBreakdownMetric(ranges: AnalyticsBreakdownRanges, label: string, values: Record<AnalyticsBreakdownRange, number>) {
  return Object.fromEntries(Object.entries(ranges).map(([range, rows]) => {
    const nextValue = range === "all" ? values.all : values[Number(range) as AnalyticsRangeDays]
    const remaining = rows.filter((row) => row.label !== label)
    if (nextValue > 0) remaining.push({ label, value: nextValue })
    return [range, remaining.sort((left, right) => right.value - left.value)]
  })) as AnalyticsBreakdownRanges
}
