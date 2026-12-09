export const SUBSCRIBER_RETENTION_DAYS = 7

export function subscriberDeletionDate(now = new Date(), days = SUBSCRIBER_RETENTION_DAYS) {
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
}

export function subscriberRetentionExpired(accessEndedAt: Date | null | undefined, now = new Date()) {
  return Boolean(accessEndedAt && subscriberDeletionDate(accessEndedAt) <= now)
}
