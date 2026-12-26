import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import { verifyArchiveAssetIntegrity } from "@/lib/archive-integrity"
import { getPrismaClient } from "@/lib/db"
import { isSameOriginRequest } from "@/lib/request-origin"

const schema = z.object({ assetIds: z.array(z.string().trim().min(1).max(100)).min(1).max(100) })

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const parsed = schema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Select between 1 and 100 available Archive files." }, { status: 400 })
  const assetIds = [...new Set(parsed.data.assetIds)]
  const owned = await getPrismaClient().archiveAsset.findMany({ select: { id: true }, where: { deletedAt: null, id: { in: assetIds }, status: "AVAILABLE", workspaceId: session.user.workspaceId } })
  if (owned.length !== assetIds.length) return NextResponse.json({ error: "One or more selected files are unavailable. Refresh Archive and select them again." }, { status: 409 })
  const results = []
  for (const asset of owned) results.push(await verifyArchiveAssetIntegrity({ assetId: asset.id, workspaceId: session.user.workspaceId }))
  const failed = results.filter((result) => result.checked && "ok" in result && !result.ok).length
  await getPrismaClient().archiveAuditEvent.create({ data: { action: "INTEGRITY_CHECK_RUN", actorUserId: session.user.id, metadata: { checked: results.length, failed }, subjectType: "ArchiveIntegrityBatch", workspaceId: session.user.workspaceId } })
  return NextResponse.json({ checked: results.length, failed, ok: failed === 0 })
}
