import { NextResponse } from "next/server"

import { auth } from "@/auth"
import {
  ArchiveProvisioningError,
  createArchiveProvisioningCheckout,
} from "@/lib/archive-provisioning"
import { getAppUrl } from "@/lib/app-url"
import { isSameOriginRequest } from "@/lib/request-origin"
import { getSubscriptionWriteBlock } from "@/lib/subscription-api"

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  if (process.env.ARCHIVE_STRIPE_ACTIVATION_ENABLED !== "1") {
    return NextResponse.json({ error: "Archive billing is paused while PhotoView finalizes pricing. Approved pilot accounts can be enabled by an administrator." }, { status: 503 })
  }
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const writeBlock = await getSubscriptionWriteBlock(session.user.workspaceId)
  if (writeBlock) return writeBlock

  try {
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
