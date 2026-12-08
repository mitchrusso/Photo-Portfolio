import assert from "node:assert/strict"
import test from "node:test"
import {
  isLightroomManagedMetadata,
  selectUniqueLightroomRecoveryCandidate,
} from "../src/lib/lightroom-publish-recovery.ts"

test("a unique Lightroom-managed filename candidate can recover a stale publish identity", () => {
  const candidate = { id: "photo-1", metadata: { importSource: "lightroom" } }
  assert.equal(selectUniqueLightroomRecoveryCandidate([candidate]), candidate)
})

test("stale publish recovery fails closed for ambiguous Lightroom candidates", () => {
  const candidates = [
    { id: "photo-1", metadata: { importSource: "lightroom" } },
    { id: "photo-2", metadata: { importSource: "lightroom" } },
  ]
  assert.equal(selectUniqueLightroomRecoveryCandidate(candidates), null)
})

test("stale publish recovery ignores photos created by another import source", () => {
  const bridge = { id: "photo-1", metadata: { importSource: "bridge" } }
  assert.equal(isLightroomManagedMetadata(bridge.metadata), false)
  assert.equal(selectUniqueLightroomRecoveryCandidate([bridge]), null)
})
