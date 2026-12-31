// Existing subscribers receive a full 30-day redemption window from the email send.
export const ARCHIVE_LAUNCH_OFFER_START = "2026-12-30T00:00:00.000Z"
export const ARCHIVE_LAUNCH_OFFER_EXISTING_BEFORE = "2026-12-31T15:00:00.000Z"
export const ARCHIVE_LAUNCH_OFFER_END = "2027-01-30T15:00:00.000Z"
export const ARCHIVE_LAUNCH_OFFER_LABEL = "January 30, 2027 at 10:00 a.m. Eastern"

export function archiveLaunchOfferEligible(subscription: {
  createdAt: Date
  status: string
  lifetimeAccess?: boolean
  trialEndsAt?: Date | null
  currentPeriodEnd?: Date | null
  workspace?: { accessDisabledAt?: Date | null; deletionScheduledAt?: Date | null }
} | null, now = new Date(), returningOfferExpiresAt?: Date | null) {
  if (!subscription || !Number.isFinite(now.getTime())) return false
  if (now < new Date(ARCHIVE_LAUNCH_OFFER_START) || now >= new Date(ARCHIVE_LAUNCH_OFFER_END)) return false
  const returningOffer = !!returningOfferExpiresAt && returningOfferExpiresAt > now
  if (!returningOffer && subscription.createdAt > new Date(ARCHIVE_LAUNCH_OFFER_EXISTING_BEFORE)) return false
  if (subscription.workspace?.accessDisabledAt || subscription.workspace?.deletionScheduledAt) return false
  if (subscription.lifetimeAccess || subscription.status === "ACTIVE") return true
  const end = subscription.trialEndsAt ?? subscription.currentPeriodEnd
  return subscription.status === "TRIALING" && !!end && end > now
}
