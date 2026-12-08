import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

import {
  adminAccessDeniedPath,
  resolveLoginReturnPath,
  resolveSignOutRedirect,
} from "../src/lib/login-return-path.ts"

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

test("an administrator can switch identities and return to the requested admin screen", () => {
  assert.equal(resolveLoginReturnPath("/admin"), "/admin")
  assert.equal(resolveLoginReturnPath("/admin?tab=coupons"), "/admin?tab=coupons")
  assert.equal(resolveLoginReturnPath("/admin/feedback?type=features"), "/admin/feedback?type=features")
  assert.equal(
    adminAccessDeniedPath("/admin?tab=coupons"),
    "/account?reason=admin-required&next=%2Fadmin%3Ftab%3Dcoupons",
  )
  assert.equal(
    resolveSignOutRedirect("/login?next=%2Fadmin%3Ftab%3Dcoupons&reason=admin-required"),
    "/login?next=%2Fadmin%3Ftab%3Dcoupons&reason=admin-required",
  )
})

test("account switching cannot be turned into an external redirect", () => {
  assert.equal(resolveLoginReturnPath("//example.com/admin"), "/dashboard")
  assert.equal(resolveLoginReturnPath("/admin\\example.com"), "/dashboard")
  assert.equal(resolveSignOutRedirect("https://example.com"), "/login")
  assert.equal(resolveSignOutRedirect("//example.com"), "/login")
  assert.equal(resolveSignOutRedirect("/login\\example.com"), "/login")
})

test("the rejected-admin screen identifies the active email and offers an email switch", () => {
  const proxy = source("src/proxy.ts")
  const accountPage = source("src/app/account/page.tsx")
  const loginPage = source("src/app/login/page.tsx")
  const logoutButton = source("src/components/auth/logout-button.tsx")

  assert.match(proxy, /adminAccessDeniedPath/)
  assert.match(proxy, /if \(isAdminRoute\) \{[\s\S]*loginUrl\.searchParams\.set\("next", `\$\{pathname\}\$\{req\.nextUrl\.search\}`\)[\s\S]*loginUrl\.searchParams\.set\("reason", "admin-required"\)/)
  assert.match(accountPage, /Signed in as/)
  assert.match(accountPage, /Switch account and enter email/)
  assert.match(accountPage, /redirectTo=\{switchAccountLoginPath\}/)
  assert.match(loginPage, /Sign in with the PhotoView administrator email/)
  assert.match(logoutButton, /resolveSignOutRedirect\(redirectTo\)/)
})

test("administrators with coupon permission receive a visible Coupon Center shortcut", () => {
  const adminPage = source("src/app/admin/page.tsx")

  assert.match(adminPage, /hasAdminCapability\(session, "coupons"\)/)
  assert.match(adminPage, /href="\/admin\?tab=coupons"/)
  assert.match(adminPage, /<TicketPercent className="size-4" \/>[\s\S]*Coupon Center/)
})
