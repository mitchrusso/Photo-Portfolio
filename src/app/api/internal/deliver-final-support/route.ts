import { createHash, timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { deliverSupportEmailOutbox, reconcileSupportEmailDelivery } from "@/lib/support-email-outbox"

const TOKEN_HASH = "c9742e069213036a2896d8fb32b7d6c120d77bbcb4d660dce82858ad79ae7f4f"
const DELIVERY_KEYS = {
  hans: "support-fixed:cmxj70d28000008jppvoy4ugw:server-jxl-final:v1",
  wayne: "support-implemented:cmxc9jirx000708l8u2i80cei:photo-edge-scroll:v1",
} as const

function hasValidToken(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  const actual = Buffer.from(createHash("sha256").update(token).digest("hex"))
  const expected = Buffer.from(TOKEN_HASH)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function POST(request: NextRequest) {
  if (!hasValidToken(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const caseKey = request.nextUrl.searchParams.get("case")
  if (caseKey !== "hans" && caseKey !== "wayne") {
    return NextResponse.json({ error: "Unknown support case." }, { status: 400 })
  }
  const outcomes = await deliverSupportEmailOutbox({ deliveryKey: DELIVERY_KEYS[caseKey], limit: 1 })
  const reconciliation = await reconcileSupportEmailDelivery({ limit: 20 })
  return NextResponse.json({ outcomes, reconciliation })
}
