import assert from "node:assert/strict"
import test from "node:test"

import { emailRecipientHash } from "../src/lib/email-suppression.ts"
import {
  defaultMarketingSequence,
  parseMarketingAudienceCsv,
  parseMarketingSequenceDraft,
  prepareMarketingAudienceImport,
} from "../src/lib/marketing-audience.ts"

test("purchased photographer lists are normalized, deduplicated, and quarantined", () => {
  const rows = parseMarketingAudienceCsv([
    "email,first_name,last_name,country",
    '"PHOTO@example.com","Ana","Rivera","US"',
    "photo@example.com,Duplicate,Person,US",
    "second@example.com,Lee,Stone,US",
  ].join("\n"))
  const prepared = prepareMarketingAudienceImport({ rows, sourceType: "PURCHASED" })

  assert.equal(prepared.duplicateCount, 1)
  assert.deepEqual(prepared.recipients.map((recipient) => recipient.email), ["photo@example.com", "second@example.com"])
  assert.deepEqual(prepared.recipients.map((recipient) => recipient.status), ["PURCHASED_HOLD", "PURCHASED_HOLD"])
  assert.equal(prepared.summary.PURCHASED_HOLD, 2)
  assert.equal(prepared.summary.ELIGIBLE, 0)
})

test("suppression and existing relationships override opt-in eligibility", () => {
  const rows = parseMarketingAudienceCsv([
    "email,first_name,consent_date,consent_source",
    "suppressed@example.com,Sam,2026-10-01,PhotoView workshop form",
    "member@example.com,Mel,2026-10-02,PhotoView webinar form",
    "allowed@example.com,Alex,2026-10-03,PhotoView signup form",
  ].join("\n"))
  const prepared = prepareMarketingAudienceImport({
    existingEmails: ["MEMBER@example.com"],
    rows,
    sourceType: "EXPLICIT_OPT_IN",
    suppressedHashes: [emailRecipientHash("suppressed@example.com")],
  })

  assert.deepEqual(prepared.recipients.map((recipient) => recipient.status), ["SUPPRESSED", "EXISTING_HOLD", "ELIGIBLE"])
  assert.equal(prepared.summary.SUPPRESSED, 1)
  assert.equal(prepared.summary.EXISTING_HOLD, 1)
  assert.equal(prepared.summary.ELIGIBLE, 1)
})

test("an opt-in import stays on hold when permission evidence is incomplete", () => {
  const rows = parseMarketingAudienceCsv([
    "email,consent_date,consent_source",
    "missing-date@example.com,,PhotoView form",
    "missing-source@example.com,2026-10-03,",
    "invalid-address,,",
  ].join("\n"))
  const prepared = prepareMarketingAudienceImport({ rows, sourceType: "EXPLICIT_OPT_IN" })

  assert.deepEqual(prepared.recipients.map((recipient) => recipient.status), ["CONSENT_HOLD", "CONSENT_HOLD", "INVALID"])
  assert.equal(prepared.summary.ELIGIBLE, 0)
})

test("CSV parsing supports quoted commas and rejects missing email headers", () => {
  const [row] = parseMarketingAudienceCsv('email,first_name,consent_date,consent_source\nphoto@example.com,"Ana, Marie",2026-10-03,"Studio signup, Boston"')
  assert.equal(row.firstName, "Ana, Marie")
  assert.equal(row.consentSource, "Studio signup, Boston")
  assert.throws(() => parseMarketingAudienceCsv("first_name,last_name\nAna,Rivera"), /email column/)
})

test("marketing sequence drafts remain review-only content with bounded fields", () => {
  const defaults = defaultMarketingSequence()
  assert.equal(defaults.length, 3)
  assert.deepEqual(defaults.map((step) => step.position), [1, 2, 3])
  assert.ok(defaults.every((step) => step.body.includes("https://photoview.io/register")))

  const parsed = parseMarketingSequenceDraft([
    { body: " First message ", delayDays: -2, subject: " Hello " },
    { body: " Follow-up ", delayDays: 99, subject: " Next " },
  ])
  assert.deepEqual(parsed, [
    { body: "First message", delayDays: 0, position: 1, subject: "Hello" },
    { body: "Follow-up", delayDays: 60, position: 2, subject: "Next" },
  ])
})
