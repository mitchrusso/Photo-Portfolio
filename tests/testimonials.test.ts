import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import {
  normalizeTestimonialBody,
  normalizeTestimonialFirstName,
  normalizeTestimonialLastInitial,
  shouldShowTestimonialCarousel,
  testimonialDisplayName,
} from "../src/lib/testimonials.ts"

test("normalizes public testimonial identity without exposing a surname", () => {
  assert.equal(normalizeTestimonialFirstName("  Hans   Dieter  "), "Hans Dieter")
  assert.equal(normalizeTestimonialLastInitial(" pujock "), "P")
  assert.equal(testimonialDisplayName("Hans-Dieter", "pujock"), "Hans-Dieter P.")
})

test("normalizes testimonial body line endings and outer whitespace", () => {
  assert.equal(normalizeTestimonialBody("  First line\r\nSecond line  "), "First line\nSecond line")
})

test("shows the public testimonial section once two featured testimonials exist", () => {
  assert.equal(shouldShowTestimonialCarousel(0), false)
  assert.equal(shouldShowTestimonialCarousel(1), false)
  assert.equal(shouldShowTestimonialCarousel(2), true)
})

test("testimonial form escapes dashboard clipping and scrolls on short screens", () => {
  const source = readFileSync(join(process.cwd(), "src/components/testimonials/testimonial-bell.tsx"), "utf8")
  const adminSource = readFileSync(join(process.cwd(), "src/app/admin/page.tsx"), "utf8")

  assert.match(source, /createPortal\(/)
  assert.match(source, /document\.body/)
  assert.match(source, /fixed inset-0 z-\[1000\] overflow-y-auto/)
  assert.match(source, /Account email/)
  assert.match(source, /readOnly type="email" value=\{subscriberEmail\}/)
  assert.match(source, /maxLength=\{1\} name="lastInitial" pattern="\[A-Za-z\]"/)
  assert.match(source, /sm:grid-cols-\[minmax\(0,1fr\)_160px\]/)
  assert.match(source, /Enjoying PhotoView\? Share Your Experience!<textarea/)
  assert.doesNotMatch(source, /max-h-\[calc\(100vh-1\.5rem\)\]/)
  assert.match(adminSource, /href="\/admin\?tab=testimonials#testimonial-review"[\s\S]*?<MessageSquareQuote[\s\S]*?Testimonials/)
  assert.match(adminSource, /id="testimonial-review"/)
  assert.match(adminSource, /activeTab === "subscribers" \? \([\s\S]*?<NeedsAttentionPanel/)
})

test("the testimonial email link opens the entry form directly", () => {
  const source = readFileSync(join(process.cwd(), "src/components/testimonials/testimonial-bell.tsx"), "utf8")

  assert.match(source, /params\.get\("testimonial"\) !== "1"/)
  assert.match(source, /setIsOpen\(true\)/)
  assert.match(source, /url\.searchParams\.delete\("testimonial"\)/)
})

test("approved testimonials use thin expandable lines with the third review above registration", () => {
  const panels = readFileSync(join(process.cwd(), "src/components/testimonials/testimonial-carousel.tsx"), "utf8")
  const homepage = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const mobileHomepage = readFileSync(join(process.cwd(), "src/components/site/mobile-homepage.tsx"), "utf8")
  const register = readFileSync(join(process.cwd(), "src/app/register/page.tsx"), "utf8")
  const pricing = readFileSync(join(process.cwd(), "src/app/pricing/page.tsx"), "utf8")
  const templates = readFileSync(join(process.cwd(), "src/app/photography-website-templates/page.tsx"), "utf8")
  const photographers = readFileSync(join(process.cwd(), "src/app/for-photographers/page.tsx"), "utf8")

  assert.match(panels, /testimonials\.slice\(startIndex, startIndex \+ limit\)/)
  assert.match(panels, /if \(initialTestimonials\.length > 0\) return/)
  assert.match(panels, /aria-expanded=\{isExpanded\}/)
  assert.match(panels, /className="flex min-h-12 min-w-0 w-full max-w-full/)
  assert.match(panels, /className="min-w-0 flex-1 sm:max-w-\[11rem\] sm:flex-none"/)
  assert.match(panels, /Read review/)
  assert.doesNotMatch(panels, /line-clamp-6/)
  assert.match(homepage, /initialTestimonials=\{testimonials\} limit=\{2\}/)
  assert.match(mobileHomepage, /initialTestimonials=\{testimonials\}[\s\S]*?limit=\{2\}/)
  assert.match(register, /overflow-x-hidden/)
  assert.match(register, /lg:grid-cols-\[minmax\(0,1fr\)_minmax\(0,0\.82fr\)\]/)
  assert.match(register, /<TestimonialCarousel limit=\{1\} presentation="inline" startIndex=\{2\} \/>/)
  assert.match(register, /<TestimonialCarousel[\s\S]*?<form className="min-w-0 rounded-md/)
  assert.doesNotMatch(pricing, /TestimonialCarousel/)
  assert.doesNotMatch(templates, /TestimonialCarousel/)
  assert.doesNotMatch(photographers, /TestimonialCarousel/)
})
