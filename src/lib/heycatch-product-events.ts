type ProductEventProperties = Record<string, string | number | boolean | null>
type ProductEventStorage = Pick<Storage, "getItem" | "setItem">
type ConsentStorage = Pick<Storage, "getItem">
const PRIVACY_CONSENT_KEY = "photoview-analytics-consent"

export function getProductEventStorageKey(event: string, actionKey: string) {
  return `photoview-heycatch-event:${event}:${actionKey}`
}

export function shouldTrackProductEvent(storage: ProductEventStorage, storageKey: string) {
  if (storage.getItem(storageKey) === "1") return false
  storage.setItem(storageKey, "1")
  return true
}

export function hasAnalyticsConsent(storage: ConsentStorage, cookie: string) {
  try {
    if (storage.getItem(PRIVACY_CONSENT_KEY) === "granted") return true
  } catch {
    // The consent cookie remains available when local storage is blocked.
  }

  return cookie
    .split(";")
    .map((value) => value.trim())
    .some((value) => value === `${PRIVACY_CONSENT_KEY}=granted`)
}

export async function trackHeyCatchProductEvent(
  event: string,
  properties: ProductEventProperties,
  actionKey: string,
) {
  if (typeof window === "undefined") return false

  try {
    if (!hasAnalyticsConsent(window.localStorage, document.cookie)) return false

    const storageKey = getProductEventStorageKey(event, actionKey)
    if (window.sessionStorage.getItem(storageKey) === "1") return false

    const { analytics } = await import("@heycatch/sdk")
    if (!hasAnalyticsConsent(window.localStorage, document.cookie)) return false
    if (!shouldTrackProductEvent(window.sessionStorage, storageKey)) return false

    analytics.optInCapturing()
    analytics.trackEvent(event, properties)
    return true
  } catch {
    // Optional analytics must never block registration or publication.
    return false
  }
}
