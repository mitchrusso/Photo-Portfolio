import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import { applyAuditedArticleCopyCorrections } from "../src/data/article-copy-corrections.ts"
import { auditedArticleSeoTitles, getAuditedArticleSeoTitle } from "../src/data/article-seo-titles.ts"
import { getArticleNextStep } from "../src/lib/article-audit.ts"
import { prepareBabyLoveGrowthArticle } from "../src/lib/babylovegrowth-content.ts"
import { CUSTOM_STORAGE_THRESHOLD_GB } from "../src/lib/plans.ts"
import { SELECTABLE_WEBSITE_TEMPLATE_IDS } from "../src/lib/website-builder-rules.ts"

function source(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
}

test("sitewide public navigation uses real destinations on desktop and mobile", () => {
  const header = source("src/components/site/site-header.tsx")
  for (const path of [
    "/solutions",
    "/photography-website-templates",
    "/for-photographers",
    "/portfolio-comparison",
    "/pricing",
    "/articles",
    "/tutorials",
  ]) {
    assert.match(header, new RegExp(path.replaceAll("/", "\\/")))
  }
  assert.doesNotMatch(header, /\/#(?:features|multiple-websites|workflow|sharing)/)
  assert.match(header, /<details className="group relative">/)
})

test("footer, sitemap, AI policy, and blog canonical path are discoverable", () => {
  const footer = source("src/components/site/site-footer.tsx")
  for (const path of ["/contact", "/ai-training-policy", "/portfolio", "/portfolio-comparison"]) {
    assert.match(footer, new RegExp(path.replaceAll("/", "\\/")))
  }

  const sitemap = source("src/app/sitemap.ts")
  assert.match(sitemap, /"\/accessibility"/)
  assert.match(sitemap, /"\/ai-training-policy"/)
  assert.match(sitemap, /"\/for-photographers"/)

  const config = source("next.config.ts")
  assert.match(config, /source: "\/blog",[\s\S]*?destination: "\/articles",[\s\S]*?permanent: true/)
  assert.match(source("src/app/ai-training-policy/page.tsx"), /does not train AI models on subscriber work/i)
})

test("cleanup-sheet article titles are complete, unique, and no longer than 60 characters", () => {
  const titles = Object.values(auditedArticleSeoTitles)
  assert.ok(titles.length >= 90)
  assert.equal(new Set(titles).size, titles.length)
  for (const title of titles) assert.ok(title.length <= 60, `${title.length}: ${title}`)
  assert.equal(getAuditedArticleSeoTitle("best-online-photo-galleries", "Old title"), "Online Gallery for Photographers: The Best Options")
  assert.equal(getAuditedArticleSeoTitle("future-article", "Future title"), "Future title")
})

test("audited product claims are corrected narrowly and idempotently", () => {
  const slug = "adobe-portfolio-alternatives"
  const original = "<p>Private galleries built for client proofing, not just public display</p>"
  const corrected = applyAuditedArticleCopyCorrections(original, slug)
  assert.equal(corrected, "<p>Private galleries for sharing finished work, not just public display.</p>")
  assert.equal(applyAuditedArticleCopyCorrections(corrected, slug), corrected)
  assert.equal(applyAuditedArticleCopyCorrections(original, "future-article"), original)
})

test("future BabyLoveGrowth imports receive the audited title and product correction", () => {
  const prepared = prepareBabyLoveGrowthArticle({
    content_html: "<h2>Overview</h2><p>Private galleries built for client proofing, not just public display</p>",
    id: "audit-example",
    slug: "adobe-portfolio-alternatives",
    title: "Old provider title",
  })
  assert.equal(prepared.title, "Adobe Portfolio Alternatives for Lightroom Photographers")
  assert.match(prepared.contentHtml, /sharing finished work/)
  assert.doesNotMatch(prepared.contentHtml, /client proofing/)
})

test("every article topic has a live feature path and pricing is present in the article CTA", () => {
  const examples = [
    { description: "Publish from Lightroom", slug: "lightroom", title: "Lightroom workflow" },
    { description: "Share a private gallery", slug: "private", title: "Private sharing" },
    { description: "Portrait photography tips", slug: "portrait", title: "Portrait lighting" },
    { description: "Embed a portfolio", slug: "embed", title: "Publish a portfolio" },
  ]
  for (const article of examples) {
    const nextStep = getArticleNextStep(article)
    assert.match(nextStep.featureHref, /^\/(?:solutions|photography-website-templates)/)
    assert.ok(nextStep.featureLabel)
  }
  assert.match(source("src/app/articles/[slug]/page.tsx"), /href="\/pricing"/)
})

test("previously corrected template and storage facts stay authoritative", () => {
  assert.equal(SELECTABLE_WEBSITE_TEMPLATE_IDS.length, 31)
  assert.equal(CUSTOM_STORAGE_THRESHOLD_GB, 150)
})
