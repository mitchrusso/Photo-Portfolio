/** Tint the media pixels, not the empty space around a contained image or video. */
export function getWebsiteMediaTint(strength: number, tone: "light" | "dark" = "dark") {
  const alpha = Number.isFinite(strength) ? Math.max(0, Math.min(80, strength)) / 100 : 0
  if (!alpha) return "none"
  // contrast then brightness is equivalent to blending white at alpha.
  return tone === "light"
    ? `contrast(${(1 - alpha) / (1 + alpha)}) brightness(${1 + alpha})`
    : `brightness(${1 - alpha})`
}
