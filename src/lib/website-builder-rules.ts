export const DEFAULT_WEBSITE_HOME_SECTION_ORDER = ["hero", "filmStrip", "textBlock", "featuredPortfolio", "portfolioGrid"] as const
export const DEFAULT_WEBSITE_PAGE_ORDER = ["home", "about", "gear", "blog", "articles", "contact", "custom"] as const
export const DEFAULT_WEBSITE_SECTION_ORDER = [
  "home:hero",
  "home:filmStrip",
  "home:textBlock",
  "home:featuredPortfolio",
  "home:portfolioGrid",
  "page:about",
  "page:gear",
  "page:blog",
  "page:articles",
  "page:contact",
  "page:custom",
] as const

export type WebsiteHomeSectionKey = typeof DEFAULT_WEBSITE_HOME_SECTION_ORDER[number]
export type WebsiteBuilderPageKey = typeof DEFAULT_WEBSITE_PAGE_ORDER[number]
export type WebsiteHeadlineAlignment = "left" | "center" | "right"
export type WebsiteNavigationPlacement = "top" | "bottom" | "both"
export type WebsiteSectionOrderKey = typeof DEFAULT_WEBSITE_SECTION_ORDER[number]
export type WebsiteContentWidthMode = "adaptive" | "full"
export type WebsiteFooterSize = "compact" | "standard" | "spacious"
export type WebsiteCustomBlockType = "text" | "portfolio" | "email-signup"
export type WebsitePortfolioBlockSourceMode = "all" | "gallery" | "selected"
export type WebsiteCustomBlock = {
  body: string
  embedCode: string
  galleryIds: string[]
  id: string
  portfolioGroupId?: string
  portfolioSourceMode?: WebsitePortfolioBlockSourceMode
  title: string
  type: WebsiteCustomBlockType
  visible: boolean
}
export type WebsiteHomeBlockOrderKey = WebsiteHomeSectionKey | `custom:${string}`
export type WebsiteHomePageSectionOrderKey = WebsiteHomeBlockOrderKey | `page:${Exclude<WebsiteBuilderPageKey, "home">}`
export type WebsiteCustomPage = {
  body: string
  headlineAlignment: WebsiteHeadlineAlignment
  headlineSize: number
  id: string
  navigationLabel: string
  navigationParent?: "top-level" | "articles"
  navigationPlacement: WebsiteNavigationPlacement
  showBody: boolean
  showHeadline: boolean
  showInNavigation: boolean
  title: string
  visible: boolean
}

export const MAX_WEBSITE_CUSTOM_PAGES = 5
export const MAX_WEBSITE_CUSTOM_BLOCKS = 12

const DEFAULT_CUSTOM_BLOCK_COPY: Record<WebsiteCustomBlockType, { body: string; title: string }> = {
  text: {
    body: "Add a short introduction, story, or note that helps visitors move through the page.",
    title: "Text block",
  },
  portfolio: { body: "", title: "Portfolio collection" },
  "email-signup": {
    body: "Get new work, studio notes, and occasional updates by email.",
    title: "Stay in touch",
  },
}

export function findReusableWebsiteCustomBlock(
  blocks: WebsiteCustomBlock[],
  type: WebsiteCustomBlockType,
) {
  const defaults = DEFAULT_CUSTOM_BLOCK_COPY[type]

  return blocks.find((block) => {
    if (block.type !== type || block.visible) return false
    if (block.title !== defaults.title || block.body !== defaults.body) return false

    if (type === "portfolio") {
      return block.galleryIds.length === 0
        && !block.portfolioGroupId
        && (block.portfolioSourceMode ?? "selected") === "selected"
    }
    if (type === "email-signup") return !block.embedCode.trim()
    return true
  })
}

function normalizeCustomBlockId(value: unknown, index: number) {
  const normalized = typeof value === "string"
    ? value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "")
    : ""

  return normalized || `block-${index + 1}`
}

