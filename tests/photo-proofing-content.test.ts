import test from "node:test"
import assert from "node:assert/strict"
import { getPublishedSeoArticles } from "../src/data/articles.ts"
import { getAuditedArticleSeoTitle } from "../src/data/article-seo-titles.ts"
import { getPublicArticleSearchCopy, correctPublicMarketingArticle } from "../src/data/public-marketing-copy-corrections.ts"
import { buildArticleMetadataTitle, improveArticleHtmlClarity } from "../src/lib/article-audit.ts"

test("proofing guide appears once, with complete instructions and consistent copy", () => {
  const matches = getPublishedSeoArticles(new Date("2027-01-02")).filter(a => a.slug === "photo-proofing")
  assert.equal(matches.length, 1)
  const [guide] = matches
  assert.equal(guide.sections.length, 6)
  const text = guide.sections.flatMap(section => section.body).join(" ")
  assert.ok(text.split(/\s+/).length >= 800)
  assert.match(text, /same browser and device/)
  assert.match(text, /does not make a portfolio private/)
  assert.equal(guide.description, getPublicArticleSearchCopy(guide.slug)?.description)
})

test("five public comparisons and guides have distinct practical tests and intact search titles", () => {
  const tests = new Set<string>()
  for (const slug of ["client-access-photo-galleries", "pixieset-alternatives", "smugmug-alternatives", "best-photography-website-builders", "best-password-protected-photo-galleries"]) {
    const title = getAuditedArticleSeoTitle(slug, "")
    assert.ok(title && title === buildArticleMetadataTitle(title, slug))
    const copy = getPublicArticleSearchCopy(slug)
    assert.ok(copy?.fieldTest)
    assert.ok(copy.description.length >= 110 && copy.description.length <= 160)
    tests.add(copy.fieldTest)
  }
  assert.equal(tests.size, 5)
  assert.equal(getPublicArticleSearchCopy("cargo-alternatives")?.fieldTest, undefined)
})

test("new builder title preserves the existing correction for imported content", () => {
  const slug = "best-photography-website-builders"
  const html = "<p>This platform is well suited for photographers who want a portfolio-first website with integrated business tools. It excels for anyone who needs Lightroom publishing, private client galleries, and proofing to work together from one dashboard, instead of stitching together separate apps for editing, delivery, and sales.</p>"
  const result = correctPublicMarketingArticle(improveArticleHtmlClarity(html, getAuditedArticleSeoTitle(slug, ""), slug), slug)
  assert.match(result, /Lightroom Classic publishing/)
  assert.doesNotMatch(result, /guidance platform/)
})
