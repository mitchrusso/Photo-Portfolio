-- Native iOS gallery-sharing login requests remain scanner-safe until the
-- subscriber explicitly confirms the emailed link.
CREATE TABLE "MobileLoginRequest" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "codeChallenge" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,

    CONSTRAINT "MobileLoginRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MobileLoginExchange" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "codeChallenge" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,

    CONSTRAINT "MobileLoginExchange_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MobileAppSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,

    CONSTRAINT "MobileAppSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MobileLoginRequest_tokenHash_key" ON "MobileLoginRequest"("tokenHash");
CREATE INDEX "MobileLoginRequest_email_createdAt_idx" ON "MobileLoginRequest"("email", "createdAt");
CREATE INDEX "MobileLoginRequest_expiresAt_idx" ON "MobileLoginRequest"("expiresAt");
CREATE INDEX "MobileLoginRequest_userId_idx" ON "MobileLoginRequest"("userId");

CREATE UNIQUE INDEX "MobileLoginExchange_tokenHash_key" ON "MobileLoginExchange"("tokenHash");
CREATE INDEX "MobileLoginExchange_expiresAt_idx" ON "MobileLoginExchange"("expiresAt");
CREATE INDEX "MobileLoginExchange_userId_idx" ON "MobileLoginExchange"("userId");

CREATE UNIQUE INDEX "MobileAppSession_tokenHash_key" ON "MobileAppSession"("tokenHash");
CREATE INDEX "MobileAppSession_expiresAt_idx" ON "MobileAppSession"("expiresAt");
CREATE INDEX "MobileAppSession_userId_revokedAt_idx" ON "MobileAppSession"("userId", "revokedAt");
CREATE INDEX "MobileAppSession_workspaceId_revokedAt_idx" ON "MobileAppSession"("workspaceId", "revokedAt");

ALTER TABLE "MobileLoginRequest" ADD CONSTRAINT "MobileLoginRequest_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MobileLoginExchange" ADD CONSTRAINT "MobileLoginExchange_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MobileAppSession" ADD CONSTRAINT "MobileAppSession_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
