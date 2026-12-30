import assert from "node:assert/strict"
import test from "node:test"
import { Crc64NvmeJs } from "@aws-sdk/checksums/crc"

import {
  ARCHIVE_MAX_FILE_BYTES,
  ARCHIVE_PLAN_USAGE_SUMMARY,
  ARCHIVE_PRICING_SUMMARY,
  ARCHIVE_SYNC_MAX_FILE_BYTES,
  ARCHIVE_PROVISIONING_FEE_CENTS,
  ARCHIVE_PROVISIONING_FEE_LABEL,
  archiveContentType,
  archiveFolderLabel,
  archiveObjectPath,
  archivePurgeAfter,
  archiveProvisioningIsActive,
  isArchiveSha256,
  isArchiveFileName,
  safeArchiveObjectPrefix,
  safeArchiveFileName,
  safeArchiveRelativePath,
  summarizeArchiveAssets,
} from "../src/lib/archive-storage.ts"
import { planMediaBackup } from "../src/lib/media-backup.ts"
import { reviewArchiveSelection, reviewArchiveSelectionWithProgress } from "../src/lib/archive-upload-selection.ts"
import { archiveRestoreDestinationLabel, archiveRestoreTransferPercent, startArchiveBrowserRestore } from "../src/lib/archive-restore-transfer.ts"
import { recentArchiveUploadAssets } from "../src/lib/archive-recent-upload.ts"
import { createArchiveStepUpChallenge, verifyArchiveStepUpChallenge } from "../src/lib/archive-step-up.ts"
import { createArchiveDeviceToken } from "../src/lib/archive-device-token.ts"
import { readFileSync } from "node:fs"
import { join } from "node:path"

test("archival storage accepts common RAW, master, and sidecar formats", () => {
  for (const name of ["frame.CR3", "portrait.NEF", "trip.ARW", "master.TIFF", "negative.dng", "scan.tif", "layered.psd", "large-master.psb", "scan.jxl", "print.png", "proof.avif", "web.webp", "hasselblad.3fr", "hasselblad.fff", "kodak.kdc", "mamiya.mef", "pentax.ptx", "profile.icc", "edit.xmp"]) {
    assert.equal(isArchiveFileName(name), true, name)
  }
  assert.equal(isArchiveFileName("installer.exe"), false)
  assert.equal(isArchiveFileName("archive.zip"), false)
  assert.equal(archiveContentType("master.TIFF"), "image/tiff")
})

test("Archive reconstructs the most recent verified upload after a refresh", () => {
  const source = { id: "browser-source" }
  const assets = [
    { createdAt: "2026-12-27T20:00:00.000Z", id: "older", sizeBytes: 10, source, status: "AVAILABLE" },
    { createdAt: "2026-12-27T20:30:00.000Z", id: "current-1", sizeBytes: 20, source, status: "AVAILABLE" },
    { createdAt: "2026-12-27T20:35:00.000Z", id: "current-2", sizeBytes: 30, source, status: "AVAILABLE" },
    { createdAt: "2026-12-27T20:36:00.000Z", id: "failed", sizeBytes: 40, source, status: "FAILED" },
    { createdAt: "2026-12-27T20:37:00.000Z", id: "other-source", sizeBytes: 50, source: { id: "desktop-source" }, status: "AVAILABLE" },
  ]

  assert.deepEqual(recentArchiveUploadAssets(assets).map((asset) => asset.id), ["other-source"])
  assert.deepEqual(recentArchiveUploadAssets(assets.slice(0, 4)).map((asset) => asset.id), ["current-1", "current-2"])
})

test("archive access follows paid or waived provisioning instead of plan tier", () => {
  assert.equal(archiveProvisioningIsActive("ACTIVE"), true)
  assert.equal(archiveProvisioningIsActive("WAIVED"), true)
  assert.equal(archiveProvisioningIsActive("REQUIRED"), false)
  assert.equal(archiveProvisioningIsActive("CHECKOUT_PENDING"), false)
  assert.equal(ARCHIVE_PROVISIONING_FEE_CENTS, 1997)
  assert.equal(ARCHIVE_PROVISIONING_FEE_LABEL, "$19.97")
  assert.match(ARCHIVE_PRICING_SUMMARY, /no monthly Archive fees, per-file fees, restore fees, or separate Archive storage charges/i)
  assert.match(ARCHIVE_PLAN_USAGE_SUMMARY, /storage already included with your PhotoView plan/i)
  assert.match(ARCHIVE_PLAN_USAGE_SUMMARY, /Upgrade your existing plan only if you need more capacity/i)
})

