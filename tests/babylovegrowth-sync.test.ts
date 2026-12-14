import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

import {
  babyLoveGrowthArticlePassesEditorialReview,
  contentFingerprint,
  prepareBabyLoveGrowthArticle,
  prepareBabyLoveGrowthEditorialHtml,
  sanitizeBabyLoveGrowthHtml,
} from "../src/lib/babylovegrowth-content.ts"

const readSource = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

test("BabyLoveGrowth HTML is stripped of scripts, unsafe URLs, and provider structured data", () => {
  const sanitized = sanitizeBabyLoveGrowthHtml(`
    <script type="application/ld+json">{"author":"BabyLoveGrowth"}</script>
    <h1>Safe title</h1>
    <p onclick="alert(1)">Useful copy</p>
    <a href="javascript:alert(1)">bad link</a>
    <a href="https://example.com/story">safe link</a>
    <img src="data:image/svg+xml,bad" onerror="alert(1)">
  `)

  assert.doesNotMatch(sanitized, /script|BabyLoveGrowth|onclick|javascript:|data:image|onerror/i)
  assert.match(sanitized, /<h2>Safe title<\/h2>/)
  assert.match(sanitized, /href="https:\/\/example\.com\/story"/)
  assert.match(sanitized, /rel="nofollow noopener noreferrer"/)
})

test("BabyLoveGrowth mapping keeps PhotoView in control of authorship and canonical URLs", () => {
  const article = prepareBabyLoveGrowthArticle({
    id: 42,
    title: "  A Better Portfolio  ",
    slug: "A Better Portfolio",
    content_html: "<p>Show the work beautifully.</p>",
    hero_image_url: "https://images.example.com/hero.jpg",
    jsonLd: { author: { name: "BabyLoveGrowth" } },
    orgWebsite: "https://provider.example.com",
    publicUrl: "https://provider.example.com/a-better-portfolio",
    faqJsonLd: {
      "@type": "FAQPage",
      author: "BabyLoveGrowth",
      mainEntity: [{
        "@type": "Question",
        name: "What matters?",
        acceptedAnswer: { "@type": "Answer", text: "<b>The photographs.</b>" },
      }],
    },
    created_at: "2026-08-10T12:00:00.000Z",
    keywords: ["portfolio", "portfolio"],
  })

  assert.equal(article.slug, "a-better-portfolio")
  assert.deepEqual(article.keywords, ["portfolio"])
  assert.equal(article.heroImageUrl, "https://images.example.com/hero.jpg")
  assert.equal("jsonLd" in article, false)
  assert.equal("orgWebsite" in article, false)
  assert.equal("publicUrl" in article, false)
  assert.doesNotMatch(JSON.stringify(article.faqJsonLd), /BabyLoveGrowth/)
})

test("normalized content fingerprints detect the same article despite harmless formatting differences", () => {
  assert.equal(
    contentFingerprint("The Story", "<p>One   photograph.</p>"),
    contentFingerprint(" the story ", "One photograph."),
  )
})

test("BabyLoveGrowth webhook field names map to publishable PhotoView content", () => {
  const article = prepareBabyLoveGrowthArticle({
    id: 84,
    title: "Webhook article",
    slug: "webhook-article",
    content: "<p>Delivered by webhook.</p>",
    featured_image: "https://images.example.com/webhook.jpg",
    keywords: "webhook integration, photography portfolio",
    published: true,
  })

  assert.equal(article.contentHtml, "<p>Delivered by webhook.</p>")
  assert.equal(article.heroImageUrl, "https://images.example.com/webhook.jpg")
  assert.equal(article.isPublished, true)
  assert.deepEqual(article.keywords, ["webhook integration", "photography portfolio"])
})

test("BabyLoveGrowth editorial review evaluates the final rendered article instead of raw provider HTML", () => {
  const body = Array.from({ length: 830 }, (_, index) => `word${index}`).join(" ")
  const rawHtml = [
    "<h2>Overview</h2>",
    '<p><img src="https://media.ai-fast-cdn.com/blog-images/organization-37976/example.jpeg" alt="Example"></p>',
    `<p>This article explains responsive images ${body}</p>`,
    '<a href="https://developer.mozilla.org/example">MDN</a>',
    '<a href="https://web.dev/example">web.dev</a>',
  ].join("")

  const editorialHtml = prepareBabyLoveGrowthEditorialHtml(rawHtml, "Responsive image sizing for photographers")

  assert.match(editorialHtml, /<h2>What should photographers know about overview\?<\/h2>/)
  assert.match(editorialHtml, /The Responsive image sizing for photographers article/)
  assert.match(editorialHtml, /src="\/api\/marketing\/image\?src=/)
  assert.match(editorialHtml, /width="1600"/)
  assert.match(editorialHtml, /height="900"/)
  assert.equal(babyLoveGrowthArticlePassesEditorialReview(rawHtml, "Responsive image sizing for photographers"), true)
})

test("BabyLoveGrowth preparation stores varied editorial headings instead of provider boilerplate", () => {
  const article = prepareBabyLoveGrowthArticle({
    content_html: [
      "<h2>TL;DR</h2><p>This explains the decision.</p>",
      "<h2>Table of Contents</h2><p>One section.</p>",
      "<h2>FAQ</h2><p>One answer.</p>",
      "<h2>Sources</h2><p>Primary documentation.</p>",
      "<h2>Recommended</h2><p>Related reading.</p>",
    ].join(""),
    id: 91,
    slug: "varied-portfolio-structure",
    title: "A varied portfolio structure",
  })

  assert.doesNotMatch(article.contentHtml, />(?:TL;DR|Table of Contents|FAQ|Sources|Recommended)</i)
  assert.match(article.contentHtml, /A varied portfolio structure/)
  assert.ok((article.contentHtml.match(/<h2/g) || []).length < 5)
})

test("BabyLoveGrowth routes require private bearer secrets and never publish provider authorship", () => {
  const webhook = readSource("src/app/api/integrations/babylovegrowth/webhook/route.ts")
  const syncRoute = readSource("src/app/api/integrations/babylovegrowth/sync/route.ts")
  const articlePage = readSource("src/app/articles/[slug]/page.tsx")
  const sync = readSource("src/lib/babylovegrowth-sync.ts")

  assert.match(webhook, /BABYLOVEGROWTH_WEBHOOK_SECRET/)
  assert.match(webhook, /hasAuthorizedBearerSecret/)
  assert.match(webhook, /published: true/)
  assert.match(syncRoute, /process\.env\.CRON_SECRET/)
  assert.match(sync, /source_sourceArticleId/)
  assert.match(sync, /contentHash/)
  assert.match(sync, /staticArticleSlugs/)
  assert.match(sync, /staticArticleTitles/)
  assert.match(sync, /summaryMatchesStoredArticle/)
  assert.match(sync, /storedBySourceId/)
  assert.match(sync, /activeSourceIds\.length > 0/)
  assert.match(sync, /babyLoveGrowthArticlePassesEditorialReview/)
  assert.match(sync, /recoverableIds/)
  assert.match(syncRoute, /isProviderThrottle \? "WARNING" : "CRITICAL"/)
  assert.match(articlePage, /ARTICLE_AUTHOR/)
  assert.doesNotMatch(articlePage, /author[^]*BabyLoveGrowth/)
})
