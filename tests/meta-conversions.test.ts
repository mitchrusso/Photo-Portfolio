import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

test("Meta browser and server events share event IDs for deduplication", () => {
  const pixel = read("src/components/analytics/meta-pixel.tsx")
  const conversion = read("src/components/analytics/meta-conversion-event.tsx")

  assert.match(pixel, /\{ eventID: eventId \}/)
  assert.match(pixel, /\/api\/analytics\/meta-conversions/)
  assert.doesNotMatch(pixel, /fbq\('track','PageView'\)/)
  assert.match(conversion, /trackMetaConversionEvent\(eventName, eventId\.current!\)/)
})

test("Meta server events require consent and honor Global Privacy Control", () => {
  const route = read("src/app/api/analytics/meta-conversions/route.ts")

  assert.match(route, /PRIVACY_CONSENT_KEY/)
  assert.match(route, /!== "granted"/)
  assert.match(route, /headers\.get\("sec-gpc"\) === "1"/)
  assert.match(route, /META_CONVERSIONS_ACCESS_TOKEN/)
  assert.match(route, /action_source: "website"/)
  assert.match(route, /event_id: parsed\.eventId/)
  assert.match(route, /client_ip_address/)
  assert.match(route, /client_user_agent/)
  assert.match(route, /userData\.fbp/)
  assert.match(route, /userData\.fbc/)
  assert.doesNotMatch(route, /\bem\s*:/)
})

test("PhotoView discloses Meta browser and server-side advertising measurement", () => {
  const privacy = read("src/app/privacy/page.tsx")
  assert.match(privacy, /Meta Pixel and Conversions API/)
  assert.match(privacy, /does not send names, email addresses, phone numbers, or subscriber account identifiers/)
})
