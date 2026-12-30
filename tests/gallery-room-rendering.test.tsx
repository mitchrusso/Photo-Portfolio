import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import { runInNewContext } from "node:vm"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import type {
  StoryPortfolioExperience,
  StoryPortfolioItem,
} from "../src/components/site/story-portfolio-experience.tsx"
import * as WebsiteRoomScene from "../src/lib/website-room-scene.ts"

const require = createRequire(import.meta.url)
const source = readFileSync(new URL("../src/components/site/story-portfolio-experience.tsx", import.meta.url), "utf8")
const executable = ts.transpileModule(source, {
  compilerOptions: { esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
}).outputText

function createExperience() {
  const state: unknown[] = []
  let cursor = 0
  const exports = {} as { StoryPortfolioExperience: typeof StoryPortfolioExperience }
  runInNewContext(executable, {
    exports,
    require: (name: string) => {
      if (name === "react") return {
        ...React,
        useEffect: () => {},
        useState: (initial: unknown) => {
          const index = cursor++
          if (!(index in state)) state[index] = initial
          return [state[index], (next: unknown) => {
            state[index] = typeof next === "function" ? next(state[index]) : next
          }]
        },
      }
      if (name === "@/components/site/inspired-portfolio-experience") return {}
      if (name === "@/lib/website-room-scene") return WebsiteRoomScene
      return require(name)
    },
  })
  return (props: React.ComponentProps<typeof StoryPortfolioExperience>) => {
    cursor = 0
    const root = exports.StoryPortfolioExperience(props)
    return typeof root.type === "function"
      ? (root.type as (props: Record<string, unknown>) => React.ReactElement)(root.props as Record<string, unknown>)
      : root
  }
}

function elements(node: React.ReactNode): React.ReactElement<Record<string, unknown>>[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!node || typeof node !== "object" || !("props" in node)) return []
  const element = node as React.ReactElement<Record<string, unknown>>
  return [element, ...elements(element.props.children as React.ReactNode)]
}

function textContent(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textContent).join("")
  if (!node || typeof node !== "object" || !("props" in node)) return ""
  return textContent((node as React.ReactElement<Record<string, unknown>>).props.children as React.ReactNode)
}

const stories: StoryPortfolioItem[] = [0, 1].map((storyIndex) => ({
  cover: `/portfolio-${storyIndex}/cover.jpg`,
  href: "#",
  id: `portfolio-${storyIndex}`,
  imageCount: 2,
  name: `Portfolio ${storyIndex + 1}`,
  photos: [0, 1].map((photoIndex) => ({
    displayLabel: `Caption ${storyIndex}-${photoIndex}`,
    height: photoIndex === 0 ? 3000 : 5000,
    id: `photo-${storyIndex}-${photoIndex}`,
    source: `/portfolio-${storyIndex}/photo-${photoIndex}.jpg`,
    title: `Photo ${storyIndex}-${photoIndex}`,
    width: photoIndex === 0 ? 4500 : 2000,
  })),
}))

function props(
  template: "editorial-rail" | "gallery-room" = "gallery-room",
  compact = false,
): React.ComponentProps<typeof StoryPortfolioExperience> {
  return {
    accentColor: "#d8a84f", backgroundColor: "#11140f", compact,
    featuredHeadline: "", featuredHeadlineAlignment: "left", featuredHeadlineStyle: {},
    filmStripHeadline: "Portfolio 1", filmStripPhotos: stories[0].photos, footerSize: "compact",
    heroButtonHref: "#", heroButtonLabel: "", heroContentVerticalAlignment: "middle",
    heroEyebrow: "", heroHeadline: "", heroHeadlineScrollDuration: 1,
    heroHeadlineScrollSlowdown: 1, heroHeadlineStyle: {}, heroImageFit: "contain",
    heroImagePosition: "center", heroLayout: "overlay", heroMediaSource: "",
    heroOverlayStrength: 0, heroSubhead: "", heroVideoUrl: "", homeBlockOrder: [],
    introBody: "", introHeadline: "", introHeadlineAlignment: "left", introHeadlineStyle: {},
    navItems: [{ href: "/about", key: "about", label: "About" }], onNavigate: () => {},
    portfolioGridHeadline: "", portfolioGridHeadlineAlignment: "left", portfolioGridHeadlineStyle: {},
    roomArtworkSize: "medium", roomFrameStyle: "black", roomScene: "warm-modern",
    showFeaturedBody: false, showFeaturedHeadline: false, showFeaturedPortfolio: false,
    showFilmStrip: true, showFilmStripHeadline: false, showHero: true, showHeroBody: false,
    showHeroButton: false, showHeroEyebrow: false, showHeroHeadline: false, showIntro: false,
    showIntroBody: false, showIntroHeadline: false, showPortfolioGrid: false,
    showPortfolioGridHeadline: false, signatureRailSide: "left", signatureRailTheme: "light",
    signatureRailWidth: "standard", siteName: "A very long photographer identity that must wrap safely",
    stories, template, textAlign: "left", textColor: "#ffffff",
  }
}

