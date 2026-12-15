import assert from "node:assert/strict"
import test from "node:test"
import { analyticsSeriesForRange, websitePageViewsForRange } from "../src/lib/admin-platform-analytics-ranges.ts"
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
