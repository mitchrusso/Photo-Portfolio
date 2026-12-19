import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { correctPublicMarketingArticle } from "../src/data/public-marketing-copy-corrections.ts"
import { GET, HEAD } from "../src/app/features/route.ts"

const slug = "best-photography-website-builders"
const observed = '<p>The Best Website for Photographers: Builders Compared guidance platform is well suited for photographers who want a portfolio-first website with integrated business tools. It excels for anyone who needs Lightroom publishing, private client galleries, and proofing to work together from one dashboard, instead of stitching together separate apps for editing, delivery, and sales.</p><p>The platform includes over 30 responsive templates, private client galleries, and live embeds that automatically update on external sites, enhancing showcase consistency.</p><p>It supports scalable storage plans and custom domain options, with security features such as encryption, password protection, and automatic gallery expiration for client privacy.</p><p>Photographers should test image quality, proofing flow, and mobile performance during trial to ensure the platform aligns with their workflow and client experience.</p>'
const competitor = '<p>Zenfolio offers client proofing and print sales.</p>'

test("observed live PhotoView comparison copy is factually corrected, without altering competitors", () => {
  const result = correctPublicMarketingArticle(observed + competitor, slug)
  assert.match(result, /Lightroom Classic publishing/)
  assert.match(result, /private galleries/)
  assert.match(result, /responsive templates/)
  assert.equal((result.match(/proofing/g) || []).length, 1)
  assert.doesNotMatch(result, /automatic gallery expiration|guidance platform|integrated business tools/)
  assert.ok(result.endsWith(competitor))
  assert.equal(correctPublicMarketingArticle(result, slug), result)
  assert.equal(correctPublicMarketingArticle(observed, "other-article"), observed)
})

test("correction is applied only at the public article rendering boundary", () => {
  const page = readFileSync(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url), "utf8")
  assert.match(page, /const safeArticleHtml = article.html\s*\? correctPublicMarketingArticle\(/)
})

test("legacy public features route sends a permanent redirect to the canonical feature hub", async () => {
  const req = new Request("https://photoview.io/features?utm_source=example", { headers: { host: "photoview.io" } })
  for (const handler of [GET, HEAD]) {
    const res = await handler(req)
    assert.equal(res.status, 308)
    assert.equal(res.headers.get("location"), "https://photoview.io/solutions?utm_source=example")
  }
})

test("legacy marketing route never redirects custom domains or subscriber subdomains", async () => {
  for (const host of ["portfolio.photoview.io", "client.example.com", "photoview.io.evil.com", "localhost:3000", "preview.vercel.app", "www.photoview.io"]) {
    const res = await GET(new Request("https://photoview.io/features", { headers: { host } }))
    assert.equal(res.status, 404)
    assert.equal(res.headers.get("location"), null)
  }
  assert.equal((await GET(new Request("https://photoview.io/features"))).status, 404)
})