test("Gallery Room renders every room, size, and frame configuration distinctly", () => {
  const render = createExperience()
  const variants = new Set<string>()
  for (const roomScene of ["warm-modern", "wood-minimal", "quiet-bedroom"] as const) {
    for (const roomArtworkSize of ["small", "medium", "large"] as const) {
      for (const roomFrameStyle of ["black", "white", "natural", "frameless"] as const) {
        const settings = { ...props(), roomArtworkSize, roomFrameStyle, roomScene }
        const html = renderToStaticMarkup(render(settings))
        assert.match(html, new RegExp(`data-gallery-room-scene="${roomScene}"`))
        assert.match(html, /class="object-contain"/)
        assert.doesNotMatch(html, /(?:height|width):(NaN|Infinity|0)%/)
        variants.add(html)
        assert.match(html, new RegExp(`data-room-frame="${roomFrameStyle}"`))
        assert.ok(html.indexOf(`data-room-frame="${roomFrameStyle}"`) > html.indexOf('sizes="35vw"'), "frame must paint above the artwork")
      }
    }
  }
  assert.equal(variants.size, 36)
})

test("Gallery Room defaults phones to unobstructed artwork", () => {
  const html = renderToStaticMarkup(createExperience()(props("gallery-room", true)))
  assert.doesNotMatch(html, /data-gallery-room-scene/)
  assert.match(html, /aria-pressed="true"[^>]*>Artwork</)
  assert.match(html, /src="\/portfolio-0\/photo-0\.jpg"/)
})

test("Gallery Room honors every Hero and Film strip visibility combination", () => {
  const render = createExperience()
  for (const showHero of [false, true]) {
    for (const showFilmStrip of [false, true]) {
      const html = renderToStaticMarkup(render({ ...props(), showFilmStrip, showHero }))
      assert.equal(html.includes("data-gallery-room-scene"), showHero)
      assert.equal(html.includes('aria-label="Artwork film strip"'), showFilmStrip)
      assert.equal(html.includes(">Room</button>"), showHero)
      if (!showHero) assert.doesNotMatch(html, /Artwork 01 \/ 02/)
    }
  }
})

test("Gallery Room survives repeated view, artwork, and portfolio navigation", () => {
  const render = createExperience()
  const settings = props()
  let tree = render(settings)

  function click(label: string) {
    const buttons = elements(tree).filter((element) => element.type === "button")
    const button = buttons.find((element) => element.props["aria-label"] === label
      || textContent(element.props.children as React.ReactNode) === label)
    assert.ok(button, `Missing button: ${label}; found ${buttons.map((element) => `${String(element.props["aria-label"] ?? "")}|${textContent(element.props.children as React.ReactNode)}`).join(", ")}`)
    const onClick = button.props.onClick as () => void
    onClick()
    tree = render(settings)
  }

  click("Artwork")
  assert.doesNotMatch(renderToStaticMarkup(tree), /data-gallery-room-scene/)
  click("Room")
  assert.match(renderToStaticMarkup(tree), /data-gallery-room-scene="warm-modern"/)

  for (let index = 0; index < 17; index += 1) click("Next artwork")
  assert.match(renderToStaticMarkup(tree), /src="\/portfolio-0\/photo-1\.jpg"/)
  click("Portfolio 2")
  const switched = renderToStaticMarkup(tree)
  assert.match(switched, /Portfolio 2/)
  assert.match(switched, /src="\/portfolio-0\/photo-0\.jpg"/, "configured film strip remains the selected artwork source")
})

