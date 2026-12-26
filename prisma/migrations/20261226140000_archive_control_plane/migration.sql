CREATE TYPE "ArchiveSourceKind" AS ENUM ('BROWSER', 'DESKTOP_FOLDER', 'DESKTOP_DRIVE', 'IOS_DEVICE');
CREATE TYPE "ArchiveSourceStatus" AS ENUM ('ACTIVE', 'PAUSED', 'DISCONNECTED', 'REVOKED');
CREATE TYPE "ArchiveRestoreStatus" AS ENUM ('PREPARING', 'READY', 'IN_PROGRESS', 'COMPLETED', 'PARTIAL', 'FAILED', 'CANCELED');
CREATE TYPE "ArchiveRestoreScope" AS ENUM ('FILE', 'SELECTION', 'FOLDER', 'SOURCE', 'ALL');
CREATE TYPE "ArchiveRestoreDestination" AS ENUM ('BROWSER_DOWNLOAD', 'ORIGINAL_LOCATION', 'NEW_LOCATION');
CREATE TYPE "ArchiveConflictPolicy" AS ENUM ('KEEP_BOTH', 'SKIP_EXISTING', 'OVERWRITE');
CREATE TYPE "ArchiveIntegrityStatus" AS ENUM ('PENDING', 'VERIFIED', 'FAILED');

CREATE TABLE "ArchiveSource" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "kind" "ArchiveSourceKind" NOT NULL,
    "status" "ArchiveSourceStatus" NOT NULL DEFAULT 'ACTIVE',
    "label" TEXT NOT NULL,
    "deviceName" TEXT,
    "deviceIdentifier" TEXT,
    "deviceTokenHash" TEXT,
    "tokenLastFour" TEXT,
    "tokenCreatedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "rootPath" TEXT,
    "agentVersion" TEXT,
    "lastSeenAt" TIMESTAMP(3),
    "lastSuccessfulAt" TIMESTAMP(3),
    "pausedReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ArchiveSource_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ArchiveAsset"
ADD COLUMN "sourceId" TEXT,
ADD COLUMN "sourceModifiedAt" TIMESTAMP(3),
ADD COLUMN "versionNumber" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "supersedesAssetId" TEXT,
ADD COLUMN "lastIntegrityAt" TIMESTAMP(3);

CREATE TABLE "ArchiveRestoreJob" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "sourceId" TEXT,
    "status" "ArchiveRestoreStatus" NOT NULL DEFAULT 'PREPARING',
    "scope" "ArchiveRestoreScope" NOT NULL,
    "destination" "ArchiveRestoreDestination" NOT NULL DEFAULT 'BROWSER_DOWNLOAD',
    "conflictPolicy" "ArchiveConflictPolicy" NOT NULL DEFAULT 'KEEP_BOTH',
    "destinationPath" TEXT,
    "requestedFiles" INTEGER NOT NULL,
    "requestedBytes" BIGINT NOT NULL,
    "completedFiles" INTEGER NOT NULL DEFAULT 0,
    "completedBytes" BIGINT NOT NULL DEFAULT 0,
    "failedFiles" INTEGER NOT NULL DEFAULT 0,
    "manifest" JSONB,
    "lastError" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ArchiveRestoreJob_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ArchiveRestoreItem" (
    "id" TEXT NOT NULL,
    "restoreJobId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "relativePath" TEXT,
    "status" "ArchiveRestoreStatus" NOT NULL DEFAULT 'PREPARING',
    "lastError" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ArchiveRestoreItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ArchiveIntegrityCheck" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "status" "ArchiveIntegrityStatus" NOT NULL DEFAULT 'PENDING',
    "expectedBytes" BIGINT NOT NULL,
    "observedBytes" BIGINT,
    "expectedSha256" TEXT NOT NULL,
    "observedSha256" TEXT,
    "lastError" TEXT,
    "checkedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ArchiveIntegrityCheck_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ArchiveAuditEvent" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "action" TEXT NOT NULL,
    "subjectType" TEXT NOT NULL,
    "subjectId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ArchiveAuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ArchiveSource_workspaceId_kind_label_key" ON "ArchiveSource"("workspaceId", "kind", "label");
