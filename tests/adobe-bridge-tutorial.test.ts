import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { getProductTutorial } from "../src/data/product-tutorials.ts"
import { getArticlePrimarySources } from "../src/lib/article-audit.ts"

const root = process.cwd()
const tutorial = getProductTutorial("publish-adobe-bridge-to-photoview")

test("Larry Odom's reviewed Adobe Bridge tutorial is exposed as a publishing resource", () => {
  assert.ok(tutorial)
  assert.equal(tutorial.author?.name, "Larry W. Odom")
  assert.equal(tutorial.category, "Publish from Adobe")
  assert.match(tutorial.summary, /Adobe|Bridge/i)

  const body = tutorial.steps.flatMap((step) => step.body).join(" ")
  assert.match(body, /Settings, choose Imports, and select Adobe Bridge/)
  assert.match(body, /expires after 90 days/)
  assert.match(body, /IPTC Core/)
  assert.match(body, /up to 240 characters/)
  assert.match(body, /Pixel dimensions—not a 72 ppi resolution label/)
  assert.match(body, /WebP is optional/)
  assert.match(body, /Image > Duplicate; Edit > Assign Profile and choose sRGB/)
  assert.match(body, /Filter > Sharpen > Smart Sharpen/)
  assert.match(body, /does not delete, move, edit, or continuously synchronize/)
  assert.doesNotMatch(body, /25% to 35%|universal browser|without visual degradation/i)

  const webpStep = tutorial.steps.find((step) => step.heading === "Process your images in WebP format")
  assert.ok(webpStep)
  assert.ok(tutorial.screenshot)
  assert.equal(tutorial.screenshot.src, "/tutorials/adobe-bridge-photoview-publish-markup.webp")
  assert.match(tutorial.screenshot.caption, /Settings > Imports > Adobe Bridge/)
})

test("the tutorial publishes only reviewed image assets and no submitted action executable", () => {
  assert.ok(tutorial)
  const images = [tutorial.screenshot, ...tutorial.steps.flatMap((step) => step.image ? [step.image] : [])]
  assert.equal(images.length, 3)
  for (const image of images) {
    assert.ok(image)
    assert.match(image.src, /^\/tutorials\/[a-z0-9-]+\.webp$/)
    assert.ok(image.alt.length > 20)
    assert.ok(image.caption.length > 20)
    assert.ok(existsSync(join(root, "public", image.src)))
  }
  assert.ok(!existsSync(join(root, "public", "tutorials", "Photoshop_WebP_Actions.zip")))
})

test("the Help Center groups the Adobe tutorial and renders its step illustrations", () => {
  const hub = readFileSync(join(root, "src/app/tutorials/page.tsx"), "utf8")
  const page = readFileSync(join(root, "src/app/tutorials/[slug]/page.tsx"), "utf8")

  assert.match(hub, /Publish from Adobe/)
  assert.match(hub, /tutorial\.category === section\.category/)
  assert.match(page, /step\.image/)
  assert.match(page, /tutorial\.author\.note/)
  assert.match(page, /item\.category === tutorial\.category/)
  assert.match(page, /settings=imports&import=bridge/)
})

test("the Adobe workflow links to current official Bridge and Photoshop references", () => {
  assert.ok(tutorial)
  const sources = getArticlePrimarySources({
    description: tutorial.summary,
    slug: tutorial.slug,
    title: tutorial.title,
  })

  assert.ok(sources.length >= 3)
  assert.ok(sources.some((source) => new URL(source.href).hostname === "helpx.adobe.com"))
  assert.ok(sources.some((source) => new URL(source.href).hostname === "developer.mozilla.org"))
  assert.match(sources.map((source) => source.label).join(" "), /Bridge/)
  assert.match(sources.map((source) => source.label).join(" "), /WebP/)
})
