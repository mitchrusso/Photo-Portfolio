import assert from "node:assert/strict"
import test from "node:test"

import {
  addTestimonialRequestToSupportAnswer,
  SUPPORT_TESTIMONIAL_REQUEST,
} from "../src/lib/support-testimonial-request.ts"

test("answered subscriber questions include a direct testimonial form link before the signoff", () => {
  const body = [
    "Hi Steve,",
    "",
    "Here is the answer to your question.",
    "",
    "Best,",
    "PhotoView.io Support",
    "",
    "Reference: case-123",
  ].join("\n")

  const result = addTestimonialRequestToSupportAnswer(body, "ANSWERED")

  assert.match(result, new RegExp(`${SUPPORT_TESTIMONIAL_REQUEST.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\n\\nBest,`))
  assert.equal(result.match(/https:\/\/photoview\.io\/dashboard\?testimonial=1/g)?.length, 1)
})

test("testimonial request is added to every final subscriber-facing support response", () => {
  for (const status of ["ANSWERED", "FIXED", "IMPLEMENTED", "DECLINED"]) {
    assert.match(addTestimonialRequestToSupportAnswer("Subscriber update.", status), /dashboard\?testimonial=1/)
  }
})

test("testimonial request is not added to acknowledgments or internal alerts", () => {
  const body = "Thank you. We saved your report and will follow up."
  assert.equal(addTestimonialRequestToSupportAnswer(body, null), body)
  assert.equal(addTestimonialRequestToSupportAnswer(body, "RECEIVED"), body)
  assert.equal(addTestimonialRequestToSupportAnswer(body, "AWAITING_APPROVAL"), body)
})

test("testimonial request is appended once when an answer has no standard signoff", () => {
  const first = addTestimonialRequestToSupportAnswer("Here is your answer.", "ANSWERED")
  const second = addTestimonialRequestToSupportAnswer(first, "ANSWERED")

  assert.equal(first, `Here is your answer.\n\n${SUPPORT_TESTIMONIAL_REQUEST}`)
  assert.equal(second, first)
})
