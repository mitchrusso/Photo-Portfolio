import assert from "node:assert/strict"
import test from "node:test"
import { mobileAppHandoffResponse } from "../src/lib/mobile-app-handoff.ts"

test("mobile authorization returns a durable app-opening handoff instead of redirecting the browser", async () => {
  const callback = "photoviewgalleries://auth?code=exchange-code&state=device-state"
  const response = mobileAppHandoffResponse(callback)
  const html = await response.text()

  assert.equal(response.status, 200)
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0")
  assert.equal(response.headers.get("x-frame-options"), "DENY")
  assert.match(html, /Your secure connection is ready/)
  assert.match(html, /Open PhotoView Galleries/)
  assert.match(html, /href="photoviewgalleries:\/\/auth\?code=exchange-code&amp;state=device-state"/)
})

test("mobile handoff escapes callback attributes before rendering them", async () => {
  const response = mobileAppHandoffResponse('photoviewgalleries://auth?code="><script>alert(1)</script>')
  const html = await response.text()

  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/)
  assert.match(html, /&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
})
