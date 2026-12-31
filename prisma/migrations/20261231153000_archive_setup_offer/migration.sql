CREATE TABLE "ArchiveSetupOffer" (
  "emailHash" TEXT NOT NULL PRIMARY KEY,
  "campaign" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ArchiveSetupOffer_expiresAt_idx" ON "ArchiveSetupOffer"("expiresAt");
