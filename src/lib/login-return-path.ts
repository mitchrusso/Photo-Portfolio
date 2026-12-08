export const DEFAULT_LOGIN_RETURN_PATH = "/dashboard"
export const WEBSITE_BUILDER_RETURN_PATH = "/dashboard?panel=website"

export function resolveLoginReturnPath(value: string | null | undefined) {
  if (!value) return DEFAULT_LOGIN_RETURN_PATH

  const normalized = value.trim()
  if (!normalized.startsWith("/") || normalized.startsWith("//") || normalized.includes("\\")) {
    return DEFAULT_LOGIN_RETURN_PATH
  }

  if (normalized === "/dashboard" || normalized.startsWith("/dashboard?")) {
    return normalized
  }

  if (normalized === "/admin" || normalized.startsWith("/admin?") || normalized.startsWith("/admin/")) {
    return normalized
  }

  return DEFAULT_LOGIN_RETURN_PATH
}

export function adminAccessDeniedPath(value: string | null | undefined) {
  const nextPath = resolveLoginReturnPath(value)
  return `/account?reason=admin-required&next=${encodeURIComponent(nextPath)}`
}

export function resolveSignOutRedirect(value: string | null | undefined) {
  const normalized = value?.trim() || "/login"
  if (!normalized.startsWith("/") || normalized.startsWith("//") || normalized.includes("\\")) return "/login"
  return normalized
}
