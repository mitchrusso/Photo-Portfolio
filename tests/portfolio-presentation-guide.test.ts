import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"

import { getArticleImage } from "../src/data/article-images.ts"
import { getPublishedSeoArticles, getSeoArticle } from "../src/data/articles.ts"
import { buildArticleMetadataTitle, getArticleNextStep, getArticlePrimarySources, getRelatedArticles } from "../src/lib/article-audit.ts"

const slug = "present-photography-portfolio"

test("the presentation guide fulfills the audited decision-guide intent", () => {
  const article = getSeoArticle(slug)
  assert.ok(article)
  assert.equal(article.title, "How to Present a Photography Portfolio to Get Hired")
  assert.equal(buildArticleMetadataTitle(article.title, article.slug), article.title)

  const content = article.sections
    .flatMap((section) => [section.heading, ...section.body])
    .join(" ")
    .toLowerCase()

  for (const concept of ["sequence", "pacing", "caption", "orientation", "mobile", "desktop", "portfolio examples", "template"]) {
    assert.match(content, new RegExp(concept))
  }

  assert.ok(article.sections.length >= 7)
  assert.ok(article.sections.some((section) => section.heading.endsWith("?")))
  assert.ok(article.keywords.includes("photography portfolio presentation"))
  assert.ok(getPublishedSeoArticles(new Date("2026-12-14T00:00:00-05:00")).some((candidate) => candidate.slug === slug))

  const image = getArticleImage(slug)
  assert.ok(image)
  assert.match(image.src, /\.webp$/)
  assert.ok(image.width >= 1600)
  assert.ok(image.height >= 900)

  const sources = getArticlePrimarySources(article)
  assert.ok(new Set(sources.map((source) => new URL(source.href).hostname)).size >= 2)
  assert.equal(getArticleNextStep(article).featureHref, "/photography-website-templates")
  assert.ok(
    getRelatedArticles(article, getPublishedSeoArticles(new Date("2026-12-14T00:00:00-05:00")), 4)
      .some((candidate) => candidate.slug === "photography-portfolio-examples"),
  )
})

test("the guide is linked from the two closest strategic pages", () => {
  const templatePage = readFileSync(new URL("../src/app/photography-website-templates/page.tsx", import.meta.url), "utf8")
  const examplesPage = readFileSync(new URL("../src/app/articles/photography-portfolio-examples/page.tsx", import.meta.url), "utf8")

  assert.match(templatePage, /href="\/articles\/present-photography-portfolio"/)
  assert.match(examplesPage, /href="\/articles\/present-photography-portfolio"/)
})
