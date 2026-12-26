import { NextResponse } from "next/server"

import { queueExpiredArchiveDeletionCleanup, queueStaleArchiveUploadCleanup } from "@/lib/archive-cleanup"
import { runScheduledArchiveIntegrityChecks } from "@/lib/archive-integrity"
import { hasAuthorizedBearerSecret } from "@/lib/bearer-auth"
import { processStorageDeletionJobs } from "@/lib/storage-deletion"
import { processExpiredSubscriberMediaDeletions } from "@/lib/subscriber-media-retention"
import { processScheduledSubscriberDeletions } from "@/lib/subscriber-retention"
import { recordOperationalEvent, resolveOperationalEventByFingerprint } from "@/lib/operational-monitoring"

function isAuthorized(request: Request) {
  return hasAuthorizedBearerSecret(request, [process.env.CRON_SECRET])
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const staleArchiveUploads = await queueStaleArchiveUploadCleanup({ limit: 100 })
    const expiredArchiveFiles = await queueExpiredArchiveDeletionCleanup({ limit: 100 })
    const archiveIntegrity = await runScheduledArchiveIntegrityChecks({ limit: 10 })
    const expiredSubscriberMedia = await processExpiredSubscriberMediaDeletions({ limit: 10 })
    const subscriberRetention = await processScheduledSubscriberDeletions({ limit: 10 })
    const result = await processStorageDeletionJobs({ limit: 100 })
    await resolveOperationalEventByFingerprint("cron:storage-cleanup")
    return NextResponse.json({ archiveIntegrity, expiredArchiveFiles, expiredSubscriberMedia, ok: true, result, staleArchiveUploads, subscriberRetention })
  } catch (error) {
    await recordOperationalEvent({
      category: "STORAGE",
      fingerprint: "cron:storage-cleanup",
      message: error instanceof Error ? error.message : "Storage cleanup job failed",
      severity: "CRITICAL",
      source: "/api/storage/cleanup",
    })
    return NextResponse.json({ error: "Storage cleanup failed", ok: false }, { status: 500 })
  }
}

export async function POST(request: Request) {
  return GET(request)
}
