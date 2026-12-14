import assert from "node:assert/strict"
import test from "node:test"

import { approvedSeoArticles } from "../src/data/approved-articles.ts"
import {
  ARTICLE_AUTHOR,
  PHOTOVIEW_ORGANIZATION_SAME_AS,
  buildArticleMetadataTitle,
  buildArticleStructuredData,
  diversifyArticleHtmlStructure,
  evaluateArticleEditorialQuality,
  getArticlePresentationProfile,
  getArticleTopic,
  getRelatedArticles,
  improveArticleHtmlHeadings,
  publicationStateForSyndicatedArticle,
  questionHeading,
} from "../src/lib/article-audit.ts"

test("article metadata titles stay unique and inside the 30–60 character range", () => {
  const titles = approvedSeoArticles.map((article) => buildArticleMetadataTitle(article.title, article.slug))

  for (const title of titles) {
    assert.ok(title.length >= 30, `title was only ${title.length} characters: ${title}`)
    assert.ok(title.length <= 60, `title was ${title.length} characters: ${title}`)
  }
  assert.equal(new Set(titles).size, titles.length)
})

test("related articles are deterministic, topic-aligned, and never include the current article", () => {
  const current = approvedSeoArticles[0]
  const first = getRelatedArticles(current, approvedSeoArticles, 4)
  const second = getRelatedArticles(current, approvedSeoArticles, 4)

  assert.deepEqual(first.map((article) => article.slug), second.map((article) => article.slug))
  assert.ok(first.length >= 3 && first.length <= 4)
  assert.ok(first.every((article) => article.slug !== current.slug))
  assert.ok(first.some((article) => getArticleTopic(article) === getArticleTopic(current)))
})

test("plain section labels become useful question headings", () => {
  assert.equal(questionHeading("Choose a portfolio structure"), "How should you choose a portfolio structure?")
  assert.equal(questionHeading("A practical publishing example"), "What does a practical publishing example look like?")
  assert.equal(questionHeading("What matters on mobile"), "What matters on mobile?")

  const improved = improveArticleHtmlHeadings("<h2>Choose a portfolio structure</h2><p>Use one clear sequence.</p><h2>What matters on mobile</h2>")
  assert.match(improved, /<h2>How should you choose a portfolio structure\?<\/h2>/)
  assert.match(improved, /<h2>What matters on mobile\?<\/h2>/)
})

test("article presentation headings are title-specific instead of one repeated template", () => {
  const profiles = approvedSeoArticles.slice(0, 12).map((article) => getArticlePresentationProfile(article))
  assert.equal(new Set(profiles.map((profile) => profile.sourceHeading)).size, profiles.length)
  assert.equal(new Set(profiles.map((profile) => profile.relatedHeading)).size, profiles.length)

  const html = [
    "<h2>TL;DR</h2>",
    "<h2>Table of Contents</h2>",
    "<h2>FAQ</h2>",
    "<h2>Sources</h2>",
    "<h2>Recommended</h2>",
  ].join("")
  const diversified = diversifyArticleHtmlStructure(html, "A focused portfolio workflow", "focused-portfolio-workflow")

  assert.doesNotMatch(diversified, />(?:TL;DR|Table of Contents|FAQ|Sources|Recommended)</i)
  assert.match(diversified, /A focused portfolio workflow/)
  assert.ok((diversified.match(/<h2/g) || []).length < 5, "expected the fixed H2 count to vary")
})

test("new syndicated articles must pass the measurable editorial gate before publication", () => {
  const weak = evaluateArticleEditorialQuality({
    contentHtml: '<h2>Overview</h2><p>This is short.</p><img src="https://example.com/photo.jpg">',
    title: "A short generic article",
  })
  assert.equal(weak.passes, false)
  assert.ok(weak.issues.includes("thin-content"))
  assert.ok(weak.issues.includes("missing-question-heading"))
  assert.ok(weak.issues.includes("insufficient-primary-links"))
  assert.ok(weak.issues.includes("vague-opening"))
  assert.ok(weak.issues.includes("image-missing-dimensions"))
  assert.ok(weak.issues.includes("legacy-image-format"))

  const body = Array.from({ length: 830 }, (_, index) => `word${index}`).join(" ")
  const strong = evaluateArticleEditorialQuality({
    contentHtml: `<h2>How does a focused portfolio help?</h2><p>A focused photography portfolio ${body}</p><a href="https://www.adobe.com/one">Adobe</a><a href="https://www.w3.org/two">W3C</a><img src="https://example.com/photo.webp" width="1600" height="900">`,
    title: "How a focused photography portfolio helps",
  })
  assert.deepEqual(strong, { issues: [], passes: true })

  assert.equal(publicationStateForSyndicatedArticle({ editorialPasses: false, existingPublished: null, sourcePublished: true }), false)
  assert.equal(publicationStateForSyndicatedArticle({ editorialPasses: true, existingPublished: null, sourcePublished: true }), true)
  assert.equal(publicationStateForSyndicatedArticle({ editorialPasses: false, existingPublished: true, sourcePublished: true }), true)
  assert.equal(publicationStateForSyndicatedArticle({ editorialPasses: true, existingPublished: false, sourcePublished: true }), false)
  assert.equal(publicationStateForSyndicatedArticle({ editorialPasses: true, existingPublished: true, sourcePublished: false }), false)
})

test("new syndicated articles are held when provider boilerplate overwhelms the subject", () => {
  const repeated = Array.from({ length: 3 }, () => (
    "<p>Apply this checkpoint to a sample guide, not to the topic cluster in the abstract.</p>"
  )).join("")
  const result = evaluateArticleEditorialQuality({
    contentHtml: `<h2>How should a photographer decide?</h2>${repeated}`,
    title: "A sample guide",
  })

  assert.ok(result.issues.includes("boilerplate-heavy"))
  assert.equal(result.passes, false)
})

test("article structured data identifies the accountable human editor", () => {
  const data = buildArticleStructuredData({
    description: "A practical guide for photographers.",
    heroImageUrl: "https://photoview.io/example.webp",
    keywords: ["photography portfolio"],
    publishedAt: "2026-12-01T12:00:00.000Z",
    slug: "practical-guide",
    title: "A practical guide for photographers",
    updatedAt: "2026-12-02T12:00:00.000Z",
  })

  assert.equal(data.author["@type"], "Person")
  assert.equal(data.author.name, ARTICLE_AUTHOR.name)
  assert.equal(data.author.url, ARTICLE_AUTHOR.url)
  assert.deepEqual(data.author.sameAs, ARTICLE_AUTHOR.sameAs)
  assert.deepEqual(data.publisher.sameAs, PHOTOVIEW_ORGANIZATION_SAME_AS)
})

test("PhotoView structured identity uses three unique verified public profiles", () => {
  assert.equal(PHOTOVIEW_ORGANIZATION_SAME_AS.length, 3)
  assert.equal(new Set(PHOTOVIEW_ORGANIZATION_SAME_AS).size, PHOTOVIEW_ORGANIZATION_SAME_AS.length)
  for (const profile of PHOTOVIEW_ORGANIZATION_SAME_AS) {
    assert.equal(new URL(profile).protocol, "https:")
  }
})
