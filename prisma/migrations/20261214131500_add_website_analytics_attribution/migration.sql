ALTER TABLE "AnalyticsEvent"
ADD COLUMN "host" TEXT,
ADD COLUMN "workspaceId" TEXT,
ADD COLUMN "websiteId" TEXT;

CREATE INDEX "AnalyticsEvent_host_createdAt_idx" ON "AnalyticsEvent"("host", "createdAt");
CREATE INDEX "AnalyticsEvent_workspaceId_createdAt_idx" ON "AnalyticsEvent"("workspaceId", "createdAt");
CREATE INDEX "AnalyticsEvent_websiteId_createdAt_idx" ON "AnalyticsEvent"("websiteId", "createdAt");
