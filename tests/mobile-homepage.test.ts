import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const pageSource = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8")
const mobileSource = readFileSync(new URL("../src/components/site/mobile-homepage.tsx", import.meta.url), "utf8")

test("phones receive a concise homepage while the full desktop page remains available", () => {
  assert.match(pageSource, /<MobileHomepage testimonials=\{testimonials\} \/>/)
  assert.match(mobileSource, /className="md:hidden" data-mobile-marketing-home/)
  assert.match(pageSource, /<div className="hidden md:block">\s*<HomeHero \/>/)
  assert.match(pageSource, /<div className="hidden md:block">\s*<SiteFooter \/>/)
  assert.match(mobileSource, /aria-label="Mobile footer navigation"/)
})

test("the mobile homepage preserves the core decision facts and direct trial path", () => {
  assert.match(mobileSource, /Your photographs\. Your portfolio\. One connected place\./)
  assert.match(mobileSource, /Two steps: name and email, then billing\. No charge until day 14\./)
  assert.match(mobileSource, /\$3\.99/)
  assert.match(mobileSource, /\$39\.99 annually/)
  assert.match(mobileSource, /Photo \+ video portfolios/)
  assert.match(mobileSource, /Blogs \+ trip reports/)
  assert.match(mobileSource, /Social campaign automation/)
  assert.match(mobileSource, /Lightroom, Bridge \+ phone imports/)
  assert.ok((mobileSource.match(/href="\/register"/g) ?? []).length >= 3)
})

test("mobile photography reserves its space and uses real PhotoView marketing assets", () => {
  assert.match(mobileSource, /src="\/marketing-preview\/myanmar-temple\.webp"/)
  assert.match(mobileSource, /height=\{900\}[\s\S]*width=\{1200\}/)
  assert.match(mobileSource, /gallery-greenland\.webp/)
  assert.match(mobileSource, /gallery-sloss-furnaces\.webp/)
  assert.match(mobileSource, /sunset-panorama\.webp/)
})
