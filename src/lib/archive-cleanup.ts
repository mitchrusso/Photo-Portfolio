import { ArchiveAssetStatus, StorageDeletionStatus } from "@/generated/prisma/enums"
import { getPrismaClient } from "@/lib/db"

const STALE_ARCHIVE_UPLOAD_HOURS = 24

export async function queueStaleArchiveUploadCleanup({
  limit = 100,
  now = new Date(),
}: {
  limit?: number
  now?: Date
} = {}) {
  if (!process.env.DATABASE_URL) return { assets: 0, queued: 0 }
  const prisma = getPrismaClient()
  const cutoff = new Date(now.getTime() - STALE_ARCHIVE_UPLOAD_HOURS * 60 * 60 * 1000)
  const assets = await prisma.archiveAsset.findMany({
    orderBy: { updatedAt: "asc" },
    select: { id: true, primaryReference: true, workspaceId: true },
    take: Math.max(1, Math.min(limit, 250)),
    where: {
      status: { in: [ArchiveAssetStatus.UPLOADING, ArchiveAssetStatus.VERIFYING, ArchiveAssetStatus.FAILED] },
      updatedAt: { lte: cutoff },
    },
  })
  if (assets.length === 0) return { assets: 0, queued: 0 }

  let queued = 0
  for (const asset of assets) {
    const existing = await prisma.storageDeletionJob.findFirst({
      select: { id: true },
      where: {
        reference: asset.primaryReference,
        status: { not: StorageDeletionStatus.COMPLETED },
      },
    })
    if (!existing) {
      await prisma.storageDeletionJob.create({
        data: { reference: asset.primaryReference, workspaceId: asset.workspaceId },
      })
      queued += 1
    }
  }
  await prisma.archiveAsset.deleteMany({ where: { id: { in: assets.map((asset) => asset.id) } } })
  return { assets: assets.length, queued }
}

export async function queueExpiredArchiveDeletionCleanup({
  limit = 100,
  now = new Date(),
}: {
  limit?: number
  now?: Date
} = {}) {
  if (!process.env.DATABASE_URL) return { assets: 0, bytes: 0, queued: 0 }
  const prisma = getPrismaClient()
  const assets = await prisma.archiveAsset.findMany({
    orderBy: { purgeAfter: "asc" },
    select: { id: true, primaryReference: true, sizeBytes: true, workspaceId: true },
    take: Math.max(1, Math.min(limit, 250)),
    where: { deletedAt: { not: null }, purgeAfter: { lte: now }, status: ArchiveAssetStatus.AVAILABLE },
  })
  let bytes = BigInt(0)
  let queued = 0
  for (const asset of assets) {
    await prisma.$transaction(async (tx) => {
      const current = await tx.archiveAsset.findFirst({
        select: { id: true },
        where: { id: asset.id, deletedAt: { not: null }, purgeAfter: { lte: now } },
      })
      if (!current) return
      const existing = await tx.storageDeletionJob.findFirst({
        select: { id: true },
        where: { reference: asset.primaryReference, status: { not: StorageDeletionStatus.COMPLETED } },
      })
      if (!existing) {
        await tx.storageDeletionJob.create({ data: { reference: asset.primaryReference, workspaceId: asset.workspaceId } })
        queued += 1
      }
      const workspace = await tx.workspace.findUnique({ select: { storageUsedBytes: true }, where: { id: asset.workspaceId } })
      if (workspace) {
        await tx.workspace.update({
          data: { storageUsedBytes: workspace.storageUsedBytes > asset.sizeBytes ? workspace.storageUsedBytes - asset.sizeBytes : BigInt(0) },
          where: { id: asset.workspaceId },
        })
      }
      await tx.storageUsageEvent.create({
        data: { bytesDelta: -asset.sizeBytes, type: "FILE_DELETED", workspaceId: asset.workspaceId },
      })
      await tx.archiveAsset.delete({ where: { id: asset.id } })
      bytes += asset.sizeBytes
    })
  }
  return { assets: assets.length, bytes: Number(bytes), queued }
}
