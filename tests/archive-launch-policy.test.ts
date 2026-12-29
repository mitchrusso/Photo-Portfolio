import assert from "node:assert/strict"
import test from "node:test"
import { archiveLaunchWaiver } from "../src/lib/archive-launch-policy.ts"

test("launch waiver requires an explicitly valid UTC launch date", () => {
  for (const start of [undefined, "", "bad", "2026-12-28", "2026-02-30T00:00:00Z"]) {
    assert.equal(archiveLaunchWaiver(start), null)
  }
})
test("launch waiver covers exactly 30 days without extending on each activation", () => {
  const start = "2026-12-28T12:00:00Z"
  assert.equal(archiveLaunchWaiver(start, new Date("2026-12-28T11:59:59Z")), null)
  assert.equal(archiveLaunchWaiver(start, new Date(start))?.endsAt, "2027-01-27T12:00:00.000Z")
  assert.ok(archiveLaunchWaiver(start, new Date("2027-01-27T11:59:59Z")))
  assert.equal(archiveLaunchWaiver(start, new Date("2027-01-27T12:00:00Z")), null)
  assert.equal(archiveLaunchWaiver(start, new Date("invalid")), null)
})
