import { getReturningArchiveOffer } from "@/lib/archive-returning-offer"
import { archiveLaunchOfferEligible, ARCHIVE_LAUNCH_OFFER_LABEL } from "@/lib/archive-launch-offer"
import { randomUUID } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import type { Prisma } from "@/generated/prisma/client"
import { ensureBrowserArchiveSource } from "@/lib/archive-control-plane"
import { authenticateArchiveDevice } from "@/lib/archive-device-auth"
import {
  ARCHIVE_DELETED_RETENTION_DAYS,
  ARCHIVE_MAX_FILE_BYTES,
  ARCHIVE_PROVISIONING_FEE_CENTS,
  ARCHIVE_SYNC_MAX_FILE_BYTES,
  archiveFolderLabel,
  archiveContentType,
  archiveExtension,
  archiveObjectPath,
  archiveProvisioningIsActive,
  isArchiveFileName,
  safeArchiveFileName,
  safeArchiveRelativePath,
  summarizeArchiveAssets,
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
import { checkRequestRateLimit } from "@/lib/request-rate-limit"
import { isSameOriginRequest } from "@/lib/request-origin"
import { getWorkspaceEntitlement } from "@/lib/subscription-entitlements"

export const dynamic = "force-dynamic"
export const maxDuration = 300

const initiateSchema = z.object({
  checksumCrc64NvmeBase64: z.string().regex(/^[A-Za-z0-9+/]{11}=$/),
  checksumSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  duplicateAction: z.enum(["keep_both", "replace", "skip"]).default("keep_both"),
  fileName: z.string().trim().min(1).max(255),
  fileSize: z.number().int().positive().max(ARCHIVE_SYNC_MAX_FILE_BYTES),
  fileType: z.string().trim().max(200).optional(),
  sourceModifiedAt: z.number().int().nonnegative().optional(),
  relativePath: z.string().trim().max(1200).optional(),
})
const completeSchema = z.object({
  assetId: z.string().trim().min(1).max(100),
  replaceAssetId: z.string().trim().min(1).max(100).optional(),
})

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
  lastIntegrityAt: true,
  lastRestoredAt: true,
  protectionTier: true,
  purgeAfter: true,
  relativePath: true,
  restoreCount: true,
  source: { select: { id: true, kind: true, label: true, lastSeenAt: true, status: true } },
  sourceModifiedAt: true,
  supersedesAssetId: true,
  sizeBytes: true,
  status: true,
  versionNumber: true,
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
  lastIntegrityAt: Date | null
  lastRestoredAt: Date | null
  protectionTier: string
  purgeAfter: Date | null
  relativePath: string | null
  restoreCount: number
  source?: { id: string; kind: string; label: string; lastSeenAt: Date | null; status: string } | null
  sourceModifiedAt: Date | null
  supersedesAssetId: string | null
  sizeBytes: bigint
  status: string
  versionNumber: number
}) {
  return {
    ...asset,
    checksumVerifiedAt: asset.checksumVerifiedAt?.toISOString() ?? null,
    createdAt: asset.createdAt.toISOString(),
    deletedAt: asset.deletedAt?.toISOString() ?? null,
    lastRestoredAt: asset.lastRestoredAt?.toISOString() ?? null,
    lastIntegrityAt: asset.lastIntegrityAt?.toISOString() ?? null,
    purgeAfter: asset.purgeAfter?.toISOString() ?? null,
    source: asset.source ? { ...asset.source, lastSeenAt: asset.source.lastSeenAt?.toISOString() ?? null } : null,
    sourceModifiedAt: asset.sourceModifiedAt?.toISOString() ?? null,
    sizeBytes: Number(asset.sizeBytes),
  }
}

