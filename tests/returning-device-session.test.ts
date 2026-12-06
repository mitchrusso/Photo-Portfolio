import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

import {
  RETURNING_DEVICE_SESSION_DAYS,
  RETURNING_DEVICE_SESSION_MAX_AGE_SECONDS,
  returningDeviceSessionPolicy,
} from "../src/lib/auth-session-policy.ts"

const DAY_SECONDS = 24 * 60 * 60

test("a returning builder can reuse the authenticated device for 30 days", () => {
  const policy = returningDeviceSessionPolicy()

  assert.equal(RETURNING_DEVICE_SESSION_DAYS, 30)
  assert.equal(RETURNING_DEVICE_SESSION_MAX_AGE_SECONDS, 30 * DAY_SECONDS)
  assert.deepEqual(policy, {
    maxAge: 30 * DAY_SECONDS,
    strategy: "jwt",
  })
  assert.ok(policy.maxAge > 12 * 60 * 60, "the old twelve-hour round-trip must not remain")
})

test("Auth.js applies the same remembered-device lifetime to the session and JWT", () => {
  const authSource = readFileSync(join(process.cwd(), "src/auth.ts"), "utf8")

  assert.match(authSource, /session: returningDeviceSessionPolicy\(\)/)
  assert.match(authSource, /jwt: \{\s*maxAge: RETURNING_DEVICE_SESSION_MAX_AGE_SECONDS/)
})

test("longer sessions still revalidate access and preserve explicit logout", () => {
  const authSource = readFileSync(join(process.cwd(), "src/auth.ts"), "utf8")
  const logoutSource = readFileSync(join(process.cwd(), "src/components/auth/logout-button.tsx"), "utf8")

  assert.match(authSource, /const currentAccess = await findLoginAccessByEmail\(email\)/)
  assert.match(authSource, /if \(!currentAccess \|\| currentAccess\.id !== token\.id\) return null/)
  assert.match(logoutSource, /await signOut\(\{ redirect: false \}\)/)
})

test("login screens explain the private-device benefit and shared-device exit", () => {
  const loginSource = readFileSync(join(process.cwd(), "src/app/login/page.tsx"), "utf8")
  const confirmationSource = readFileSync(join(process.cwd(), "src/app/login/confirm/page.tsx"), "utf8")

  assert.match(loginSource, /keeps you signed in for up to 30 days/)
  assert.match(loginSource, /Log out when using a shared computer/)
  assert.match(loginSource, /if \(session\?\.user\) \{\s*redirect\(returnPath\)/)
  assert.match(loginSource, /Return to your builder/)
  assert.match(loginSource, /PhotoView opens your saved website work immediately/)
  assert.match(confirmationSource, /return without another email link for up to 30 days/)
  assert.match(confirmationSource, /Log out sooner if the device is shared/)
})
