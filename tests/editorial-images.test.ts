import assert from "node:assert/strict"
import test from "node:test"
import { seoArticles } from "../src/data/articles.ts"
import { articleImages } from "../src/data/article-images.ts"
import { productTutorials } from "../src/data/product-tutorials.ts"

test("every article has a unique hero image and verified dimensions", () => {
  const articleSlugs = seoArticles.map(({ slug }) => slug)
  const mappedSlugs = Object.keys(articleImages)

  assert.deepEqual(mappedSlugs.sort(), articleSlugs.sort())

  const imageSources = Object.values(articleImages).map((image) => image.src)
  assert.equal(new Set(imageSources).size, imageSources.length)

  for (const [slug, image] of Object.entries(articleImages)) {
    // Use the genuine founder aurora photo at its available dimensions rather
    // than upscaling or substituting an unrelated photo. Upgrade when an original is supplied.
    if (slug === "how-to-photograph-the-northern-lights") {
      assert.equal(image.src, "/marketing-preview/lofoten-aurora.webp")
      assert.equal(image.width, 701)
      assert.equal(image.height, 497)
    } else {
      assert.ok(image.width >= 1800, `${image.src} should be at least 1800 pixels wide`)
      assert.ok(image.height >= 800, `${image.src} should be at least 800 pixels tall`)
    }
    assert.ok(image.alt.length > 0)
    assert.ok(image.caption.length > 0)
  }
})

test("illustrated tutorials use unique screenshots; text-only workflow guides do not invent screenshots", () => {
  const illustrated = productTutorials.filter((tutorial) => tutorial.screenshot)
  for (const tutorial of productTutorials.filter((item) => !item.screenshot)) {
    assert.equal(tutorial.category, "Archive, proofing, and presentation")
    assert.ok(tutorial.steps.length >= 4)
  }
  const screenshotSources = illustrated.map((tutorial) => tutorial.screenshot!.src)

  assert.equal(new Set(screenshotSources).size, screenshotSources.length)
  assert.ok(illustrated.every((tutorial) => tutorial.screenshot!.alt.length > 0))
  assert.ok(illustrated.every((tutorial) => tutorial.screenshot!.caption.length > 0))
})