async function archiveContext(request?: Request) {
  const session = await auth()
  const device = session?.user?.workspaceId || !request ? null : await authenticateArchiveDevice(request)
  const workspaceId = session?.user?.workspaceId ?? device?.workspaceId
  if (!workspaceId) return null
  const [entitlement, subscription, initialProvisioning] = await Promise.all([
    getWorkspaceEntitlement(workspaceId),
    getPrismaClient().subscription.findUnique({
      include: { plan: { select: { slug: true } }, workspace: true },
      where: { workspaceId },
    }),
    getPrismaClient().archiveProvisioning.findUnique({ where: { workspaceId } }),
  ])
  let provisioning = initialProvisioning
  if (subscription?.plan.slug === "premier" && (!provisioning || provisioning.status === "REQUIRED")) {
    provisioning = await getPrismaClient().archiveProvisioning.upsert({
      create: { feeCents: ARCHIVE_PROVISIONING_FEE_CENTS, status: "WAIVED", waivedAt: new Date(), waiverReason: "Archive setup fee included with the Premier plan.", workspaceId },
      update: { status: "WAIVED", waivedAt: new Date(), waiverReason: "Archive setup fee included with the Premier plan." },
      where: { workspaceId },
    })
  }
  let storageConfigured = false
  try {
    assertPhotoStorageConfigured()
    storageConfigured = getPhotoStorageProvider() === "r2"
  } catch {
    storageConfigured = false
  }
  const returningOffer = await getReturningArchiveOffer(workspaceId)
  const setupFeeOfferEligible = archiveLaunchOfferEligible(subscription, new Date(), returningOffer?.expiresAt)
  const base = {
    activationAvailable: setupFeeOfferEligible || process.env.ARCHIVE_STRIPE_ACTIVATION_ENABLED === "1",
    setupFeeWaivedOffer: setupFeeOfferEligible ? ARCHIVE_LAUNCH_OFFER_LABEL : null,
    entitlement,
    planSlug: subscription?.plan.slug ?? "starter",
    provisioningStatus: provisioning?.status ?? "REQUIRED",
    storageConfigured,
    uploadEnabled: entitlement.mode === "write"
      && archiveProvisioningIsActive(provisioning?.status)
      && (!device || device.status === "ACTIVE")
      && storageConfigured,
    workspaceId,
  }
  return device
    ? { ...base, authType: "device" as const, sourceId: device.id, userId: null }
    : { ...base, authType: "session" as const, sourceId: null, userId: session?.user?.id ?? null }
}

