import assert from "node:assert/strict"
import test from "node:test"
import { publicPageSecurityHeaders } from "../src/lib/public-page-security-headers.ts"

test("public documents replace wildcard CORS and block framing", () => {
  for (const pathname of [
    "/",
    "/register",
    "/articles/photography-portfolio-examples",
    "/solutions/embed-photography-portfolio",
    "/embed-photography",
    "/g/example",
  ]) {
    assert.deepEqual(publicPageSecurityHeaders(pathname), {
      "Access-Control-Allow-Origin": "https://photoview.io",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Frame-Options": "DENY",
    })
  }
})

test("real embed documents and APIs retain their specialized policies", () => {
  for (const pathname of ["/embed", "/embed/gallery/example", "/api/health", "/api/media/gallery/photo"]) {
    assert.deepEqual(publicPageSecurityHeaders(pathname), {})
  }
})
