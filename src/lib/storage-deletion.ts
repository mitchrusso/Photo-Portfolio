import { getPrismaClient } from "./db"
import { deleteMediaBackupObject } from "./media-backup"
import { deleteManagedPhotoObject, resolveR2ObjectReference } from "./photo-storage"
import { recordOperationalEvent, resolveOperationalEventByFingerprint } from "./operational-monitoring"
import { StorageDeletionStatus } from "../generated/prisma/enums"

const MAX_DELETE_ATTEMPTS = 10
const RETENTION_RETRY_MS = 24 * 60 * 60 * 1000
const BUCKET_LOCK_MESSAGE = "The object is locked by the bucket policy."

// Only the provider's explicit retention-lock response is deferred. Permission,
// authentication, network and other deletion failures must remain actionable.
export function isStorageRetentionLock(message: string) {
  return message === BUCKET_LOCK_MESSAGE
    || message === `[primary] ${BUCKET_LOCK_MESSAGE}`
    || message === `[backup] ${BUCKET_LOCK_MESSAGE}`
}

function retentionLockFilter() {
  return { lastError: { in: [BUCKET_LOCK_MESSAGE, `[primary] ${BUCKET_LOCK_MESSAGE}`, `[backup] ${BUCKET_LOCK_MESSAGE}`] } }
}

export async function reconcileStorageRetentionIncidents() {
  const prisma = getPrismaClient()
  const locked = await prisma.storageDeletionJob.findMany({
    where: { ...retentionLockFilter(), status: { not: StorageDeletionStatus.COMPLETED } },
    select: { id: true, workspaceId: true },
  })
  const groups = new Map<string, string[]>()
  for (const job of locked) groups.set(job.workspaceId, [...(groups.get(job.workspaceId) ?? []), job.id])
  for (const [workspaceId, ids] of groups) {
    const event = await recordOperationalEvent({
      category: "STORAGE",
      fingerprint: `storage-retention:${workspaceId}`,
      message: `${ids.length} storage objects are awaiting deletion because a bucket retention policy protects them. Cleanup retries once daily; protection has not been removed.`,
      metadata: { deferredObjects: ids.length, retryHours: 24 },
      countOccurrence: false,
      severity: "WARNING",
      source: "storage-retention-worker",
      workspaceId,
    })
    // Close duplicate alerts only after their replacement has been durably saved.
    if (event) await prisma.operationalEvent.updateMany({
      where: { source: "storage-deletion-worker", status: "OPEN", fingerprint: { in: ids.map((id) => `storage-delete:${id}`) } },
      data: { status: "RESOLVED", resolvedAt: new Date(), message: `Bucket-policy deletion lock consolidated into incident ${event.id}; deletion is still pending.` },
    })
  }
  const open = await prisma.operationalEvent.findMany({
    where: { source: "storage-retention-worker", status: "OPEN" },
    select: { fingerprint: true, workspaceId: true },
  })
  for (const event of open) {
    if (event.workspaceId && !groups.has(event.workspaceId)) {
      await resolveOperationalEventByFingerprint(event.fingerprint)
    }
  }
  return locked.length
}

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
      { status: StorageDeletionStatus.PENDING, attemptCount: { lt: MAX_DELETE_ATTEMPTS } },
      {
        status: StorageDeletionStatus.FAILED,
        OR: [
          // Retention waits must not exhaust the ordinary failure retry budget.
          { ...retentionLockFilter(), updatedAt: { lte: new Date(Date.now() - RETENTION_RETRY_MS) } },
          { NOT: retentionLockFilter(), attemptCount: { lt: MAX_DELETE_ATTEMPTS } },
          { lastError: null, attemptCount: { lt: MAX_DELETE_ATTEMPTS } },
        ],
      },
      { status: StorageDeletionStatus.PROCESSING, updatedAt: { lt: staleBefore } },
    ],
  }
  const jobs = await prisma.storageDeletionJob.findMany({
    orderBy: { createdAt: "asc" },
    take: Math.max(1, Math.min(limit, 250)),
    where: {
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
        status: StorageDeletionStatus.PROCESSING,
      },
      where: {
        id: job.id,
        updatedAt: job.updatedAt,
        ...retryableStatus,
      },
    })
    if (claimed.count === 0) continue
    processed += 1

    let stage: "primary" | "backup" | "accounting" = "primary"
    try {
      const r2Object = resolveR2ObjectReference(job.reference)
      await deleteManagedPhotoObject(job.reference)
      stage = "backup"
      if (r2Object) await deleteMediaBackupObject(r2Object.pathname)
      stage = "accounting"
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
            lastError: null,
            status: StorageDeletionStatus.COMPLETED,
          },
          where: { id: job.id },
        })
      })
      await resolveOperationalEventByFingerprint(`storage-delete:${job.id}`)
      completed += 1
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : "Storage deletion failed"
      const retentionLocked = stage !== "accounting" && isStorageRetentionLock(rawMessage)
      const message = retentionLocked ? `[${stage}] ${BUCKET_LOCK_MESSAGE}` : rawMessage
      await prisma.storageDeletionJob.update({
        data: {
          lastError: message.slice(0, 1000),
          status: StorageDeletionStatus.FAILED,
        },
        where: { id: job.id },
      })
      if (!retentionLocked) await recordOperationalEvent({
        category: "STORAGE",
        fingerprint: `storage-delete:${job.id}`,
        message,
        metadata: { attemptCount: job.attemptCount + 1, jobId: job.id, stage },
        severity: job.attemptCount + 1 >= 3 ? "CRITICAL" : "WARNING",
        source: "storage-deletion-worker",
        workspaceId: job.workspaceId,
      })
      if (!retentionLocked) failed += 1
    }
  }

  const deferred = await reconcileStorageRetentionIncidents()
  return { completed, deferred, failed, processed }
}
