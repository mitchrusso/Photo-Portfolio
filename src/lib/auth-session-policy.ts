export const RETURNING_DEVICE_SESSION_DAYS = 30
export const RETURNING_DEVICE_SESSION_MAX_AGE_SECONDS = RETURNING_DEVICE_SESSION_DAYS * 24 * 60 * 60

export function returningDeviceSessionPolicy() {
  return {
    maxAge: RETURNING_DEVICE_SESSION_MAX_AGE_SECONDS,
    strategy: "jwt" as const,
  }
}
