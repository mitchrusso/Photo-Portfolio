CREATE TYPE "ArchiveAssetStatus" AS ENUM ('UPLOADING', 'VERIFYING', 'AVAILABLE', 'FAILED');
CREATE TYPE "ArchiveProvisioningStatus" AS ENUM ('REQUIRED', 'CHECKOUT_PENDING', 'ACTIVE', 'WAIVED');
CREATE TYPE "ArchiveProtectionTier" AS ENUM ('STANDARD', 'PROTECT');

CREATE TABLE "ArchiveAsset" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "relativePath" TEXT,
    "extension" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "primaryReference" TEXT NOT NULL,
    "storageEtag" TEXT,
    "checksumSha256" TEXT NOT NULL,
    "checksumVerifiedAt" TIMESTAMP(3),
    "protectionTier" "ArchiveProtectionTier" NOT NULL DEFAULT 'STANDARD',
    "status" "ArchiveAssetStatus" NOT NULL DEFAULT 'UPLOADING',
    "lastError" TEXT,
    "deletedAt" TIMESTAMP(3),
    "purgeAfter" TIMESTAMP(3),
    "lastRestoredAt" TIMESTAMP(3),
    "restoreCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArchiveAsset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ArchiveAsset_primaryReference_key" ON "ArchiveAsset"("primaryReference");
CREATE INDEX "ArchiveAsset_workspaceId_createdAt_idx" ON "ArchiveAsset"("workspaceId", "createdAt");
CREATE INDEX "ArchiveAsset_workspaceId_deletedAt_purgeAfter_idx" ON "ArchiveAsset"("workspaceId", "deletedAt", "purgeAfter");
CREATE INDEX "ArchiveAsset_status_updatedAt_idx" ON "ArchiveAsset"("status", "updatedAt");

ALTER TABLE "ArchiveAsset"
ADD CONSTRAINT "ArchiveAsset_workspaceId_fkey"
FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ArchiveProvisioning" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "status" "ArchiveProvisioningStatus" NOT NULL DEFAULT 'REQUIRED',
    "feeCents" INTEGER NOT NULL DEFAULT 1995,
    "checkoutAttempt" INTEGER NOT NULL DEFAULT 0,
    "stripeCheckoutSessionId" TEXT,
    "activatedAt" TIMESTAMP(3),
    "waivedAt" TIMESTAMP(3),
    "waivedByUserId" TEXT,
    "waiverReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ArchiveProvisioning_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ArchiveProvisioning_workspaceId_key" ON "ArchiveProvisioning"("workspaceId");
CREATE UNIQUE INDEX "ArchiveProvisioning_stripeCheckoutSessionId_key" ON "ArchiveProvisioning"("stripeCheckoutSessionId");
CREATE INDEX "ArchiveProvisioning_status_updatedAt_idx" ON "ArchiveProvisioning"("status", "updatedAt");

ALTER TABLE "ArchiveProvisioning"
ADD CONSTRAINT "ArchiveProvisioning_workspaceId_fkey"
FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CouponCode"
ADD COLUMN "waiveArchiveProvisioningFee" BOOLEAN NOT NULL DEFAULT false;

-- Never place an existing archive behind a new fee. Any workspace that already
-- has archive files is grandfathered as an explicit, auditable waiver.
INSERT INTO "ArchiveProvisioning" (
    "id", "workspaceId", "status", "feeCents", "waivedAt", "waiverReason", "createdAt", "updatedAt"
)
SELECT
    'archive-grandfather-' || md5("workspaceId"),
    "workspaceId",
    'WAIVED'::"ArchiveProvisioningStatus",
    1995,
    CURRENT_TIMESTAMP,
    'Grandfathered because archive files existed before provisioning fees were introduced.',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "ArchiveAsset"
GROUP BY "workspaceId"
ON CONFLICT ("workspaceId") DO NOTHING;
