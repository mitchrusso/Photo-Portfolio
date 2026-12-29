CREATE TABLE "ProofReview" (
  "id" TEXT NOT NULL,
  "galleryId" TEXT NOT NULL,
  "reviewerKey" TEXT NOT NULL,
  "clientName" TEXT NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "acknowledgedAt" TIMESTAMP(3),
  CONSTRAINT "ProofReview_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ProofReview_galleryId_fkey" FOREIGN KEY ("galleryId") REFERENCES "Gallery"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ProofReview_galleryId_reviewerKey_key" ON "ProofReview"("galleryId", "reviewerKey");
CREATE INDEX "ProofReview_acknowledgedAt_completedAt_idx" ON "ProofReview"("acknowledgedAt", "completedAt");
