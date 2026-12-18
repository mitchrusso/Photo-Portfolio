import { createHash, timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { deliverSupportEmailOutbox, reconcileSupportEmailDelivery } from "@/lib/support-email-outbox"

const TOKEN_HASH = "8cb5a8594ebb291bd3f317ef5711b43d241890179c6d213b92e4c2e703bb3e7e"
const DELIVERY_KEY = "support-fixed:cmxse4fk1004708ld5h7fbhur:lightroom-display-variants:v1"

function hasValidToken(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  const actual = Buffer.from(createHash("sha256").update(token).digest("hex"))
  const expected = Buffer.from(TOKEN_HASH)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function POST(request: NextRequest) {
  if (!hasValidToken(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const outcomes = await deliverSupportEmailOutbox({ deliveryKey: DELIVERY_KEY, limit: 1 })
  const reconciliation = await reconcileSupportEmailDelivery({ limit: 10 })
  return NextResponse.json({ outcomes, reconciliation })
}
