import { createHash } from "node:crypto"

const base64UrlPattern = /^[A-Za-z0-9_-]+$/
const verifierPattern = /^[A-Za-z0-9._~-]+$/

export function mobileCodeChallenge(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url")
}

export function validMobileCodeChallenge(value: string) {
  return value.length === 43 && base64UrlPattern.test(value)
}

export function validMobileState(value: string) {
  return value.length >= 22 && value.length <= 128 && base64UrlPattern.test(value)
}

export function validMobileCodeVerifier(value: string) {
  return value.length >= 43 && value.length <= 128 && verifierPattern.test(value)
}

export function mobileBearerToken(request: Request) {
  const value = request.headers.get("authorization")?.trim() ?? ""
  const match = value.match(/^Bearer ([A-Za-z0-9_-]{64})$/)
  return match?.[1] ?? null
}
