import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

test("registration remains crawlable but is excluded from search results", () => {
  const registrationLayoutSource = readFileSync(new URL("../src/app/register/layout.tsx", import.meta.url), "utf8")
  assert.match(registrationLayoutSource, /alternates: \{ canonical: "\/register" \}/)
  assert.match(registrationLayoutSource, /robots: \{ follow: true, index: false \}/)

  const sitemapSource = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8")
  assert.doesNotMatch(sitemapSource, /["']\/register["']/)
})
