import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

function source(path: string) {
  return readFileSync(join(process.cwd(), path), "utf8")
}

test("account capture creates only pending setup state and sends a one-time magic link", () => {
  const route = source("src/app/api/trial/account/route.ts")
  const schema = source("prisma/schema.prisma")
  const userModel = schema.match(/model User \{[\s\S]*?\n\}/)?.[0] ?? ""

  assert.match(route, /firstName: z\.string\(\)\.trim\(\)\.min\(1\)\.max\(80\)/)
  assert.match(route, /status: "PENDING"/)
  assert.match(route, /requestMagicLogin\(email, \{ forceResend: true \}\)/)
  assert.match(route, /error\.code !== "P2002"/)
  assert.doesNotMatch(route, /password/i)
  assert.doesNotMatch(userModel, /passwordHash/)
})

test("an existing completed account cannot be replaced by signup", () => {
  const route = source("src/app/api/trial/account/route.ts")

  assert.match(route, /if \(existingSetup\?\.status !== "PENDING"\)/)
  assert.match(route, /An account already exists for this email/)
})

test("reserved example domains are rejected before account creation and email delivery", () => {
  const route = source("src/app/api/trial/account/route.ts")

  assert.match(route, /isReservedEmailAddress\(email\)/)
  assert.ok(route.indexOf("isReservedEmailAddress(email)") < route.indexOf("getPrismaClient()"))
  assert.ok(route.indexOf("isReservedEmailAddress(email)") < route.indexOf("requestMagicLogin(email"))
})
