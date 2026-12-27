ALTER TABLE "ArchiveAsset"
ADD COLUMN "checksumCrc64Nvme" TEXT;

ALTER TABLE "ArchiveIntegrityCheck"
ADD COLUMN "expectedCrc64Nvme" TEXT,
ADD COLUMN "observedCrc64Nvme" TEXT;
