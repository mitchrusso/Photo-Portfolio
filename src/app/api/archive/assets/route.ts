import { Buffer } from "node:buffer"
import { randomUUID } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import {
  ARCHIVE_DELETED_RETENTION_DAYS,
  ARCHIVE_MAX_FILE_BYTES,
  ARCHIVE_PROVISIONING_FEE_CENTS,
  archiveContentType,
  archiveExtension,
  archiveObjectPath,
  archiveProvisioningIsActive,
  isArchiveFileName,
  safeArchiveFileName,
  safeArchiveRelativePath,
} from "@/lib/archive-storage"
import { getPrismaClient } from "@/lib/db"
import { recordOperationalEvent } from "@/lib/operational-monitoring"
import {
  assertPhotoStorageConfigured,
  createDirectPhotoUpload,
  getPhotoObjectMetadata,
  getPhotoStorageProvider,
  resolveR2ObjectReference,
} from "@/lib/photo-storage"
import { isSameOriginRequest } from "@/lib/request-origin"
import { getWorkspaceEntitlement } from "@/lib/subscription-entitlements"

export const dynamic = "force-dynamic"
export const maxDuration = 300

const initiateSchema = z.object({
  checksumSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  fileName: z.string().trim().min(1).max(255),
  fileSize: z.number().int().positive().max(ARCHIVE_MAX_FILE_BYTES),
  fileType: z.string().trim().max(200).optional(),
  relativePath: z.string().trim().max(1200).optional(),
})
const completeSchema = z.object({ assetId: z.string().trim().min(1).max(100) })

const archiveAssetSelect = {
  checksumSha256: true,
  checksumVerifiedAt: true,
  contentType: true,
  createdAt: true,
  deletedAt: true,
  extension: true,
  fileName: true,
  id: true,
  lastError: true,
  lastRestoredAt: true,
  protectionTier: true,
  purgeAfter: true,
  relativePath: true,
  restoreCount: true,
  sizeBytes: true,
  status: true,
} as const

function serializeAsset(asset: {
  checksumSha256: string
  checksumVerifiedAt: Date | null
  contentType: string
  createdAt: Date
  deletedAt: Date | null
  extension: string
  fileName: string
  id: string
  lastError: string | null
  lastRestoredAt: Date | null
  protectionTier: string
  purgeAfter: Date | null
  relativePath: string | null
  restoreCount: number
  sizeBytes: bigint
  status: string
}) {
  return {
    ...asset,
    checksumVerifiedAt: asset.checksumVerifiedAt?.toISOString() ?? null,
    createdAt: asset.createdAt.toISOString(),
    deletedAt: asset.deletedAt?.toISOString() ?? null,
    lastRestoredAt: asset.lastRestoredAt?.toISOString() ?? null,
    purgeAfter: asset.purgeAfter?.toISOString() ?? null,
    sizeBytes: Number(asset.sizeBytes),
  }
}

async function archiveContext() {
  const session = await auth()
  if (!session?.user?.workspaceId) return null
  const workspaceId = session.user.workspaceId
  const [entitlement, subscription, provisioning] = await Promise.all([
    getWorkspaceEntitlement(workspaceId),
    getPrismaClient().subscription.findUnique({
      select: { plan: { select: { slug: true } } },
      where: { workspaceId },
    }),
    getPrismaClient().archiveProvisioning.findUnique({ where: { workspaceId } }),
  ])
  let storageConfigured = false
  try {
    assertPhotoStorageConfigured()
    storageConfigured = getPhotoStorageProvider() === "r2"
  } catch {
    storageConfigured = false
  }
  return {
    activationAvailable: process.env.ARCHIVE_STRIPE_ACTIVATION_ENABLED === "1",
    entitlement,
    planSlug: subscription?.plan.slug ?? "starter",
    provisioningStatus: provisioning?.status ?? "REQUIRED",
    storageConfigured,
    uploadEnabled: entitlement.mode === "write"
      && archiveProvisioningIsActive(provisioning?.status)
      && storageConfigured,
    workspaceId,
  }
}

