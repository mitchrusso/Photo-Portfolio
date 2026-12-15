import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { getSeoArticle } from "../src/data/articles.ts"
import { marketingArticleRedirects } from "../src/data/marketing-article-redirects.ts"
import { getArticleNextStep } from "../src/lib/article-audit.ts"

const readSource = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

test("the two high-value guides remain canonical articles instead of redirects", () => {
  const restored = [
    "build-a-photography-portfolio-with-photos-and-video",
    "how-many-photos-should-be-in-a-photography-portfolio",
  ]

  for (const slug of restored) {
    assert.ok(getSeoArticle(slug), `${slug} did not resolve to its original guide`)
    assert.equal(marketingArticleRedirects.some((redirect) => redirect.slug === slug), false)
  }

  const videoGuide = getSeoArticle(restored[0])
  assert.ok(videoGuide)
  assert.equal(getArticleNextStep(videoGuide).featureHref, "/solutions/photography-portfolio-with-video")
})

test("pricing exposes the card requirement before the trial CTA and renders approved testimonials", () => {
  const pricing = readSource("src/app/pricing/page.tsx")
  assert.match(pricing, /Payment card required for a standard trial\. Nothing is charged until day 14\./)
  assert.match(pricing, /<TestimonialCarousel initialTestimonials=\{testimonials\} \/>/)
  assert.match(pricing, /getFeaturedPublicTestimonials/)
})

test("the homepage sends approved testimonials in the initial render", () => {
  const homepage = readSource("src/app/page.tsx")
  const carousel = readSource("src/components/testimonials/testimonial-carousel.tsx")
  assert.match(homepage, /getFeaturedPublicTestimonials/)
  assert.match(homepage, /<TestimonialCarousel initialTestimonials=\{testimonials\} \/>/)
  assert.match(carousel, /useState<PublicTestimonial\[]>\(initialTestimonials\)/)
})

test("P30 and P31 use the existing canonical routes instead of creating competing pages", () => {
  const titles = readSource("src/data/article-seo-titles.ts")
  const photographers = readSource("src/app/for-photographers/page.tsx")

  assert.match(titles, /"wedding-photography-portfolio-website": "Wedding Photographer Portfolio Websites"/)
  assert.match(photographers, /alternates: \{ canonical: "\/for-photographers" \}/)
  assert.match(photographers, /Portfolio Websites for Every Kind of Photographer/)
  assert.match(photographers, /href: "\/articles\/wedding-photography-portfolio-website"/)
})
