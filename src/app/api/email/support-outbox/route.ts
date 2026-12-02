import { NextResponse } from "next/server"

import { hasAuthorizedBearerSecret } from "@/lib/bearer-auth"
import { reconcileResendDeliveryReceipts } from "@/lib/resend-delivery-reconciliation"
import { deliverSupportEmailOutbox } from "@/lib/support-email-outbox"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  if (!hasAuthorizedBearerSecret(request, [process.env.CRON_SECRET, process.env.EMAIL_AUTOMATION_SECRET])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const requestedDeliveryKey = new URL(request.url).searchParams.get("deliveryKey")?.trim() || null
  if (requestedDeliveryKey && requestedDeliveryKey.length > 240) {
    return NextResponse.json({ error: "Invalid delivery key" }, { status: 400 })
  }
  const [outcomes, deliveryReceipts] = await Promise.all([
    deliverSupportEmailOutbox(requestedDeliveryKey ? { deliveryKey: requestedDeliveryKey, limit: 1 } : {}),
    reconcileResendDeliveryReceipts(),
  ])
  return NextResponse.json({ deliveryReceipts, ok: true, outcomes })
}

export const POST = GET
