import assert from "node:assert/strict"
import test from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { PlatformAnalyticsDashboard } from "../src/components/admin/platform-analytics-dashboard"
import { getPlatformAnalyticsPreviewFixture } from "../src/lib/admin-platform-analytics-fixture"

test("the analytics dashboard exposes the approved company growth and subscriber website signals", () => {
  const data = getPlatformAnalyticsPreviewFixture(30)

  assert.equal(data.trend.length, 30)
  assert.equal(data.signupTrend.length, 30)
  assert.equal(data.estimatedMrrTrend.length, 30)
  assert.equal(data.uploadTrend.length, 30)
  assert.equal(data.sitesBuiltTrend.length, 30)
  assert.equal(data.sitesPublishedTrend.length, 30)
  assert.equal(data.cancellationTrend.length, 30)
  assert.equal(
    data.uploadGb,
    Math.round(data.uploadTrend.reduce((sum, point) => sum + point.value, 0) * 100) / 100,
  )
  assert.ok(data.websiteRows.some((website) => website.status === "ACTIVE" && website.pageViews > 0))

  const html = renderToStaticMarkup(React.createElement(PlatformAnalyticsDashboard, { data }))
  for (const label of [
    "Audience activity",
    "Signups",
    "Revenue growth",
    "Uploads in GB",
    "Sites built",
    "Traffic per website",
    "Retention watch",
    "Conversion activity",
  ]) {
    assert.match(html, new RegExp(label, "i"))
  }
  assert.match(html, /Search website, owner, or domain/)
  assert.match(html, /Export CSV/)
})

test("all supported analytics ranges produce aligned trend series", () => {
  for (const range of [7, 30, 90] as const) {
    const data = getPlatformAnalyticsPreviewFixture(range)
    const series = [
      data.trend,
      data.signupTrend,
      data.paidActivationTrend,
      data.estimatedMrrTrend,
      data.uploadTrend,
      data.sitesBuiltTrend,
      data.sitesPublishedTrend,
      data.cancellationTrend,
    ]
    assert.ok(series.every((rows) => rows.length === range))
    assert.ok(series.every((rows) => rows.every((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date))))
  }
})
