CREATE TABLE "ArchiveDesktopConnection" (
  "id" TEXT NOT NULL,
  "deviceName" TEXT NOT NULL,
  "agentVersion" TEXT NOT NULL,
  "credentialHash" TEXT NOT NULL,
  "tokenLastFour" TEXT NOT NULL,
  "workspaceId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArchiveDesktopConnection_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ArchiveDesktopConnection_expiresAt_idx" ON "ArchiveDesktopConnection"("expiresAt");
