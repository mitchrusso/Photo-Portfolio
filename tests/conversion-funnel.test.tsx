import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"

import RegisterPage from "../src/app/register/page"
import {
  getProductEventStorageKey,
  hasAnalyticsConsent,
  shouldTrackProductEvent,
} from "../src/lib/heycatch-product-events"
import { getTourAdvanceAction } from "../src/lib/tour-progress"

class MemoryStorage implements Pick<Storage, "getItem" | "setItem"> {
  private readonly values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }
}

test("registration starts with only first name and email before dashboard setup", () => {
  const markup = renderToStaticMarkup(<RegisterPage />)
  const source = fs.readFileSync(
    path.join(process.cwd(), "src/app/register/page.tsx"),
    "utf8",
  ) as string

  assert.match(markup, /Email/)
  assert.match(markup, /First name/)
  assert.doesNotMatch(markup, /Password/)
  assert.doesNotMatch(markup, /type="password"/)
  assert.doesNotMatch(markup, /Choose your plan/)
  assert.doesNotMatch(markup, /What do you want PhotoView to help you publish/)
  assert.doesNotMatch(markup, /Email me a secure link to resume checkout plus/)
  assert.doesNotMatch(source, /<input[^>]+name="(?:phone|studioName|website)"/)
  assert.doesNotMatch(source, /<textarea[^>]+name="storageRequested"/)
})

test("product events require affirmative consent and tolerate blocked local storage", () => {
  const deniedStorage = { getItem: () => "denied" }
  const grantedStorage = { getItem: () => "granted" }
  const blockedStorage = { getItem: () => { throw new Error("blocked") } }

  assert.equal(hasAnalyticsConsent(deniedStorage, ""), false)
  assert.equal(hasAnalyticsConsent(grantedStorage, ""), true)
  assert.equal(hasAnalyticsConsent(blockedStorage, "photoview-analytics-consent=granted"), true)
  assert.equal(hasAnalyticsConsent(blockedStorage, "photoview-analytics-consent=denied"), false)
})

test("product event dedupe is scoped to an event and action key", () => {
  const storage = new MemoryStorage()
  const eventKey = getProductEventStorageKey("subscription_started", "stripe-session")

  assert.equal(shouldTrackProductEvent(storage, eventKey), true)
  assert.equal(storage.getItem(eventKey), "1")
  assert.equal(shouldTrackProductEvent(storage, eventKey), false)

  const secondActionKey = getProductEventStorageKey("subscription_started", "coupon-registration")
  assert.equal(shouldTrackProductEvent(storage, secondActionKey), true)
})

test("successful trial and publication surfaces emit only non-personal product milestones", () => {
  const registration = fs.readFileSync(path.join(process.cwd(), "src/app/register/page.tsx"), "utf8")
  const registrationSetup = fs.readFileSync(path.join(process.cwd(), "src/components/auth/registration-setup.tsx"), "utf8")
  const success = fs.readFileSync(path.join(process.cwd(), "src/app/register/success/page.tsx"), "utf8")
  const publication = fs.readFileSync(path.join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const productEventSources = [registration, registrationSetup, success, publication].join("\n")

  assert.match(registrationSetup, /"subscription_started"/)
  assert.match(success, /event="subscription_started"/)
  assert.match(publication, /"website_published"/)
  assert.doesNotMatch(productEventSources, /trackHeyCatchProductEvent\([\s\S]{0,240}(?:email|firstName|lastName|phone|workspaceId)/)
})

test("tour progression reaches completion once and then closes", () => {
  assert.deepEqual(getTourAdvanceAction(0, 3), { kind: "advance", step: 1 })
  assert.deepEqual(getTourAdvanceAction(2, 3), { kind: "complete", step: 3 })
  assert.deepEqual(getTourAdvanceAction(3, 3), { kind: "close" })
  assert.deepEqual(getTourAdvanceAction(8, 3), { kind: "close" })
})
