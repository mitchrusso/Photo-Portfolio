import { Buffer } from "node:buffer"

import { getPrismaClient } from "@/lib/db"
import { recordOperationalEvent } from "@/lib/operational-monitoring"
import { getPhotoObjectMetadata } from "@/lib/photo-storage"

export async function verifyArchiveAssetIntegrity(input: { assetId: string; workspaceId: string }) {
  const prisma = getPrismaClient()
  const asset = await prisma.archiveAsset.findFirst({
    where: { deletedAt: null, id: input.assetId, status: "AVAILABLE", workspaceId: input.workspaceId },
  })
  if (!asset) return { checked: false, reason: "unavailable" as const }
  const check = await prisma.archiveIntegrityCheck.create({
    data: { assetId: asset.id, expectedBytes: asset.sizeBytes, expectedSha256: asset.checksumSha256, workspaceId: input.workspaceId },
  })
  const checkedAt = new Date()
  try {
    const metadata = await getPhotoObjectMetadata(asset.primaryReference)
    const observedSha256 = metadata.checksumSha256Base64 ? Buffer.from(metadata.checksumSha256Base64, "base64").toString("hex") : null
    if (metadata.contentLength !== Number(asset.sizeBytes) || observedSha256 !== asset.checksumSha256) throw new Error("Stored size or SHA-256 fingerprint did not match the verified Archive record.")
    await prisma.$transaction([
      prisma.archiveIntegrityCheck.update({ data: { checkedAt, observedBytes: BigInt(metadata.contentLength), observedSha256, status: "VERIFIED" }, where: { id: check.id } }),
      prisma.archiveAsset.update({ data: { lastError: null, lastIntegrityAt: checkedAt }, where: { id: asset.id } }),
    ])
    return { checked: true, ok: true as const }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Archive integrity verification failed."
    await prisma.$transaction([
      prisma.archiveIntegrityCheck.update({ data: { checkedAt, lastError: message, status: "FAILED" }, where: { id: check.id } }),
      prisma.archiveAsset.update({ data: { lastError: message, lastIntegrityAt: checkedAt }, where: { id: asset.id } }),
    ])
    await recordOperationalEvent({ category: "STORAGE", fingerprint: `archive-integrity:${asset.id}`, message, metadata: { archiveAssetId: asset.id, fileName: asset.fileName }, severity: "CRITICAL", source: "archive-integrity", workspaceId: input.workspaceId })
    return { checked: true, ok: false as const, reason: message }
  }
}

export async function runScheduledArchiveIntegrityChecks({ limit = 10, now = new Date() }: { limit?: number; now?: Date } = {}) {
  const cutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
  const assets = await getPrismaClient().archiveAsset.findMany({
    orderBy: [{ lastIntegrityAt: "asc" }, { createdAt: "asc" }],
    select: { id: true, workspaceId: true },
    take: Math.max(1, Math.min(limit, 100)),
    where: { deletedAt: null, OR: [{ lastIntegrityAt: null }, { lastIntegrityAt: { lte: cutoff } }], status: "AVAILABLE" },
  })
  const results = []
  for (const asset of assets) results.push(await verifyArchiveAssetIntegrity({ assetId: asset.id, workspaceId: asset.workspaceId }))
  return { checked: results.filter((result) => result.checked).length, failed: results.filter((result) => result.checked && !result.ok).length, queued: assets.length }
}
