import { getReturningArchiveOffer } from "@/lib/archive-returning-offer"
import { NextResponse } from "next/server"

import { getPrismaClient } from "@/lib/db"
import { archiveLaunchOfferEligible, ARCHIVE_LAUNCH_OFFER_END } from "@/lib/archive-launch-offer"

import { auth } from "@/auth"
import {
  ArchiveProvisioningError,
  createArchiveProvisioningCheckout,
  waiveArchiveProvisioningFee,
} from "@/lib/archive-provisioning"
import { getAppUrl } from "@/lib/app-url"
import { isSameOriginRequest } from "@/lib/request-origin"
import { getSubscriptionWriteBlock } from "@/lib/subscription-api"

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const writeBlock = await getSubscriptionWriteBlock(session.user.workspaceId)
  if (writeBlock) return writeBlock

  try {
    const subscription = await getPrismaClient().subscription.findUnique({
      where: { workspaceId: session.user.workspaceId },
      include: { workspace: true },
    })
    const returningOffer = await getReturningArchiveOffer(session.user.workspaceId)
    if (archiveLaunchOfferEligible(subscription, new Date(), returningOffer?.expiresAt)) {
      await waiveArchiveProvisioningFee({
        workspaceId: session.user.workspaceId,
        waivedByUserId: session.user.id ?? null,
        reason: `Year-end subscriber offer: redeemed before ${ARCHIVE_LAUNCH_OFFER_END}. No setup charge.`,
      })
      return NextResponse.json({ alreadyActive: true, checkoutUrl: null })
    }
    if (process.env.ARCHIVE_STRIPE_ACTIVATION_ENABLED !== "1") {
      return NextResponse.json({ error: "The Archive setup offer has ended or is unavailable for this account. Contact PhotoView for activation." }, { status: 503 })
    }
    const checkout = await createArchiveProvisioningCheckout({
      appUrl: getAppUrl(request),
      workspaceId: session.user.workspaceId,
    })
    return NextResponse.json(checkout)
  } catch (error) {
    if (error instanceof ArchiveProvisioningError) {
      return NextResponse.json({ code: error.code, error: error.message }, { status: error.status })
    }
    return NextResponse.json({ error: "Archive activation checkout could not be started." }, { status: 502 })
  }
}
