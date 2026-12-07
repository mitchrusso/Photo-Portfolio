CREATE TABLE "MarketingAudienceList" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "vendorName" TEXT,
    "sourceDescription" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "senderName" TEXT NOT NULL DEFAULT 'Mitch Russo',
    "replyTo" TEXT NOT NULL DEFAULT 'mitch@photoview.io',
    "physicalAddress" TEXT NOT NULL,
    "sequenceDraft" JSONB NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketingAudienceList_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MarketingAudienceRecipient" (
    "id" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "normalizedEmail" TEXT NOT NULL,
    "recipientHash" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "countryCode" TEXT,
    "consentAt" TIMESTAMP(3),
    "consentSource" TEXT,
    "status" TEXT NOT NULL DEFAULT 'CONSENT_HOLD',
    "holdReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketingAudienceRecipient_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MarketingAudienceList_createdById_createdAt_idx" ON "MarketingAudienceList"("createdById", "createdAt");
CREATE INDEX "MarketingAudienceList_sourceType_status_idx" ON "MarketingAudienceList"("sourceType", "status");
CREATE UNIQUE INDEX "MarketingAudienceRecipient_listId_normalizedEmail_key" ON "MarketingAudienceRecipient"("listId", "normalizedEmail");
CREATE INDEX "MarketingAudienceRecipient_listId_status_idx" ON "MarketingAudienceRecipient"("listId", "status");
CREATE INDEX "MarketingAudienceRecipient_recipientHash_status_idx" ON "MarketingAudienceRecipient"("recipientHash", "status");

ALTER TABLE "MarketingAudienceList" ADD CONSTRAINT "MarketingAudienceList_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MarketingAudienceRecipient" ADD CONSTRAINT "MarketingAudienceRecipient_listId_fkey" FOREIGN KEY ("listId") REFERENCES "MarketingAudienceList"("id") ON DELETE CASCADE ON UPDATE CASCADE;