export function normalizeWebsiteCustomBlocks(value: unknown): WebsiteCustomBlock[] {
  if (!Array.isArray(value)) return []

  const seenIds = new Set<string>()

  return value.slice(0, MAX_WEBSITE_CUSTOM_BLOCKS).map((candidate, index) => {
    const block = candidate && typeof candidate === "object"
      ? candidate as Partial<WebsiteCustomBlock>
      : {}
    const baseId = normalizeCustomBlockId(block.id, index)
    let id = baseId
    let suffix = 2
    while (seenIds.has(id)) {
      id = `${baseId}-${suffix}`
      suffix += 1
    }
    seenIds.add(id)

    const type: WebsiteCustomBlockType = block.type === "portfolio" || block.type === "email-signup"
      ? block.type
      : "text"

    const embedCode = typeof block.embedCode === "string" ? block.embedCode : ""
    const portfolioSourceMode: WebsitePortfolioBlockSourceMode = block.portfolioSourceMode === "all"
      || block.portfolioSourceMode === "gallery"
      ? block.portfolioSourceMode
      : "selected"

    return {
      body: typeof block.body === "string" ? block.body : "",
      ...(type === "email-signup" || typeof block.embedCode === "string" ? { embedCode } : {}),
      galleryIds: Array.isArray(block.galleryIds)
        ? block.galleryIds.filter((galleryId): galleryId is string => typeof galleryId === "string")
        : [],
      id,
      ...(type === "portfolio" ? {
        portfolioGroupId: typeof block.portfolioGroupId === "string" ? block.portfolioGroupId : "",
        portfolioSourceMode,
      } : {}),
      title: typeof block.title === "string"
        ? block.title
        : type === "portfolio"
          ? "Portfolio collection"
          : type === "email-signup"
            ? "Stay in touch"
            : "Text block",
      type,
      visible: block.visible !== false,
    } as WebsiteCustomBlock
  })
}

export function getWebsiteCustomPortfolioBlockIds(
  block: Pick<WebsiteCustomBlock, "galleryIds" | "portfolioGroupId" | "portfolioSourceMode">,
  portfolios: Array<{ id: string; portfolioGroupId?: string }>,
) {
  if (block.portfolioSourceMode === "all") return portfolios.map((portfolio) => portfolio.id)
  if (block.portfolioSourceMode === "gallery") {
    return portfolios
      .filter((portfolio) => portfolio.portfolioGroupId === block.portfolioGroupId)
      .map((portfolio) => portfolio.id)
  }
  return block.galleryIds
}

export function normalizeWebsiteHomeBlockOrder(
  order: unknown,
  customBlocks: WebsiteCustomBlock[],
  fallbackHomeOrder: readonly WebsiteHomeSectionKey[] = DEFAULT_WEBSITE_HOME_SECTION_ORDER,
): WebsiteHomeBlockOrderKey[] {
  const validCustomKeys = new Set(customBlocks.map((block) => `custom:${block.id}` as const))
  const seen = new Set<WebsiteHomeBlockOrderKey>()
  const normalized: WebsiteHomeBlockOrderKey[] = []

  if (Array.isArray(order)) {
    for (const value of order) {
      if (typeof value !== "string") continue
      const key = value as WebsiteHomeBlockOrderKey
      const isBuiltIn = DEFAULT_WEBSITE_HOME_SECTION_ORDER.includes(key as WebsiteHomeSectionKey)
      if ((!isBuiltIn && !validCustomKeys.has(key as `custom:${string}`)) || seen.has(key)) continue
      seen.add(key)
      normalized.push(key)
    }
  }

  for (const key of fallbackHomeOrder) {
    if (!seen.has(key)) {
      seen.add(key)
      normalized.push(key)
    }
  }
  for (const key of DEFAULT_WEBSITE_HOME_SECTION_ORDER) {
    if (!seen.has(key)) {
      seen.add(key)
      normalized.push(key)
    }
  }
  for (const key of validCustomKeys) {
    if (!seen.has(key)) normalized.push(key)
  }

  return normalized
}

