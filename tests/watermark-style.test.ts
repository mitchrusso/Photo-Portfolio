import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import {
  getWatermarkFontFamily,
  getWatermarkPositionClass,
  normalizeWatermarkFont,
  normalizeWatermarkPosition,
  WATERMARK_FONT_OPTIONS,
  WATERMARK_POSITION_OPTIONS,
} from "../src/lib/watermark-style.ts"

test("legacy and malformed watermark font values preserve the prior sans-serif appearance", () => {
  assert.equal(normalizeWatermarkFont(undefined), "sans")
  assert.equal(normalizeWatermarkFont(""), "sans")
  assert.equal(normalizeWatermarkFont("url(javascript:alert(1))"), "sans")
  assert.equal(getWatermarkFontFamily(undefined), "Arial, Helvetica, sans-serif")
})

test("every offered watermark font resolves to a constrained local font stack", () => {
  assert.equal(WATERMARK_FONT_OPTIONS.length, 5)
  for (const option of WATERMARK_FONT_OPTIONS) {
    assert.equal(normalizeWatermarkFont(option.value), option.value)
    assert.doesNotMatch(getWatermarkFontFamily(option.value), /url\(|var\(|javascript/i)
  }
})

test("the five visual placement controls map to the public viewer positions", () => {
  assert.deepEqual(WATERMARK_POSITION_OPTIONS.map((option) => option.value), [
    "top-left",
    "top-right",
    "center",
    "bottom-left",
    "bottom-right",
  ])
  for (const option of WATERMARK_POSITION_OPTIONS) {
    assert.equal(normalizeWatermarkPosition(option.value), option.value)
    assert.ok(getWatermarkPositionClass(option.value).length > 0)
  }
  assert.equal(normalizeWatermarkPosition("outside-photo"), "bottom-right")
})

test("portfolio settings expose font, placement preview, size presets, and the existing logo upload", () => {
  const dashboard = readFileSync(new URL("../src/components/portfolio/portfolio-dashboard.tsx", import.meta.url), "utf8")
  const persistence = readFileSync(new URL("../src/lib/portfolio-persistence.ts", import.meta.url), "utf8")
  const help = readFileSync(new URL("../src/lib/ai-help-knowledge.ts", import.meta.url), "utf8")
  const publicViewer = readFileSync(new URL("../src/components/portfolio/public-gallery-view.tsx", import.meta.url), "utf8")

  assert.match(dashboard, /Upload custom watermark/)
  assert.match(dashboard, /Text font/)
  assert.match(dashboard, /WatermarkSettingsPreview/)
  assert.match(dashboard, /WATERMARK_POSITION_OPTIONS\.map/)
  assert.match(dashboard, /Watermark size presets/)
  assert.match(persistence, /watermarkFont: normalizeWatermarkFont\(gallery\.watermarkFont\)/)
  assert.match(persistence, /watermarkFont,/)
  assert.match(help, /signature script/)
  assert.match(publicViewer, /max-w-\[calc\(100%-2\.5rem\)\]/)
  assert.match(publicViewer, /max-w-full truncate rounded-sm/)
})
