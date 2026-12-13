import assert from "node:assert/strict"
import test from "node:test"

import { settleWithin, type TimeoutScheduler } from "../src/lib/feedback-screenshot-timeout.ts"

function controlledScheduler() {
  let callback: (() => void) | undefined
  let cleared = 0
  let requestedDelay: number | undefined
  const handle = {} as ReturnType<typeof setTimeout>
  const scheduler: TimeoutScheduler = {
    clearTimeout(receivedHandle) {
      assert.equal(receivedHandle, handle)
      cleared += 1
    },
    setTimeout(receivedCallback, delayMs) {
      callback = receivedCallback
      requestedDelay = delayMs
      return handle
    },
  }

  return {
    cleared: () => cleared,
    fire: () => callback?.(),
    requestedDelay: () => requestedDelay,
    scheduler,
  }
}

test("settleWithin turns a stalled screenshot stage into a clear timeout failure", async () => {
  const timer = controlledScheduler()
  const pending = settleWithin(
    new Promise<never>(() => undefined),
    5_000,
    "Screenshot preparation timed out.",
    timer.scheduler,
  )

  assert.equal(timer.requestedDelay(), 5_000)
  timer.fire()

  await assert.rejects(pending, /Screenshot preparation timed out\./)
  assert.equal(timer.cleared(), 1)
})
test("settleWithin preserves a successful screenshot stage and cancels its deadline", async () => {
  const timer = controlledScheduler()

  await assert.doesNotReject(async () => {
    assert.equal(await settleWithin(Promise.resolve("captured"), 5_000, "Timed out.", timer.scheduler), "captured")
  })
  assert.equal(timer.cleared(), 1)
})
// End of screenshot timeout behavioral coverage.