export function getWebsiteHomeBlockOffsetTarget(
  visibleOrder: readonly WebsiteHomeBlockOrderKey[],
  blockKey: WebsiteHomeBlockOrderKey,
  offset: -1 | 1,
  pinnedFirstKey: WebsiteHomeBlockOrderKey | null = null,
) {
  const currentIndex = visibleOrder.indexOf(blockKey)
  if (currentIndex < 0 || blockKey === pinnedFirstKey) return null

  const targetKey = visibleOrder[currentIndex + offset] ?? null
  if (offset === -1 && targetKey === pinnedFirstKey) return null

  return targetKey
}

export function getWebsiteSectionOffsetTarget(
  sectionOrder: readonly WebsiteSectionOrderKey[],
  sectionKey: WebsiteSectionOrderKey,
  offset: -1 | 1,
) {
  const prefix = sectionKey.startsWith("home:") ? "home:" : "page:"
  const movableOrder = sectionOrder.filter((candidate) => candidate.startsWith(prefix))
  const currentIndex = movableOrder.indexOf(sectionKey)

  if (currentIndex < 0) return null
  return movableOrder[currentIndex + offset] ?? null
}

export function getWebsiteHomePageSectionOrder(
  sectionOrder: readonly WebsiteSectionOrderKey[],
  homeBlockOrder: readonly WebsiteHomeBlockOrderKey[],
): WebsiteHomePageSectionOrderKey[] {
  const blocksByBuiltInSection = new Map<WebsiteHomeSectionKey, WebsiteHomeBlockOrderKey[]>()
  const leadingCustomBlocks: WebsiteHomeBlockOrderKey[] = []
  let currentBuiltInSection: WebsiteHomeSectionKey | null = null

  for (const blockKey of homeBlockOrder) {
    if (DEFAULT_WEBSITE_HOME_SECTION_ORDER.includes(blockKey as WebsiteHomeSectionKey)) {
      currentBuiltInSection = blockKey as WebsiteHomeSectionKey
      blocksByBuiltInSection.set(currentBuiltInSection, [currentBuiltInSection])
      continue
    }

    if (currentBuiltInSection) {
      blocksByBuiltInSection.get(currentBuiltInSection)?.push(blockKey)
    } else {
      leadingCustomBlocks.push(blockKey)
    }
  }

  const ordered: WebsiteHomePageSectionOrderKey[] = []
  let insertedLeadingBlocks = false
  for (const sectionKey of sectionOrder) {
    if (sectionKey.startsWith("home:")) {
      if (!insertedLeadingBlocks) {
        ordered.push(...leadingCustomBlocks)
        insertedLeadingBlocks = true
      }
      const homeKey = sectionKey.slice("home:".length) as WebsiteHomeSectionKey
      ordered.push(...(blocksByBuiltInSection.get(homeKey) ?? [homeKey]))
      continue
    }
    ordered.push(sectionKey as `page:${Exclude<WebsiteBuilderPageKey, "home">}`)
  }

  return ordered
}

export function normalizeWebsiteContentWidthMode(value: unknown): WebsiteContentWidthMode {
  return value === "full" ? "full" : "adaptive"
}

export function normalizeWebsiteFooterSize(value: unknown): WebsiteFooterSize {
  return value === "compact" || value === "spacious" ? value : "standard"
}

export function getWebsiteContentWidthClass(mode: WebsiteContentWidthMode) {
  return mode === "full" ? "w-full max-w-none" : "mx-auto w-full max-w-[1120px]"
}

function normalizeCustomPageId(value: unknown, index: number) {
  const normalized = typeof value === "string"
    ? value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "")
    : ""

  return normalized || `custom-${index + 1}`
}

function normalizeCustomPageHeadlineSize(value: unknown, fallback = 100) {
  const fallbackNumber = Number(fallback)
  const normalizedFallback = Number.isFinite(fallbackNumber)
    ? Math.max(50, Math.min(150, Math.round(fallbackNumber)))
    : 100
  const numericValue = Number(value)

  return Number.isFinite(numericValue)
    ? Math.max(50, Math.min(150, Math.round(numericValue)))
    : normalizedFallback
}