test("Archive recovery reports real transfer progress before saving a complete copy", async () => {
  const progress: Array<{ loadedBytes: number; percent: number; phase: string }> = []
  let saved: { fileName: string; size: number } | null = null
  const request = {
    abort() {},
    getResponseHeader() { return null },
    onabort: null as ((event: ProgressEvent) => void) | null,
    onerror: null as ((event: ProgressEvent) => void) | null,
    onload: null as ((event: ProgressEvent) => void) | null,
    onloadstart: null as ((event: ProgressEvent) => void) | null,
    onprogress: null as ((event: ProgressEvent) => void) | null,
    onreadystatechange: null as (() => void) | null,
    open() {},
    readyState: 0,
    response: new Blob([new Uint8Array([1, 2, 3, 4])]),
    responseType: "" as XMLHttpRequestResponseType,
    send() {
      this.onloadstart?.({} as ProgressEvent)
      this.readyState = 2
      this.onreadystatechange?.()
      this.onprogress?.({ lengthComputable: true, loaded: 2, total: 4 } as ProgressEvent)
      this.onload?.({} as ProgressEvent)
    },
    status: 200,
  }
  const transfer = startArchiveBrowserRestore({
    expectedBytes: 4,
    fileName: "master.DNG",
    onProgress: (update) => progress.push(update),
    requestFactory: () => request,
    saveBlob: (blob, fileName) => { saved = { fileName, size: blob.size } },
    url: "/api/archive/assets/asset-1/download",
  })

  assert.deepEqual(await transfer.promise, { downloadedBytes: 4 })
  assert.deepEqual(saved, { fileName: "master.DNG", size: 4 })
  assert.deepEqual(progress.map(({ phase }) => phase), ["verifying", "verifying", "transferring", "transferring", "saving", "complete"])
  assert.equal(progress.at(-1)?.percent, 100)
  assert.equal(archiveRestoreTransferPercent(2, 4), 54)
  assert.equal(archiveRestoreDestinationLabel("master.DNG"), "Downloads / master.DNG")
})

test("Archive recovery refuses to save an incomplete transfer", async () => {
  let saved = false
  const request = {
    abort() {},
    getResponseHeader() { return null },
    onabort: null as ((event: ProgressEvent) => void) | null,
    onerror: null as ((event: ProgressEvent) => void) | null,
    onload: null as ((event: ProgressEvent) => void) | null,
    onloadstart: null as ((event: ProgressEvent) => void) | null,
    onprogress: null as ((event: ProgressEvent) => void) | null,
    onreadystatechange: null as (() => void) | null,
    open() {},
    readyState: 2,
    response: new Blob([new Uint8Array([1, 2, 3])]),
    responseType: "" as XMLHttpRequestResponseType,
    send() { this.onload?.({} as ProgressEvent) },
    status: 200,
  }
  const transfer = startArchiveBrowserRestore({
    expectedBytes: 4,
    fileName: "master.DNG",
    onProgress: () => undefined,
    requestFactory: () => request,
    saveBlob: () => { saved = true },
    url: "/api/archive/assets/asset-1/download",
  })

  await assert.rejects(transfer.promise, /incomplete/)
  assert.equal(saved, false)
})

test("mixed folder review keeps valid files and explains unsupported, oversized, and duplicate entries", () => {
  const raw = { lastModified: 1, name: "frame.CR3", relativePath: "Trip/RAW/frame.CR3", size: 100 }
  const review = reviewArchiveSelection([
    raw,
    { ...raw },
    { lastModified: 1, name: "notes.pdf", relativePath: "Trip/notes.pdf", size: 20 },
    { lastModified: 1, name: "large.PSB", relativePath: "Trip/large.PSB", size: 2_001 },
    { lastModified: 1, name: "master.TIFF", relativePath: "Trip/master.TIFF", size: 500 },
  ], 2_000)

  assert.deepEqual(review.accepted.map((file) => file.name), ["frame.CR3", "master.TIFF"])
  assert.equal(review.selectedBytes, 600)
  assert.equal(review.duplicateFiles, 1)
  assert.equal(review.oversizedFiles, 1)
  assert.equal(review.unsupportedFiles, 1)
  assert.deepEqual(review.skipped.map(({ file, reason }) => [file.name, reason]), [
    ["frame.CR3", "duplicate"],
    ["notes.pdf", "unsupported"],
    ["large.PSB", "oversized"],
  ])
})

