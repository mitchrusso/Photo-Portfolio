import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { getPhotographerAudience, getPhotographerAudienceForArticle, photographerAudiencePath, photographerAudiences } from "../src/data/photographer-audiences.ts"

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

test("only the five approved audience slugs resolve, including adversarial inputs", () => {
  assert.deepEqual(photographerAudiences.map(({ slug }) => slug), ["travel", "fine-art", "landscape", "wildlife", "astrophotography"])
  for (const slug of ["", "nature", "astronomy", "__proto__", "constructor", "Travel", "../dashboard", "travel/other"]) {
    assert.equal(getPhotographerAudience(slug), undefined)
  }
  for (const slug of ["travel", "fine-art", "landscape", "wildlife", "astrophotography"]) assert.equal(getPhotographerAudience(slug)?.slug, slug)
})

test("existing comparison URLs link to exactly one new audience, and selected guide URLs link to their audiences, while other articles remain unchanged", () => {
  assert.equal(getPhotographerAudienceForArticle("best-travel-photography-portfolio-sites")?.slug, "travel")
  assert.equal(getPhotographerAudienceForArticle("best-fine-art-portfolio-sites")?.slug, "fine-art")
  for (const slug of ["best-online-photo-galleries", "wildlife-photography-website", "__proto__", ""]) assert.equal(getPhotographerAudienceForArticle(slug), undefined)
  for (const audience of photographerAudiences) for (const slug of audience.articleSlugs) {
    assert.equal(getPhotographerAudienceForArticle(slug)?.slug, audience.slug)
    assert.ok(audience.related.some((link) => link.href === `/articles/${slug}`))
  }
  assert.equal(new Set(photographerAudiences.flatMap(({ articleSlugs }) => articleSlugs)).size, 12)
})

test("audience copy, metadata, actual marketing images, and public routes are distinct", () => {
  assert.equal(new Set(photographerAudiences.map(({ title }) => title)).size, 5)
  assert.equal(new Set(photographerAudiences.map(({ description }) => description)).size, 5)
  assert.equal(new Set(photographerAudiences.map(({ campaign }) => campaign)).size, 5)
  for (const audience of photographerAudiences) {
    assert.ok(audience.title.length <= 60)
    assert.ok(audience.description.length <= 160)
    assert.ok(audience.sections.length >= 4 && audience.faqs.length >= 4)
    assert.ok(existsSync(join(process.cwd(), "public", audience.hero.src)))
    assert.ok(audience.hero.alt.length > 0)
    assert.ok(audience.related.every(({ href }) => href.startsWith("/") && !href.startsWith("//")))
    assert.match(source("src/app/for-photographers/page.tsx"), new RegExp(photographerAudiencePath(audience.slug)))
  }
  assert.match(getPhotographerAudience("astrophotography")!.faqs[1].answer, /No\./)
  assert.match(getPhotographerAudience("fine-art")!.faqs.at(-1)!.answer, /does not provide built-in print sales/)
  assert.match(source("src/app/sitemap.ts"), /photographerAudiences\.map/)
  assert.match(source("src/app/photographers/[slug]/page.tsx"), /dynamicParams = false/)
  assert.match(source("src/app/articles/[slug]/page.tsx"), /audience && <p/)
})
