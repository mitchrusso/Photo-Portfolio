import assert from "node:assert/strict"
import test from "node:test"

import {
  ARCHIVE_MAX_FILE_BYTES,
  ARCHIVE_PROVISIONING_FEE_CENTS,
  archiveContentType,
  archiveObjectPath,
  archivePurgeAfter,
  archiveProvisioningIsActive,
  isArchiveSha256,
  isArchiveFileName,
  safeArchiveFileName,
  safeArchiveRelativePath,
} from "../src/lib/archive-storage.ts"
import { planMediaBackup } from "../src/lib/media-backup.ts"
import { readFileSync } from "node:fs"
import { join } from "node:path"

test("archival storage accepts common RAW, master, and sidecar formats", () => {
  for (const name of ["frame.CR3", "portrait.NEF", "trip.ARW", "master.TIFF", "negative.dng", "scan.tif", "layered.psd", "edit.xmp"]) {
    assert.equal(isArchiveFileName(name), true, name)
  }
  assert.equal(isArchiveFileName("installer.exe"), false)
  assert.equal(isArchiveFileName("archive.zip"), false)
  assert.equal(archiveContentType("master.TIFF"), "image/tiff")
})

test("archive access follows paid or waived provisioning instead of plan tier", () => {
  assert.equal(archiveProvisioningIsActive("ACTIVE"), true)
  assert.equal(archiveProvisioningIsActive("WAIVED"), true)
  assert.equal(archiveProvisioningIsActive("REQUIRED"), false)
  assert.equal(archiveProvisioningIsActive("CHECKOUT_PENDING"), false)
  assert.equal(ARCHIVE_PROVISIONING_FEE_CENTS, 1995)
})

test("archive object names remain inside the workspace namespace", () => {
  assert.equal(safeArchiveFileName("../../Mitch RAW\0.CR3"), "..-..-Mitch RAW-.CR3")
  assert.equal(
    archiveObjectPath("workspace-1", "asset-1", "Mitch's master 01.TIFF"),
    "archive/workspace-1/asset-1/Mitch-s-master-01.TIFF",
  )
  assert.equal(ARCHIVE_MAX_FILE_BYTES, 5 * 1024 ** 3)
  assert.equal(safeArchiveRelativePath("Pictures/2027/Italy/frame.CR3"), "Pictures/2027/Italy")
  assert.equal(safeArchiveRelativePath("../frame.CR3"), null)
  assert.equal(isArchiveSha256("a".repeat(64)), true)
  assert.equal(isArchiveSha256("not-a-checksum"), false)
  assert.equal(archivePurgeAfter(new Date("2027-01-01T00:00:00.000Z")).toISOString(), "2027-01-31T00:00:00.000Z")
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

test("standard Archive is excluded from the independently managed media backup", () => {
  const plan = planMediaBackup([
    { Key: "archive/workspace/asset/raw.cr3", Size: 100 },
    { Key: "photos/workspace/image.jpg", Size: 50 },
  ], [])
  assert.deepEqual(plan.copies, [{ key: "photos/workspace/image.jpg", size: 50 }])
  assert.equal(plan.skipped, 1)
})

test("archive upload and download require SHA-256 verification", () => {
  const route = readFileSync(join(process.cwd(), "src/app/api/archive/assets/route.ts"), "utf8")
  const download = readFileSync(join(process.cwd(), "src/app/api/archive/assets/[assetId]/download/route.ts"), "utf8")
  assert.match(route, /checksumSha256/)
  assert.match(route, /ChecksumSHA256|checksumSha256Base64/)
  assert.doesNotMatch(route, /backupMediaObject/)
  assert.match(download, /X-PhotoView-Archive-Integrity/)
  assert.doesNotMatch(download, /restoreMediaObject/)
})

test("archive provisioning uses one-time Checkout and webhook fulfillment", () => {
  const provisioning = readFileSync(join(process.cwd(), "src/lib/archive-provisioning.ts"), "utf8")
  const webhook = readFileSync(join(process.cwd(), "src/lib/stripe-webhook-fulfillment.ts"), "utf8")
  const checkoutRoute = readFileSync(join(process.cwd(), "src/app/api/archive/provisioning/checkout/route.ts"), "utf8")

  assert.match(provisioning, /mode: "payment"/)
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
