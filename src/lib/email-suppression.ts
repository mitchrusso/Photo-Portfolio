import { createHash } from "node:crypto"

export const ESSENTIAL_GMAIL_FALLBACK_REASON = "ESSENTIAL_GMAIL_FALLBACK"
export const ESSENTIAL_GMAIL_FALLBACK_SOURCE = "support_login_restoration"

export function normalizedEmail(value: string) {
  return value.trim().toLowerCase()
}

export function emailRecipientHash(value: string) {
  return createHash("sha256").update(normalizedEmail(value)).digest("hex")
}

export async function isEmailSuppressed(email: string) {
  if (!process.env.DATABASE_URL) return false
  const { getPrismaClient } = await import("@/lib/db")
  const suppression = await getPrismaClient().emailSuppression.findUnique({
    select: { recipientHash: true },
    where: { recipientHash: emailRecipientHash(email) },
  })
  return Boolean(suppression)
}

export async function usesEssentialGmailFallback(email: string) {
  if (!process.env.DATABASE_URL) return false
  const { getPrismaClient } = await import("@/lib/db")
  const suppression = await getPrismaClient().emailSuppression.findUnique({
    select: { reason: true, source: true },
    where: { recipientHash: emailRecipientHash(email) },
  })
  return suppression?.reason === ESSENTIAL_GMAIL_FALLBACK_REASON
    && suppression.source === ESSENTIAL_GMAIL_FALLBACK_SOURCE
}
