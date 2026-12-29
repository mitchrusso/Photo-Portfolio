export const WATERMARK_FONT_OPTIONS = [
  { label: "Clean sans", value: "sans" },
  { label: "Classic serif", value: "serif" },
  { label: "Elegant editorial", value: "editorial" },
  { label: "Signature script", value: "script" },
  { label: "Monospace", value: "mono" },
] as const

export type WatermarkFont = (typeof WATERMARK_FONT_OPTIONS)[number]["value"]

export const WATERMARK_POSITION_OPTIONS = [
  { column: 1, label: "Top left", row: 1, value: "top-left" },
  { column: 3, label: "Top right", row: 1, value: "top-right" },
  { column: 2, label: "Center", row: 2, value: "center" },
  { column: 1, label: "Bottom left", row: 3, value: "bottom-left" },
  { column: 3, label: "Bottom right", row: 3, value: "bottom-right" },
] as const

export type WatermarkPosition = (typeof WATERMARK_POSITION_OPTIONS)[number]["value"]

const WATERMARK_FONT_FAMILIES: Record<WatermarkFont, string> = {
  editorial: 'Didot, "Bodoni 72", "Bodoni MT", Georgia, serif',
  mono: '"Courier New", Courier, monospace',
  sans: 'Arial, Helvetica, sans-serif',
  script: '"Snell Roundhand", "Segoe Script", "Brush Script MT", cursive',
  serif: 'Georgia, "Times New Roman", serif',
}

const WATERMARK_POSITION_CLASSES: Record<WatermarkPosition, string> = {
  "bottom-left": "bottom-5 left-5",
  "bottom-right": "bottom-5 right-5",
  center: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
  "top-left": "left-5 top-5",
  "top-right": "right-5 top-5",
}

export function normalizeWatermarkFont(value: unknown): WatermarkFont {
  return WATERMARK_FONT_OPTIONS.some((option) => option.value === value)
    ? value as WatermarkFont
    : "sans"
}

export function normalizeWatermarkPosition(value: unknown): WatermarkPosition {
  return WATERMARK_POSITION_OPTIONS.some((option) => option.value === value)
    ? value as WatermarkPosition
    : "bottom-right"
}

export function getWatermarkFontFamily(value: unknown) {
  return WATERMARK_FONT_FAMILIES[normalizeWatermarkFont(value)]
}

export function getWatermarkPositionClass(value: unknown) {
  return WATERMARK_POSITION_CLASSES[normalizeWatermarkPosition(value)]
}

export function normalizeWatermarkColor(value: unknown): string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"
}
