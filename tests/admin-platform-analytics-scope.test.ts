import assert from "node:assert/strict"
import test from "node:test"
import { analyticsSeriesForRange, replaceBreakdownMetric, websitePageViewsForRange } from "../src/lib/admin-platform-analytics-ranges.ts"
import { isAnalyticsEligibleAccount } from "../src/lib/admin-platform-analytics-scope.ts"

const activeAccount = {
  accessDisabledAt: null,
  deletionScheduledAt: null,
  subscription: { cancelAtPeriodEnd: false, status: "ACTIVE" },
}

test("analytics includes only active or trialing accounts that are not canceled or being deleted", () => {
  assert.equal(isAnalyticsEligibleAccount(activeAccount), true)
  assert.equal(isAnalyticsEligibleAccount({ ...activeAccount, subscription: { cancelAtPeriodEnd: false, status: "TRIALING" } }), true)
  assert.equal(isAnalyticsEligibleAccount({ ...activeAccount, subscription: { cancelAtPeriodEnd: false, status: "CANCELED" } }), false)
  assert.equal(isAnalyticsEligibleAccount({ ...activeAccount, subscription: { cancelAtPeriodEnd: true, status: "ACTIVE" } }), false)
  assert.equal(isAnalyticsEligibleAccount({ ...activeAccount, accessDisabledAt: new Date() }), false)
  assert.equal(isAnalyticsEligibleAccount({ ...activeAccount, deletionScheduledAt: new Date() }), false)
  assert.equal(isAnalyticsEligibleAccount({ ...activeAccount, subscription: null }), false)
})

test("each graph can independently select 7, 30, or 90 days", () => {
  const rows = Array.from({ length: 90 }, (_, index) => ({ date: `day-${index}`, value: index }))
  assert.equal(analyticsSeriesForRange(rows, 7).length, 7)
  assert.equal(analyticsSeriesForRange(rows, 30).length, 30)
  assert.equal(analyticsSeriesForRange(rows, 90).length, 90)

  const website = {
    pageViews7Days: 7,
    pageViews30Days: 30,
    pageViews90Days: 90,
  } as Parameters<typeof websitePageViewsForRange>[0]
  assert.equal(websitePageViewsForRange(website, 7), 7)
  assert.equal(websitePageViewsForRange(website, 30), 30)
  assert.equal(websitePageViewsForRange(website, 90), 90)
})

test("canonical publish totals replace duplicate publish events in every date range", () => {
  const ranges = {
    7: [{ label: "SITE_PUBLISHED", value: 27 }, { label: "SHARE_CLICK", value: 9 }],
    30: [{ label: "SITE_PUBLISHED", value: 207 }],
    90: [{ label: "SITE_PUBLISHED", value: 241 }],
    all: [{ label: "SITE_PUBLISHED", value: 319 }],
  }
  const corrected = replaceBreakdownMetric(ranges, "SITE_PUBLISHED", { 7: 2, 30: 8, 90: 19, all: 31 })
  assert.equal(corrected[7].find((row) => row.label === "SITE_PUBLISHED")?.value, 2)
  assert.equal(corrected[30].find((row) => row.label === "SITE_PUBLISHED")?.value, 8)
  assert.equal(corrected[90].find((row) => row.label === "SITE_PUBLISHED")?.value, 19)
  assert.equal(corrected.all.find((row) => row.label === "SITE_PUBLISHED")?.value, 31)
})
