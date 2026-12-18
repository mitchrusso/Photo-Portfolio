import { createHash, timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { deliverSupportEmailOutbox, reconcileSupportEmailDelivery } from "@/lib/support-email-outbox"

const TOKEN_HASH = "bcc6c0e8bf6c7c3cc5c81a6c712a4eca91935f7461c59e97e22db55c449b2676"
const DELIVERY_KEY = "feedback-feature-implemented:cmwmnr1uq0000x5uecz28qonf"

function hasValidToken(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  const actual = Buffer.from(createHash("sha256").update(token).digest("hex"))
  const expected = Buffer.from(TOKEN_HASH)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function POST(request: NextRequest) {
  if (!hasValidToken(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const outcomes = await deliverSupportEmailOutbox({ deliveryKey: DELIVERY_KEY, limit: 1 })
  const reconciliation = await reconcileSupportEmailDelivery({ limit: 20 })
  return NextResponse.json({ outcomes, reconciliation })
}
