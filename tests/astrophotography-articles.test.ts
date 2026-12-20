import assert from "node:assert/strict"
import test from "node:test"
import { getPublishedSeoArticles, getSeoArticle } from "../src/data/articles.ts"
import { astrophotographyArticles } from "../src/data/astrophotography-articles.ts"
import { getPhotographerAudience, getPhotographerAudienceForArticle } from "../src/data/photographer-audiences.ts"
import { getArticleImage } from "../src/data/article-images.ts"
import { getPublicArticleSearchCopy } from "../src/data/public-marketing-copy-corrections.ts"
import { buildArticleMetadataTitle, getArticlePrimarySources, getArticleTopic, getRelatedArticles } from "../src/lib/article-audit.ts"

test("five original night-sky guides appear once in the published catalog, only after their publish time", () => {
  const published = getPublishedSeoArticles(new Date("2026-12-20T18:00:00Z"))
  const before = getPublishedSeoArticles(new Date("2026-12-20T16:59:59Z"))
  assert.equal(astrophotographyArticles.length, 5)
  for (const article of astrophotographyArticles) {
    assert.equal(published.filter(({ slug }) => slug === article.slug).length, 1)
    assert.equal(before.some(({ slug }) => slug === article.slug), false)
    assert.equal(getSeoArticle(article.slug), article)
    assert.ok(article.sections.length >= 6)
    assert.ok(article.sections.flatMap(({ body }) => body).join(" ").split(/\s+/).length >= 550)
    assert.ok(article.description.length >= 110 && article.description.length <= 160)
    assert.ok(buildArticleMetadataTitle(article.title, article.slug).length <= 60)
    assert.ok(getPublicArticleSearchCopy(article.slug)?.intro)
    assert.equal(getArticlePrimarySources(article).length, article.slug === "how-to-photograph-star-trails" ? 3 : 2)
    assert.ok(getArticlePrimarySources(article).every(({ href }) => href.startsWith("https://")))
    assert.ok(getArticleImage(article.slug)?.alt)
    assert.ok(getRelatedArticles(article, published).every(({ slug }) => slug !== article.slug))
    assert.equal(getPhotographerAudienceForArticle(article.slug)?.slug, "astrophotography")
    assert.ok(getPhotographerAudience("astrophotography")?.related.some(({ href }) => href === "/articles/" + article.slug))
    assert.equal(getArticleTopic(article).slug, article.slug.includes("portfolio-website") ? "portfolio-websites" : "photography-technique")
  }
  assert.equal(getSeoArticle("astrophotography-unknown"), undefined)
  assert.equal(getPublicArticleSearchCopy("__proto__"), undefined)
  assert.equal(new Set(astrophotographyArticles.map(({ title }) => title)).size, 5)
  assert.equal(new Set(astrophotographyArticles.map(({ slug }) => getArticleImage(slug)?.src)).size, 5)
})
