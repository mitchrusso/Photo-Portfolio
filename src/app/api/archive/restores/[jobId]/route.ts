import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import { authenticateArchiveDevice } from "@/lib/archive-device-auth"
import { getPrismaClient } from "@/lib/db"
import { isSameOriginRequest } from "@/lib/request-origin"

export const dynamic = "force-dynamic"

type RouteProps = { params: Promise<{ jobId: string }> }

const progressSchema = z.object({
  items: z.array(z.object({
    assetId: z.string().trim().min(1).max(100),
    lastError: z.string().trim().max(1000).optional(),
    status: z.enum(["IN_PROGRESS", "COMPLETED", "FAILED", "CANCELED"]),
  })).min(1).max(500),
})

export async function GET(request: NextRequest, { params }: RouteProps) {
  const session = await auth()
  const device = session?.user?.workspaceId ? null : await authenticateArchiveDevice(request)
  const workspaceId = session?.user?.workspaceId ?? device?.workspaceId
  if (!workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { jobId } = await params
  const job = await getPrismaClient().archiveRestoreJob.findFirst({
    include: { items: { include: { asset: { select: { checksumSha256: true, fileName: true, id: true, relativePath: true, sizeBytes: true, versionNumber: true } } }, orderBy: { createdAt: "asc" } } },
    where: { id: jobId, workspaceId, ...(device ? { sourceId: device.id } : {}) },
  })
  if (!job) return NextResponse.json({ error: "Recovery job not found." }, { status: 404 })
  const payload = {
    completedAt: job.completedAt?.toISOString() ?? null,
    completedBytes: Number(job.completedBytes),
    completedFiles: job.completedFiles,
    conflictPolicy: job.conflictPolicy,
    createdAt: job.createdAt.toISOString(),
    destination: job.destination,
    destinationPath: job.destinationPath,
    failedFiles: job.failedFiles,
    id: job.id,
    items: job.items.map((item) => ({ ...item, asset: { ...item.asset, sizeBytes: Number(item.asset.sizeBytes) }, completedAt: item.completedAt?.toISOString() ?? null, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() })),
    manifest: job.manifest,
    requestedBytes: Number(job.requestedBytes),
    requestedFiles: job.requestedFiles,
    scope: job.scope,
    status: job.status,
  }
  if (request.nextUrl.searchParams.get("download") === "1") {
    return NextResponse.json(payload, { headers: { "Cache-Control": "no-store", "Content-Disposition": `attachment; filename="photoview-restore-${job.id}.json"` } })
  }
  return NextResponse.json({ job: payload }, { headers: { "Cache-Control": "no-store" } })
}

export async function PATCH(request: NextRequest, { params }: RouteProps) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { jobId } = await params
  const updated = await getPrismaClient().archiveRestoreJob.updateMany({
    data: { completedAt: new Date(), status: "CANCELED" },
    where: { id: jobId, status: { in: ["PREPARING", "READY", "IN_PROGRESS"] }, workspaceId: session.user.workspaceId },
  })
  if (updated.count !== 1) return NextResponse.json({ error: "This recovery is already complete or unavailable." }, { status: 409 })
  await getPrismaClient().archiveAuditEvent.create({ data: { action: "RESTORE_CANCELED", actorUserId: session.user.id, subjectId: jobId, subjectType: "ArchiveRestoreJob", workspaceId: session.user.workspaceId } })
  return NextResponse.json({ ok: true })
}

export async function PUT(request: NextRequest, { params }: RouteProps) {
  const device = await authenticateArchiveDevice(request)
  if (!device) return NextResponse.json({ error: "A paired Archive desktop is required." }, { status: 401 })
  const parsed = progressSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Enter valid restore progress." }, { status: 400 })
  const { jobId } = await params
  const prisma = getPrismaClient()
  const job = await prisma.archiveRestoreJob.findFirst({
    include: { items: { include: { asset: { select: { sizeBytes: true } } } } },
    where: { id: jobId, sourceId: device.id, status: { in: ["READY", "IN_PROGRESS"] }, workspaceId: device.workspaceId },
  })
  if (!job) return NextResponse.json({ error: "This recovery job is unavailable to this device." }, { status: 404 })
  const allowedAssetIds = new Set(job.items.map((item) => item.assetId))
  if (parsed.data.items.some((item) => !allowedAssetIds.has(item.assetId))) {
    return NextResponse.json({ error: "The progress report contains a file outside this recovery job." }, { status: 403 })
  }

  const now = new Date()
  const updated = await prisma.$transaction(async (tx) => {
    for (const item of parsed.data.items) {
      await tx.archiveRestoreItem.updateMany({
        data: { completedAt: item.status === "COMPLETED" || item.status === "FAILED" || item.status === "CANCELED" ? now : null, lastError: item.lastError || null, status: item.status },
        where: { assetId: item.assetId, restoreJobId: job.id },
      })
    }
    const items = await tx.archiveRestoreItem.findMany({ include: { asset: { select: { sizeBytes: true } } }, where: { restoreJobId: job.id } })
    const completed = items.filter((item) => item.status === "COMPLETED")
    const failed = items.filter((item) => item.status === "FAILED")
    const canceled = items.filter((item) => item.status === "CANCELED")
    const settled = completed.length + failed.length + canceled.length
    const status = settled === items.length
      ? failed.length || canceled.length ? "PARTIAL" : "COMPLETED"
      : "IN_PROGRESS"
    const completedBytes = completed.reduce((sum, item) => sum + item.asset.sizeBytes, BigInt(0))
    const result = await tx.archiveRestoreJob.update({
      data: { completedAt: settled === items.length ? now : null, completedBytes, completedFiles: completed.length, failedFiles: failed.length, lastError: failed[0]?.lastError ?? null, startedAt: job.startedAt ?? now, status },
      where: { id: job.id },
    })
    await tx.archiveAuditEvent.create({ data: { action: settled === items.length ? "RESTORE_FINISHED" : "RESTORE_PROGRESS", metadata: { completedFiles: completed.length, failedFiles: failed.length, status }, subjectId: job.id, subjectType: "ArchiveRestoreJob", workspaceId: device.workspaceId } })
    return result
  })
  return NextResponse.json({ job: { completedBytes: Number(updated.completedBytes), completedFiles: updated.completedFiles, failedFiles: updated.failedFiles, id: updated.id, status: updated.status } })
}
