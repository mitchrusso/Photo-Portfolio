import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { archivePurgeAfter } from "@/lib/archive-storage"
import { getPrismaClient } from "@/lib/db"
import { isSameOriginRequest } from "@/lib/request-origin"
import { getSubscriptionWriteBlock } from "@/lib/subscription-api"

type RouteProps = { params: Promise<{ assetId: string }> }

async function access(request: Request, { params }: RouteProps) {
  if (!isSameOriginRequest(request)) return { response: NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 }) }
  const session = await auth()
  if (!session?.user?.workspaceId) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  const writeBlock = await getSubscriptionWriteBlock(session.user.workspaceId)
  if (writeBlock) return { response: writeBlock }
  const { assetId } = await params
  return { assetId, userId: session.user.id, workspaceId: session.user.workspaceId }
}

export async function DELETE(request: Request, props: RouteProps) {
  const result = await access(request, props)
  if ("response" in result) return result.response
  const deletedAt = new Date()
  const updated = await getPrismaClient().archiveAsset.updateMany({
    data: { deletedAt, purgeAfter: archivePurgeAfter(deletedAt) },
    where: {
      deletedAt: null,
      id: result.assetId,
      status: "AVAILABLE",
      workspaceId: result.workspaceId,
    },
  })
  if (updated.count !== 1) return NextResponse.json({ error: "Archive file not found or already deleted." }, { status: 404 })
  await getPrismaClient().archiveAuditEvent.create({ data: { action: "ASSET_MOVED_TO_RECENTLY_DELETED", actorUserId: result.userId, subjectId: result.assetId, subjectType: "ArchiveAsset", workspaceId: result.workspaceId } })
  return NextResponse.json({ ok: true, purgeAfter: archivePurgeAfter(deletedAt).toISOString() })
}

export async function PATCH(request: Request, props: RouteProps) {
  const result = await access(request, props)
  if ("response" in result) return result.response
  const restored = await getPrismaClient().archiveAsset.updateMany({
    data: { deletedAt: null, purgeAfter: null },
    where: {
      deletedAt: { not: null },
      id: result.assetId,
      purgeAfter: { gt: new Date() },
      status: "AVAILABLE",
      workspaceId: result.workspaceId,
    },
  })
  if (restored.count !== 1) return NextResponse.json({ error: "This archive file is no longer available for recovery." }, { status: 410 })
  await getPrismaClient().archiveAuditEvent.create({ data: { action: "ASSET_RECOVERED", actorUserId: result.userId, subjectId: result.assetId, subjectType: "ArchiveAsset", workspaceId: result.workspaceId } })
  return NextResponse.json({ ok: true })
}
