import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import type { Prisma } from "@/generated/prisma/client"
import { authenticateArchiveDevice } from "@/lib/archive-device-auth"
import { getPrismaClient } from "@/lib/db"
import { isSameOriginRequest } from "@/lib/request-origin"

export const dynamic = "force-dynamic"

const restoreSchema = z.object({
  assetIds: z.array(z.string().trim().min(1).max(100)).max(5000).default([]),
  conflictPolicy: z.enum(["KEEP_BOTH", "SKIP_EXISTING", "OVERWRITE"]).default("KEEP_BOTH"),
  destination: z.enum(["BROWSER_DOWNLOAD", "ORIGINAL_LOCATION", "NEW_LOCATION"]).default("BROWSER_DOWNLOAD"),
  destinationPath: z.string().trim().max(1000).optional(),
  folder: z.string().trim().max(1000).optional(),
  scope: z.enum(["FILE", "SELECTION", "FOLDER", "SOURCE", "ALL"]),
  sourceId: z.string().trim().max(100).optional(),
  targetSourceId: z.string().trim().max(100).optional(),
  overwriteConfirmation: z.string().trim().max(100).optional(),
})

export async function GET(request: NextRequest) {
  const session = await auth()
  const device = session?.user?.workspaceId ? null : await authenticateArchiveDevice(request)
  const workspaceId = session?.user?.workspaceId ?? device?.workspaceId
  if (!workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const jobs = await getPrismaClient().archiveRestoreJob.findMany({
    orderBy: { createdAt: "desc" },
    select: { completedAt: true, completedBytes: true, completedFiles: true, conflictPolicy: true, createdAt: true, destination: true, destinationPath: true, failedFiles: true, id: true, lastError: true, requestedBytes: true, requestedFiles: true, scope: true, status: true },
    take: 25,
    where: { workspaceId, ...(device ? { sourceId: device.id, status: { in: ["READY", "IN_PROGRESS"] } } : {}) },
  })
  return NextResponse.json({ jobs: jobs.map((job) => ({ ...job, completedBytes: Number(job.completedBytes), completedAt: job.completedAt?.toISOString() ?? null, createdAt: job.createdAt.toISOString(), requestedBytes: Number(job.requestedBytes) })) }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const parsed = restoreSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Choose valid Archive files and recovery options." }, { status: 400 })
  const input = parsed.data
  if (input.destination === "BROWSER_DOWNLOAD" && input.conflictPolicy === "OVERWRITE") return NextResponse.json({ error: "Browser recovery cannot overwrite local files. Choose Keep both or Skip existing." }, { status: 400 })
  if (input.destination === "NEW_LOCATION" && !input.destinationPath) return NextResponse.json({ error: "A desktop destination path is required for this recovery." }, { status: 400 })
  if ((input.scope === "FILE" || input.scope === "SELECTION") && input.assetIds.length === 0) return NextResponse.json({ error: "Select at least one archived file." }, { status: 400 })
  if (input.scope === "FOLDER" && !input.folder) return NextResponse.json({ error: "Choose an archived folder." }, { status: 400 })
  if (input.scope === "SOURCE" && !input.sourceId) return NextResponse.json({ error: "Choose an archive source." }, { status: 400 })
  if (input.destination === "NEW_LOCATION" && !input.targetSourceId) return NextResponse.json({ error: "Choose the connected desktop that will receive this recovery." }, { status: 400 })

  const workspaceId = session.user.workspaceId
  const where: Prisma.ArchiveAssetWhereInput = {
    deletedAt: null,
    status: "AVAILABLE",
    workspaceId,
    ...(input.scope === "FILE" || input.scope === "SELECTION" ? { id: { in: [...new Set(input.assetIds)] } } : {}),
    ...(input.scope === "FOLDER" ? { relativePath: { startsWith: input.folder } } : {}),
    ...(input.scope === "SOURCE" ? { sourceId: input.sourceId } : {}),
  }
  const assets = await getPrismaClient().archiveAsset.findMany({
    orderBy: [{ relativePath: "asc" }, { fileName: "asc" }],
    select: { checksumSha256: true, fileName: true, id: true, relativePath: true, sizeBytes: true, sourceId: true, versionNumber: true },
    take: 5001,
    where,
  })
  if (assets.length === 0) return NextResponse.json({ error: "No available Archive files matched this recovery request." }, { status: 404 })
  if (assets.length > 5000) return NextResponse.json({ error: "This recovery contains more than 5,000 files. Narrow the selection or use the desktop Archive application." }, { status: 413 })
  if ((input.scope === "FILE" || input.scope === "SELECTION") && assets.length !== new Set(input.assetIds).size) return NextResponse.json({ error: "One or more selected files are unavailable. Refresh Archive and select them again." }, { status: 409 })
  if (input.conflictPolicy === "OVERWRITE" && input.overwriteConfirmation !== `OVERWRITE ${assets.length} FILE${assets.length === 1 ? "" : "S"}`) {
    return NextResponse.json({ error: `Review destination conflicts first, then confirm with OVERWRITE ${assets.length} FILE${assets.length === 1 ? "" : "S"}.` }, { status: 409 })
  }

  const sourceIds = [...new Set(assets.map((asset) => asset.sourceId).filter((value): value is string => Boolean(value)))]
  const targetSourceId = input.destination === "BROWSER_DOWNLOAD"
    ? null
    : input.targetSourceId ?? (input.destination === "ORIGINAL_LOCATION" && sourceIds.length === 1 ? sourceIds[0] : null)
  if (input.destination !== "BROWSER_DOWNLOAD" && !targetSourceId) {
    return NextResponse.json({ error: "This recovery spans more than one source. Choose one connected desktop and a new destination folder." }, { status: 400 })
  }
  if (targetSourceId) {
    const target = await getPrismaClient().archiveSource.findFirst({ where: { id: targetSourceId, kind: { in: ["DESKTOP_DRIVE", "DESKTOP_FOLDER"] }, status: "ACTIVE", workspaceId } })
    if (!target) return NextResponse.json({ error: "The selected desktop is unavailable. Reconnect it or choose another destination." }, { status: 409 })
  }

  const requestedBytes = assets.reduce((total, asset) => total + asset.sizeBytes, BigInt(0))
  const now = new Date()
  const manifest = assets.map((asset) => ({ checksumSha256: asset.checksumSha256, downloadPath: `/api/archive/assets/${asset.id}/download`, fileName: asset.fileName, relativePath: asset.relativePath, sizeBytes: Number(asset.sizeBytes), versionNumber: asset.versionNumber }))
  const job = await getPrismaClient().$transaction(async (tx) => {
    const created = await tx.archiveRestoreJob.create({
      data: {
        conflictPolicy: input.conflictPolicy,
        destination: input.destination,
        destinationPath: input.destinationPath || null,
        manifest,
        requestedBytes,
        requestedFiles: assets.length,
        scope: input.scope,
        sourceId: targetSourceId,
        startedAt: now,
        status: "READY",
        workspaceId,
        items: { create: assets.map((asset) => ({ assetId: asset.id, relativePath: asset.relativePath, status: "READY" })) },
      },
    })
    await tx.archiveAuditEvent.create({ data: { action: "RESTORE_PREPARED", actorUserId: session.user.id, metadata: { conflictPolicy: input.conflictPolicy, destination: input.destination, requestedBytes: Number(requestedBytes), requestedFiles: assets.length, scope: input.scope }, subjectId: created.id, subjectType: "ArchiveRestoreJob", workspaceId } })
    return created
  })
  return NextResponse.json({ job: { id: job.id, manifest, requestedBytes: Number(job.requestedBytes), requestedFiles: job.requestedFiles, status: job.status } }, { status: 201 })
}
