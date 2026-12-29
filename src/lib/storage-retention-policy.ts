export const BUCKET_LOCK_MESSAGE = "The object is locked by the bucket policy."

// Only the provider's explicit retention-lock response is deferred. Permission,
// authentication, network and other deletion failures must remain actionable.
export function isStorageRetentionLock(message: string) {
  return message === BUCKET_LOCK_MESSAGE
    || message === `[primary] ${BUCKET_LOCK_MESSAGE}`
    || message === `[backup] ${BUCKET_LOCK_MESSAGE}`
}

export function retentionLockFilter() {
  return { lastError: { in: [BUCKET_LOCK_MESSAGE, `[primary] ${BUCKET_LOCK_MESSAGE}`, `[backup] ${BUCKET_LOCK_MESSAGE}`] } }
}

