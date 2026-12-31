import assert from "node:assert/strict"
import test from "node:test"
import {
  DEFAULT_LOGIN_RETURN_PATH,
  resolveLoginReturnPath,
  resolveAuthenticatedLoginPath,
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

test("desktop connection survives login without permitting arbitrary archive redirects", () => {
  const path = "/archive/connect?request=31be3a27-6452-4d65-a128-d702020fa632"
  assert.equal(resolveLoginReturnPath(path), path)
  for (const value of ["/archive/connect?request=x", `${path}&next=https://example.com`, "/archive/connect/elsewhere"]) {
    assert.equal(resolveLoginReturnPath(value), DEFAULT_LOGIN_RETURN_PATH)
  }
})


test("email confirmation preserves desktop requests for subscriber and operator accounts", () => {
  const path = "/archive/connect?request=31be3a27-6452-4d65-a128-d702020fa632"
  for (const role of ["USER", "SUPERADMIN", "SUPPORT"]) assert.equal(resolveAuthenticatedLoginPath(path, role), path)
  assert.equal(resolveAuthenticatedLoginPath("/dashboard", "SUPERADMIN"), "/admin")
  assert.equal(resolveAuthenticatedLoginPath("/dashboard", "SUPPORT"), "/admin")
  assert.equal(resolveAuthenticatedLoginPath("/dashboard?panel=website", "USER"), WEBSITE_BUILDER_RETURN_PATH)
})

test("returning subscribers can reach plan options after login", () => {
 assert.equal(resolveLoginReturnPath("/account"), "/account")
 assert.equal(resolveAuthenticatedLoginPath("/account", "USER"), "/account")
 assert.equal(resolveLoginReturnPath("/account/other"), DEFAULT_LOGIN_RETURN_PATH)
})
