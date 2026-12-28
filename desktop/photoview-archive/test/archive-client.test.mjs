import assert from "node:assert/strict"
import test from "node:test"

import { PhotoViewArchiveClient } from "../src/archive-client.mjs"

test("desktop client sends the paired-device bearer token without exposing it in the URL", async () => {
  const requests = []
  const client = new PhotoViewArchiveClient({
    api: "https://photoview.io/",
    fetchImpl: async (url, init) => {
      requests.push({ init, url })
      return new Response(JSON.stringify({ access: {}, summary: {} }), { headers: { "Content-Type": "application/json" } })
    },
    token: "pva_source.secret-value",
  })
  await client.validate()
  assert.equal(requests[0].url, "https://photoview.io/api/archive/assets?sort=date&direction=desc")
  assert.equal(requests[0].init.headers.Authorization, "Bearer pva_source.secret-value")
  assert.doesNotMatch(requests[0].url, /secret-value/)
})

test("desktop client surfaces the server error and retry timing", async () => {
  const client = new PhotoViewArchiveClient({
    fetchImpl: async () => new Response(JSON.stringify({ error: "This device was revoked." }), { headers: { "Content-Type": "application/json", "Retry-After": "45" }, status: 401 }),
    token: "pva_source.secret-value",
  })
  await assert.rejects(() => client.validate(), (error) => {
    assert.equal(error.message, "This device was revoked.")
    assert.equal(error.status, 401)
    assert.equal(error.retryAfter, 45)
    return true
  })
})

test("heartbeat reports platform and source count through the device route", async () => {
  let request
  const client = new PhotoViewArchiveClient({
    fetchImpl: async (url, init) => {
      request = { init, url }
      return new Response(JSON.stringify({ checkedAt: new Date().toISOString(), source: { status: "ACTIVE" } }), { headers: { "Content-Type": "application/json" } })
    },
    token: "pva_source.secret-value",
  })
  await client.heartbeat({ agentVersion: "0.1.0", platform: "darwin", rootCount: 2, rootPath: null, successfulAt: null })
  assert.match(request.url, /\/api\/archive\/device\/heartbeat$/)
  assert.deepEqual(JSON.parse(request.init.body), { agentVersion: "0.1.0", platform: "darwin", rootCount: 2, rootPath: null, successfulAt: null })
})
