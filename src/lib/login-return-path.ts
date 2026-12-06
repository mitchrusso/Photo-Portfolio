export const DEFAULT_LOGIN_RETURN_PATH = "/dashboard"
export const WEBSITE_BUILDER_RETURN_PATH = "/dashboard?panel=website"

export function resolveLoginReturnPath(value: string | null | undefined) {
  if (!value) return DEFAULT_LOGIN_RETURN_PATH

  const normalized = value.trim()
  if (normalized === "/dashboard" || normalized.startsWith("/dashboard?")) {
    return normalized
  }

  return DEFAULT_LOGIN_RETURN_PATH
}
