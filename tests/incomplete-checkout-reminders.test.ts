import assert from "node:assert/strict"
import test from "node:test"
import {
  getNextIncompleteCheckoutReminder,
  isIncompleteCheckoutEligible,
} from "../src/lib/incomplete-checkout-reminders.ts"

const createdAt = new Date("2026-12-01T12:00:00.000Z")

test("only incomplete subscriptions without Stripe billing identifiers are eligible", () => {
  assert.equal(isIncompleteCheckoutEligible({ status: "INCOMPLETE" }), true)
  assert.equal(isIncompleteCheckoutEligible({ status: "ACTIVE" }), false)
  assert.equal(isIncompleteCheckoutEligible({ status: "INCOMPLETE", stripeCustomerId: "cus_123" }), false)
  assert.equal(isIncompleteCheckoutEligible({ status: "INCOMPLETE", stripeSubscriptionId: "sub_123" }), false)
})

test("the first reminder waits one hour", () => {
  assert.equal(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries: [],
    now: new Date("2026-12-01T12:59:59.999Z"),
  }), null)

  assert.deepEqual(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries: [],
    now: new Date("2026-12-01T13:00:00.000Z"),
  })?.stage, 1)
})

test("the second reminder waits three days after the first successful send", () => {
  const firstSentAt = new Date("2026-12-02T14:00:00.000Z")
  const deliveries = [{
    automationKey: "checkout_completion_reminder_1",
    sentAt: firstSentAt,
    status: "SENT",
  }]

  assert.equal(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries,
    now: new Date("2026-12-05T13:59:59.999Z"),
  }), null)
  assert.equal(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries,
    now: new Date("2026-12-05T14:00:00.000Z"),
  })?.stage, 2)
})

test("the final reminder waits seven days after the second and the sequence then stops", () => {
  const deliveries = [
    {
      automationKey: "checkout_completion_reminder_1",
      sentAt: new Date("2026-12-02T14:00:00.000Z"),
      status: "SENT",
    },
    {
      automationKey: "checkout_completion_reminder_2",
      sentAt: new Date("2026-12-05T14:00:00.000Z"),
      status: "SENT",
    },
  ]
  assert.equal(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries,
    now: new Date("2026-12-12T14:00:00.000Z"),
  })?.stage, 3)

  assert.equal(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries: [
      ...deliveries,
      {
        automationKey: "checkout_completion_reminder_3",
        sentAt: new Date("2026-12-12T14:00:00.000Z"),
        status: "SENT",
      },
    ],
    now: new Date("2027-01-12T14:00:00.000Z"),
  }), null)
})

test("a failed reminder remains the next stage so the idempotency layer can retry it", () => {
  assert.equal(getNextIncompleteCheckoutReminder({
    createdAt,
    deliveries: [{
      automationKey: "checkout_completion_reminder_1",
      sentAt: null,
      status: "FAILED",
    }],
    now: new Date("2026-12-02T14:00:00.000Z"),
  })?.stage, 1)
})
