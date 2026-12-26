import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import { getPrismaClient } from "@/lib/db"
import { isSameOriginRequest } from "@/lib/request-origin"

type RouteProps = { params: Promise<{ sourceId: string }> }
const schema = z.object({ action: z.enum(["pause", "resume", "revoke"]), reason: z.string().trim().max(500).optional() })

export async function PATCH(request: NextRequest, { params }: RouteProps) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const parsed = schema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Choose pause, resume, or revoke." }, { status: 400 })
  const { sourceId } = await params
  const action = parsed.data.action
  const updated = await getPrismaClient().archiveSource.updateMany({
    data: action === "pause"
      ? { pausedReason: parsed.data.reason || "Paused by subscriber", status: "PAUSED" }
      : action === "resume"
        ? { pausedReason: null, revokedAt: null, status: "ACTIVE" }
        : { deviceTokenHash: null, pausedReason: parsed.data.reason || "Revoked by subscriber", revokedAt: new Date(), status: "REVOKED", tokenLastFour: null },
    where: { id: sourceId, workspaceId: session.user.workspaceId },
  })
  if (updated.count !== 1) return NextResponse.json({ error: "Archive source not found." }, { status: 404 })
  await getPrismaClient().archiveAuditEvent.create({ data: { action: `SOURCE_${action.toUpperCase()}`, actorUserId: session.user.id, metadata: { reason: parsed.data.reason || null }, subjectId: sourceId, subjectType: "ArchiveSource", workspaceId: session.user.workspaceId } })
  return NextResponse.json({ ok: true })
}