export async function GET(request: NextRequest) {
  const context = await archiveContext(request)
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const trash = request.nextUrl.searchParams.get("view") === "trash"
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 100) ?? ""
  const extension = request.nextUrl.searchParams.get("type")?.trim().toLowerCase().slice(0, 20) ?? ""
  const sourceId = request.nextUrl.searchParams.get("source")?.trim().slice(0, 100) ?? ""
  const sort = request.nextUrl.searchParams.get("sort") === "size" ? "size" : request.nextUrl.searchParams.get("sort") === "name" ? "name" : "date"
  const direction = request.nextUrl.searchParams.get("direction") === "asc" ? "asc" : "desc"
  const now = new Date()
  const where: Prisma.ArchiveAssetWhereInput = {
    ...(extension ? { extension } : {}),
    ...(query ? { OR: [{ fileName: { contains: query, mode: "insensitive" } }, { relativePath: { contains: query, mode: "insensitive" } }] } : {}),
    ...(context.authType === "device" ? { sourceId: context.sourceId } : sourceId ? { sourceId } : {}),
    ...(trash ? { deletedAt: { not: null }, purgeAfter: { gt: now } } : { deletedAt: null }),
    workspaceId: context.workspaceId,
  }
  const assets = await getPrismaClient().archiveAsset.findMany({
    orderBy: sort === "size" ? { sizeBytes: direction } : sort === "name" ? { fileName: direction } : trash ? { deletedAt: direction } : { createdAt: direction },
    select: archiveAssetSelect,
    where,
  })
  const retainedAssets = await getPrismaClient().archiveAsset.findMany({
    select: archiveAssetSelect,
    where: { status: "AVAILABLE", workspaceId: context.workspaceId, ...(context.authType === "device" ? { sourceId: context.sourceId } : {}) },
  })
  const summary = summarizeArchiveAssets(retainedAssets, now)
  const sources = await getPrismaClient().archiveSource.findMany({
    orderBy: { updatedAt: "desc" },
    select: { id: true, kind: true, label: true, lastSeenAt: true, lastSuccessfulAt: true, status: true },
    where: { workspaceId: context.workspaceId, ...(context.authType === "device" ? { id: context.sourceId } : {}) },
  })
  const byFolder = retainedAssets.reduce<Record<string, { bytes: number; files: number }>>((result, asset) => {
    const label = archiveFolderLabel(asset.relativePath)
    const current = result[label] ?? { bytes: 0, files: 0 }
    result[label] = { bytes: current.bytes + Number(asset.sizeBytes), files: current.files + 1 }
    return result
  }, {})
  const bySource = retainedAssets.reduce<Record<string, { bytes: number; files: number; label: string }>>((result, asset) => {
    const id = asset.source?.id ?? "unattributed"
    const current = result[id] ?? { bytes: 0, files: 0, label: asset.source?.label ?? "Unattributed" }
    result[id] = { ...current, bytes: current.bytes + Number(asset.sizeBytes), files: current.files + 1 }
    return result
  }, {})

  return NextResponse.json({
    access: {
      activationAvailable: context.activationAvailable,
      setupFeeWaivedOffer: context.setupFeeWaivedOffer,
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
    maxFileBytes: context.authType === "device" ? ARCHIVE_SYNC_MAX_FILE_BYTES : ARCHIVE_MAX_FILE_BYTES,
    retentionDays: ARCHIVE_DELETED_RETENTION_DAYS,
    sources: sources.map((source) => ({ ...source, lastSeenAt: source.lastSeenAt?.toISOString() ?? null, lastSuccessfulAt: source.lastSuccessfulAt?.toISOString() ?? null })),
    summary: { ...summary, byFolder, bySource },
  }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  const context = await archiveContext(request)
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (context.authType === "session" && !isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  if (context.authType === "device") {
    const limit = await checkRequestRateLimit(`archive-device-initiate:${context.sourceId}`, 300, 60 * 60 * 1000)
    if (!limit.allowed) return NextResponse.json({ error: "This device is uploading too quickly. It will retry after the safety pause." }, { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 })
  }
  if (!context.uploadEnabled) {
    const message = !archiveProvisioningIsActive(context.provisioningStatus)
      ? "Archive setup is not enabled for this account yet. PhotoView can enable approved accounts while self-service setup is being prepared."
      : !context.storageConfigured
        ? "Archive storage is not configured."
        : "Archive uploads are unavailable while this account is read-only."
    return NextResponse.json({ error: message }, { status: 403 })
  }
  const parsed = initiateSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Choose a supported archive file within the allowed size and try again." }, { status: 400 })
  const { checksumCrc64NvmeBase64, checksumSha256, duplicateAction, fileName, fileSize, relativePath, sourceModifiedAt } = parsed.data
  if (context.authType === "device" && duplicateAction === "replace") {
    const replacementLimit = await checkRequestRateLimit(`archive-device-replacements:${context.sourceId}`, 100, 10 * 60 * 1000)
    if (!replacementLimit.allowed) {
      await getPrismaClient().archiveSource.update({ data: { pausedReason: "Automatic safety pause after an unusual number of changed files.", status: "PAUSED" }, where: { id: context.sourceId } })
      await recordOperationalEvent({ category: "SYSTEM", fingerprint: `archive-mass-change:${context.sourceId}`, message: "Archive source paused after more than 100 replacement attempts in ten minutes.", metadata: { sourceId: context.sourceId }, severity: "CRITICAL", source: "/api/archive/assets", workspaceId: context.workspaceId })
      return NextResponse.json({ error: "PhotoView paused this source after detecting an unusual number of changed files. Review and resume the source from Archive settings." }, { status: 423 })
    }
  }
  const maxFileBytes = context.authType === "device" ? ARCHIVE_SYNC_MAX_FILE_BYTES : ARCHIVE_MAX_FILE_BYTES
  if (fileSize > maxFileBytes) return NextResponse.json({ error: `This upload exceeds the ${context.authType === "device" ? "5 GB desktop/mobile" : "2 GB browser"} per-file limit.` }, { status: 413 })
  if (!isArchiveFileName(fileName)) return NextResponse.json({ error: "Choose a supported photographic original, master image, color profile, or editing sidecar." }, { status: 415 })
  if (context.entitlement.storageUsedBytes + fileSize > context.entitlement.storageLimitBytes) {
    return NextResponse.json({ error: "This archive file exceeds the remaining storage allowance. Upgrade storage before uploading it." }, { status: 413 })
  }

  const normalizedFileName = safeArchiveFileName(fileName)
  const normalizedRelativePath = safeArchiveRelativePath(relativePath)
  const source = context.sourceId
    ? await getPrismaClient().archiveSource.findFirstOrThrow({ where: { id: context.sourceId, status: "ACTIVE", workspaceId: context.workspaceId } })
    : await ensureBrowserArchiveSource(context.workspaceId)
  const existingCandidates = await getPrismaClient().archiveAsset.findMany({
    orderBy: { createdAt: "desc" },
    select: { checksumSha256: true, id: true, sourceId: true, versionNumber: true },
    take: 2,
    where: {
      deletedAt: null,
      fileName: normalizedFileName,
      status: "AVAILABLE",
      workspaceId: context.workspaceId,
      sourceId: source.id,
      ...(normalizedRelativePath ? { relativePath: normalizedRelativePath } : {}),
    },
  })
  if (!normalizedRelativePath && duplicateAction === "replace" && existingCandidates.length > 1) {
    return NextResponse.json({ error: "More than one archived file has this name. Upload its containing folder so PhotoView can identify which version to replace, or choose Keep both." }, { status: 409 })
  }
  const existing = existingCandidates[0]
  if (existing?.checksumSha256 === checksumSha256.toLowerCase()) return NextResponse.json({ existingAssetId: existing.id, identical: true, skipped: true })
  if (existing && duplicateAction === "skip") return NextResponse.json({ existingAssetId: existing.id, skipped: true })

  const id = randomUUID()
  const contentType = archiveContentType(fileName) ?? "application/octet-stream"
  const slot = await createDirectPhotoUpload({
    checksumCrc64NvmeBase64,
    contentType,
    expiresIn: 3 * 60 * 60,
    maxExpiresIn: 3 * 60 * 60,
    pathname: archiveObjectPath(context.workspaceId, id, fileName),
  })
  await getPrismaClient().archiveAsset.create({
    data: {
      checksumSha256: checksumSha256.toLowerCase(),
      checksumCrc64Nvme: checksumCrc64NvmeBase64,
      contentType,
      extension: archiveExtension(fileName),
      fileName: normalizedFileName,
      id,
      primaryReference: slot.reference,
      relativePath: normalizedRelativePath,
      sizeBytes: BigInt(fileSize),
      sourceId: source.id,
      sourceModifiedAt: sourceModifiedAt ? new Date(sourceModifiedAt) : null,
      supersedesAssetId: existing && duplicateAction === "replace" ? existing.id : null,
      versionNumber: existing && duplicateAction === "replace" ? existing.versionNumber + 1 : 1,
      workspaceId: context.workspaceId,
    },
  })
  return NextResponse.json({
    assetId: id,
    contentType,
    replaceAssetId: existing && duplicateAction === "replace" ? existing.id : undefined,
    uploadUrl: slot.uploadUrl,
  })
}

export async function PUT(request: Request) {
  const context = await archiveContext(request)
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (context.authType === "session" && !isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  if (context.authType === "device") {
    const limit = await checkRequestRateLimit(`archive-device-complete:${context.sourceId}`, 600, 60 * 60 * 1000)
    if (!limit.allowed) return NextResponse.json({ error: "This device is completing uploads too quickly. It will retry after the safety pause." }, { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 })
  }
  if (!context.uploadEnabled) return NextResponse.json({ error: "Archive uploads are not currently available." }, { status: 403 })
  const parsed = completeSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "The archive upload could not be identified." }, { status: 400 })
  const prisma = getPrismaClient()
  const asset = await prisma.archiveAsset.findFirst({ where: { id: parsed.data.assetId, workspaceId: context.workspaceId, ...(context.sourceId ? { sourceId: context.sourceId } : {}) } })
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
    if (metadata.contentType !== asset.contentType) throw new Error("The uploaded file type did not match the archive request.")
    if (!asset.checksumCrc64Nvme || metadata.checksumCrc64NvmeBase64 !== asset.checksumCrc64Nvme) throw new Error("The uploaded file failed its R2-verified CRC64 integrity check.")
    const object = resolveR2ObjectReference(asset.primaryReference)
    if (!object) throw new Error("The archive storage reference is invalid.")
    const completedAt = new Date()
    const replacement = parsed.data.replaceAssetId
      ? await prisma.archiveAsset.findFirst({
        select: { id: true },
        where: {
          deletedAt: null,
          fileName: asset.fileName,
          id: parsed.data.replaceAssetId,
          relativePath: asset.relativePath,
          status: "AVAILABLE",
          workspaceId: context.workspaceId,
          ...(context.sourceId ? { sourceId: context.sourceId } : {}),
        },
      })
      : null
    const completed = await prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.findUnique({ select: { storageUsedBytes: true }, where: { id: context.workspaceId } })
      if (!workspace) throw new Error("The PhotoView workspace is no longer available.")
      if (workspace.storageUsedBytes + asset.sizeBytes > BigInt(context.entitlement.storageLimitBytes)) throw new Error("This archive file exceeds the remaining storage allowance. Upgrade storage and upload it again.")
      const finalized = await tx.archiveAsset.updateMany({
        data: { checksumVerifiedAt: completedAt, lastError: null, lastIntegrityAt: completedAt, status: "AVAILABLE", storageEtag: metadata.etag },
        where: { id: asset.id, status: "VERIFYING", workspaceId: context.workspaceId },
      })
      if (finalized.count !== 1) throw new Error("PhotoView could not finalize the archive file.")
      await tx.workspace.update({ data: { storageUsedBytes: { increment: asset.sizeBytes } }, where: { id: context.workspaceId } })
      await tx.storageUsageEvent.create({ data: { bytesDelta: asset.sizeBytes, pathname: object.pathname, type: "ORIGINAL_UPLOADED", workspaceId: context.workspaceId } })
      if (asset.sourceId) await tx.archiveSource.update({ data: { lastSeenAt: completedAt, lastSuccessfulAt: completedAt, status: "ACTIVE" }, where: { id: asset.sourceId } })
      await tx.archiveAuditEvent.create({ data: { action: "ASSET_VERIFIED", actorUserId: context.userId, metadata: { checksumSha256: asset.checksumSha256, fileName: asset.fileName, sizeBytes: Number(asset.sizeBytes), versionNumber: asset.versionNumber }, subjectId: asset.id, subjectType: "ArchiveAsset", workspaceId: context.workspaceId } })
      if (replacement) {
        await tx.archiveAsset.update({
          data: { deletedAt: completedAt, purgeAfter: new Date(completedAt.getTime() + ARCHIVE_DELETED_RETENTION_DAYS * 24 * 60 * 60 * 1000) },
          where: { id: replacement.id },
        })
      }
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
