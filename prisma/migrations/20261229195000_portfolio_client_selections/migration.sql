ALTER TABLE "ProofSelection" ADD COLUMN "reviewerKey" TEXT,
ADD COLUMN "decision" BOOLEAN,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
CREATE UNIQUE INDEX "ProofSelection_galleryId_photoId_reviewerKey_key" ON "ProofSelection"("galleryId", "photoId", "reviewerKey");
