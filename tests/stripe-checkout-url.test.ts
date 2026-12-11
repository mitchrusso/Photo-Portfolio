import assert from "node:assert/strict"
import test from "node:test"

import { safeStripeCheckoutUrl } from "../src/lib/stripe-checkout-url.ts"

test("checkout redirects accept only credential-free Stripe HTTPS URLs", () => {
  assert.equal(
    safeStripeCheckoutUrl("https://checkout.stripe.com/c/pay/cs_test_123#fid=test"),
    "https://checkout.stripe.com/c/pay/cs_test_123#fid=test",
  )
  assert.equal(safeStripeCheckoutUrl("http://checkout.stripe.com/c/pay/cs_test_123"), null)
  assert.equal(safeStripeCheckoutUrl("https://checkout.stripe.com.evil.example/c/pay/cs_test_123"), null)
  assert.equal(safeStripeCheckoutUrl("https://user:password@checkout.stripe.com/c/pay/cs_test_123"), null)
  assert.equal(safeStripeCheckoutUrl("javascript:alert(1)"), null)
  assert.equal(safeStripeCheckoutUrl("not a URL"), null)
})
