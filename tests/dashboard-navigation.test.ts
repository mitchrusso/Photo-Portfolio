import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

import { getDashboardPanelNavigationTarget } from "../src/lib/dashboard-navigation.ts"

test("Library and My Website navigate directly while the separate website chooser only opens choices", () => {
  assert.equal(getDashboardPanelNavigationTarget("library"), "library")
  assert.equal(getDashboardPanelNavigationTarget("website-primary"), "website")
  assert.equal(getDashboardPanelNavigationTarget("website-chooser"), null)
})

test("dashboard navigation exposes immediate progress and separates website entry from website selection", () => {
  const source = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(source, /Opening Library…/)
  assert.match(source, /Opening website…/)
  assert.match(source, /activateDashboardNavigationControl\("website-primary"\)/)
  assert.match(source, /activateDashboardNavigationControl\("website-chooser"\)/)
  assert.match(source, /aria-label="Choose or manage a website"/)
})
