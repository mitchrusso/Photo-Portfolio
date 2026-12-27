export const LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED_PREFIX = "LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED|"
export const LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX = "LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING|"

function normalizedEmail(value: string) {
  return value.trim().toLowerCase()
}

export function loginEmailRestorationConsentRequired(email: string) {
  return `${LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED_PREFIX}${normalizedEmail(email)}`
}

export function isExplicitLoginEmailRestorationConsent(body: string) {
  const unquoted = body
    .split(/\n(?=>|On .+ wrote:)/i, 1)[0]
    .replace(/^>.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()

  if (!unquoted || /\b(?:do not|don't|no)\b/.test(unquoted)) return false
  return /\byes\b.{0,80}\b(?:restore|resume|enable|allow)\b.{0,80}\b(?:email|emails|login|delivery)\b/.test(unquoted)
    || /\bplease\s+(?:restore|resume|enable|allow)\b.{0,80}\b(?:email|emails|login|delivery)\b/.test(unquoted)
}