test("large Archive folder review yields to the screen and reports determinate batch progress", async () => {
  const progress: Array<[number, number]> = []
  let yields = 0
  const files = Array.from({ length: 5 }, (_, index) => ({
    lastModified: index,
    name: `frame-${index}.CR3`,
    relativePath: `Trip/RAW/frame-${index}.CR3`,
    size: 100 + index,
  }))

  const review = await reviewArchiveSelectionWithProgress(files, 2_000, {
    batchSize: 2,
    onProgress: ({ processed, total }) => progress.push([processed, total]),
    yieldControl: async () => { yields += 1 },
  })

  assert.deepEqual(progress, [[0, 5], [2, 5], [4, 5], [5, 5]])
  assert.equal(yields, 2)
  assert.equal(review.accepted.length, 5)
  assert.equal(review.selectedBytes, 510)
})

test("archive storage totals include recoverable and pending-purge bytes without calling them active files", () => {
  const now = new Date("2027-01-15T00:00:00.000Z")
  const summary = summarizeArchiveAssets([
    { checksumVerifiedAt: now, deletedAt: null, extension: "cr3", purgeAfter: null, sizeBytes: 100 },
    { checksumVerifiedAt: now, deletedAt: new Date("2027-01-10T00:00:00.000Z"), extension: "tiff", purgeAfter: new Date("2027-02-10T00:00:00.000Z"), sizeBytes: 200 },
    { checksumVerifiedAt: now, deletedAt: new Date("2026-12-01T00:00:00.000Z"), extension: "psb", purgeAfter: new Date("2027-01-14T00:00:00.000Z"), sizeBytes: 300 },
  ], now)

  assert.equal(summary.bytes, 600)
  assert.equal(summary.activeBytes, 100)
  assert.equal(summary.recoverableBytes, 200)
  assert.equal(summary.pendingPurgeBytes, 300)
  assert.equal(summary.files, 1)
  assert.equal(summary.recoverableFiles, 1)
  assert.deepEqual(summary.byType, { CR3: { bytes: 100, files: 1 } })
})

test("archive object names remain inside the workspace namespace", () => {
  assert.equal(safeArchiveFileName("../../Mitch RAW\0.CR3"), "..-..-Mitch RAW-.CR3")
  assert.equal(
    archiveObjectPath("workspace-1", "asset-1", "Mitch's master 01.TIFF"),
    "archive/workspace-1/asset-1/Mitch-s-master-01.TIFF",
  )
  assert.equal(safeArchiveObjectPrefix("archive-pilot/../2026"), "archive-pilot/2026")
  assert.equal(
    archiveObjectPath("workspace-1", "asset-1", "frame.CR3", "archive-pilot-2026-12-26"),
    "archive-pilot-2026-12-26/workspace-1/asset-1/frame.CR3",
  )
  assert.equal(ARCHIVE_MAX_FILE_BYTES, 2 * 1024 ** 3)
  assert.equal(ARCHIVE_SYNC_MAX_FILE_BYTES, 5 * 1024 ** 3)
  assert.equal(safeArchiveRelativePath("Pictures/2027/Italy/frame.CR3"), "Pictures/2027/Italy")
  assert.equal(safeArchiveRelativePath("../frame.CR3"), null)
  assert.equal(isArchiveSha256("a".repeat(64)), true)
  assert.equal(isArchiveSha256("not-a-checksum"), false)
  assert.equal(archivePurgeAfter(new Date("2027-01-01T00:00:00.000Z")).toISOString(), "2027-01-31T00:00:00.000Z")
})

