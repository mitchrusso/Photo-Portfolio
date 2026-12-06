export const PRIVACY_CONSENT_KEY = "photoview-analytics-consent"
export const PRIVACY_CONSENT_EVENT = "photoview:privacy-consent"

export type PrivacyConsent = "denied" | "granted"

type ConsentStorage = Pick<Storage, "getItem">

export type PrivacyChoicePresentation = {
  acceptLabel: string
  acceptPressed: boolean
  rejectLabel: string
  rejectPressed: boolean
  status: string
}

export function parsePrivacyConsent(value: string | null | undefined): PrivacyConsent | null {
  return value === "granted" || value === "denied" ? value : null
}

export function readPrivacyConsent(storage: ConsentStorage, cookieHeader: string): PrivacyConsent | null {
  const cookieConsent = cookieHeader
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${PRIVACY_CONSENT_KEY}=`))
    ?.slice(PRIVACY_CONSENT_KEY.length + 1)

  const parsedCookieConsent = parsePrivacyConsent(cookieConsent)
  if (parsedCookieConsent) return parsedCookieConsent

  try {
    return parsePrivacyConsent(storage.getItem(PRIVACY_CONSENT_KEY))
  } catch {
    return null
  }
}

export function resolvePrivacyConsentChoice(requestedValue: PrivacyConsent, globalPrivacyControl: boolean): PrivacyConsent {
  return globalPrivacyControl ? "denied" : requestedValue
}

export function getPrivacyChoicePresentation(
  consent: PrivacyConsent | null,
  globalPrivacyControl: boolean,
): PrivacyChoicePresentation {
  const effectiveConsent = globalPrivacyControl ? "denied" : consent

  if (effectiveConsent === "granted") {
    return {
      acceptLabel: "Analytics accepted ✓",
      acceptPressed: true,
      rejectLabel: "Reject optional tracking",
      rejectPressed: false,
      status: "Saved — Analytics accepted. Optional analytics and advertising measurement are now enabled.",
    }
  }

  if (effectiveConsent === "denied") {
    return {
      acceptLabel: "Accept analytics",
      acceptPressed: false,
      rejectLabel: "Optional tracking rejected ✓",
      rejectPressed: true,
      status: globalPrivacyControl
        ? "Optional analytics are disabled because your browser is sending Global Privacy Control."
        : "Saved — Optional tracking rejected. Essential PhotoView features still work normally.",
    }
  }

  return {
    acceptLabel: "Accept analytics",
    acceptPressed: false,
    rejectLabel: "Reject optional tracking",
    rejectPressed: false,
    status: "No analytics choice has been saved yet.",
  }
}