export function normalizeWebsiteCustomPages(
  value: unknown,
  legacyPage: WebsiteCustomPage,
): WebsiteCustomPage[] {
  const candidates = Array.isArray(value) ? value : [legacyPage]
  const seenIds = new Set<string>()

  return candidates.slice(0, MAX_WEBSITE_CUSTOM_PAGES).map((candidate, index) => {
    const page = candidate && typeof candidate === "object"
      ? candidate as Partial<WebsiteCustomPage>
      : {}
    const baseId = normalizeCustomPageId(page.id, index)
    let id = baseId
    let suffix = 2
    while (seenIds.has(id)) {
      id = `${baseId}-${suffix}`
      suffix += 1
    }
    seenIds.add(id)

    const title = typeof page.title === "string" && page.title.trim()
      ? page.title
      : index === 0
        ? legacyPage.title
        : `Custom page ${index + 1}`
    const navigationLabel = typeof page.navigationLabel === "string" && page.navigationLabel.trim()
      ? page.navigationLabel
      : title

    return {
      body: typeof page.body === "string" ? page.body : index === 0 ? legacyPage.body : "",
      headlineAlignment: page.headlineAlignment === "center" || page.headlineAlignment === "right"
        ? page.headlineAlignment
        : "left",
      headlineSize: normalizeCustomPageHeadlineSize(page.headlineSize, legacyPage.headlineSize),
      id,
      navigationLabel,
      ...(page.navigationParent === "articles" ? { navigationParent: "articles" as const } : {}),
      navigationPlacement: page.navigationPlacement === "bottom" || page.navigationPlacement === "both"
        ? page.navigationPlacement
        : "top",
      showBody: page.showBody !== false,
      showHeadline: page.showHeadline !== false,
      showInNavigation: page.showInNavigation === true,
      title,
      visible: page.visible === true,
    }
  })
}

export function normalizeLegacyAboutButton(label: unknown, url: unknown) {
  const normalizedLabel = typeof label === "string" ? label.trim() : ""
  const normalizedUrl = typeof url === "string" ? url.trim() : ""
  const isLegacyDefault = normalizedLabel.toLowerCase() === "learn more" && (!normalizedUrl || normalizedUrl === "#contact")

  return isLegacyDefault
    ? { aboutButtonLabel: "Get in touch", aboutButtonUrl: "#contact" }
    : null
}

export const SUBSCRIBER_WEBSITE_CONTENT_NOTICE =
  "Website content is created by and is the sole responsibility of the subscriber. PhotoView.io provides the publishing platform."

export type WebsiteTemplate =
  | "acclaim-portfolio"
  | "article-first"
  | "adventure-map"
  | "about-first"
  | "atelier-split"
  | "blank-canvas"
  | "bold-color"
  | "botanical-soft"
  | "cinematic-chapters"
  | "cinematic-home"
  | "client-proofs"
  | "clean-grid"
  | "coastal-clean"
  | "commercial-casebook"
  | "coral-panorama"
  | "creator-studio"
  | "darkroom"
  | "dark-filmstrip"
  | "editorial-rail"
  | "editorial-story"
  | "editorial-magazine"
  | "fashion-panel"
  | "fine-art-index"
  | "gallery-wall"
  | "gallery-luxe"
  | "gallery-room"
  | "gear-notebook"
  | "landing-portfolios"
  | "kinetic-headline"
  | "panorama-scroll"
  | "minimal-white"
  | "masonry-journal"
  | "mosaic-board"
  | "museum-index"
  | "museum-wall"
  | "monochrome-zine"
  | "object-stage"
  | "portfolio-index"
  | "portrait-card"
  | "quiet-portfolio-index"
  | "quiet-sequence"
  | "scroll-stack"
  | "social-hub"
  | "specimen-wall"
  | "split-hero"
  | "studio-card"
  | "studio-split"
  | "street-poster"
  | "story-journal"
  | "swiss-sequence"
  | "travel-atlas"
  | "triptych-stage"
  | "wedding-air"

