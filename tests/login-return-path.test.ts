import assert from "node:assert/strict"
import test from "node:test"
import {
  DEFAULT_LOGIN_RETURN_PATH,
  resolveLoginReturnPath,
  WEBSITE_BUILDER_RETURN_PATH,
} from "../src/lib/login-return-path.ts"

test("login return paths preserve safe dashboard destinations", () => {
  assert.equal(resolveLoginReturnPath("/dashboard?panel=website"), WEBSITE_BUILDER_RETURN_PATH)
  assert.equal(resolveLoginReturnPath("/dashboard?panel=library"), "/dashboard?panel=library")
  assert.equal(resolveLoginReturnPath("/dashboard"), DEFAULT_LOGIN_RETURN_PATH)
})

test("login return paths preserve same-origin PhotoView admin destinations", () => {
  assert.equal(resolveLoginReturnPath("/admin"), "/admin")
  assert.equal(resolveLoginReturnPath("/admin?tab=coupons"), "/admin?tab=coupons")
  assert.equal(resolveLoginReturnPath("/admin/feedback?type=features"), "/admin/feedback?type=features")
})

test("login return paths reject external and unrelated destinations", () => {
  assert.equal(resolveLoginReturnPath("https://example.com"), DEFAULT_LOGIN_RETURN_PATH)
  assert.equal(resolveLoginReturnPath("//example.com"), DEFAULT_LOGIN_RETURN_PATH)
  assert.equal(resolveLoginReturnPath("/admin\\example.com"), DEFAULT_LOGIN_RETURN_PATH)
  assert.equal(resolveLoginReturnPath("/pricing"), DEFAULT_LOGIN_RETURN_PATH)
  assert.equal(resolveLoginReturnPath(undefined), DEFAULT_LOGIN_RETURN_PATH)
})