test("Gallery Room handles empty and large collections without bogus counters or clipped navigation", () => {
  const render = createExperience()
  const emptyHtml = renderToStaticMarkup(render({ ...props(), filmStripPhotos: [], stories: [] }))
  assert.match(emptyHtml, /Choose a portfolio with at least one photograph/)
  assert.doesNotMatch(emptyHtml, /Artwork 01 \/ 01/)
  assert.doesNotMatch(emptyHtml, />Room<\/button>/)

  const manyStories = Array.from({ length: 50 }, (_, index) => ({
    ...stories[0], id: `portfolio-${index}`, name: `Long portfolio title ${index + 1}`,
  }))
  const manyHtml = renderToStaticMarkup(render({ ...props(), stories: manyStories }))
  assert.match(manyHtml, /max-h-\[48vh\][^>]*overflow-y-auto/)
  assert.match(manyHtml, /Long portfolio title 50/)

  const manyPhotos = Array.from({ length: 100 }, (_, index) => ({
    ...stories[0].photos[index % stories[0].photos.length],
    id: `large-photo-${index}`,
    source: `/large/photo-${index}.jpg`,
    title: `Large photo ${index + 1}`,
  }))
  const manyPhotosHtml = renderToStaticMarkup(render({
    ...props(),
    filmStripPhotos: manyPhotos,
    stories: [{ ...stories[0], photos: manyPhotos }],
  }))
  assert.match(manyPhotosHtml, /overflow-x-auto/)
  assert.match(manyPhotosHtml, /aria-label="Show Large photo 100"/)
})

test("Signature Rail applies side, width, and theme without clipping the photograph", () => {
  const render = createExperience()
  const variants = new Set<string>()
  for (const signatureRailSide of ["left", "right"] as const) {
    for (const signatureRailWidth of ["narrow", "standard", "wide"] as const) {
      for (const signatureRailTheme of ["light", "dark"] as const) {
        const html = renderToStaticMarkup(render({
          ...props("editorial-rail"), signatureRailSide, signatureRailTheme, signatureRailWidth,
        }))
        const expectedWidth = signatureRailWidth === "narrow" ? 190 : signatureRailWidth === "wide" ? 320 : 248
        assert.match(html, new RegExp(`grid-template-columns:${signatureRailSide === "left" ? `${expectedWidth}px minmax\\(0, 1fr\\)` : `minmax\\(0, 1fr\\) ${expectedWidth}px`}`))
        assert.match(html, /class="[^"]*object-contain[^"]*"/)
        if (signatureRailSide === "right") assert.match(html, /border-l/)
        if (signatureRailTheme === "dark") assert.match(html, /bg-\[#111\]/)
        variants.add(html)
      }
    }
  }
  assert.equal(variants.size, 12)
})

test("Gallery Room learns missing image dimensions without carrying them to another artwork", () => {
  const render = createExperience()
  const settings = { ...props(), filmStripPhotos: stories[0].photos.map((photo, i) => i === 0 ? { ...photo, width: null, height: null } : photo) }
  let tree = render(settings)
  const artwork = elements(tree).find((element) => typeof element.props.onLoad === "function")
  assert.ok(artwork)
  ;(artwork.props.onLoad as (event: unknown) => void)({currentTarget: {naturalWidth: 1800, naturalHeight: 450}})
  tree = render(settings)
  const frame = elements(tree).find((element) => String(element.props["aria-label"] || "").endsWith("without the room setting"))
  assert.equal((frame?.props.style as React.CSSProperties).aspectRatio, 4)
  const next = elements(tree).find((element) => element.props["aria-label"] === "Next artwork")
  ;(next?.props.onClick as () => void)()
  tree = render(settings)
  const nextFrame = elements(tree).find((element) => String(element.props["aria-label"] || "").endsWith("without the room setting"))
  assert.equal((nextFrame?.props.style as React.CSSProperties).aspectRatio, 2000 / 5000)
})
