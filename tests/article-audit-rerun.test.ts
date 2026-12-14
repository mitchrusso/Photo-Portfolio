import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"

import { getPublishedSeoArticles, getSeoArticle } from "../src/data/articles.ts"
import { marketingArticleRedirects } from "../src/data/marketing-article-redirects.ts"
import {
  applyArticleQuotabilityCorrections,
  quotabilityAuditSlugs,
} from "../src/data/article-quotability-corrections.ts"
import {
  buildAnswerFirstIntroduction,
  buildArticleMetaDescription,
  getArticlePrimarySources,
  getRelatedArticles,
  improveArticleHtmlClarity,
  makeParagraphOpeningSelfContained,
} from "../src/lib/article-audit.ts"
import {
  buildMarketingImageSrcSet,
  marketingArticleImageUrl,
  transformMarketingArticleImages,
} from "../src/lib/marketing-article-images.ts"

const publishedArticles = getPublishedSeoArticles(new Date("2026-12-06T18:00:00-05:00"))

test("article openings answer directly in 40 to 60 words", () => {
  for (const article of publishedArticles) {
    const introduction = buildAnswerFirstIntroduction(article)
    const words = introduction.split(/\s+/).filter(Boolean)
    assert.ok(words.length >= 40, `${article.slug} introduction had ${words.length} words`)
    assert.ok(words.length <= 60, `${article.slug} introduction had ${words.length} words`)
    assert.doesNotMatch(introduction, /^(many people|people often|in today's|this|they|it|these|those|such an approach)\b/i)
    assert.doesNotMatch(introduction, /(?:\.{3}|…)/, `${article.slug} retained a truncated source excerpt`)
  }
})

test("vague paragraph openings name the article subject", () => {
  const title = "Client photo selection"
  const cases = [
    "This approach keeps the review focused.",
    "They can reply with one list.",
    "It works on a phone.",
    "These choices reduce duplicate work.",
    "Those steps keep the sequence clear.",
    "Such an approach is easier to review.",
  ]

  for (const paragraph of cases) {
    const result = makeParagraphOpeningSelfContained(paragraph, title)
    assert.match(result, /Client photo selection/i)
    assert.doesNotMatch(result, /^(this|they|it|these|those|such an approach)\b/i)
  }
})

test("all quotability-audit pages receive targeted human editorial corrections", () => {
  assert.equal(quotabilityAuditSlugs.length, 20)
  assert.equal(new Set(quotabilityAuditSlugs).size, 20)

  const examples = [
    {
      after: /PhotoView customer conversations reveal/,
      before: "We see the same pattern with photographers who come to us. They have",
      slug: "best-online-portfolio-builders",
    },
    {
      after: /The practical watermark question/,
      before: "So the honest question is not",
      slug: "watermark-on-portfolio",
    },
    {
      after: /The PhotoView desktop watcher/,
      before: "The watcher runs on the computer",
      slug: "smart-folders-automatically-update-photo-portfolio-embeds",
    },
    {
      after: /Gallery speed compounds every presentation issue/,
      before: "Speed compounds all of this.",
      slug: "wedding-photography-portfolio-website",
    },
  ]

  for (const example of examples) {
    const corrected = applyArticleQuotabilityCorrections(example.before, example.slug)
    assert.match(corrected, example.after)
    assert.notEqual(corrected, example.before)
  }
})

test("provider boilerplate becomes article-specific editorial guidance", () => {
  const title = "Best Camera Settings for Outdoor Portrait Photography"
  const source = [
    "Change one variable, keep the other conditions stable, and inspect the result before expanding the scope.",
    "A small test is useful only when it represents the difficult condition that the full workflow must handle.",
    "Apply this checkpoint to best camera settings for outdoor portrait photography, not to the topic cluster in the abstract.",
    "Without a baseline, the team may notice change but cannot judge whether it is acceptable.",
  ].join(" ")
  const corrected = applyArticleQuotabilityCorrections(
    source,
    "best-camera-settings-for-outdoor-portrait-photography",
    title,
  )

  assert.match(corrected, /For Best Camera Settings for Outdoor Portrait Photography/)
  assert.match(corrected, /current photograph, sequence, or publishing decision/)
  assert.doesNotMatch(corrected, /topic cluster in the abstract/)
  assert.doesNotMatch(corrected, /Without a baseline/)
})

test("every published article receives an inbound link from another article", () => {
  const inboundSlugs = new Set<string>()

  for (const article of publishedArticles) {
    for (const related of getRelatedArticles(article, publishedArticles, 4)) {
      inboundSlugs.add(related.slug)
    }
  }

  for (const article of publishedArticles) {
    assert.ok(inboundSlugs.has(article.slug), `${article.slug} had no inbound related-article link`)
  }
})

test("article React keys never serialize unedited provider paragraphs", () => {
  const articlePage = readFileSync(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url), "utf8")

  assert.match(articlePage, /key=\{`\$\{article\.slug\}-\$\{index\}-\$\{paragraphIndex\}`\}/)
  assert.doesNotMatch(articlePage, /<p key=\{paragraph\}>/)
})

test("article metadata descriptions stay between 110 and 160 characters", () => {
  for (const article of publishedArticles) {
    const description = buildArticleMetaDescription(article.description, article.title)
    assert.ok(description.length >= 110, `${article.slug} description had ${description.length} characters`)
    assert.ok(description.length <= 160, `${article.slug} description had ${description.length} characters`)
  }
})

test("every article receives two primary sources on distinct hosts", () => {
  for (const article of publishedArticles) {
    const sources = getArticlePrimarySources(article)
    assert.ok(sources.length >= 2, `${article.slug} had ${sources.length} sources`)
    assert.ok(new Set(sources.map((source) => new URL(source.href).hostname)).size >= 2, `${article.slug} did not use distinct hosts`)
  }
})

test("approved provider images use a stable same-origin WebP delivery path", () => {
  for (const remote of [
    "https://media.ai-fast-cdn.com/blog-images/organization-37976/example.jpeg",
    "https://media.babylovegrowth.ai/blog-images/organization-37976/example.jpeg",
  ]) {
    const proxied = marketingArticleImageUrl(remote)
    assert.match(proxied, /^\/api\/marketing\/image\?src=/)

    const html = transformMarketingArticleImages(`<p>Example</p><img src="${remote}" alt="Example">`)
    assert.match(html, /src="\/api\/marketing\/image\?src=/)
    assert.match(html, /width="1600"/)
    assert.match(html, /height="900"/)
    assert.match(html, /loading="lazy"/)
    assert.match(html, /decoding="async"/)
  }
})

test("public PhotoView marketing photographs receive bounded responsive variants", () => {
  const source = "https://rgn4fum6n5kjfahz.public.blob.vercel-storage.com/smugmug/peru/display/example.webp"

  assert.equal(
    marketingArticleImageUrl(source, 720),
    `/api/marketing/image?src=${encodeURIComponent(source)}&w=720`,
  )
  assert.equal(
    buildMarketingImageSrcSet(source, [480, 720, 960]),
    [480, 720, 960]
      .map((width) => `/api/marketing/image?src=${encodeURIComponent(source)}&w=${width} ${width}w`)
      .join(", "),
  )
})

test("linked article paragraphs name the subject instead of opening with a vague reference", () => {
  const title = "Photography website sitemap"
  const openings = [
    "That is why branding matters as much as the watermark itself.",
    "It can be. The law depends on the facts.",
    "That last row deserves its own thought.",
    "This is a structure decision, not only a design one.",
    "That is a strong set of features for teaching.",
    "It makes sense if selling prints is central to how you earn.",
    "This fits portfolio-first professionals.",
    "That said, cloud storage still needs a restore test.",
    "That last step is the one nearly everyone skips.",
    "That integration matters more than it sounds.",
    "That gallery can also embed directly on a website.",
  ]
  const html = openings.map((opening, index) => (
    `<p>${opening} Read the <a href="/guide-${index}">complete guide</a>.</p>`
  )).join("")
  const improved = improveArticleHtmlClarity(html, title)

  assert.doesNotMatch(improved, /<p>(?:That|This|It)\b/i)
  assert.match(improved, /The final row in Photography website sitemap/i)
  assert.match(improved, /The Photography website sitemap guidance is a structure decision/i)
  assert.match(improved, /<a href="\/guide-0">complete guide<\/a>/)
  assert.equal((improved.match(/<a href="\/guide-/g) || []).length, openings.length)
})

test("unapproved image hosts are never routed through the server-side proxy", () => {
  const remote = "https://example.com/private.jpeg"
  assert.equal(marketingArticleImageUrl(remote), remote)
})

test("overlapping thin articles retire into one substantive canonical destination", () => {
  assert.equal(marketingArticleRedirects.length, 7)
  for (const redirect of marketingArticleRedirects) {
    assert.equal(getSeoArticle(redirect.slug), undefined, `${redirect.slug} remained publishable`)
    assert.match(redirect.destination, /^\//)
    assert.notEqual(redirect.destination, `/articles/${redirect.slug}`)
  }
})
