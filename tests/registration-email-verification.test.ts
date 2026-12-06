import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

function source(path: string) {
  return readFileSync(join(process.cwd(), path), "utf8")
}

test("registration uses the magic-link setup session as mailbox verification", () => {
  const accountRoute = source("src/app/api/trial/account/route.ts")
  const leadRoute = source("src/app/api/trial/lead/route.ts")
  const registrationRoute = source("src/app/api/trial/register/route.ts")
  const registrationPage = source("src/app/register/page.tsx")
  const registrationSetup = source("src/components/auth/registration-setup.tsx")

  assert.match(leadRoute, /emailVerificationToken: z\.string\(\)\.trim\(\)\.min\(32\)/)
  assert.match(leadRoute, /validateRegistrationEmailVerification\(email, emailVerificationToken\)/)
  assert.match(leadRoute, /issueVerifiedRegistrationToken\(lead\.email\)/)

  assert.match(accountRoute, /requestMagicLogin\(email, \{ forceResend: true \}\)/)
  assert.match(registrationRoute, /const setupSessionVerified = session\?\.user\?\.subscriptionStatus === "SETUP_REQUIRED"/)
  assert.match(registrationRoute, /validateRegistrationEmailVerification\(prospect\.email, emailVerificationToken \?\? ""\)/)
  assert.match(registrationRoute, /if \(emailVerification\) await consumeRegistrationEmailVerification\(emailVerification\.id\)/)
  assert.match(registrationRoute, /persistPendingTrialCheckout\(persistenceInput\)/)
  assert.match(registrationRoute, /pendingTrialSignupId:/)
  assert.doesNotMatch(registrationRoute, /const prospect = parsed\.data/)

  assert.match(registrationPage, /fetch\("\/api\/trial\/account"/)
  assert.doesNotMatch(registrationPage, /emailVerificationToken/)
  assert.match(registrationSetup, /Your secure email link verified this address/)
  assert.doesNotMatch(registrationSetup, /Six-digit verification code/)
  assert.doesNotMatch(registrationSetup, /action: "send"/)
  assert.doesNotMatch(registrationSetup, /action: "verify"/)
})

test("paid registrations provision accounts only after a signed Stripe checkout webhook", () => {
  const registrationRoute = source("src/app/api/trial/register/route.ts")
  const fulfillment = source("src/lib/stripe-webhook-fulfillment.ts")
  const subscriberAccess = source("src/lib/subscriber-access.ts")

  assert.match(registrationRoute, /if \(requiresCheckout\) \{\s*pendingCheckoutRecord = await persistPendingTrialCheckout/)
  assert.match(fulfillment, /workspaceId: null/)
  assert.match(fulfillment, /trialSignupId: pendingSignup\.id/)
  assert.match(fulfillment, /persistTrialRegistration\(\{/)
  assert.doesNotMatch(subscriberAccess, /"INCOMPLETE",/)
  assert.match(subscriberAccess, /status === "INCOMPLETE"\s*\? Boolean\(subscription\.stripeCustomerId\)/)
})

test("verification tokens are hashed, expire, have attempt limits, and are single-use", () => {
  const verification = source("src/lib/registration-email-verification.ts")

  assert.match(verification, /createHash\("sha256"\)/)
  assert.match(verification, /timingSafeEqual/)
  assert.match(verification, /const MAX_ATTEMPTS = 6/)
  assert.match(verification, /expiresAt: \{ gt: new Date\(\) \}/)
  assert.match(verification, /consumedAt: null/)
  assert.match(verification, /data: \{ consumedAt: new Date\(\) \}/)
})

test("hard delivery failures suppress marketing while essential account mail can bypass suppression", () => {
  const delivery = source("src/lib/email-delivery-health.ts")
  const autoresponder = source("src/lib/autoresponder.ts")
  const lifecycle = source("src/lib/lifecycle-email.ts")
  const schema = source("prisma/schema.prisma")

  assert.match(delivery, /if \(!options\.essential && await isEmailSuppressed\(payload\.to\)\)/)
  assert.match(delivery, /status: "SUPPRESSED"/)
  assert.match(autoresponder, /await isEmailSuppressed\(payload\.email\)/)
  assert.match(lifecycle, /messageType: "sequence"/)
  assert.match(lifecycle, /essential: true, idempotencyKey, messageType: "magic_login"/)
  assert.match(lifecycle, /essential: true, idempotencyKey, messageType: "payment_failed"/)
  assert.match(schema, /model EmailSuppression/)
  assert.match(schema, /model RegistrationEmailVerification/)
})