export async function GET(request: NextRequest) {
  const context = await archiveContext()
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const trash = request.nextUrl.searchParams.get("view") === "trash"
  const assets = await getPrismaClient().archiveAsset.findMany({
    orderBy: trash ? { deletedAt: "desc" } : { createdAt: "desc" },
    select: archiveAssetSelect,
    where: { deletedAt: trash ? { not: null } : null, workspaceId: context.workspaceId },
  })
  const summaryAssets = trash
    ? await getPrismaClient().archiveAsset.findMany({
        select: archiveAssetSelect,
        where: { deletedAt: null, status: "AVAILABLE", workspaceId: context.workspaceId },
      })
    : assets
  const available = summaryAssets.filter((asset) => asset.status === "AVAILABLE")
  const byType = available.reduce<Record<string, { bytes: number; files: number }>>((summary, asset) => {
    const key = asset.extension.toUpperCase()
    const current = summary[key] ?? { bytes: 0, files: 0 }
    summary[key] = { bytes: current.bytes + Number(asset.sizeBytes), files: current.files + 1 }
    return summary
  }, {})

  return NextResponse.json({
    access: {
      activationAvailable: context.activationAvailable,
      planSlug: context.planSlug,
      provisioningFeeCents: ARCHIVE_PROVISIONING_FEE_CENTS,
      provisioningStatus: context.provisioningStatus,
      storageConfigured: context.storageConfigured,
      storageLimitBytes: context.entitlement.storageLimitBytes,
      storageUsedBytes: context.entitlement.storageUsedBytes,
      uploadEnabled: context.uploadEnabled,
      writeEnabled: context.entitlement.mode === "write",
    },
    assets: assets.map(serializeAsset),
    maxFileBytes: ARCHIVE_MAX_FILE_BYTES,
    retentionDays: ARCHIVE_DELETED_RETENTION_DAYS,
    summary: {
      bytes: available.reduce((total, asset) => total + Number(asset.sizeBytes), 0),
      byType,
      files: available.length,
      verified: available.filter((asset) => asset.checksumVerifiedAt).length,
    },
  }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const context = await archiveContext()
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!context.uploadEnabled) {
    const message = !archiveProvisioningIsActive(context.provisioningStatus)
      ? "Archive access is currently available only to approved pilot accounts while PhotoView finalizes pricing."
      : !context.storageConfigured
        ? "Archive storage is not configured."
        : "Archive uploads are unavailable while this account is read-only."
    return NextResponse.json({ error: message }, { status: 403 })
  }
  const parsed = initiateSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Choose a supported archive file up to 5 GB and try again." }, { status: 400 })
  const { checksumSha256, fileName, fileSize, relativePath } = parsed.data
  if (!isArchiveFileName(fileName)) return NextResponse.json({ error: "Choose a supported RAW, TIFF, PSD, HEIC, JPEG, or sidecar file." }, { status: 415 })
  if (context.entitlement.storageUsedBytes + fileSize > context.entitlement.storageLimitBytes) {
    return NextResponse.json({ error: "This archive file exceeds the remaining storage allowance. Upgrade storage before uploading it." }, { status: 413 })
  }

  const id = randomUUID()
  const contentType = archiveContentType(fileName) ?? "application/octet-stream"
  const checksumSha256Base64 = Buffer.from(checksumSha256, "hex").toString("base64")
  const slot = await createDirectPhotoUpload({
    checksumSha256Base64,
    contentType,
    expiresIn: 60 * 60,
    pathname: archiveObjectPath(context.workspaceId, id, fileName),
  })
  await getPrismaClient().archiveAsset.create({
    data: {
      checksumSha256: checksumSha256.toLowerCase(),
      contentType,
      extension: archiveExtension(fileName),
      fileName: safeArchiveFileName(fileName),
      id,
      primaryReference: slot.reference,
      relativePath: safeArchiveRelativePath(relativePath),
      sizeBytes: BigInt(fileSize),
      workspaceId: context.workspaceId,
    },
  })
  return NextResponse.json({ assetId: id, checksumSha256Base64, contentType, uploadUrl: slot.uploadUrl })
}

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const context = await archiveContext()
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!context.uploadEnabled) return NextResponse.json({ error: "Archive uploads are not currently available." }, { status: 403 })
  const parsed = completeSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "The archive upload could not be identified." }, { status: 400 })
  const prisma = getPrismaClient()
  const asset = await prisma.archiveAsset.findFirst({ where: { id: parsed.data.assetId, workspaceId: context.workspaceId } })
  if (!asset) return NextResponse.json({ error: "Archive file not found." }, { status: 404 })
  if (asset.status === "AVAILABLE") return NextResponse.json({ asset: serializeAsset(asset), ok: true })
  if (asset.status === "VERIFYING") return NextResponse.json({ message: "PhotoView is verifying file integrity.", pending: true }, { status: 202 })
  if (asset.status !== "UPLOADING") return NextResponse.json({ error: asset.lastError || "The archive upload must be started again." }, { status: 409 })

  const claim = await prisma.archiveAsset.updateMany({ data: { lastError: null, status: "VERIFYING" }, where: { id: asset.id, status: "UPLOADING", workspaceId: context.workspaceId } })
  if (claim.count !== 1) return NextResponse.json({ message: "PhotoView is verifying file integrity.", pending: true }, { status: 202 })

  try {
    const metadata = await getPhotoObjectMetadata(asset.primaryReference)
    const expectedSize = Number(asset.sizeBytes)
    if (metadata.contentLength !== expectedSize) throw new Error("The uploaded file was incomplete and was not added to the archive.")
    const uploadedChecksum = metadata.checksumSha256Base64 ? Buffer.from(metadata.checksumSha256Base64, "base64").toString("hex") : null
    if (uploadedChecksum !== asset.checksumSha256) throw new Error("The uploaded file failed its SHA-256 integrity check.")
    const object = resolveR2ObjectReference(asset.primaryReference)
    if (!object) throw new Error("The archive storage reference is invalid.")
    const completedAt = new Date()
    const completed = await prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.findUnique({ select: { storageUsedBytes: true }, where: { id: context.workspaceId } })
      if (!workspace) throw new Error("The PhotoView workspace is no longer available.")
      if (workspace.storageUsedBytes + asset.sizeBytes > BigInt(context.entitlement.storageLimitBytes)) throw new Error("This archive file exceeds the remaining storage allowance. Upgrade storage and upload it again.")
      const finalized = await tx.archiveAsset.updateMany({
        data: { checksumVerifiedAt: completedAt, lastError: null, status: "AVAILABLE", storageEtag: metadata.etag },
        where: { id: asset.id, status: "VERIFYING", workspaceId: context.workspaceId },
      })
      if (finalized.count !== 1) throw new Error("PhotoView could not finalize the archive file.")
      await tx.workspace.update({ data: { storageUsedBytes: { increment: asset.sizeBytes } }, where: { id: context.workspaceId } })
      await tx.storageUsageEvent.create({ data: { bytesDelta: asset.sizeBytes, pathname: object.pathname, type: "ORIGINAL_UPLOADED", workspaceId: context.workspaceId } })
      return tx.archiveAsset.findUniqueOrThrow({ where: { id: asset.id } })
    }, { isolationLevel: "Serializable", timeout: 120_000 })
    return NextResponse.json({ asset: serializeAsset(completed), ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Archive verification failed."
    const current = await prisma.archiveAsset.findUnique({ where: { id: asset.id } })
    if (current?.status === "AVAILABLE") return NextResponse.json({ asset: serializeAsset(current), ok: true })
    await prisma.archiveAsset.updateMany({ data: { lastError: message.slice(0, 1000), status: "FAILED" }, where: { id: asset.id, status: "VERIFYING", workspaceId: context.workspaceId } })
    const pendingDeletion = await prisma.storageDeletionJob.findFirst({ select: { id: true }, where: { reference: asset.primaryReference, status: { not: "COMPLETED" } } })
    if (!pendingDeletion) await prisma.storageDeletionJob.create({ data: { reference: asset.primaryReference, workspaceId: context.workspaceId } })
    await recordOperationalEvent({ category: "STORAGE", fingerprint: `archive-upload:${asset.id}`, message, metadata: { archiveAssetId: asset.id, fileName: asset.fileName }, severity: "ERROR", source: "/api/archive/assets", workspaceId: context.workspaceId })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
