import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import { runInNewContext } from "node:vm"
import { createElement, type ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"
import * as WebsiteMediaTint from "../src/lib/website-media-tint.ts"
import * as WebsiteRoomScene from "../src/lib/website-room-scene.ts"

import type { StoryPortfolioExperience } from "../src/components/site/story-portfolio-experience.tsx"

const require = createRequire(import.meta.url)
const source = readFileSync(new URL("../src/components/site/story-portfolio-experience.tsx", import.meta.url), "utf8")
const executable = ts.transpileModule(source, {
  compilerOptions: { esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
}).outputText
const exports = {} as { StoryPortfolioExperience: typeof StoryPortfolioExperience }
runInNewContext(executable, {
  exports,
  require: (name: string) => {
    if (name === "@/components/site/inspired-portfolio-experience") return {}
    if (name === "@/lib/website-room-scene") return WebsiteRoomScene
      if (name === "@/lib/website-media-tint") return WebsiteMediaTint
    return require(name)
  },
})

function props(compact: boolean, showFeaturedPortfolio: boolean, showPortfolioGrid: boolean): ComponentProps<typeof StoryPortfolioExperience> {
  return {
    accentColor: "#d7ef45", backgroundColor: "#eef0e7", compact,
    featuredHeadline: "Featured portfolios", featuredHeadlineAlignment: "left", featuredHeadlineStyle: {},
    filmStripHeadline: "", filmStripPhotos: [], footerSize: "compact",
    heroButtonHref: "#portfolios", heroButtonLabel: "View portfolios", heroContentVerticalAlignment: "middle",
    heroEyebrow: "", heroHeadline: "Photography", heroHeadlineScrollDuration: 1,
    heroHeadlineScrollSlowdown: 1, heroHeadlineStyle: {}, heroImageFit: "cover",
    heroImagePosition: "center", heroLayout: "overlay", heroMediaSource: "",
    heroOverlayStrength: 0, heroSubhead: "", heroVideoUrl: "",
    homeBlockOrder: ["hero", "featuredPortfolio", "filmStrip", "textBlock", "portfolioGrid"],
    introBody: "", introHeadline: "", introHeadlineAlignment: "left", introHeadlineStyle: {},
    navItems: [], onNavigate: () => {}, portfolioGridHeadline: "More portfolios",
    portfolioGridHeadlineAlignment: "left", portfolioGridHeadlineStyle: {},
    showFeaturedBody: true, showFeaturedHeadline: true, showFeaturedPortfolio, showFilmStrip: false,
    showFilmStripHeadline: false, showHero: true, showHeroBody: false, showHeroButton: true,
    showHeroEyebrow: false, showHeroHeadline: true, showIntro: false, showIntroBody: false,
    showIntroHeadline: false, showPortfolioGrid, showPortfolioGridHeadline: true,
    siteName: "Photography", template: "scroll-stack", textAlign: "left", textColor: "#11140f",
    stories: Array.from({ length: 4 }, (_, index) => ({
      cover: `/portfolio-${index}.jpg`, href: `/g/photographer/portfolio-${index}`,
      id: `portfolio-${index}`, imageCount: 1, name: `Portfolio ${index + 1}`, photos: [],
    })),
  }
}

for (const compact of [false, true]) {
  for (const [featured, grid] of [[true, true], [true, false], [false, true]]) {
    test(`Scroll Stack hero links to visible portfolios on ${compact ? "mobile" : "desktop"} with featured=${featured} and grid=${grid}`, () => {
      const html = renderToStaticMarkup(createElement(exports.StoryPortfolioExperience, props(compact, featured, grid)))
      const heroLink = html.match(/<a\b[^>]*href="(#[^"]+)"[^>]*>View portfolios[\s\S]*?<\/a>/)
      assert.ok(heroLink, "the opening screen must render the View portfolios link")
      const targetId = heroLink[1].slice(1)
      const targets = [...html.matchAll(new RegExp(`<section\\b[^>]*\\bid="${targetId}"[^>]*>`, "g"))]
      assert.equal(targets.length, 1, "the hero link must resolve to exactly one visible section")
      assert.ok(targets[0][0].includes(featured ? "data-scroll-stack-featured-work" : "data-scroll-stack-portfolio-grid"),
        "the link must reach the portfolio cards, falling back to the grid when cards are hidden")
    })
  }
}

for (const compact of [false, true]) {
  for (const fit of ["contain", "cover"] as const) {
    test(`Scroll Stack ${fit} images remain centered with independent hero alignment (${compact ? "mobile" : "desktop"})`, () => {
      const input = props(compact, true, false)
      input.heroImageFit = fit
      input.heroImagePosition = "right"
      input.stories = [[800,1200],[2400,600],[1000,1000]].map(([width,height], i) => ({
        id: String(i), cover: `/shape-${i}.jpg`, href: `/g/test/${i}`, imageCount:1, name:`Shape ${i}`,
        photos:[{id:String(i),source:`/shape-${i}.jpg`,title:`Shape ${i}`,width,height}],
      }))
      const html = renderToStaticMarkup(createElement(exports.StoryPortfolioExperience, input))
      const cards = [...html.matchAll(/<article\b[\s\S]*?<\/article>/g)].map(m=>m[0])
      assert.equal(cards.length,3)
      for (const card of cards) {
        assert.doesNotMatch(card, /object-position:right/)
        if (fit === "contain") {
          assert.match(card,/class="block h-auto w-full"/)
          assert.doesNotMatch(card,/md:sticky|data-nimg="fill"|group-hover:scale/)
        } else {
          assert.match(card,/object-position:center/)
          assert.match(card,/object-cover/)
        }
      }
      if(fit === "contain") assert.match(cards[0],/width="800" height="1200"/)
    })
  }
}