export type WebsiteTemplateSwitchChoice = "carry" | "recommended"

export function carryWebsiteTemplateSettings<T extends { template: WebsiteTemplate }>(
  current: T,
  template: WebsiteTemplate,
): Omit<T, "template"> & { template: WebsiteTemplate } {
  return { ...current, template }
}

export const SELECTABLE_WEBSITE_TEMPLATE_IDS = [
  "blank-canvas",
  "client-proofs",
  "kinetic-headline",
  "atelier-split",
  "triptych-stage",
  "commercial-casebook",
  "studio-split",
  "swiss-sequence",
  "object-stage",
  "specimen-wall",
  "quiet-sequence",
  "scroll-stack",
  "acclaim-portfolio",
  "cinematic-home",
  "editorial-rail",
  "masonry-journal",
  "dark-filmstrip",
  "coral-panorama",
  "editorial-story",
  "cinematic-chapters",
  "museum-index",
  "quiet-portfolio-index",
  "split-hero",
  "gallery-wall",
  "gallery-room",
  "clean-grid",
  "editorial-magazine",
  "story-journal",
  "travel-atlas",
  "panorama-scroll",
  "museum-wall",
  "portrait-card",
  "gear-notebook",
  "bold-color",
] as const satisfies readonly WebsiteTemplate[]

export const DEFAULT_WEBSITE_NAVIGATION_PLACEMENT: Record<WebsiteBuilderPageKey, WebsiteNavigationPlacement> = {
  about: "top",
  articles: "top",
  blog: "top",
  contact: "top",
  custom: "top",
  gear: "top",
  home: "top",
}

export function normalizeWebsiteNavigationPlacement(
  placement?: Partial<Record<WebsiteBuilderPageKey, WebsiteNavigationPlacement>>,
): Record<WebsiteBuilderPageKey, WebsiteNavigationPlacement> {
  return Object.fromEntries(
    DEFAULT_WEBSITE_PAGE_ORDER.map((pageKey) => {
      const value = placement?.[pageKey]
      return [pageKey, value === "bottom" || value === "both" ? value : "top"]
    }),
  ) as Record<WebsiteBuilderPageKey, WebsiteNavigationPlacement>
}

export function websiteNavigationPlacementIncludesTop(placement: WebsiteNavigationPlacement) {
  return placement === "top" || placement === "both"
}

export function websiteNavigationPlacementIncludesBottom(placement: WebsiteNavigationPlacement) {
  return placement === "bottom" || placement === "both"
}

export function normalizeWebsiteHeadlineAlignment(
  alignment?: Partial<Record<WebsiteSectionOrderKey, WebsiteHeadlineAlignment>>,
): Record<WebsiteSectionOrderKey, WebsiteHeadlineAlignment> {
  return Object.fromEntries(
    DEFAULT_WEBSITE_SECTION_ORDER.map((sectionKey) => {
      const value = alignment?.[sectionKey]
      return [sectionKey, value === "center" || value === "right" ? value : "left"]
    }),
  ) as Record<WebsiteSectionOrderKey, WebsiteHeadlineAlignment>
}

export type WebsiteEnabledBlocks = {
  articles: boolean
  callToAction: boolean
  featuredPortfolio: boolean
  filmStrip: boolean
  gear: boolean
  hero: boolean
  portfolioGrid: boolean
  textBlock: boolean
}