CREATE INDEX "ArchiveSource_workspaceId_status_updatedAt_idx" ON "ArchiveSource"("workspaceId", "status", "updatedAt");
CREATE INDEX "ArchiveSource_deviceIdentifier_idx" ON "ArchiveSource"("deviceIdentifier");
CREATE INDEX "ArchiveAsset_workspaceId_sourceId_createdAt_idx" ON "ArchiveAsset"("workspaceId", "sourceId", "createdAt");
CREATE INDEX "ArchiveAsset_workspaceId_supersedesAssetId_idx" ON "ArchiveAsset"("workspaceId", "supersedesAssetId");
CREATE INDEX "ArchiveRestoreJob_workspaceId_createdAt_idx" ON "ArchiveRestoreJob"("workspaceId", "createdAt");
CREATE INDEX "ArchiveRestoreJob_status_updatedAt_idx" ON "ArchiveRestoreJob"("status", "updatedAt");
CREATE UNIQUE INDEX "ArchiveRestoreItem_restoreJobId_assetId_key" ON "ArchiveRestoreItem"("restoreJobId", "assetId");
CREATE INDEX "ArchiveRestoreItem_assetId_idx" ON "ArchiveRestoreItem"("assetId");
CREATE INDEX "ArchiveIntegrityCheck_workspaceId_createdAt_idx" ON "ArchiveIntegrityCheck"("workspaceId", "createdAt");
CREATE INDEX "ArchiveIntegrityCheck_status_createdAt_idx" ON "ArchiveIntegrityCheck"("status", "createdAt");
CREATE INDEX "ArchiveIntegrityCheck_assetId_createdAt_idx" ON "ArchiveIntegrityCheck"("assetId", "createdAt");
CREATE INDEX "ArchiveAuditEvent_workspaceId_createdAt_idx" ON "ArchiveAuditEvent"("workspaceId", "createdAt");
CREATE INDEX "ArchiveAuditEvent_action_createdAt_idx" ON "ArchiveAuditEvent"("action", "createdAt");

ALTER TABLE "ArchiveSource" ADD CONSTRAINT "ArchiveSource_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArchiveAsset" ADD CONSTRAINT "ArchiveAsset_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "ArchiveSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ArchiveAsset" ADD CONSTRAINT "ArchiveAsset_supersedesAssetId_fkey" FOREIGN KEY ("supersedesAssetId") REFERENCES "ArchiveAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ArchiveRestoreJob" ADD CONSTRAINT "ArchiveRestoreJob_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArchiveRestoreJob" ADD CONSTRAINT "ArchiveRestoreJob_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "ArchiveSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ArchiveRestoreItem" ADD CONSTRAINT "ArchiveRestoreItem_restoreJobId_fkey" FOREIGN KEY ("restoreJobId") REFERENCES "ArchiveRestoreJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArchiveRestoreItem" ADD CONSTRAINT "ArchiveRestoreItem_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "ArchiveAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArchiveIntegrityCheck" ADD CONSTRAINT "ArchiveIntegrityCheck_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArchiveIntegrityCheck" ADD CONSTRAINT "ArchiveIntegrityCheck_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "ArchiveAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArchiveAuditEvent" ADD CONSTRAINT "ArchiveAuditEvent_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "ArchiveSource" ("id", "workspaceId", "kind", "status", "label", "lastSeenAt", "lastSuccessfulAt", "createdAt", "updatedAt")
SELECT 'archive-browser-' || "workspaceId", "workspaceId", 'BROWSER'::"ArchiveSourceKind", 'ACTIVE'::"ArchiveSourceStatus", 'Browser uploads', MAX("createdAt"), MAX("checksumVerifiedAt"), MIN("createdAt"), CURRENT_TIMESTAMP
FROM "ArchiveAsset"
GROUP BY "workspaceId";

UPDATE "ArchiveAsset"
SET "sourceId" = 'archive-browser-' || "workspaceId",
    "lastIntegrityAt" = "checksumVerifiedAt"
WHERE "sourceId" IS NULL;