test("archive inventory attributes top-level folders and issues one-time device credentials", () => {
  assert.equal(archiveFolderLabel("Pictures/2027/Italy"), "Pictures")
  assert.equal(archiveFolderLabel(null), "Root / individual files")
  const credential = createArchiveDeviceToken("source-1")
  assert.match(credential.token, /^pva_source-1\.[A-Za-z0-9_-]+$/)
  assert.equal(credential.hash.length, 64)
  assert.equal(credential.lastFour.length, 4)
  assert.doesNotMatch(credential.hash, new RegExp(credential.lastFour))
})

test("the hourly storage worker removes abandoned archive staging objects", () => {
  const cleanupRoute = readFileSync(join(process.cwd(), "src/app/api/storage/cleanup/route.ts"), "utf8")
  const cleanupWorker = readFileSync(join(process.cwd(), "src/lib/archive-cleanup.ts"), "utf8")

  assert.match(cleanupRoute, /queueStaleArchiveUploadCleanup/)
  assert.match(cleanupRoute, /queueExpiredArchiveDeletionCleanup/)
  assert.match(cleanupWorker, /STALE_ARCHIVE_UPLOAD_HOURS = 24/)
  assert.match(cleanupWorker, /ArchiveAssetStatus\.UPLOADING/)
  assert.match(cleanupWorker, /storageDeletionJob\.create/)
  assert.match(cleanupWorker, /purgeAfter: \{ lte: now \}/)
})