export function getWebsiteTemplateEnabledBlocks(
  template: WebsiteTemplate,
  current: WebsiteEnabledBlocks,
): WebsiteEnabledBlocks {
  if (template === "client-proofs") {
    return { articles: false, callToAction: false, featuredPortfolio: false, filmStrip: false, gear: false, hero: false, portfolioGrid: true, textBlock: true }
  }

  if (template === "blank-canvas") {
    return {
      articles: false,
      callToAction: false,
      featuredPortfolio: false,
      filmStrip: false,
      gear: false,
      hero: false,
      portfolioGrid: false,
      textBlock: false,
    }
  }

  if (template === "gallery-wall") {
    return {
      ...current,
      featuredPortfolio: false,
      filmStrip: false,
      hero: false,
      portfolioGrid: true,
      textBlock: false,
    }
  }

  if (template === "quiet-portfolio-index") {
    return {
      ...current,
      callToAction: false,
      featuredPortfolio: false,
      filmStrip: false,
      hero: true,
      portfolioGrid: true,
      textBlock: false,
    }
  }

  return {
    ...current,
    featuredPortfolio: true,
    hero: true,
    portfolioGrid: true,
    textBlock: true,
  }
}

export function getWebsiteTemplateHomeSectionOrder(
  template: WebsiteTemplate,
  presetOrder?: WebsiteHomeSectionKey[],
): WebsiteHomeSectionKey[] {
  if (template === "client-proofs") return ["textBlock", "portfolioGrid", "hero", "featuredPortfolio"]
  if (template === "gallery-wall") return ["portfolioGrid", "featuredPortfolio", "hero", "textBlock"]
  return presetOrder ?? [...DEFAULT_WEBSITE_HOME_SECTION_ORDER]
}

export function getWebsiteTemplateSectionOrder(
  template: WebsiteTemplate,
  presetHomeOrder?: WebsiteHomeSectionKey[],
  currentOrder?: readonly string[],
): WebsiteSectionOrderKey[] {
  const normalizedCurrentOrder = normalizeWebsiteSectionOrder(currentOrder)
  const currentPageSections = normalizedCurrentOrder.filter((sectionKey) => sectionKey.startsWith("page:"))
  const homeSections = getWebsiteTemplateHomeSectionOrder(template, presetHomeOrder).map(
    (sectionKey) => `home:${sectionKey}` as WebsiteSectionOrderKey,
  )

  return [
    ...homeSections,
    ...(currentPageSections.length > 0
      ? currentPageSections
      : DEFAULT_WEBSITE_SECTION_ORDER.filter((sectionKey) => sectionKey.startsWith("page:"))),
  ]
}

export function normalizeWebsitePageOrder(order?: readonly string[]): WebsiteBuilderPageKey[] {
  const seen = new Set<WebsiteBuilderPageKey>()
  const orderedPages: WebsiteBuilderPageKey[] = []

  for (const pageKey of order ?? []) {
    if (!DEFAULT_WEBSITE_PAGE_ORDER.includes(pageKey as WebsiteBuilderPageKey)) continue
    if (seen.has(pageKey as WebsiteBuilderPageKey)) continue

    seen.add(pageKey as WebsiteBuilderPageKey)
    orderedPages.push(pageKey as WebsiteBuilderPageKey)
  }

  return [
    ...orderedPages,
    ...DEFAULT_WEBSITE_PAGE_ORDER.filter((pageKey) => !seen.has(pageKey)),
  ]
}

export function normalizeWebsiteSectionOrder(order?: readonly string[]): WebsiteSectionOrderKey[] {
  const seen = new Set<WebsiteSectionOrderKey>()
  const orderedSections: WebsiteSectionOrderKey[] = []

  for (const sectionKey of order ?? []) {
    if (!DEFAULT_WEBSITE_SECTION_ORDER.includes(sectionKey as WebsiteSectionOrderKey)) continue
    if (seen.has(sectionKey as WebsiteSectionOrderKey)) continue

    seen.add(sectionKey as WebsiteSectionOrderKey)
    orderedSections.push(sectionKey as WebsiteSectionOrderKey)
  }

  return [
    ...orderedSections,
    ...DEFAULT_WEBSITE_SECTION_ORDER.filter((sectionKey) => !seen.has(sectionKey)),
  ]
}
