-- Keep paid and waived audit records at the amount originally recorded.
-- Only unactivated provisioning records move to the published $19.97 fee.
ALTER TABLE "ArchiveProvisioning"
ALTER COLUMN "feeCents" SET DEFAULT 1997;

UPDATE "ArchiveProvisioning"
SET "feeCents" = 1997,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "status" = 'REQUIRED';
