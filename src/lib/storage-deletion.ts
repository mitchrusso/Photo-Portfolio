import { getPrismaClient } from "./db"
import { deleteMediaBackupObject } from "./media-backup"
import { deleteManagedPhotoObject, resolveR2ObjectReference } from "./photo-storage"
import { recordOperationalEvent, resolveOperationalEventByFingerprint } from "./operational-monitoring"
import { StorageDeletionStatus } from "../generated/prisma/enums"

const MAX_DELETE_ATTEMPTS = 10

export async function processStorageDeletionJobs({
  jobIds,
  limit = 50,
}: {
  jobIds?: string[]
  limit?: number
} = {}) {
  if (!process.env.DATABASE_URL) return { completed: 0, failed: 0, processed: 0 }

  const prisma = getPrismaClient()
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000)
  const retryableStatus = {
    OR: [
      { status: { in: [StorageDeletionStatus.PENDING, StorageDeletionStatus.FAILED] } },
      { status: StorageDeletionStatus.PROCESSING, updatedAt: { lt: staleBefore } },
    ],
  }
  const jobs = await prisma.storageDeletionJob.findMany({
    orderBy: { createdAt: "asc" },
    take: Math.max(1, Math.min(limit, 250)),
    where: {
      attemptCount: { lt: MAX_DELETE_ATTEMPTS },
      ...(jobIds?.length ? { id: { in: jobIds } } : {}),
      ...retryableStatus,
    },
  })

  let completed = 0
  let failed = 0
  let processed = 0

  for (const job of jobs) {
    const claimed = await prisma.storageDeletionJob.updateMany({
      data: {
        attemptCount: { increment: 1 },
        lastError: null,
        status: StorageDeletionStatus.PROCESSING,
      },
      where: {
        attemptCount: { lt: MAX_DELETE_ATTEMPTS },
        id: job.id,
        ...retryableStatus,
      },
    })
    if (claimed.count === 0) continue
    processed += 1

    try {
      const r2Object = resolveR2ObjectReference(job.reference)
      await deleteManagedPhotoObject(job.reference)
      if (r2Object) await deleteMediaBackupObject(r2Object.pathname)
      await prisma.$transaction(async (tx) => {
        const archived = await tx.archiveAsset.findUnique({ where: { primaryReference: job.reference } })
        if (archived?.deletedAt && archived.purgeAfter && archived.purgeAfter <= new Date()) {
          const workspace = await tx.workspace.findUnique({ select: { storageUsedBytes: true }, where: { id: archived.workspaceId } })
          if (workspace) {
            await tx.workspace.update({
              data: { storageUsedBytes: workspace.storageUsedBytes > archived.sizeBytes ? workspace.storageUsedBytes - archived.sizeBytes : BigInt(0) },
              where: { id: archived.workspaceId },
            })
          }
          await tx.storageUsageEvent.create({
            data: { bytesDelta: -archived.sizeBytes, pathname: r2Object?.pathname, type: "FILE_DELETED", workspaceId: archived.workspaceId },
          })
          await tx.archiveAsset.delete({ where: { id: archived.id } })
        }
        await tx.storageDeletionJob.update({
          data: {
            completedAt: new Date(),
            status: StorageDeletionStatus.COMPLETED,
          },
          where: { id: job.id },
        })
      })
      await resolveOperationalEventByFingerprint(`storage-delete:${job.id}`)
      completed += 1
    } catch (error) {
      const message = error instanceof Error ? error.message : "Storage deletion failed"
      await prisma.storageDeletionJob.update({
        data: {
          lastError: message.slice(0, 1000),
          status: StorageDeletionStatus.FAILED,
        },
        where: { id: job.id },
      })
      await recordOperationalEvent({
        category: "STORAGE",
        fingerprint: `storage-delete:${job.id}`,
        message,
        metadata: { attemptCount: job.attemptCount + 1, jobId: job.id },
        severity: job.attemptCount + 1 >= 3 ? "CRITICAL" : "WARNING",
        source: "storage-deletion-worker",
        workspaceId: job.workspaceId,
      })
      failed += 1
    }
  }

  return { completed, failed, processed }
}
