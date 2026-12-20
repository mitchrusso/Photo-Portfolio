import assert from "node:assert/strict"
import test from "node:test"
import { correctPublicMarketingArticle, getPublicArticleSearchCopy } from "../src/data/public-marketing-copy-corrections.ts"
import { getAuditedArticleSeoTitle } from "../src/data/article-seo-titles.ts"
import { buildArticleMetadataTitle, improveArticleHtmlClarity } from "../src/lib/article-audit.ts"

const fixtures = [
  ["best-online-photo-galleries", "PhotoView Tops Best Online Photo Galleries for Portfolio Photographers", "Which online photo gallery is right for your photography workflow?"],
  ["best-image-hosting-for-photographers", "Best Image Hosting for Photographers: 7 Options Compared", "Which kind of image hosting do photographers need?"],
  ["best-online-portfolio-builders", "Best Online Portfolio Builders for Photographers in 2026", "Which portfolio website builder fits your photography workflow?"],
  ["cargo-alternatives", "10 Cargo Alternatives for Photographers with Lightroom Publishing", "Which Cargo alternatives are worth testing for photographers?"],
] as const

for (const [slug, originalHeading, correctedHeading] of fixtures) {
  test(slug + ": live-observed heading is corrected from the existing clarity transformation", () => {
    const title = getAuditedArticleSeoTitle(slug, "Old title")
    const fixture = '<h2 id="comparison">' + originalHeading + '</h2><p>Competitors may offer proofing and print sales.</p>'
    const before = improveArticleHtmlClarity(fixture, title, slug)
    assert.doesNotMatch(before, new RegExp(correctedHeading.replace("?", "\\?")))
    const after = correctPublicMarketingArticle(before, slug)
    assert.ok(after.includes(correctedHeading), after)
    assert.ok(after.includes('id="comparison"'))
    assert.ok(after.includes("Competitors may offer proofing and print sales."))
    assert.equal(correctPublicMarketingArticle(after, slug), after)
    assert.equal(correctPublicMarketingArticle(before, "unrelated"), before)
    const copy = getPublicArticleSearchCopy(slug)
    assert.ok(copy)
    assert.ok(copy.description.length >= 110 && copy.description.length <= 160, copy.description)
    assert.ok(copy.intro.length > copy.description.length)
    assert.doesNotMatch(copy.intro, /<[^>]*>/)
  })
}

test("literal malformed passage and missing subject are repaired without modifying unrelated articles", () => {
  const hosting = "<p>The gives in Best Image Hosting for Photographers you three categories to sort the options into:</p>"
  assert.equal(correctPublicMarketingArticle(hosting, "best-image-hosting-for-photographers"), "<p>There are three categories of image hosting to compare:</p>")
  const gallery = "<li><strong>Best overall for portfolio-first work:</strong> because it presents your finished work on one website and shares private galleries from the same dashboard.</li>"
  assert.match(correctPublicMarketingArticle(gallery, "best-online-photo-galleries"), /PhotoView presents your finished work/)
  for (const slug of ["__proto__", "constructor", "toString", "another-article"]) {
    assert.equal(getPublicArticleSearchCopy(slug), undefined)
    assert.equal(correctPublicMarketingArticle(hosting, slug), hosting)
  }
})

test("highest-impression title matches demonstrated query demand and fits metadata", () => {
  const slug = "best-online-photo-galleries"
  const title = getAuditedArticleSeoTitle(slug, "Old title")
  assert.equal(title, "Best Online Photo Galleries for Photographers")
  assert.equal(buildArticleMetadataTitle(title, slug), title)
})
