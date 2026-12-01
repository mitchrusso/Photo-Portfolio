import assert from "node:assert/strict"
import test from "node:test"

import { isBlockedIdentity } from "../src/lib/blocked-identities.ts"

test("the denied registration identity is blocked without case or whitespace bypasses", () => {
  assert.equal(isBlockedIdentity("namanacharya04@gmail.com"), true)
  assert.equal(isBlockedIdentity("  NAMANACHARYA04@GMAIL.COM  "), true)
})

test("ordinary subscriber identities remain allowed", () => {
  assert.equal(isBlockedIdentity("photographer@example.com"), false)
})
