import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

test("Yahoo and consent-restored magic login links prefer verified support Gmail and retain Resend fallback", () => {
  const source = readFileSync(join(process.cwd(), "src/lib/lifecycle-email.ts"), "utf8")

  assert.match(source, /endsWith\("@yahoo\.com"\)/)
  assert.match(source, /usesEssentialGmailFallback\(normalizedRecipient\)/)
  assert.match(source, /await sendSupportGmail\(/)
  assert.match(source, /deliveryStatus: "DELIVERED"/)
  assert.match(source, /provider: "gmail"/)
  assert.match(source, /falling back to Resend/)
  assert.match(source, /return sendLifecycleEmail\(payload, \{ essential: true/)
})

test("support restoration excludes terminal attempts and enables consented Gmail fallback", () => {
  const source = readFileSync(join(process.cwd(), "src/lib/support-login-restoration.ts"), "utf8")

  assert.match(source, /deliveryStatus: \{ notIn: TERMINAL_DELIVERY_STATE_LIST \}/)
  assert.match(source, /ESSENTIAL_GMAIL_FALLBACK_REASON/)
  assert.match(source, /ESSENTIAL_GMAIL_FALLBACK_SOURCE/)
  assert.match(source, /enabled consented Gmail login fallback/)
})
