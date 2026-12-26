import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import { createArchiveDeviceToken } from "@/lib/archive-device-token"
import { getPrismaClient } from "@/lib/db"
import { isSameOriginRequest } from "@/lib/request-origin"

const sourceSchema = z.object({
  agentVersion: z.string().trim().max(50).optional(),
  deviceIdentifier: z.string().trim().min(1).max(200),
  deviceName: z.string().trim().min(1).max(200),
  kind: z.enum(["DESKTOP_FOLDER", "DESKTOP_DRIVE", "IOS_DEVICE"]),
  label: z.string().trim().min(1).max(200),
  rootPath: z.string().trim().max(1000).optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const sources = await getPrismaClient().archiveSource.findMany({
    orderBy: { updatedAt: "desc" },
    select: { _count: { select: { assets: true } }, agentVersion: true, createdAt: true, deviceIdentifier: true, deviceName: true, id: true, kind: true, label: true, lastSeenAt: true, lastSuccessfulAt: true, pausedReason: true, rootPath: true, status: true, tokenLastFour: true, updatedAt: true },
    where: { workspaceId: session.user.workspaceId },
  })
  return NextResponse.json({ sources: sources.map((source) => ({ ...source, createdAt: source.createdAt.toISOString(), lastSeenAt: source.lastSeenAt?.toISOString() ?? null, lastSuccessfulAt: source.lastSuccessfulAt?.toISOString() ?? null, updatedAt: source.updatedAt.toISOString() })) }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const parsed = sourceSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Enter a device, source name, and valid Archive source type." }, { status: 400 })
  const workspaceId = session.user.workspaceId
  const existing = await getPrismaClient().archiveSource.findFirst({ where: { deviceIdentifier: parsed.data.deviceIdentifier, kind: parsed.data.kind, label: parsed.data.label, workspaceId } })
  const source = existing ?? await getPrismaClient().archiveSource.create({ data: { ...parsed.data, lastSeenAt: new Date(), status: "ACTIVE", workspaceId } })
  const credential = createArchiveDeviceToken(source.id)
  const updated = await getPrismaClient().archiveSource.update({ data: { agentVersion: parsed.data.agentVersion, deviceTokenHash: credential.hash, lastSeenAt: new Date(), revokedAt: null, status: "ACTIVE", tokenCreatedAt: new Date(), tokenLastFour: credential.lastFour }, where: { id: source.id } })
  await getPrismaClient().archiveAuditEvent.create({ data: { action: existing ? "SOURCE_TOKEN_ROTATED" : "SOURCE_REGISTERED", actorUserId: session.user.id, metadata: { deviceName: updated.deviceName, kind: updated.kind, label: updated.label, rootPath: updated.rootPath }, subjectId: updated.id, subjectType: "ArchiveSource", workspaceId } })
  return NextResponse.json({ source: { id: updated.id, kind: updated.kind, label: updated.label, status: updated.status, tokenLastFour: updated.tokenLastFour }, token: credential.token, warning: "This device token is shown once. Store it in the operating system credential vault." }, { status: existing ? 200 : 201 })
}
