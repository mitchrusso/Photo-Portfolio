import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

function source(path: string) {
  return readFileSync(join(process.cwd(), path), "utf8")
}

test("mobile photographer profiles identify the photographer and preserve a clear return path", () => {
  const mobilePage = source("src/app/mobile/[workspaceSlug]/page.tsx")
  const portfolioGrid = source("src/components/portfolio/public-portfolio-grid.tsx")
  const galleryPage = source("src/app/g/[...galleryPath]/page.tsx")

  assert.match(mobilePage, /getPublicWorkspacePortfolioProfile/)
  assert.match(mobilePage, /profile\.displayName/)
  assert.match(mobilePage, /Tap a portfolio to open its first photograph full screen/)
  assert.match(mobilePage, /returnHref=\{returnHref\}/)
  assert.match(portfolioGrid, /returnTo=\$\{encodeURIComponent\(returnHref\)\}/)
  assert.match(portfolioGrid, /min-h-44 touch-manipulation/)
  assert.match(galleryPage, /safeMobileReturnPath/)
  assert.match(galleryPage, /galleryGridLabel=\{mobileReturnPath \? "All portfolios" : "Gallery grid"\}/)
})

test("public gallery viewers preload the next display image outside demo mode", () => {
  const viewer = source("src/components/portfolio/public-gallery-view.tsx")

  assert.doesNotMatch(viewer, /if \(!demoMode \|\| !activeImageLoaded/)
  assert.match(viewer, /getMeteredDisplayUrl\(activeGallery\.id, nextPhoto, siteSettings\.preferHdrDisplay\)/)
  assert.match(viewer, /preloader\.decoding = "async"/)
})

test("unfinished trial websites receive one targeted same-week return nudge", () => {
  const automations = source("src/lib/email-automations.ts")
  const lifecycle = source("src/lib/lifecycle-email.ts")

  assert.match(automations, /trial_unfinished_website_day_5/)
  assert.match(automations, /website\.draftBody[\s\S]*!website\.publishedAt/)
  assert.match(automations, /if \(item\.day === 5 && hasUnfinishedWebsite\) continue/)
  assert.match(automations, /dueAt: addDays\(subscription\.trialStartedAt, 5\)/)
  assert.match(automations, /\/dashboard\?panel=website/)
  assert.match(lifecycle, /Your PhotoView website draft is waiting for you/)
  assert.match(lifecycle, /Your saved draft is still there/)
})

test("successful publication remains measurable without personal analytics properties", () => {
  const preview = source("src/components/site/website-draft-preview.tsx")

  assert.match(preview, /trackHeyCatchProductEvent\([\s\S]*"website_published"/)
  assert.match(preview, /publication_result/)
  assert.doesNotMatch(preview, /trackHeyCatchProductEvent\([\s\S]{0,240}(?:email|firstName|lastName|workspaceId)/)
})

test("preview and both Save surfaces explain the next state and suppress duplicate saves", () => {
  const dashboard = source("src/components/portfolio/portfolio-dashboard.tsx")
  const toolbar = source("src/components/portfolio/website-builder/website-builder-toolbar.tsx")
  const preview = source("src/components/site/website-draft-preview.tsx")

  assert.match(preview, /Next step:[\s\S]*review each page[\s\S]*Publish website/)
  assert.match(preview, /saved draft stays private until you publish/)
  assert.match(dashboard, /websiteSaveInFlightRef/)
  assert.match(dashboard, /if \(websiteSaveInFlightRef\.current\) return websiteSaveInFlightRef\.current/)
  assert.match(dashboard, /Please wait—PhotoView is saving this draft\./)
  assert.match(dashboard, /Saved to your account\./)
  assert.match(dashboard, /aria-busy=\{websiteSaveStatus === "saving"\}/)
  assert.match(toolbar, /aria-busy=\{saveStatus === "saving"\}/)
  assert.match(toolbar, /Opening preview…/)
  assert.match(dashboard, /if \(websitePreviewStatus === "opening"\) return/)
})

test("publish and live-site controls visibly acknowledge repeated actions", () => {
  const preview = source("src/components/site/website-draft-preview.tsx")

  assert.match(preview, /publishInFlightRef/)
  assert.match(preview, /if \(publishInFlightRef\.current\) return publishInFlightRef\.current/)
  assert.match(preview, /publishStatus === "publishing" \|\| publishStatus === "published"/)
  assert.match(preview, /View live site ↗/)
  assert.match(preview, /Opened in new tab ✓/)
})

test("homepage surfaces the most-read answers and multiple-site limit beside the main CTA", () => {
  const hero = source("src/components/site/home-hero.tsx")

  assert.match(hero, /Need more than one website\?/)
  assert.match(hero, /Create unlimited drafts/)
  assert.match(hero, /first live site is included/)
  assert.match(hero, /additional live site is \$1\.29 per month/)
  assert.match(hero, /Is my card charged today\?/)
  assert.match(hero, /Are hosting and SSL included\?/)
  assert.match(hero, /See all pricing and trial details/)
})