test("expired Archive storage is released only after the provider object is deleted", () => {
  const cleanupWorker = readFileSync(join(process.cwd(), "src/lib/archive-cleanup.ts"), "utf8")
  const deletionWorker = readFileSync(join(process.cwd(), "src/lib/storage-deletion.ts"), "utf8")

  assert.doesNotMatch(cleanupWorker, /storageUsedBytes:/)
  assert.doesNotMatch(cleanupWorker, /archiveAsset\.delete\(/)
  assert.match(deletionWorker, /await deleteManagedPhotoObject\(job\.reference\)/)
  assert.match(deletionWorker, /archiveAsset\.findUnique/)
  assert.match(deletionWorker, /storageUsedBytes:/)
  assert.match(deletionWorker, /type: "FILE_DELETED"/)
  assert.match(deletionWorker, /archiveAsset\.delete/)
  assert.ok(
    deletionWorker.indexOf("await deleteManagedPhotoObject(job.reference)") < deletionWorker.indexOf("archiveAsset.findUnique"),
    "the provider object must be deleted before Archive accounting is released",
  )
})

test("standard Archive is excluded from the independently managed media backup", () => {
  const plan = planMediaBackup([
    { Key: "archive/workspace/asset/raw.cr3", Size: 100 },
    { Key: "photos/workspace/image.jpg", Size: 50 },
  ], [])
  assert.deepEqual(plan.copies, [{ key: "photos/workspace/image.jpg", size: 50 }])
  assert.equal(plan.skipped, 1)
})

test("archive upload preserves SHA-256 identity while R2 verifies full-object CRC64", async () => {
  const route = readFileSync(join(process.cwd(), "src/app/api/archive/assets/route.ts"), "utf8")
  const panel = readFileSync(join(process.cwd(), "src/components/portfolio/archive-storage-panel.tsx"), "utf8")
  const download = readFileSync(join(process.cwd(), "src/app/api/archive/assets/[assetId]/download/route.ts"), "utf8")
  const checksum = new Crc64NvmeJs()
  checksum.update(new TextEncoder().encode("123456789"))
  assert.equal(Buffer.from(await checksum.digest()).toString("base64"), "rosUhgp5mIg=")
  assert.match(route, /checksumSha256/)
  assert.match(route, /checksumCrc64NvmeBase64/)
  assert.match(panel, /Crc64NvmeJs/)
  assert.doesNotMatch(panel, /setRequestHeader\("x-amz-checksum-sha256"/)
  assert.match(download, /checksumCrc64Nvme/)
  assert.doesNotMatch(route, /backupMediaObject/)
  assert.match(download, /X-PhotoView-Archive-Integrity/)
  assert.match(download, /transport.*stream/)
  assert.match(download, /getPhotoObjectStream/)
  assert.match(panel, /download\?transport=stream/)
  assert.doesNotMatch(download, /restoreMediaObject/)
})

test("archive provisioning uses one-time Checkout and webhook fulfillment", () => {
  const provisioning = readFileSync(join(process.cwd(), "src/lib/archive-provisioning.ts"), "utf8")
  const webhook = readFileSync(join(process.cwd(), "src/lib/stripe-webhook-fulfillment.ts"), "utf8")
  const checkoutRoute = readFileSync(join(process.cwd(), "src/app/api/archive/provisioning/checkout/route.ts"), "utf8")

  assert.match(provisioning, /mode: "payment"/)
  assert.match(provisioning, /unit_amount: attempt\.feeCents/)
  assert.match(provisioning, /paymentStatus !== "paid"/)
  assert.match(provisioning, /amountTotal !== expectedFee/)
  assert.match(provisioning, /idempotencyKey: `archive-provisioning:/)
  assert.match(provisioning, /pending\.status === "complete" && pending\.payment_status === "paid"/)
  assert.match(provisioning, /No new charge was started/)
  assert.match(webhook, /metadata\.purpose === "archive_provisioning"/)
  assert.match(webhook, /checkout\.session\.async_payment_succeeded/)
  assert.match(checkoutRoute, /isSameOriginRequest/)
  assert.match(checkoutRoute, /ARCHIVE_STRIPE_ACTIVATION_ENABLED/)
})

test("Archive pricing is consistent across subscriber and public comparison surfaces", () => {
  const panel = readFileSync(join(process.cwd(), "src/components/portfolio/archive-storage-panel.tsx"), "utf8")
  const overview = readFileSync(join(process.cwd(), "src/components/portfolio/archive-overview.tsx"), "utf8")
  const pricing = readFileSync(join(process.cwd(), "src/app/pricing/page.tsx"), "utf8")
  const home = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const comparison = readFileSync(join(process.cwd(), "src/app/portfolio-comparison/page.tsx"), "utf8")
  const terms = readFileSync(join(process.cwd(), "src/app/terms/page.tsx"), "utf8")
  const grid = readFileSync(join(process.cwd(), "src/components/site/pricing-plan-grid.tsx"), "utf8")

  for (const source of [panel, overview, pricing, home, comparison]) {
    assert.match(source, /ARCHIVE_PRICING_SUMMARY/)
    assert.match(source, /ARCHIVE_PLAN_USAGE_SUMMARY/)
  }
  assert.match(home, /Private source-file Archive/)
  assert.match(comparison, /Private source-file Archive/)
  assert.match(terms, /one-time \$19\.97 setup fee/)
  assert.match(terms, /no monthly Archive fees, per-file fees, restore fees, or separate Archive storage charges/i)
  assert.match(grid, /Premier benefit: the one-time \$19\.97 PhotoView Archive setup fee is waived/)
})

test("Archive control plane includes source credentials, recovery manifests, exports, and scheduled integrity checks", () => {
  const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")
  const sourceRoute = readFileSync(join(process.cwd(), "src/app/api/archive/sources/route.ts"), "utf8")
  const restoreRoute = readFileSync(join(process.cwd(), "src/app/api/archive/restores/route.ts"), "utf8")
  const exportRoute = readFileSync(join(process.cwd(), "src/app/api/archive/export/route.ts"), "utf8")
  const cleanupRoute = readFileSync(join(process.cwd(), "src/app/api/storage/cleanup/route.ts"), "utf8")

  for (const model of ["ArchiveSource", "ArchiveRestoreJob", "ArchiveRestoreItem", "ArchiveIntegrityCheck", "ArchiveAuditEvent"]) assert.match(schema, new RegExp(`model ${model}`))
  assert.match(sourceRoute, /createArchiveDeviceToken/)
  assert.match(sourceRoute, /shown once/)
  assert.match(restoreRoute, /conflictPolicy/)
  assert.match(restoreRoute, /KEEP_BOTH/)
  assert.match(exportRoute, /Content-Disposition/)
  assert.match(cleanupRoute, /runScheduledArchiveIntegrityChecks/)
})

test("paired Archive desktops can upload, claim assigned recovery jobs, verify downloads, and report progress", () => {
  const agent = readFileSync(join(process.cwd(), "scripts/photoview-archive-agent.mjs"), "utf8")
  const assetsRoute = readFileSync(join(process.cwd(), "src/app/api/archive/assets/route.ts"), "utf8")
  const downloadRoute = readFileSync(join(process.cwd(), "src/app/api/archive/assets/[assetId]/download/route.ts"), "utf8")
  const jobsRoute = readFileSync(join(process.cwd(), "src/app/api/archive/restores/route.ts"), "utf8")
  const jobRoute = readFileSync(join(process.cwd(), "src/app/api/archive/restores/[jobId]/route.ts"), "utf8")

  assert.match(agent, /Local deletions were not propagated/)
  assert.match(agent, /KEEP_BOTH/)
  assert.match(agent, /Downloaded bytes failed the recovery checksum/)
  assert.match(agent, /Crc64NvmeJs/)
  assert.doesNotMatch(agent, /"x-amz-checksum-sha256"/)
  assert.match(agent, /\.photoview-partial/)
  assert.match(assetsRoute, /authenticateArchiveDevice/)
  assert.match(downloadRoute, /active recovery for this device/)
  assert.match(jobsRoute, /targetSourceId/)
  assert.match(jobRoute, /RESTORE_FINISHED/)
  assert.match(jobRoute, /completedBytes/)
})

test("archive fee waivers are auditable and never replace a paid activation", () => {
  const admin = readFileSync(join(process.cwd(), "src/app/admin/page.tsx"), "utf8")
  const provisioning = readFileSync(join(process.cwd(), "src/lib/archive-provisioning.ts"), "utf8")
  const onboarding = readFileSync(join(process.cwd(), "src/lib/subscriber-onboarding.ts"), "utf8")

  assert.match(admin, /ARCHIVE_PROVISIONING_FEE_WAIVED/)
  assert.match(provisioning, /existing\?\.status === "ACTIVE"/)
  assert.match(provisioning, /checkout\.sessions\.expire/)
  assert.match(provisioning, /checkout\.payment_status === "paid"/)
  assert.match(onboarding, /waiveArchiveProvisioningFee/)
  assert.match(onboarding, /status: \{ in: \["REQUIRED", "CHECKOUT_PENDING"\] \}/)
})

test("Archive permanent-deletion verification is bound to workspace, scope, targets, email, and expiry", () => {
  const now = Date.parse("2027-01-01T12:00:00.000Z")
  const issued = createArchiveStepUpChallenge({ assetIds: ["asset-b", "asset-a"], email: "Mitch@example.com", scope: "selected", workspaceId: "workspace-1" }, now)
  const expected = { assetIds: ["asset-a", "asset-b"], challenge: issued.challenge, code: issued.code, email: "mitch@example.com", scope: "selected" as const, workspaceId: "workspace-1" }

  assert.equal(verifyArchiveStepUpChallenge(expected, now + 60_000), true)
  assert.equal(verifyArchiveStepUpChallenge({ ...expected, assetIds: ["asset-a"] }, now + 60_000), false)
  assert.equal(verifyArchiveStepUpChallenge({ ...expected, workspaceId: "workspace-2" }, now + 60_000), false)
  assert.equal(verifyArchiveStepUpChallenge({ ...expected, code: "000000" }, now + 60_000), false)
  assert.equal(verifyArchiveStepUpChallenge(expected, now + 11 * 60_000), false)

  const completeArchive = createArchiveStepUpChallenge({ assetIds: ["asset-a", "asset-b"], email: "mitch@example.com", scope: "all", workspaceId: "workspace-1" }, now)
  const completeExpected = { assetIds: ["asset-a", "asset-b"], challenge: completeArchive.challenge, code: completeArchive.code, email: "mitch@example.com", scope: "all" as const, workspaceId: "workspace-1" }
  assert.equal(verifyArchiveStepUpChallenge(completeExpected, now + 60_000), true)
  assert.equal(verifyArchiveStepUpChallenge({ ...completeExpected, assetIds: ["asset-a", "asset-b", "new-after-code"] }, now + 60_000), false)
})

test("Archive controls explain restoration, retained deletion storage, versions, and verified permanent deletion", () => {
  const panel = readFileSync(join(process.cwd(), "src/components/portfolio/archive-storage-panel.tsx"), "utf8")
  const overview = readFileSync(join(process.cwd(), "src/components/portfolio/archive-overview.tsx"), "utf8")
  const destructiveRoute = readFileSync(join(process.cwd(), "src/app/api/archive/destructive/route.ts"), "utf8")
  const assetRoute = readFileSync(join(process.cwd(), "src/app/api/archive/assets/route.ts"), "utf8")

  assert.match(panel, /Restore a copy/)
  assert.match(panel, /Permanently delete selected/)
  assert.match(panel, /Delete entire Archive/)
  assert.match(panel, /Replace the archived copy/)
  assert.match(panel, /Archived:/)
  assert.match(panel, /The originals remain on your computer/)
  assert.match(panel, /Select Files/)
  assert.match(panel, /Select Folders/)
  assert.match(panel, /Step One: Select Files to Archive/)
  assert.match(panel, /Step Two: Begin Upload/)
  assert.match(panel, /Step Three: Upload Complete/)
  assert.match(panel, /checks the selection locally before anything uploads/)
  assert.match(panel, /Upload \$\{pendingSelection\.acceptedFiles\.length\.toLocaleString\(\)\} file/)
  assert.match(panel, /Ready to upload/)
  assert.match(panel, /Uploading and verifying/)
  assert.match(panel, /Your originals are still on your computer/)
  assert.match(panel, /Files from this upload/)
  assert.match(panel, /Most recent verified files/)
  assert.match(panel, /Waiting for your selection/)
  assert.match(panel, /No completed upload yet/)
  assert.match(panel, /View all archived files/)
  assert.match(panel, /Archive more files/)
  assert.match(panel, /onChange=\{\(event\) => void reviewFilesLocally/)
  assert.match(panel, /Overall Archive upload progress/)
  assert.match(panel, /Restore a verified copy/)
  assert.match(panel, /PhotoView cloud/)
  assert.match(panel, /Destination folder/)
  assert.match(panel, /Recovery meter/)
  assert.match(panel, /Archive recovery progress/)
  assert.match(panel, /beginSingleRestore/)
  assert.match(panel, /The archived original remains safely stored and unchanged/)
  assert.match(panel, /folderInputRef\.current\.value = ""/)
  assert.doesNotMatch(panel, /onChange=\{\(event\) => void uploadFiles\(Array\.from\(event\.target\.files/)
  assert.match(panel, /Show \{skippedFiles\.length\} skipped file/)
  assert.match(panel, /href="\/account">Review plan &amp; storage/)
  assert.match(overview, /The archived original remains stored and unchanged/)
  assert.match(overview, /counted toward storage/)
  assert.match(overview, /Choose how files enter your Archive/)
  assert.match(overview, /Browser upload — available now/)
  assert.match(overview, /Desktop Folder Sync/)
  assert.match(overview, /Before you upload: how Archive works/)
  assert.match(overview, /Supported file types and upload limits/)
  assert.match(overview, /function ArchiveDisclosure/)
  assert.match(overview, /useState\(true\)/)
  assert.match(overview, /aria-expanded=\{isOpen\}/)
  assert.match(overview, /\{isOpen \? "Hide details" : "Show details"\}/)
  assert.match(overview, /<ArchiveDisclosure[\s\S]*Browser upload — available now/)
  assert.match(overview, /<summary[^>]*>What’s new in/)
  assert.match(destructiveRoute, /DELETE MY ARCHIVE/)
  assert.match(destructiveRoute, /PERMANENTLY DELETE/)
  assert.match(destructiveRoute, /sendArchiveDeletionCodeEmail/)
  assert.match(destructiveRoute, /processStorageDeletionJobs/)
  assert.match(assetRoute, /duplicateAction/)
  assert.match(assetRoute, /replaceAssetId/)
})

test("the visual Archive preview is available only in development and Vercel preview deployments", () => {
  const previewPage = readFileSync(join(process.cwd(), "src/app/archive-preview/page.tsx"), "utf8")

  assert.match(previewPage, /process\.env\.NODE_ENV === "development"/)
  assert.match(previewPage, /process\.env\.VERCEL_ENV === "preview"/)
  assert.match(previewPage, /if \(!isPrivatePreview\) notFound\(\)/)
  assert.match(previewPage, /return <ArchivePreviewClient \/>/)
})
