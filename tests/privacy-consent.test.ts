import assert from "node:assert/strict"
import test from "node:test"

import {
  getPrivacyChoicePresentation,
  PRIVACY_CONSENT_KEY,
  readPrivacyConsent,
  resolvePrivacyConsentChoice,
} from "../src/lib/privacy-consent.ts"

class MemoryStorage implements Pick<Storage, "getItem"> {
  private readonly value: string | null

  constructor(value: string | null) {
    this.value = value
  }

  getItem(key: string) {
    return key === PRIVACY_CONSENT_KEY ? this.value : null
  }
}

test("one analytics acceptance produces a durable granted choice and unmistakable confirmation", () => {
  const consent = resolvePrivacyConsentChoice("granted", false)
  const presentation = getPrivacyChoicePresentation(consent, false)

  assert.equal(consent, "granted")
  assert.equal(presentation.acceptPressed, true)
  assert.equal(presentation.rejectPressed, false)
  assert.equal(presentation.acceptLabel, "Analytics accepted ✓")
  assert.match(presentation.status, /^Saved — Analytics accepted\./)
})

test("analytics acceptance is idempotent and rejection visibly replaces it", () => {
  const firstAcceptance = resolvePrivacyConsentChoice("granted", false)
  const repeatedAcceptance = resolvePrivacyConsentChoice("granted", false)
  const rejection = resolvePrivacyConsentChoice("denied", false)

  assert.equal(firstAcceptance, repeatedAcceptance)
  assert.deepEqual(
    getPrivacyChoicePresentation(firstAcceptance, false),
    getPrivacyChoicePresentation(repeatedAcceptance, false),
  )
  assert.equal(getPrivacyChoicePresentation(rejection, false).rejectPressed, true)
  assert.match(getPrivacyChoicePresentation(rejection, false).status, /^Saved — Optional tracking rejected\./)
})

test("saved consent restores from the cookie when local storage is blocked", () => {
  const blockedStorage = {
    getItem() {
      throw new Error("storage blocked")
    },
  }

  assert.equal(
    readPrivacyConsent(blockedStorage, `other=value; ${PRIVACY_CONSENT_KEY}=granted; theme=dark`),
    "granted",
  )
})

test("saved consent restores from local storage when no preference cookie exists", () => {
  assert.equal(readPrivacyConsent(new MemoryStorage("denied"), "other=value"), "denied")
  assert.equal(readPrivacyConsent(new MemoryStorage("invalid"), "other=value"), null)
})

test("Global Privacy Control prevents a granted presentation", () => {
  const consent = resolvePrivacyConsentChoice("granted", true)
  const presentation = getPrivacyChoicePresentation(consent, true)

  assert.equal(consent, "denied")
  assert.equal(presentation.acceptPressed, false)
  assert.equal(presentation.rejectPressed, true)
  assert.match(presentation.status, /Global Privacy Control/)
})
