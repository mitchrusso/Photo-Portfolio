import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import test from "node:test"
import { verifyDesktopRelease } from "../src/lib/archive-desktop-integrity.ts"

const bytes = new TextEncoder().encode("approved installer")
const release = { sizeBytes: bytes.length, sha256Base64: createHash("sha256").update(bytes).digest("base64") }
const metadata = { contentLength: bytes.length, checksumSha256Base64: null }
function open(data = bytes) {
  return async () => ({ contentLength: data.length, body: new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(data); controller.close() },
  }) })
}
test("provider SHA validates without downloading again", async () => {
  await verifyDesktopRelease(release, { ...metadata, checksumSha256Base64: release.sha256Base64 }, async () => { throw new Error("must not fetch") })
})
test("management API upload without native checksum verifies actual bytes", async () => {
  await verifyDesktopRelease(release, metadata, open())
})
test("wrong native checksum never falls back", async () => {
  await assert.rejects(verifyDesktopRelease(release, { ...metadata, checksumSha256Base64: "bad" }, open()), /checksum mismatch/)
})
test("size mismatch fails before fetching", async () => {
  await assert.rejects(verifyDesktopRelease(release, { ...metadata, contentLength: 1 }, open()), /size mismatch/)
})
test("same-size corrupt bytes fail", async () => {
  const corrupt = bytes.slice(); corrupt[0] ^= 1
  await assert.rejects(verifyDesktopRelease(release, metadata, open(corrupt)), /approved manifest/)
})
test("truncated stream fails even if its declared length matches", async () => {
  await assert.rejects(verifyDesktopRelease(release, metadata, async () => ({ ...(await open(bytes.slice(1))()), contentLength: bytes.length })), /approved manifest/)
})
test("interrupted stream fails closed", async () => {
  await assert.rejects(verifyDesktopRelease(release, metadata, async () => ({ contentLength: bytes.length, body: new ReadableStream({ start(c) { c.error(new Error("disconnected")) } }) })), /disconnected/)
})
