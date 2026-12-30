"use client"

import { ArrowLeft, ChevronDown, Globe2, MapPin } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type CSSProperties, type MouseEvent, useEffect, useMemo, useRef, useState } from "react"
import { getWebsiteMediaTint } from "@/lib/website-media-tint"
import { ContactForm } from "@/components/contact/contact-form"
import { PublicGalleryView } from "@/components/portfolio/public-gallery-view"
import { EmailSignupEmbed } from "@/components/site/email-signup-embed"
import {
  StoryPortfolioExperience,
  type StoryPortfolioTemplate,
} from "@/components/site/story-portfolio-experience"
import { WebsiteGearGrid } from "@/components/website/website-gear-grid"
import { WebsiteStoryAccordion } from "@/components/website/website-story-accordion"
import { migratedGalleries } from "@/data/migrated-galleries"
import { getDisplayUrl, getThumbnailUrl, isPublicPortfolioGallery, isVisibleRenderableImage, photoMatchesCover, publicGalleryPath, publicGalleryPhotoPath, type PortfolioGallery, type PortfolioPhoto } from "@/lib/gallery-utils"
import { getWebsitePhotoDisplayLabel } from "@/lib/website-photo-labels"
import { trackHeyCatchProductEvent } from "@/lib/heycatch-product-events"
import { normalizeWebsitePortfolioOrder, orderWebsitePortfolios } from "@/lib/website-portfolio-order"
import { getWebsiteTemplateHomeCapabilities } from "@/lib/website-template-capabilities"
import { getAccessibleWebsiteTextColor } from "@/lib/website-color-contrast"
import { formatImageCount } from "@/lib/portfolio-counts"
import { getWebsiteImageFramePresentation, type WebsiteImageFrame } from "@/lib/website-image-frame"
import { getSafeWebsiteActionUrl, getSafeWebsiteTripLinkUrl } from "@/lib/website-url-safety"
import {
  DEFAULT_WEBSITE_HERO_HEADLINE_SIZE,
  DEFAULT_WEBSITE_HERO_SCROLL_SLOWDOWN,
  DEFAULT_WEBSITE_HERO_SCROLL_SPEED,
  getWebsiteHeroHeadlineStyle,
  getWebsiteHeroScrollDuration,
  normalizeWebsiteHeroHeadlineSize,
  normalizeWebsiteHeroScrollSlowdown,
  normalizeWebsiteHeroScrollSpeed,
} from "@/lib/website-hero-typography"
import {
  getWebsiteBackgroundStyle,
  normalizeWebsiteBackgroundBrightness,
  normalizeWebsiteBackgroundImageLibrary,
  normalizeWebsiteBackgroundScreenBack,
} from "@/lib/website-background-style"
import {
  DEFAULT_WEBSITE_ABOUT_BODY_FONT_SIZE,
  DEFAULT_WEBSITE_FONT_SIZE,
  DEFAULT_WEBSITE_SECTION_HEADLINE_SIZE,
  getWebsiteAboutBodyFontSizeStyle,
  getWebsiteFontSizeStyle,
  getWebsiteSectionHeadlineSizeStyle,
  normalizeWebsiteFontSize,
  normalizeWebsiteAboutBodyFontSize,
  normalizeWebsiteSectionHeadlineSizes,
} from "@/lib/website-font-size"
import {
  DEFAULT_SCROLL_STACK_CARD_HEIGHT,
  normalizeScrollStackCardHeight,
} from "@/lib/website-scroll-stack"
import {
  DEFAULT_WEBSITE_NAVIGATION_PLACEMENT,
  DEFAULT_WEBSITE_SECTION_ORDER,
  DEFAULT_WEBSITE_PAGE_ORDER,
  getWebsiteHomePageSectionOrder,
  getWebsiteContentWidthClass,
  getWebsiteCustomPortfolioBlockIds,
  normalizeWebsiteContentWidthMode,
  normalizeWebsiteFooterSize,
  normalizeWebsiteCustomBlocks,
  normalizeWebsiteCustomPages,
  normalizeWebsiteHomeBlockOrder,
  normalizeWebsiteHeadlineAlignment,
  normalizeLegacyAboutButton,
  normalizeWebsiteNavigationPlacement,
  normalizeWebsitePageOrder,
  normalizeWebsiteSectionOrder,
  SUBSCRIBER_WEBSITE_CONTENT_NOTICE,
  websiteNavigationPlacementIncludesBottom,
  websiteNavigationPlacementIncludesTop,
  type WebsiteBuilderPageKey,
  type WebsiteContentWidthMode,
  type WebsiteFooterSize,
  type WebsiteCustomBlock,
  type WebsiteCustomPage,
  type WebsiteHomeBlockOrderKey,
  type WebsiteHomePageSectionOrderKey,
  type WebsiteHeadlineAlignment,
  type WebsiteNavigationPlacement,
  type WebsiteSectionOrderKey,
} from "@/lib/website-builder-rules"
import {
  createDefaultWebsiteGearCategories,
  getCompletedWebsiteGearCategories,
  normalizeWebsiteGearCategories,
  normalizeWebsiteGearItemSize,
  type WebsiteGearCategory,
  type WebsiteGearItemSize,
} from "@/lib/website-gear"
import {
  DEFAULT_WEBSITE_STORY_ACCORDION,
  normalizeWebsiteStoryAccordion,
  type WebsiteStoryAccordionSettings,
} from "@/lib/website-story-accordion"
import {
  DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE,
  DEFAULT_WEBSITE_ROOM_FRAME_STYLE,
  DEFAULT_WEBSITE_ROOM_SCENE,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH,
  normalizeWebsiteRoomArtworkSize,
  normalizeWebsiteRoomFrameStyle,
  normalizeWebsiteRoomScene,
  normalizeWebsiteSignatureRailSide,
  normalizeWebsiteSignatureRailTheme,
  normalizeWebsiteSignatureRailWidth,
  type WebsiteRoomArtworkSize,
  type WebsiteRoomFrameStyle,
  type WebsiteRoomScene,
  type WebsiteSignatureRailSide,
  type WebsiteSignatureRailTheme,
  type WebsiteSignatureRailWidth,
} from "@/lib/website-room-scene"

const WEBSITE_BUILDER_UI_STORAGE_KEY = "photoviewpro-website-builder-ui-v1"

type WebsiteTemplate =
  | "acclaim-portfolio"
  | "article-first"
  | "adventure-map"
  | "about-first"
  | "atelier-split"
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

type WebsiteTripEntry = {
  body: string
  galleryId?: string
  id: string
  imageAlt?: string
  imageCaption?: string
  imageGalleryId?: string
  imagePhotoId?: string
  imageUrl?: string
  linkLabel: string
  linkUrl: string
  meta: string
  title: string
}
type WebsiteWorkPhotoItem = {
  displayLabel: string
  height: number | null
  id: string
  source: string
  title: string
  width: number | null
}
type WebsiteFontStyle = "clean" | "editorial" | "classic" | "mono"
type WebsiteHeroImageMode = "featured" | "portfolio" | "library" | "upload" | "video"
type WebsiteHeroImageFit = "contain" | "cover"
type WebsiteHeroLayout = "overlay" | "split" | "stacked"
type WebsiteHeroImagePosition = "left" | "center" | "right"
type WebsiteHeroVerticalAlignment = "top" | "middle" | "bottom"
type WebsiteImageShape = "square" | "soft" | "pill" | "arch"
type WebsiteHomeSectionKey = "hero" | "filmStrip" | "textBlock" | "featuredPortfolio" | "portfolioGrid"
type WebsiteWorkDisplayMode = "slideshow" | "thumbnail-grid" | "full-frame-grid" | "film-strip" | "cover-cards"
type WebsiteWorkSourceMode = "all" | "featured" | "gallery" | "single"
type WebsitePreviewPageKey = WebsiteBuilderPageKey | `custom:${string}`
type WebsitePreviewNavItem = {
  href: string
  key: WebsitePreviewPageKey
  label: string
  parent?: "articles"
  placement: WebsiteNavigationPlacement
}
const storyPortfolioTemplates = new Set<WebsiteTemplate>([
  "acclaim-portfolio",
  "atelier-split",
  "commercial-casebook",
  "kinetic-headline",
  "object-stage",
  "quiet-sequence",
  "scroll-stack",
  "specimen-wall",
  "studio-split",
  "swiss-sequence",
  "triptych-stage",
  "editorial-story",
  "cinematic-chapters",
  "museum-index",
  "editorial-rail",
  "gallery-room",
  "masonry-journal",
  "dark-filmstrip",
  "coral-panorama",
])

function isStoryPortfolioTemplate(template: WebsiteTemplate): template is StoryPortfolioTemplate {
  return storyPortfolioTemplates.has(template)
}

const websitePlaceholderTripMeta = "Location or date"
const websitePageByHash: Record<string, WebsitePreviewPageKey> = {
  "#about": "about",
  "#articles": "articles",
  "#contact": "contact",
  "#custom": "custom",
  "#gear": "gear",
  "#home": "home",
  "#trips": "blog",
}

function getWebsitePageFromHash(hash: string): WebsitePreviewPageKey {
  if (hash.startsWith("#article-") && hash.length > "#article-".length) return "articles"
  if (hash.startsWith("#custom-") && hash.length > "#custom-".length) {
    return `custom:${hash.slice("#custom-".length)}`
  }

  return websitePageByHash[hash] ?? "home"
}

function getArticleIdFromHash(hash: string) {
  if (!hash.startsWith("#article-")) return ""
  try {
    return decodeURIComponent(hash.slice("#article-".length))
  } catch {
    return ""
  }
}

function WebsiteArticleBody({ body, className }: { body: string; className: string }) {
  const linkPattern = /(\[[^\]]+\]\(https:\/\/[^\s)]+\)|https:\/\/[^\s]+)/g

  return (
    <div className={className}>
      {body.split("\n").map((line, lineIndex) => {
        const parts = line.split(linkPattern)
        return (
          <p className={line ? undefined : "min-h-[1em]"} key={`${lineIndex}-${line.slice(0, 24)}`}>
            {parts.map((part, partIndex) => {
              const markdownLink = part.match(/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/)
              const href = markdownLink?.[2] ?? (part.startsWith("https://") ? part : "")
              if (!href) return part
              return <a className="font-semibold underline underline-offset-4" href={href} key={`${partIndex}-${href}`} rel="noreferrer" target="_blank">{markdownLink?.[1] ?? part}</a>
            })}
          </p>
        )
      })}
    </div>
  )
}

function getSubscriberTripMeta(meta: string) {
  const trimmedMeta = meta.trim()

  return trimmedMeta === websitePlaceholderTripMeta ? "" : trimmedMeta
}

function getWebsitePhotoTitle(photo: PortfolioPhoto, fallback: string) {
  return photo.caption?.trim() || photo.title?.trim() || photo.fileName?.trim() || fallback
}

function getWebsiteGalleryPhotoItems(gallery?: PortfolioGallery, hideWebsitePhotoFileNames = false): WebsiteWorkPhotoItem[] {
  if (!gallery) return []

  const photoItems = (gallery.photos ?? [])
    .filter(isVisibleRenderableImage)
    .map((photo) => ({
      displayLabel: getWebsitePhotoDisplayLabel(gallery, photo, hideWebsitePhotoFileNames),
      height: photo.height,
      id: photo.id,
      source: getDisplayUrl(photo) ?? getThumbnailUrl(photo) ?? gallery.cover,
      title: getWebsitePhotoTitle(photo, gallery.name),
      width: photo.width,
    }))
    .filter((photoItem) => Boolean(photoItem.source))

  if (photoItems.length > 0) return photoItems

  return gallery.cover
    ? [
        {
          displayLabel: "",
          height: null,
          id: `${gallery.id}:cover`,
          source: gallery.cover,
          title: gallery.name,
          width: null,
        },
      ]
    : []
}

function getWebsiteHeroSources(gallery?: PortfolioGallery) {
  if (!gallery) return []

  return [
    gallery.cover,
    ...getWebsiteGalleryPhotoItems(gallery).map((photo) => photo.source),
  ].filter((source, index, sources): source is string => Boolean(source) && sources.indexOf(source) === index)
}

function WebsiteHeroPreviewImage({
  objectFit = "contain",
  tintClass,
  tintStyle,
  objectPosition,
  sources,
}: {
  objectFit?: "contain" | "cover"
  tintClass: string
  tintStyle: CSSProperties
  objectPosition: string
  sources: string[]
}) {
  const [sourceIndex, setSourceIndex] = useState(0)

  const source = sources[sourceIndex]
  if (!source) return null

  return (
    <Image
      alt="Website hero preview"
      className={`${objectFit === "cover" ? "object-cover" : "object-contain"} ${tintClass}`}
      fill
      key={source}
      onError={() => setSourceIndex((current) => current + 1)}
      priority
      sizes="(min-width: 1024px) 50vw, 100vw"
      src={source}
      style={{ objectPosition, ...tintStyle }}
      unoptimized
    />
  )
}

type WebsiteBuilderSettings = {
  aboutBodyFontSize: number
  aboutImageUrl: string
  aboutVideoUrl: string
  articleEntries: Array<{
    body: string
    id: string
    imageAlt?: string
    imageGalleryId?: string
    imagePhotoId?: string
    imageUrl?: string
    summary: string
    title: string
    visible: boolean
  }>
  contentWidthMode: WebsiteContentWidthMode
  customDomain: string
  customBlocks: WebsiteCustomBlock[]
  customPageTitle: string
  customPages: WebsiteCustomPage[]
  enabledBlocks: {
    articles: boolean
    callToAction: boolean
    featuredPortfolio: boolean
    filmStrip: boolean
    gear: boolean
    hero: boolean
    portfolioGrid: boolean
    textBlock: boolean
  }
  enabledPages: {
    about: boolean
    articles: boolean
    blog: boolean
    contact: boolean
    custom: boolean
    gear: boolean
    home: boolean
  }
  visiblePages: {
    about: boolean
    articles: boolean
    blog: boolean
    contact: boolean
    custom: boolean
    gear: boolean
  }
  featuredGalleryIds: string[]
  portfolioOrder: string[]
  portfolioGridGalleryIds: string[]
  portfolioGridOrder: string[]
  portfolioGridSelectedGalleryId: string
  portfolioGridSelectedGroupId: string
  portfolioGridSourceMode: WebsiteWorkSourceMode
  featuredPortfolioCardSize: "compact" | "small" | "medium" | "large"
  featuredPortfolioLimit: number
  filmStripGalleryId: string
  filmStripImageCount: number
  footerSize: WebsiteFooterSize
  gearCategories: WebsiteGearCategory[]
  gearItemSize: WebsiteGearItemSize
  heroButtonLabel: string
  heroButtonUrl: string
  heroEyebrow: string
  heroHeadline: string
  heroContentVerticalAlignment: WebsiteHeroVerticalAlignment
  heroHeadlineScrollSlowdown: number
  heroHeadlineScrollSpeed: number
  heroHeadlineSize: number
  heroGalleryId: string
  heroImageMode: WebsiteHeroImageMode
  heroImageFit: WebsiteHeroImageFit
  heroImagePosition: WebsiteHeroImagePosition
  heroLayout: WebsiteHeroLayout
  heroOverlayStrength: number
  heroOverlayTone: "dark" | "light"
  heroImageUrl: string
  heroVideoPosterUrl: string
  heroVideoUrl: string
  hidePhotoNavigationButtons: boolean
  hideWebsitePhotoFileNames: boolean
  includeHomeInFooter: boolean
  heroLibraryPhotoKey: string
  homeSectionOrder: WebsiteHomeSectionKey[]
  homeBlockOrder: WebsiteHomeBlockOrderKey[]
  heroSubhead: string
  contactEmail: string
  imageFrame: WebsiteImageFrame
  imageFrameThickness: number
  imageShape: WebsiteImageShape
  roomArtworkSize: WebsiteRoomArtworkSize
  roomFrameStyle: WebsiteRoomFrameStyle
  roomScene: WebsiteRoomScene
  signatureRailSide: WebsiteSignatureRailSide
  signatureRailTheme: WebsiteSignatureRailTheme
  signatureRailWidth: WebsiteSignatureRailWidth
  pageCopy: {
    aboutBody: string
    aboutButtonLabel: string
    aboutButtonUrl: string
    aboutHeadline: string
    articlesBody: string
    articlesHeadline: string
    blogBody: string
    blogHeadline: string
    contactIntro: string
    contactHeadline: string
    customBody: string
    featuredWorkBody: string
    featuredWorkHeadline: string
    gearBody: string
    gearHeadline: string
    introBody: string
    introHeadline: string
    portfolioGridHeadline: string
  }
  navigationLabels: Record<WebsiteBuilderPageKey, string>
  navigationPlacement: Record<WebsiteBuilderPageKey, WebsiteNavigationPlacement>
  headlineAlignment: Record<WebsiteSectionOrderKey, WebsiteHeadlineAlignment>
  headlineSize: Record<WebsiteSectionOrderKey, number>
  pageOrder: WebsiteBuilderPageKey[]
  portfolioGridDisplayMode: WebsiteWorkDisplayMode
  preventImageRightClick: boolean
  sectionOrder: WebsiteSectionOrderKey[]
  scrollStackCardHeight: number
  selectedGalleryId: string
  siteAccentColor: string
  siteBackgroundColor: string
  siteBackgroundImageBrightness: number
  siteBackgroundImageLibrary: string[]
  siteBackgroundImageUrl: string
  siteBackgroundImageScreenBack: number
  siteFontSize: number
  siteFontStyle: WebsiteFontStyle
  siteLogoUrl: string
  siteName: string
  siteTextColor: string
  showSiteIdentity: boolean
  showHeroEyebrow: boolean
  showSectionBodies: Record<WebsiteSectionOrderKey, boolean>
  showSectionHeadings: Record<WebsiteSectionOrderKey, boolean>
  subdomain: string
  template: WebsiteTemplate
  storyAccordion: WebsiteStoryAccordionSettings
  tripEntries: WebsiteTripEntry[]
  tripSecureShareUrls: Record<string, string>
  workDisplayMode: WebsiteWorkDisplayMode
  workSourceMode: WebsiteWorkSourceMode
}

type WebsiteDraftPreviewProps = {
  initialGalleries?: PortfolioGallery[]
  initialSettings?: Record<string, unknown>
  mode?: "preview" | "published"
  publicUrl?: string
}

function createDefaultWebsiteSettings(galleries: PortfolioGallery[]): WebsiteBuilderSettings {
  return {
    aboutBodyFontSize: DEFAULT_WEBSITE_ABOUT_BODY_FONT_SIZE,
    aboutImageUrl: "",
    aboutVideoUrl: "",
    articleEntries: [],
    contentWidthMode: "adaptive",
    customDomain: "",
    customBlocks: [],
    customPageTitle: "Custom page",
    customPages: [
      {
        body: "Use this page for anything that belongs on the photographer's site: workshops, print information, project notes, licensing details, or a personal introduction.",
        headlineAlignment: "left",
        headlineSize: DEFAULT_WEBSITE_SECTION_HEADLINE_SIZE,
        id: "custom-1",
        navigationLabel: "Custom",
        navigationPlacement: "top",
        showBody: true,
        showHeadline: true,
        showInNavigation: false,
        title: "Custom page",
        visible: false,
      },
    ],
    enabledBlocks: {
      articles: true,
      callToAction: true,
      featuredPortfolio: true,
      filmStrip: false,
      gear: false,
      hero: true,
      portfolioGrid: true,
      textBlock: true,
    },
    enabledPages: {
      about: true,
      articles: true,
      blog: true,
      contact: true,
      custom: false,
      gear: true,
      home: true,
    },
    visiblePages: {
      about: true,
      articles: true,
      blog: true,
      contact: true,
      custom: false,
      gear: true,
    },
    featuredGalleryIds: galleries.slice(0, 4).map((gallery) => gallery.id),
    portfolioOrder: galleries.map((gallery) => gallery.id),
    portfolioGridGalleryIds: galleries.map((gallery) => gallery.id),
    portfolioGridOrder: galleries.map((gallery) => gallery.id),
    portfolioGridSelectedGalleryId: galleries[0]?.id ?? "",
    portfolioGridSelectedGroupId: "default",
    portfolioGridSourceMode: "all",
    featuredPortfolioCardSize: "medium",
    featuredPortfolioLimit: 0,
    filmStripGalleryId: galleries[0]?.id ?? "",
    filmStripImageCount: 8,
    footerSize: "standard",
    includeHomeInFooter: false,
    gearCategories: createDefaultWebsiteGearCategories(),
    gearItemSize: "medium",
    heroButtonLabel: "View portfolios",
    heroButtonUrl: "#portfolios",
    heroEyebrow: "",
    heroHeadline: "Photography worth slowing down for.",
    heroContentVerticalAlignment: "middle",
    heroHeadlineScrollSlowdown: DEFAULT_WEBSITE_HERO_SCROLL_SLOWDOWN,
    heroHeadlineScrollSpeed: DEFAULT_WEBSITE_HERO_SCROLL_SPEED,
    heroHeadlineSize: DEFAULT_WEBSITE_HERO_HEADLINE_SIZE,
    heroGalleryId: galleries[0]?.id ?? "",
    heroImageMode: "featured",
    heroImageFit: "contain",
    heroImagePosition: "center",
    heroLayout: "overlay",
    heroOverlayStrength: 35,
    heroOverlayTone: "dark",
    heroImageUrl: "",
    heroVideoPosterUrl: "",
    heroVideoUrl: "",
    hidePhotoNavigationButtons: false,
    hideWebsitePhotoFileNames: false,
    heroLibraryPhotoKey: "",
    homeSectionOrder: ["hero", "filmStrip", "textBlock", "featuredPortfolio", "portfolioGrid"],
    homeBlockOrder: ["hero", "filmStrip", "textBlock", "featuredPortfolio", "portfolioGrid"],
    heroSubhead: "A curated home for the work, stories, trips, and tools behind the images.",
    contactEmail: "",
    imageFrame: "gold",
    imageFrameThickness: 2,
    imageShape: "soft",
    roomArtworkSize: DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE,
    roomFrameStyle: DEFAULT_WEBSITE_ROOM_FRAME_STYLE,
    roomScene: DEFAULT_WEBSITE_ROOM_SCENE,
    signatureRailSide: DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE,
    signatureRailTheme: DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME,
    signatureRailWidth: DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH,
    pageCopy: {
      aboutBody: "Write a short photographer bio, artist statement, or welcome note that helps visitors understand the person behind the work.",
      aboutButtonLabel: "Get in touch",
      aboutButtonUrl: "#contact",
      aboutHeadline: "About the photographer",
      articlesBody: "Create useful articles that help photographers, collectors, friends, or future clients understand the stories, techniques, and places behind the work.",
      articlesHeadline: "Useful articles for people who love photography",
      blogBody: "Share trips, field notes, image stories, and behind-the-scenes updates from recent photography sessions.",
      blogHeadline: "Trips, stories, and field notes",
      contactIntro: "Use this form for print questions, licensing, assignments, or travel and photography conversations.",
      contactHeadline: "Start a conversation.",
      customBody: "Use this page for anything that belongs on the photographer's site: workshops, print information, project notes, licensing details, or a personal introduction.",
      featuredWorkBody: "",
      featuredWorkHeadline: "Start with the strongest work.",
      gearBody: "List the cameras, lenses, bags, software, and field tools you recommend. This can later support affiliate links.",
      gearHeadline: "What's in my bag",
      introBody: "Use this short introduction to tell visitors what kind of work they are about to see and why it matters.",
      introHeadline: "Welcome to the collection",
      portfolioGridHeadline: "Browse the full body of work.",
    },
    navigationLabels: {
      about: "About",
      articles: "Articles",
      blog: "Trips",
      contact: "Contact",
      custom: "Custom",
      gear: "What's in My Bag",
      home: "Home",
    },
    navigationPlacement: { ...DEFAULT_WEBSITE_NAVIGATION_PLACEMENT },
    headlineAlignment: normalizeWebsiteHeadlineAlignment(),
    headlineSize: normalizeWebsiteSectionHeadlineSizes(undefined, DEFAULT_WEBSITE_SECTION_ORDER),
    pageOrder: [...DEFAULT_WEBSITE_PAGE_ORDER],
    portfolioGridDisplayMode: "thumbnail-grid",
    preventImageRightClick: false,
    sectionOrder: [...DEFAULT_WEBSITE_SECTION_ORDER],
    scrollStackCardHeight: DEFAULT_SCROLL_STACK_CARD_HEIGHT,
    selectedGalleryId: galleries[0]?.id ?? "",
    siteAccentColor: "#d8a84f",
    siteBackgroundColor: "#f4efe6",
    siteBackgroundImageBrightness: 100,
    siteBackgroundImageLibrary: [],
    siteBackgroundImageUrl: "",
    siteBackgroundImageScreenBack: 0,
    siteFontSize: DEFAULT_WEBSITE_FONT_SIZE,
    siteFontStyle: "clean",
    siteLogoUrl: "",
    siteName: "",
    siteTextColor: "#171814",
    showSiteIdentity: false,
    showHeroEyebrow: false,
    showSectionBodies: Object.fromEntries(
      DEFAULT_WEBSITE_SECTION_ORDER.map((sectionKey) => [sectionKey, true]),
    ) as Record<WebsiteSectionOrderKey, boolean>,
    showSectionHeadings: Object.fromEntries(
      DEFAULT_WEBSITE_SECTION_ORDER.map((sectionKey) => [sectionKey, true]),
    ) as Record<WebsiteSectionOrderKey, boolean>,
    subdomain: "yourname",
    template: "cinematic-home",
    storyAccordion: {
      ...DEFAULT_WEBSITE_STORY_ACCORDION,
      items: DEFAULT_WEBSITE_STORY_ACCORDION.items.map((item, index) => ({
        ...item,
        galleryId: galleries[index]?.id ?? "",
      })),
    },
    tripEntries: [
      {
        body: "Add a short field note, story, or travel update that helps visitors understand what they are about to see.",
        galleryId: galleries[0]?.id ?? "",
        id: "trip-1",
        linkLabel: "View portfolio",
        linkUrl: "",
        meta: "",
        title: "Featured trip",
      },
    ],
    tripSecureShareUrls: {},
    workDisplayMode: "thumbnail-grid",
    workSourceMode: "featured",
  }
}

function mergeWebsitePreviewSettings(
  defaults: WebsiteBuilderSettings,
  parsedSettings: Partial<WebsiteBuilderSettings>,
) {
  const isLegacyDefaultCustomTrips = parsedSettings.customPageTitle === "Trips"
  const normalizedLegacyAboutButton = normalizeLegacyAboutButton(
    parsedSettings.pageCopy?.aboutButtonLabel,
    parsedSettings.pageCopy?.aboutButtonUrl,
  )
  const legacyCustomPage: WebsiteCustomPage = {
    body: parsedSettings.pageCopy?.customBody ?? defaults.pageCopy.customBody,
    headlineAlignment: parsedSettings.headlineAlignment?.["page:custom"] ?? defaults.headlineAlignment["page:custom"],
    headlineSize: parsedSettings.headlineSize?.["page:custom"] ?? defaults.headlineSize["page:custom"],
    id: "custom-1",
    navigationLabel: parsedSettings.navigationLabels?.custom ?? defaults.navigationLabels.custom,
    navigationPlacement: parsedSettings.navigationPlacement?.custom ?? defaults.navigationPlacement.custom,
    showBody: parsedSettings.showSectionBodies?.["page:custom"] ?? defaults.showSectionBodies["page:custom"],
    showHeadline: parsedSettings.showSectionHeadings?.["page:custom"] ?? defaults.showSectionHeadings["page:custom"],
    showInNavigation: isLegacyDefaultCustomTrips
      ? false
      : parsedSettings.enabledPages?.custom ?? defaults.enabledPages.custom,
    title: isLegacyDefaultCustomTrips
      ? defaults.customPageTitle
      : parsedSettings.customPageTitle ?? defaults.customPageTitle,
    visible: isLegacyDefaultCustomTrips
      ? false
      : parsedSettings.visiblePages?.custom ?? parsedSettings.enabledPages?.custom ?? defaults.visiblePages.custom,
  }
  const customBlocks = normalizeWebsiteCustomBlocks(parsedSettings.customBlocks)
  return {
    ...defaults,
    ...parsedSettings,
    articleEntries: Array.isArray(parsedSettings.articleEntries) ? parsedSettings.articleEntries : defaults.articleEntries,
    aboutBodyFontSize: normalizeWebsiteAboutBodyFontSize(parsedSettings.aboutBodyFontSize, defaults.aboutBodyFontSize),
    contentWidthMode: normalizeWebsiteContentWidthMode(parsedSettings.contentWidthMode),
    footerSize: normalizeWebsiteFooterSize(parsedSettings.footerSize),
    includeHomeInFooter: parsedSettings.includeHomeInFooter === true,
    customBlocks,
    customPageTitle: isLegacyDefaultCustomTrips
      ? defaults.customPageTitle
      : parsedSettings.customPageTitle ?? defaults.customPageTitle,
    customPages: normalizeWebsiteCustomPages(parsedSettings.customPages, legacyCustomPage),
    enabledBlocks: {
      ...defaults.enabledBlocks,
      ...parsedSettings.enabledBlocks,
    },
    enabledPages: {
      ...defaults.enabledPages,
      ...parsedSettings.enabledPages,
      home: true,
      custom: isLegacyDefaultCustomTrips ? false : parsedSettings.enabledPages?.custom ?? defaults.enabledPages.custom,
    },
    visiblePages: {
      ...defaults.visiblePages,
      ...(parsedSettings.visiblePages ?? parsedSettings.enabledPages),
      custom: isLegacyDefaultCustomTrips
        ? false
        : parsedSettings.visiblePages?.custom ?? parsedSettings.enabledPages?.custom ?? defaults.visiblePages.custom,
    },
    featuredPortfolioCardSize:
      parsedSettings.featuredPortfolioCardSize === "compact"
      || parsedSettings.featuredPortfolioCardSize === "small"
      || parsedSettings.featuredPortfolioCardSize === "large"
        ? parsedSettings.featuredPortfolioCardSize
        : "medium",
    portfolioOrder: normalizeWebsitePortfolioOrder(parsedSettings.portfolioOrder, defaults.portfolioOrder),
    portfolioGridGalleryIds: Array.isArray(parsedSettings.portfolioGridGalleryIds)
      ? parsedSettings.portfolioGridGalleryIds
      : defaults.portfolioGridGalleryIds,
    portfolioGridOrder: normalizeWebsitePortfolioOrder(parsedSettings.portfolioGridOrder, defaults.portfolioGridOrder),
    portfolioGridSelectedGalleryId: typeof parsedSettings.portfolioGridSelectedGalleryId === "string"
      ? parsedSettings.portfolioGridSelectedGalleryId
      : defaults.portfolioGridSelectedGalleryId,
    portfolioGridSelectedGroupId: typeof parsedSettings.portfolioGridSelectedGroupId === "string"
      ? parsedSettings.portfolioGridSelectedGroupId
      : defaults.portfolioGridSelectedGroupId,
    portfolioGridSourceMode: parsedSettings.portfolioGridSourceMode === "featured"
      || parsedSettings.portfolioGridSourceMode === "gallery"
      || parsedSettings.portfolioGridSourceMode === "single"
      || parsedSettings.portfolioGridSourceMode === "all"
        ? parsedSettings.portfolioGridSourceMode
        : defaults.portfolioGridSourceMode,
    featuredPortfolioLimit: Math.max(0, Math.floor(Number(parsedSettings.featuredPortfolioLimit) || 0)),
    filmStripGalleryId: typeof parsedSettings.filmStripGalleryId === "string"
      ? parsedSettings.filmStripGalleryId
      : defaults.filmStripGalleryId,
    filmStripImageCount: Math.max(3, Math.min(16, Number(parsedSettings.filmStripImageCount) || defaults.filmStripImageCount)),
    pageCopy: {
      ...defaults.pageCopy,
      ...parsedSettings.pageCopy,
      ...normalizedLegacyAboutButton,
    },
    gearCategories: normalizeWebsiteGearCategories(parsedSettings.gearCategories),
    gearItemSize: normalizeWebsiteGearItemSize(parsedSettings.gearItemSize),
    heroImageFit:
      parsedSettings.heroImageFit === "contain" || parsedSettings.heroImageFit === "cover"
        ? parsedSettings.heroImageFit
        : defaults.heroImageFit,
    heroEyebrow:
      typeof parsedSettings.heroEyebrow === "string"
      && ["selected story", "selected work"].includes(parsedSettings.heroEyebrow.trim().toLowerCase())
        ? ""
        : parsedSettings.heroEyebrow ?? defaults.heroEyebrow,
    heroHeadlineSize: normalizeWebsiteHeroHeadlineSize(parsedSettings.heroHeadlineSize, defaults.heroHeadlineSize),
    heroContentVerticalAlignment:
      parsedSettings.heroContentVerticalAlignment === "top"
      || parsedSettings.heroContentVerticalAlignment === "bottom"
        ? parsedSettings.heroContentVerticalAlignment
        : "middle",
    heroHeadlineScrollSlowdown: normalizeWebsiteHeroScrollSlowdown(parsedSettings.heroHeadlineScrollSlowdown, defaults.heroHeadlineScrollSlowdown),
    heroHeadlineScrollSpeed: normalizeWebsiteHeroScrollSpeed(parsedSettings.heroHeadlineScrollSpeed, defaults.heroHeadlineScrollSpeed),
    heroOverlayTone: parsedSettings.heroOverlayTone === "light" ? "light" : "dark",
    navigationLabels: {
      ...defaults.navigationLabels,
      ...parsedSettings.navigationLabels,
      gear:
        !parsedSettings.navigationLabels?.gear || parsedSettings.navigationLabels.gear === "Gear"
          ? defaults.navigationLabels.gear
          : parsedSettings.navigationLabels.gear,
    },
    navigationPlacement: normalizeWebsiteNavigationPlacement(parsedSettings.navigationPlacement),
    headlineAlignment: normalizeWebsiteHeadlineAlignment(parsedSettings.headlineAlignment),
    headlineSize: normalizeWebsiteSectionHeadlineSizes(parsedSettings.headlineSize, DEFAULT_WEBSITE_SECTION_ORDER),
    homeBlockOrder: normalizeWebsiteHomeBlockOrder(
      parsedSettings.homeBlockOrder,
      customBlocks,
      parsedSettings.homeSectionOrder ?? defaults.homeSectionOrder,
    ),
    hidePhotoNavigationButtons:
      typeof parsedSettings.hidePhotoNavigationButtons === "boolean"
        ? parsedSettings.hidePhotoNavigationButtons
        : defaults.hidePhotoNavigationButtons,
    hideWebsitePhotoFileNames:
      typeof parsedSettings.hideWebsitePhotoFileNames === "boolean"
        ? parsedSettings.hideWebsitePhotoFileNames
        : defaults.hideWebsitePhotoFileNames,
    roomArtworkSize: normalizeWebsiteRoomArtworkSize(parsedSettings.roomArtworkSize),
    roomFrameStyle: normalizeWebsiteRoomFrameStyle(parsedSettings.roomFrameStyle),
    roomScene: normalizeWebsiteRoomScene(parsedSettings.roomScene),
    signatureRailSide: normalizeWebsiteSignatureRailSide(parsedSettings.signatureRailSide),
    signatureRailTheme: normalizeWebsiteSignatureRailTheme(parsedSettings.signatureRailTheme),
    signatureRailWidth: normalizeWebsiteSignatureRailWidth(parsedSettings.signatureRailWidth),
    pageOrder: normalizeWebsitePageOrder(parsedSettings.pageOrder),
    portfolioGridDisplayMode:
      parsedSettings.portfolioGridDisplayMode ?? parsedSettings.workDisplayMode ?? defaults.portfolioGridDisplayMode,
    preventImageRightClick:
      typeof parsedSettings.preventImageRightClick === "boolean"
        ? parsedSettings.preventImageRightClick
        : defaults.preventImageRightClick,
    sectionOrder: normalizeWebsiteSectionOrder(parsedSettings.sectionOrder),
    scrollStackCardHeight: normalizeScrollStackCardHeight(
      parsedSettings.scrollStackCardHeight,
      defaults.scrollStackCardHeight,
    ),
    siteBackgroundImageBrightness: normalizeWebsiteBackgroundBrightness(
      parsedSettings.siteBackgroundImageBrightness,
      defaults.siteBackgroundImageBrightness,
    ),
    siteBackgroundImageLibrary: normalizeWebsiteBackgroundImageLibrary(
      parsedSettings.siteBackgroundImageLibrary,
      parsedSettings.siteBackgroundImageUrl ?? defaults.siteBackgroundImageUrl,
    ),
    siteBackgroundImageScreenBack: normalizeWebsiteBackgroundScreenBack(
      parsedSettings.siteBackgroundImageScreenBack,
      defaults.siteBackgroundImageScreenBack,
    ),
    siteFontSize: normalizeWebsiteFontSize(parsedSettings.siteFontSize, defaults.siteFontSize),
    showHeroEyebrow:
      typeof parsedSettings.heroEyebrow === "string"
      && ["selected story", "selected work"].includes(parsedSettings.heroEyebrow.trim().toLowerCase())
        ? false
        : parsedSettings.showHeroEyebrow ?? defaults.showHeroEyebrow,
    showSectionBodies: {
      ...defaults.showSectionBodies,
      ...parsedSettings.showSectionBodies,
    },
    showSectionHeadings: {
      ...defaults.showSectionHeadings,
      ...parsedSettings.showSectionHeadings,
      ...(typeof (parsedSettings as Partial<WebsiteBuilderSettings> & { showFeaturedWorkHeadline?: boolean }).showFeaturedWorkHeadline === "boolean"
        ? {
            "home:featuredPortfolio": (parsedSettings as Partial<WebsiteBuilderSettings> & { showFeaturedWorkHeadline?: boolean })
              .showFeaturedWorkHeadline,
          }
        : {}),
    },
    storyAccordion: normalizeWebsiteStoryAccordion(parsedSettings.storyAccordion ?? defaults.storyAccordion),
    tripEntries: Array.isArray(parsedSettings.tripEntries) ? parsedSettings.tripEntries : defaults.tripEntries,
    tripSecureShareUrls: parsedSettings.tripSecureShareUrls && typeof parsedSettings.tripSecureShareUrls === "object"
      ? Object.fromEntries(Object.entries(parsedSettings.tripSecureShareUrls).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].startsWith("/s/"),
        ))
      : defaults.tripSecureShareUrls,
  } satisfies WebsiteBuilderSettings
}

type WebsitePreviewTheme = {
  accentClass: string
  borderClass: string
  cardClass: string
  ctaClass: string
  eyebrowClass: string
  headerClass: string
  headlineClass: string
  heroImageClass: string
  heroLayoutClass: string
  heroOverlayClass: string
  logoClass: string
  mutedClass: string
  pageClass: string
  secondaryButtonClass: string
}

const defaultPreviewTheme: WebsitePreviewTheme = {
  accentClass: "text-[#b9842d]",
  borderClass: "border-white/12",
  cardClass: "bg-white/[0.04] text-inherit",
  ctaClass: "bg-[#d8a84f] text-[#171814]",
  eyebrowClass: "text-[#b9842d]",
  headerClass: "bg-[#070806]/88",
  headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-6xl",
  heroImageClass: "aspect-[4/3]",
  heroLayoutClass: "lg:grid-cols-[0.95fr_1.05fr]",
  heroOverlayClass: "bg-gradient-to-t from-black/45 via-transparent to-transparent",
  logoClass: "bg-[#d8a84f] text-[#171814]",
  mutedClass: "text-white/62",
  pageClass: "bg-[#070806] text-white",
  secondaryButtonClass: "border-white/12",
}

const websitePreviewThemes: Partial<Record<WebsiteTemplate, WebsitePreviewTheme>> = {
  "adventure-map": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d9c8a9]",
    cardClass: "bg-[#fff9ed] text-[#1f261f]",
    ctaClass: "bg-[#d87934] text-white",
    eyebrowClass: "text-[#d87934]",
    headerClass: "bg-[#f4efe2]/92",
    headlineClass: "font-mono text-4xl font-bold uppercase leading-[1.02] md:text-6xl",
    heroLayoutClass: "lg:grid-cols-[0.7fr_1.3fr]",
    logoClass: "bg-[#d87934] text-white",
    mutedClass: "text-[#66705a]",
    pageClass: "bg-[#f4efe2] text-[#1f261f]",
    secondaryButtonClass: "border-[#d9c8a9]",
  },
  "article-first": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ded4c5]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#0f5f73] text-white",
    eyebrowClass: "text-[#0f5f73]",
    headerClass: "bg-[#f8f5ef]/92",
    headlineClass: "font-serif text-4xl font-semibold leading-[1.02] md:text-7xl",
    logoClass: "bg-[#0f5f73] text-white",
    mutedClass: "text-[#6f675c]",
    pageClass: "bg-[#f8f5ef] text-[#171814]",
    secondaryButtonClass: "border-[#ded4c5]",
  },
  "about-first": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d8c6ad]",
    cardClass: "bg-[#fffaf3] text-[#27211b]",
    ctaClass: "bg-[#a87844] text-white",
    eyebrowClass: "text-[#a87844]",
    headerClass: "bg-[#f2e8da]/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.05] md:text-6xl",
    heroLayoutClass: "lg:grid-cols-[0.78fr_1.22fr]",
    logoClass: "bg-[#a87844] text-white",
    mutedClass: "text-[#725f4c]",
    pageClass: "bg-[#f2e8da] text-[#27211b]",
    secondaryButtonClass: "border-[#d8c6ad]",
  },
  "gallery-wall": {
    ...defaultPreviewTheme,
    borderClass: "border-white/20",
    cardClass: "bg-black/10 text-white",
    ctaClass: "bg-white text-[#303333]",
    eyebrowClass: "text-white/80",
    headerClass: "bg-[#777a7a]/92",
    headlineClass: "text-4xl font-light leading-tight md:text-5xl",
    logoClass: "bg-white text-[#303333]",
    mutedClass: "text-white/72",
    pageClass: "bg-[#9a9d9d] text-white",
    secondaryButtonClass: "border-white/30",
  },
  "gallery-room": {
    ...defaultPreviewTheme,
    borderClass: "border-white/15",
    cardClass: "bg-[#181c17] text-white",
    ctaClass: "bg-[#d8a84f] text-[#171814]",
    eyebrowClass: "text-[#d8a84f]",
    headerClass: "bg-[#0e130f]/94",
    headlineClass: "font-serif text-4xl font-medium leading-tight md:text-6xl",
    logoClass: "bg-[#d8a84f] text-[#171814]",
    mutedClass: "text-white/62",
    pageClass: "bg-[#11140f] text-white",
    secondaryButtonClass: "border-white/20",
  },
  "bold-color": {
    ...defaultPreviewTheme,
    borderClass: "border-white/25",
    cardClass: "bg-white text-[#1436d8]",
    ctaClass: "bg-[#ffcf33] text-[#111]",
    eyebrowClass: "text-[#ffcf33]",
    headerClass: "bg-[#1436d8]/92",
    headlineClass: "font-sans text-5xl font-black uppercase leading-[0.92] md:text-7xl",
    logoClass: "bg-[#ffcf33] text-[#111]",
    mutedClass: "text-white/82",
    pageClass: "bg-[#1436d8] text-white",
    secondaryButtonClass: "border-white/35",
  },
  "botanical-soft": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ccd8bd]",
    cardClass: "bg-[#fbfbf3] text-[#25301f]",
    ctaClass: "bg-[#6d8f61] text-white",
    eyebrowClass: "text-[#6d8f61]",
    headerClass: "bg-[#eef2e4]/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.08] md:text-6xl",
    logoClass: "bg-[#6d8f61] text-white",
    mutedClass: "text-[#66705c]",
    pageClass: "bg-[#eef2e4] text-[#25301f]",
    secondaryButtonClass: "border-[#ccd8bd]",
  },
  "client-proofs": {
    ...defaultPreviewTheme,
    borderClass: "border-[#dedede]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#171814] text-white",
    eyebrowClass: "text-[#555]",
    headerClass: "bg-white/92",
    headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-5xl",
    heroLayoutClass: "lg:grid-cols-[1fr_1fr]",
    logoClass: "bg-[#171814] text-white",
    mutedClass: "text-[#666]",
    pageClass: "bg-white text-[#171814]",
    secondaryButtonClass: "border-[#dedede]",
  },
  "clean-grid": {
    ...defaultPreviewTheme,
    borderClass: "border-[#dedede]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#171814] text-white",
    eyebrowClass: "text-[#555]",
    headerClass: "bg-white/92",
    headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-5xl",
    heroLayoutClass: "lg:grid-cols-[1fr_1fr]",
    logoClass: "bg-[#171814] text-white",
    mutedClass: "text-[#666]",
    pageClass: "bg-white text-[#171814]",
    secondaryButtonClass: "border-[#dedede]",
  },
  "coastal-clean": {
    ...defaultPreviewTheme,
    borderClass: "border-[#cce5ee]",
    cardClass: "bg-white text-[#14303f]",
    ctaClass: "bg-[#4795bd] text-white",
    eyebrowClass: "text-[#4795bd]",
    headerClass: "bg-[#edf7fb]/92",
    headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-6xl",
    heroImageClass: "aspect-[21/9] lg:aspect-[16/9]",
    logoClass: "bg-[#4795bd] text-white",
    mutedClass: "text-[#5d7884]",
    pageClass: "bg-[#edf7fb] text-[#14303f]",
    secondaryButtonClass: "border-[#cce5ee]",
  },
  "cinematic-home": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d8a84f]/25",
    cardClass: "bg-[#161814] text-white",
    ctaClass: "bg-[#d8a84f] text-[#171814]",
    eyebrowClass: "text-[#d8a84f]",
    headerClass: "bg-[#070806]/88",
    headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-6xl",
    heroImageClass: "aspect-[16/10]",
    logoClass: "bg-[#d8a84f] text-[#171814]",
    mutedClass: "text-white/62",
    pageClass: "bg-[#070806] text-white",
    secondaryButtonClass: "border-[#d8a84f]/25",
  },
  "cinematic-chapters": {
    ...defaultPreviewTheme,
    accentClass: "text-[#b88945]",
    borderClass: "border-white/16",
    cardClass: "bg-[#111] text-[#f3f0e9]",
    ctaClass: "bg-[#b88945] text-black",
    eyebrowClass: "text-[#b88945]",
    headerClass: "bg-[#080808]/94",
    headlineClass: "font-serif text-5xl font-normal leading-[0.96] md:text-7xl",
    logoClass: "bg-[#b88945] text-black",
    mutedClass: "text-white/62",
    pageClass: "bg-[#080808] text-[#f3f0e9]",
    secondaryButtonClass: "border-white/20",
  },
  "creator-studio": {
    ...defaultPreviewTheme,
    borderClass: "border-[#e4d1b2]",
    cardClass: "bg-[#fffaf0] text-[#211b13]",
    ctaClass: "bg-[#211b13] text-white",
    eyebrowClass: "text-[#a1702e]",
    headerClass: "bg-[#f7f1e4]/92",
    headlineClass: "font-sans text-4xl font-bold leading-tight md:text-6xl",
    heroLayoutClass: "lg:grid-cols-[0.76fr_1.24fr]",
    logoClass: "bg-[#d8a84f] text-[#211b13]",
    mutedClass: "text-[#776955]",
    pageClass: "bg-[#f7f1e4] text-[#211b13]",
    secondaryButtonClass: "border-[#e4d1b2]",
  },
  darkroom: {
    ...defaultPreviewTheme,
    borderClass: "border-[#bf8a35]/30",
    cardClass: "bg-[#181410] text-white",
    ctaClass: "bg-[#bf8a35] text-[#111]",
    eyebrowClass: "text-[#bf8a35]",
    headerClass: "bg-black/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.03] md:text-6xl",
    logoClass: "bg-[#bf8a35] text-[#111]",
    mutedClass: "text-white/60",
    pageClass: "bg-black text-white",
    secondaryButtonClass: "border-[#bf8a35]/30",
  },
  "editorial-magazine": {
    ...defaultPreviewTheme,
    borderClass: "border-[#e7d6c5]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#c75f3c] text-white",
    eyebrowClass: "text-[#c75f3c]",
    headerClass: "bg-[#fbf7ef]/92",
    headlineClass: "font-serif text-5xl font-semibold leading-[0.98] md:text-7xl",
    logoClass: "bg-[#c75f3c] text-white",
    mutedClass: "text-[#71685d]",
    pageClass: "bg-[#fbf7ef] text-[#171814]",
    secondaryButtonClass: "border-[#e7d6c5]",
  },
  "editorial-story": {
    ...defaultPreviewTheme,
    accentClass: "text-[#9d442f]",
    borderClass: "border-black/14",
    cardClass: "bg-white/50 text-[#181817]",
    ctaClass: "bg-[#9d442f] text-white",
    eyebrowClass: "text-[#9d442f]",
    headerClass: "bg-[#f2efea]/92",
    headlineClass: "font-serif text-5xl font-normal leading-[0.94] md:text-8xl",
    logoClass: "bg-[#9d442f] text-white",
    mutedClass: "text-black/62",
    pageClass: "bg-[#f2efea] text-[#181817]",
    secondaryButtonClass: "border-black/18",
  },
  "fashion-panel": {
    ...defaultPreviewTheme,
    borderClass: "border-[#dfcdbf]",
    cardClass: "bg-[#fffaf6] text-[#17110d]",
    ctaClass: "bg-[#17110d] text-white",
    eyebrowClass: "text-[#a0723f]",
    headerClass: "bg-[#f4eee7]/92",
    headlineClass: "font-serif text-5xl font-semibold leading-[0.96] md:text-7xl",
    heroLayoutClass: "lg:grid-cols-[0.82fr_1.18fr]",
    logoClass: "bg-[#17110d] text-white",
    mutedClass: "text-[#7a6a60]",
    pageClass: "bg-[#f4eee7] text-[#17110d]",
    secondaryButtonClass: "border-[#dfcdbf]",
  },
  "fine-art-index": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ded9cf]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#282828] text-white",
    eyebrowClass: "text-[#777]",
    headerClass: "bg-[#faf8f3]/92",
    headlineClass: "font-serif text-4xl font-normal leading-[1.08] md:text-6xl",
    logoClass: "bg-[#282828] text-white",
    mutedClass: "text-[#6d6a63]",
    pageClass: "bg-[#faf8f3] text-[#171814]",
    secondaryButtonClass: "border-[#ded9cf]",
  },
  "gallery-luxe": {
    ...defaultPreviewTheme,
    borderClass: "border-[#caa46a]/35",
    cardClass: "bg-[#241c16] text-[#f7ead8]",
    ctaClass: "bg-[#caa46a] text-[#17130f]",
    eyebrowClass: "text-[#caa46a]",
    headerClass: "bg-[#17130f]/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.04] md:text-6xl",
    logoClass: "bg-[#caa46a] text-[#17130f]",
    mutedClass: "text-[#f7ead8]/68",
    pageClass: "bg-[#17130f] text-[#f7ead8]",
    secondaryButtonClass: "border-[#caa46a]/35",
  },
  "gear-notebook": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d8c8ab]",
    cardClass: "bg-[#fff8e9] text-[#25211b]",
    ctaClass: "bg-[#2d6e63] text-white",
    eyebrowClass: "text-[#2d6e63]",
    headerClass: "bg-[#f3ead9]/92",
    headlineClass: "font-mono text-3xl font-bold uppercase leading-tight md:text-5xl",
    logoClass: "bg-[#2d6e63] text-white",
    mutedClass: "text-[#6f6552]",
    pageClass: "bg-[#f3ead9] text-[#25211b]",
    secondaryButtonClass: "border-[#d8c8ab]",
  },
  "landing-portfolios": {
    ...defaultPreviewTheme,
    borderClass: "border-[#e3d5bd]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#171814] text-white",
    eyebrowClass: "text-[#9a6e2c]",
    headerClass: "bg-[#f9f6ef]/92",
    headlineClass: "font-sans text-4xl font-bold leading-tight md:text-6xl",
    logoClass: "bg-[#d8a84f] text-[#171814]",
    mutedClass: "text-[#736b60]",
    pageClass: "bg-[#f9f6ef] text-[#171814]",
    secondaryButtonClass: "border-[#e3d5bd]",
  },
  "minimal-white": {
    ...defaultPreviewTheme,
    borderClass: "border-[#e5e5e5]",
    cardClass: "bg-white text-[#161616]",
    ctaClass: "bg-[#161616] text-white",
    eyebrowClass: "text-[#777]",
    headerClass: "bg-white/92",
    headlineClass: "font-sans text-3xl font-medium leading-tight md:text-5xl",
    logoClass: "bg-[#161616] text-white",
    mutedClass: "text-[#666]",
    pageClass: "bg-white text-[#161616]",
    secondaryButtonClass: "border-[#e5e5e5]",
  },
  "monochrome-zine": {
    ...defaultPreviewTheme,
    borderClass: "border-white/18",
    cardClass: "bg-white text-[#111]",
    ctaClass: "bg-white text-[#111]",
    eyebrowClass: "text-white/78",
    headerClass: "bg-[#111]/92",
    headlineClass: "font-mono text-4xl font-black uppercase leading-[0.96] md:text-6xl",
    logoClass: "bg-white text-[#111]",
    mutedClass: "text-white/62",
    pageClass: "bg-[#111] text-white",
    secondaryButtonClass: "border-white/25",
  },
  "museum-wall": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ded4c5]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#8c785c] text-white",
    eyebrowClass: "text-[#8c785c]",
    headerClass: "bg-[#f8f4ec]/92",
    headlineClass: "font-serif text-4xl font-normal leading-[1.08] md:text-6xl",
    logoClass: "bg-[#8c785c] text-white",
    mutedClass: "text-[#70675b]",
    pageClass: "bg-[#f8f4ec] text-[#171814]",
    secondaryButtonClass: "border-[#ded4c5]",
  },
  "museum-index": {
    ...defaultPreviewTheme,
    accentClass: "text-[#7d2f29]",
    borderClass: "border-black/14",
    cardClass: "bg-transparent text-[#161616]",
    ctaClass: "bg-[#7d2f29] text-white",
    eyebrowClass: "text-[#7d2f29]",
    headerClass: "bg-[#f7f4ee]/94",
    headlineClass: "font-serif text-5xl font-normal leading-[0.9] md:text-8xl",
    logoClass: "bg-[#161616] text-white",
    mutedClass: "text-black/58",
    pageClass: "bg-[#f7f4ee] text-[#161616]",
    secondaryButtonClass: "border-black/18",
  },
  "quiet-portfolio-index": {
    ...defaultPreviewTheme,
    accentClass: "text-[#5b665d]",
    borderClass: "border-[#d9d7cf]",
    cardClass: "bg-transparent text-[#20231f]",
    ctaClass: "bg-[#20231f] text-white",
    eyebrowClass: "text-[#5b665d]",
    headerClass: "bg-[#f7f5ef]/94",
    headlineClass: "font-serif text-4xl font-normal leading-[1.04] md:text-6xl",
    logoClass: "bg-[#5b665d] text-white",
    mutedClass: "text-[#686d68]",
    pageClass: "bg-[#f7f5ef] text-[#20231f]",
    secondaryButtonClass: "border-[#c9cbc5]",
  },
  "mosaic-board": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ddd1bf]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#d8a84f] text-[#171814]",
    eyebrowClass: "text-[#a77425]",
    headerClass: "bg-[#f4f0e8]/92",
    headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-6xl",
    logoClass: "bg-[#d8a84f] text-[#171814]",
    mutedClass: "text-[#716a60]",
    pageClass: "bg-[#f4f0e8] text-[#171814]",
    secondaryButtonClass: "border-[#ddd1bf]",
  },
  "panorama-scroll": {
    ...defaultPreviewTheme,
    borderClass: "border-[#c8d8de]",
    cardClass: "bg-white text-[#1d2e35]",
    ctaClass: "bg-[#5c7e92] text-white",
    eyebrowClass: "text-[#5c7e92]",
    headerClass: "bg-[#eef3f4]/92",
    headlineClass: "font-sans text-4xl font-semibold leading-tight md:text-6xl",
    heroImageClass: "aspect-[21/9] lg:aspect-[21/9]",
    heroLayoutClass: "lg:grid-cols-1",
    logoClass: "bg-[#5c7e92] text-white",
    mutedClass: "text-[#607580]",
    pageClass: "bg-[#eef3f4] text-[#1d2e35]",
    secondaryButtonClass: "border-[#c8d8de]",
  },
  "portrait-card": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d9c4b7]",
    cardClass: "bg-[#fffaf6] text-[#211713]",
    ctaClass: "bg-[#211713] text-white",
    eyebrowClass: "text-[#a87855]",
    headerClass: "bg-[#efe2d7]/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.04] md:text-6xl",
    heroLayoutClass: "lg:grid-cols-[0.72fr_1.28fr]",
    logoClass: "bg-[#211713] text-white",
    mutedClass: "text-[#7b6255]",
    pageClass: "bg-[#efe2d7] text-[#211713]",
    secondaryButtonClass: "border-[#d9c4b7]",
  },
  "portfolio-index": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ddd4c8]",
    cardClass: "bg-white text-[#171814]",
    ctaClass: "bg-[#171814] text-white",
    eyebrowClass: "text-[#987233]",
    headerClass: "bg-[#f7f4ee]/92",
    headlineClass: "font-sans text-3xl font-semibold leading-tight md:text-5xl",
    heroLayoutClass: "lg:grid-cols-[0.68fr_1.32fr]",
    logoClass: "bg-[#171814] text-white",
    mutedClass: "text-[#6d675e]",
    pageClass: "bg-[#f7f4ee] text-[#171814]",
    secondaryButtonClass: "border-[#ddd4c8]",
  },
  "social-hub": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d9defc]",
    cardClass: "bg-white text-[#11152f]",
    ctaClass: "bg-[#5377ff] text-white",
    eyebrowClass: "text-[#5377ff]",
    headerClass: "bg-[#f2f4ff]/92",
    headlineClass: "font-sans text-4xl font-bold leading-tight md:text-6xl",
    logoClass: "bg-[#5377ff] text-white",
    mutedClass: "text-[#636b8d]",
    pageClass: "bg-[#f2f4ff] text-[#11152f]",
    secondaryButtonClass: "border-[#d9defc]",
  },
  "split-hero": {
    ...defaultPreviewTheme,
    borderClass: "border-[#ded2c0]",
    cardClass: "bg-white text-[#191715]",
    ctaClass: "bg-[#b4864e] text-white",
    eyebrowClass: "text-[#b4864e]",
    headerClass: "bg-[#f3eee6]/92",
    headlineClass: "font-sans text-4xl font-bold leading-tight md:text-6xl",
    heroLayoutClass: "lg:grid-cols-[0.85fr_1.15fr]",
    logoClass: "bg-[#b4864e] text-white",
    mutedClass: "text-[#6f675d]",
    pageClass: "bg-[#f3eee6] text-[#191715]",
    secondaryButtonClass: "border-[#ded2c0]",
  },
  "studio-card": {
    ...defaultPreviewTheme,
    borderClass: "border-[#e0d3bd]",
    cardClass: "bg-white text-[#161713]",
    ctaClass: "bg-[#161713] text-white",
    eyebrowClass: "text-[#a97827]",
    headerClass: "bg-[#f7f2ea]/92",
    headlineClass: "font-sans text-4xl font-bold leading-tight md:text-5xl",
    heroLayoutClass: "lg:grid-cols-[0.9fr_1.1fr]",
    logoClass: "bg-[#d8a84f] text-[#161713]",
    mutedClass: "text-[#736a5d]",
    pageClass: "bg-[#f7f2ea] text-[#161713]",
    secondaryButtonClass: "border-[#e0d3bd]",
  },
  "story-journal": {
    ...defaultPreviewTheme,
    borderClass: "border-[#dec9b1]",
    cardClass: "bg-[#fff8ed] text-[#211a14]",
    ctaClass: "bg-[#9b6a45] text-white",
    eyebrowClass: "text-[#9b6a45]",
    headerClass: "bg-[#f5eadc]/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.05] md:text-6xl",
    logoClass: "bg-[#9b6a45] text-white",
    mutedClass: "text-[#786554]",
    pageClass: "bg-[#f5eadc] text-[#211a14]",
    secondaryButtonClass: "border-[#dec9b1]",
  },
  "street-poster": {
    ...defaultPreviewTheme,
    borderClass: "border-white/18",
    cardClass: "bg-white text-[#111]",
    ctaClass: "bg-[#f2d15a] text-[#111]",
    eyebrowClass: "text-[#f2d15a]",
    headerClass: "bg-[#111]/92",
    headlineClass: "font-sans text-5xl font-black uppercase leading-[0.9] md:text-7xl",
    logoClass: "bg-[#f2d15a] text-[#111]",
    mutedClass: "text-white/66",
    pageClass: "bg-[#111] text-white",
    secondaryButtonClass: "border-white/25",
  },
  "travel-atlas": {
    ...defaultPreviewTheme,
    borderClass: "border-[#d8c8ae]",
    cardClass: "bg-[#fff9ed] text-[#1d251e]",
    ctaClass: "bg-[#d87934] text-white",
    eyebrowClass: "text-[#d87934]",
    headerClass: "bg-[#efe8da]/92",
    headlineClass: "font-mono text-4xl font-bold uppercase leading-[1.02] md:text-6xl",
    heroLayoutClass: "lg:grid-cols-[0.72fr_1.28fr]",
    logoClass: "bg-[#d87934] text-white",
    mutedClass: "text-[#686e5e]",
    pageClass: "bg-[#efe8da] text-[#1d251e]",
    secondaryButtonClass: "border-[#d8c8ae]",
  },
  "wedding-air": {
    ...defaultPreviewTheme,
    borderClass: "border-[#f0d8d2]",
    cardClass: "bg-white text-[#2b2020]",
    ctaClass: "bg-[#b77b73] text-white",
    eyebrowClass: "text-[#b77b73]",
    headerClass: "bg-[#fff7f4]/92",
    headlineClass: "font-serif text-4xl font-medium leading-[1.05] md:text-6xl",
    logoClass: "bg-[#b77b73] text-white",
    mutedClass: "text-[#7f6864]",
    pageClass: "bg-[#fff7f4] text-[#2b2020]",
    secondaryButtonClass: "border-[#f0d8d2]",
  },
}

function currentWebsiteQuery() {
  if (typeof window === "undefined") return ""
  const websiteId = new URLSearchParams(window.location.search).get("websiteId")
  return websiteId ? `?websiteId=${encodeURIComponent(websiteId)}` : ""
}

export function WebsiteDraftPreview({
  initialGalleries,
  initialSettings,
  mode = "preview",
  publicUrl,
}: WebsiteDraftPreviewProps = {}) {
  const seedGalleries = useMemo(
    () => (initialGalleries ?? migratedGalleries as PortfolioGallery[]).filter(isPublicPortfolioGallery),
    [initialGalleries],
  )
  const [galleries, setGalleries] = useState(seedGalleries)
  const [settings, setSettings] = useState<WebsiteBuilderSettings>(() => {
    const defaults = createDefaultWebsiteSettings(seedGalleries)

    return mode === "published"
      ? mergeWebsitePreviewSettings(defaults, (initialSettings ?? {}) as Partial<WebsiteBuilderSettings>)
      : defaults
  })
  const [hasDraft, setHasDraft] = useState(mode === "published")
  const [isDraftLoading, setIsDraftLoading] = useState(mode === "preview")
  const [draftLoadError, setDraftLoadError] = useState("")
  const [activePage, setActivePage] = useState<WebsitePreviewPageKey>("home")
  const [selectedArticleId, setSelectedArticleId] = useState("")
  const [previewGallery, setPreviewGallery] = useState<PortfolioGallery | null>(null)
  const [publishStatus, setPublishStatus] = useState<"idle" | "publishing" | "published" | "error">("idle")
  const [publishMessage, setPublishMessage] = useState("")
  const [publishedUrl, setPublishedUrl] = useState(publicUrl ?? "")
  const [liveSiteOpenStatus, setLiveSiteOpenStatus] = useState<"idle" | "opened">("idle")
  const publishInFlightRef = useRef<Promise<void> | null>(null)
  const [failedHeroVideoUrl, setFailedHeroVideoUrl] = useState("")
  const [failedAboutVideoUrl, setFailedAboutVideoUrl] = useState("")

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = "manual"
    window.scrollTo(0, 0)

    return () => {
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [])

  useEffect(() => {
    let isActive = true

    if (mode === "published") {
      const nextSettings = mergeWebsitePreviewSettings(
        createDefaultWebsiteSettings(seedGalleries),
        (initialSettings ?? {}) as Partial<WebsiteBuilderSettings>,
      )
      queueMicrotask(() => {
        if (!isActive) return
        setGalleries(seedGalleries)
        setSettings(nextSettings)
        setHasDraft(true)
        setIsDraftLoading(false)
      })
      return () => {
        isActive = false
      }
    }

    setIsDraftLoading(true)
    setDraftLoadError("")
    void Promise.all([
      fetch("/api/portfolio/galleries", { cache: "no-store", credentials: "same-origin" }),
      fetch(`/api/website/draft${currentWebsiteQuery()}`, { cache: "no-store", credentials: "same-origin" }),
    ])
      .then(async ([galleriesResponse, websiteResponse]) => {
        if (!galleriesResponse.ok || !websiteResponse.ok) throw new Error("Could not load website preview")
        const galleriesPayload = await galleriesResponse.json() as { galleries?: PortfolioGallery[] }
        const websitePayload = await websiteResponse.json() as { settings?: Partial<WebsiteBuilderSettings> | null }
        if (!isActive) return

        const nextGalleries = Array.isArray(galleriesPayload.galleries)
          ? galleriesPayload.galleries.filter(isPublicPortfolioGallery)
          : []
        const defaults = createDefaultWebsiteSettings(nextGalleries)
        const nextSettings = websitePayload.settings
          ? mergeWebsitePreviewSettings(defaults, websitePayload.settings)
          : defaults

        setGalleries(nextGalleries)
        setSettings(nextSettings)
        setHasDraft(Boolean(websitePayload.settings))
        setIsDraftLoading(false)
      })
      .catch(() => {
        if (!isActive) return
        setHasDraft(false)
        setDraftLoadError("PhotoView could not load your saved website preview. Return to the builder and try Preview again.")
        setIsDraftLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [initialSettings, mode, seedGalleries])

  function publishWebsite() {
    if (publishInFlightRef.current) return publishInFlightRef.current

    const operation = performWebsitePublish()
    const trackedOperation = operation.finally(() => {
      if (publishInFlightRef.current === trackedOperation) publishInFlightRef.current = null
    })
    publishInFlightRef.current = trackedOperation
    return trackedOperation
  }

  async function performWebsitePublish() {
    setPublishStatus("publishing")
    setPublishMessage("")

    try {
      const response = await fetch(`/api/website/publish${currentWebsiteQuery()}`, {
        credentials: "same-origin",
        method: "POST",
      })
      const payload = await response.json() as { adjustments?: string[]; error?: string; issues?: string[]; publishedAt?: string; url?: string }
      if (!response.ok || !payload.url) {
        const details = Array.isArray(payload.issues) ? payload.issues.join(" ") : ""
        throw new Error([payload.error || "Could not publish website", details].filter(Boolean).join(" "))
      }
      setPublishedUrl(payload.url)
      setPublishStatus("published")
      void trackHeyCatchProductEvent(
        "website_published",
        {
          adjustment_count: payload.adjustments?.length ?? 0,
          publication_result: payload.adjustments?.length ? "published_with_adjustments" : "published",
        },
        payload.publishedAt ?? payload.url,
      )
      setPublishMessage(
        payload.adjustments?.length
          ? `Published. These items still need setup and were left off the live site: ${payload.adjustments.join(", ")}. Complete them and publish again whenever you are ready.`
          : "Published successfully. You can keep editing and publish again at any time.",
      )
    } catch (error) {
      setPublishStatus("error")
      setPublishMessage(error instanceof Error ? error.message : "Could not publish website")
    }
  }

  useEffect(() => {
    const syncPageFromHash = () => {
      const hash = window.location.hash
      setActivePage(getWebsitePageFromHash(hash))
      setSelectedArticleId(getArticleIdFromHash(hash))
    }
    syncPageFromHash()
    window.addEventListener("hashchange", syncPageFromHash)
    return () => window.removeEventListener("hashchange", syncPageFromHash)
  }, [])

  const orderedGalleries = useMemo(
    () => orderWebsitePortfolios(galleries, settings.portfolioOrder),
    [galleries, settings.portfolioOrder],
  )
  const featuredGalleries = useMemo(() => {
    const selected = settings.featuredGalleryIds
      .map((galleryId) => galleries.find((gallery) => gallery.id === galleryId))
      .filter(Boolean) as PortfolioGallery[]

    return orderWebsitePortfolios(selected.length > 0 ? selected : galleries, settings.portfolioOrder)
  }, [galleries, settings.featuredGalleryIds, settings.portfolioOrder])
  const completedGearCategories = useMemo(
    () => getCompletedWebsiteGearCategories(settings.gearCategories),
    [settings.gearCategories],
  )
  const visibleArticleEntries = settings.articleEntries.filter((entry) => entry.visible)
  const selectedArticle = visibleArticleEntries.find((entry) => entry.id === selectedArticleId)

  const selectedGallery = galleries.find((gallery) => gallery.id === settings.selectedGalleryId) ?? galleries[0]
  const filmStripGallery = galleries.find((gallery) => gallery.id === settings.filmStripGalleryId) ?? galleries[0]
  const filmStripPhotos = getWebsiteGalleryPhotoItems(filmStripGallery, settings.hideWebsitePhotoFileNames)
  const heroGallery = galleries.find((gallery) => gallery.id === settings.heroGalleryId) ?? featuredGalleries[0] ?? galleries[0]
  const workGalleries =
    settings.workSourceMode === "all"
      ? orderedGalleries
      : settings.workSourceMode === "single"
        ? selectedGallery
          ? [selectedGallery]
          : galleries.slice(0, 1)
        : featuredGalleries
  const visibleWorkGalleries = settings.featuredPortfolioLimit > 0
    ? workGalleries.slice(0, settings.featuredPortfolioLimit)
    : workGalleries
  const orderedPortfolioGridGalleries = useMemo(
    () => orderWebsitePortfolios(galleries, settings.portfolioGridOrder),
    [galleries, settings.portfolioGridOrder],
  )
  const selectedPortfolioGridGallery = galleries.find(
    (gallery) => gallery.id === settings.portfolioGridSelectedGalleryId,
  ) ?? galleries[0]
  const chosenPortfolioGridGalleries = orderWebsitePortfolios(
    settings.portfolioGridGalleryIds
      .map((galleryId) => galleries.find((gallery) => gallery.id === galleryId))
      .filter(Boolean) as PortfolioGallery[],
    settings.portfolioGridOrder,
  )
  const portfolioGridGalleries = settings.portfolioGridSourceMode === "all"
    ? orderedPortfolioGridGalleries
    : settings.portfolioGridSourceMode === "single"
      ? selectedPortfolioGridGallery ? [selectedPortfolioGridGallery] : []
      : settings.portfolioGridSourceMode === "gallery"
        ? orderedPortfolioGridGalleries.filter((gallery) => gallery.portfolioGroupId === settings.portfolioGridSelectedGroupId)
      : chosenPortfolioGridGalleries
  const selectedPortfolioPhotos = getWebsiteGalleryPhotoItems(selectedGallery, settings.hideWebsitePhotoFileNames)
  const primaryWorkImage =
    settings.workSourceMode === "single"
      ? selectedPortfolioPhotos[0]
      : workGalleries[0]
        ? {
            displayLabel: "",
            height: null,
            id: workGalleries[0].id,
            source: workGalleries[0].cover,
            title: workGalleries[0].name,
            width: null,
          }
        : galleries[0]
          ? {
              displayLabel: "",
              height: null,
              id: galleries[0].id,
              source: galleries[0].cover,
              title: galleries[0].name,
              width: null,
            }
          : undefined
  const primaryWorkGallery = settings.workSourceMode === "single"
    ? selectedGallery ?? galleries[0]
    : workGalleries[0] ?? galleries[0]
  const primaryWorkHref = primaryWorkGallery
    ? publicGalleryPath(primaryWorkGallery.id, primaryWorkGallery.workspaceSlug)
    : "/portfolio"
  const primaryWorkPhotoHref = (photo?: WebsiteWorkPhotoItem) => primaryWorkGallery && photo
    ? publicGalleryPhotoPath(primaryWorkGallery.id, photo.id, primaryWorkGallery.workspaceSlug)
    : primaryWorkHref
  const fontClass =
    settings.siteFontStyle === "editorial"
      ? "website-font-editorial"
      : settings.siteFontStyle === "classic"
        ? "website-font-classic"
        : settings.siteFontStyle === "mono"
          ? "website-font-notes"
          : "website-font-clean"
  const shapeClass =
    settings.imageShape === "square"
      ? "rounded-none"
      : settings.imageShape === "pill"
        ? "rounded-[2.5rem]"
        : settings.imageShape === "arch"
          ? "rounded-t-[999px] rounded-b-xl"
          : "rounded-xl"
  const framePresentation = getWebsiteImageFramePresentation(settings.imageFrame, settings.imageFrameThickness)
  const frameClass = framePresentation.className
  const frameStyle = framePresentation.style
  const defaultHeroSources = getWebsiteHeroSources(featuredGalleries[0] ?? galleries[0])
  const heroLibraryItems = useMemo(
    () =>
      galleries.flatMap((gallery) =>
        (gallery.photos ?? [])
          .filter(isVisibleRenderableImage)
          .map((photo) => ({
            key: `${gallery.id}:${photo.id}`,
            source: getDisplayUrl(photo) ?? getThumbnailUrl(photo) ?? gallery.cover,
          })),
      ),
    [galleries],
  )
  const heroLibraryCover = heroLibraryItems.find((item) => item.key === settings.heroLibraryPhotoKey)?.source
  const heroCoverSources =
    settings.heroImageMode === "video"
      ? [settings.heroVideoPosterUrl, ...defaultHeroSources]
      : settings.heroImageMode === "upload"
      ? [settings.heroImageUrl, ...defaultHeroSources]
      : settings.heroImageMode === "library"
        ? [heroLibraryCover, ...defaultHeroSources]
      : settings.heroImageMode === "portfolio"
        ? [...getWebsiteHeroSources(heroGallery), ...defaultHeroSources]
        : defaultHeroSources
  const normalizedHeroCoverSources = heroCoverSources
    .filter((source, index, sources): source is string => Boolean(source) && sources.indexOf(source) === index)
  const showHeroVideo = settings.heroImageMode === "video"
    && Boolean(settings.heroVideoUrl)
    && failedHeroVideoUrl !== settings.heroVideoUrl
  const showAboutVideo = Boolean(settings.aboutVideoUrl)
    && failedAboutVideoUrl !== settings.aboutVideoUrl
  const theme = websitePreviewThemes[settings.template] ?? defaultPreviewTheme
  const isTravelAtlasWebsite = settings.template === "travel-atlas"
  const isEditorialMagazineWebsite = settings.template === "editorial-magazine"
  const isGalleryWallWebsite = settings.template === "gallery-wall"
  const isQuietPortfolioIndexWebsite = settings.template === "quiet-portfolio-index"
  const isStoryPortfolioWebsite = isStoryPortfolioTemplate(settings.template)
  const isOverlayHero = settings.heroLayout === "overlay"
  const isStackedHero = settings.heroLayout === "stacked"
  const heroVerticalItemsClass = settings.heroContentVerticalAlignment === "top"
    ? "lg:items-start"
    : settings.heroContentVerticalAlignment === "bottom"
      ? "lg:items-end"
      : "lg:items-center"
  const overlayHeroCopyPositionClass = settings.heroContentVerticalAlignment === "top"
    ? "md:top-0 md:bottom-auto"
    : settings.heroContentVerticalAlignment === "bottom"
      ? "md:top-auto md:bottom-0"
      : "md:top-1/2 md:bottom-auto md:-translate-y-1/2"
  const heroHorizontalItemsClass = settings.headlineAlignment["home:hero"] === "center"
    ? "items-center"
    : settings.headlineAlignment["home:hero"] === "right"
      ? "items-end"
      : "items-start"
  const heroObjectPosition = settings.heroImagePosition === "left" ? "left center" : settings.heroImagePosition === "right" ? "right center" : "center"
  const portfolioGridPrimary = portfolioGridGalleries[0]
  const quietSequenceUsesPortfolioGrid = settings.template === "quiet-sequence"
    && !settings.enabledBlocks.featuredPortfolio
    && settings.enabledBlocks.portfolioGrid
  const storyPortfolioGalleries = quietSequenceUsesPortfolioGrid ? portfolioGridGalleries : workGalleries
  const storyPortfolioItems = storyPortfolioGalleries
    .filter((gallery) => Boolean(gallery.cover))
    .map((gallery) => {
      const coverPhotoId = gallery.coverPhotoId?.trim().toLowerCase()
      const coverPhoto = (gallery.photos ?? []).find((photo) =>
        isVisibleRenderableImage(photo) && (coverPhotoId
          ? photo.id.trim().toLowerCase() === coverPhotoId
          : photoMatchesCover(photo, gallery.cover)),
      )

      return {
        cover: gallery.cover,
        href: publicGalleryPath(gallery.id, gallery.workspaceSlug),
        id: gallery.id,
        imageCount: gallery.images,
        name: gallery.name,
        photos: getWebsiteGalleryPhotoItems(gallery, settings.hideWebsitePhotoFileNames),
        summary: getWebsitePhotoDisplayLabel(gallery, coverPhoto, settings.hideWebsitePhotoFileNames),
      }
    })
  const pageClass = theme.pageClass
  const websiteBackgroundStyle = getWebsiteBackgroundStyle({
    backgroundColor: settings.siteBackgroundColor,
    brightnessPercent: settings.siteBackgroundImageBrightness,
    fixed: true,
    imageUrl: settings.siteBackgroundImageUrl,
    screenBackPercent: settings.siteBackgroundImageScreenBack,
  })
  const accessibleSiteTextColor = getAccessibleWebsiteTextColor(
    settings.siteBackgroundColor,
    settings.siteTextColor,
  )
  const mutedClass = "opacity-70"
  const borderClass = theme.borderClass
  const cardClass = theme.cardClass
  const contentWidthClass = getWebsiteContentWidthClass(settings.contentWidthMode)
  const pageOrder = normalizeWebsitePageOrder(settings.pageOrder)
  const sectionOrder = normalizeWebsiteSectionOrder(settings.sectionOrder)
  const homeBlockOrder = normalizeWebsiteHomeBlockOrder(
    settings.homeBlockOrder,
    settings.customBlocks,
    settings.homeSectionOrder,
  )
  const homePageSectionOrder = getWebsiteHomePageSectionOrder(sectionOrder, homeBlockOrder)
  const supportsCustomBlocks = getWebsiteTemplateHomeCapabilities(settings.template).supportsCustomBlocks
  const pageMeta: Record<WebsiteBuilderPageKey, { href: string; key: WebsiteBuilderPageKey; label: string }> = {
    about: { href: "#about", key: "about", label: settings.navigationLabels.about || "About" },
    articles: { href: "#articles", key: "articles", label: settings.navigationLabels.articles || "Articles" },
    blog: { href: "#trips", key: "blog", label: settings.navigationLabels.blog || "Trips" },
    contact: { href: "#contact", key: "contact", label: settings.navigationLabels.contact || "Contact" },
    custom: { href: "#custom", key: "custom", label: settings.navigationLabels.custom || settings.customPageTitle || "Custom page" },
    gear: { href: "#gear", key: "gear", label: settings.navigationLabels.gear || "What's in My Bag" },
    home: { href: "#home", key: "home", label: settings.navigationLabels.home || "Home" },
  }
  const navPages = pageOrder.reduce<WebsitePreviewNavItem[]>((items, pageKey) => {
    if (pageKey === "custom") {
      items.push(...settings.customPages
        .filter((customPage) => customPage.showInNavigation)
        .map((customPage) => ({
          href: `#custom-${customPage.id}`,
          key: `custom:${customPage.id}` as const,
          label: customPage.navigationLabel || customPage.title,
          parent: customPage.navigationParent === "articles" ? "articles" as const : undefined,
          placement: customPage.navigationPlacement,
        })))
      return items
    }
    if (!settings.enabledPages[pageKey]) return items
    if (mode === "published" && pageKey === "contact" && !settings.contactEmail) return items

    items.push({
      ...pageMeta[pageKey],
      placement: settings.navigationPlacement[pageKey],
    })
    return items
  }, [])
  const sectionOrderIndex = (sectionKey: WebsiteSectionOrderKey) => {
    const homePageSectionKey = sectionKey.startsWith("home:")
      ? sectionKey.slice("home:".length) as WebsiteHomeSectionKey
      : sectionKey as WebsiteHomePageSectionOrderKey
    const index = activePage === "home"
      ? homePageSectionOrder.indexOf(homePageSectionKey)
      : sectionOrder.indexOf(sectionKey)

    return index === -1 ? 99 : index
  }
  const homeBlockOrderIndex = (blockKey: WebsiteHomeBlockOrderKey) => {
    const index = homePageSectionOrder.indexOf(blockKey)

    return index === -1 ? 99 : index
  }
  const topNavPages = navPages.filter((page) => websiteNavigationPlacementIncludesTop(page.placement))
  const articleSubmenuItems = topNavPages.filter((page) => page.parent === "articles")
  const navItems = topNavPages.filter((page) => page.parent !== "articles")
  const footerNavItems = navPages.filter((page) => websiteNavigationPlacementIncludesBottom(page.placement))
  const contactPageAvailable = mode !== "published" || Boolean(settings.contactEmail)
  const heroButtonUrl = getSafeWebsiteActionUrl(settings.heroButtonUrl, "#portfolios")
  const aboutButtonUrl = getSafeWebsiteActionUrl(settings.pageCopy.aboutButtonUrl, "#contact")
  const showPageOnHome = (page: Exclude<WebsiteBuilderPageKey, "home">) => activePage === "home" && settings.visiblePages[page]
  const showStandalonePage = (page: Exclude<WebsiteBuilderPageKey, "home">) => activePage === page
  const openPreviewPage = (page: WebsitePreviewPageKey, href?: string) => {
    if (typeof document !== "undefined") {
      document.querySelector<HTMLDetailsElement>("[data-articles-submenu]")?.removeAttribute("open")
    }
    setSelectedArticleId("")
    setActivePage(page)
    const nextHref = href ?? (page.startsWith("custom:")
      ? `#custom-${page.slice("custom:".length)}`
      : pageMeta[page as WebsiteBuilderPageKey].href)
    window.history.replaceState(null, "", nextHref)
    window.scrollTo({ behavior: "smooth", top: 0 })
  }
  const openArticle = (articleId: string) => {
    setActivePage("articles")
    setSelectedArticleId(articleId)
    window.history.replaceState(null, "", `#article-${encodeURIComponent(articleId)}`)
    window.scrollTo({ behavior: "smooth", top: 0 })
  }
  const handleWebsiteActionClick = (event: MouseEvent<HTMLAnchorElement>, url: string) => {
    const page = url.startsWith("#custom-")
      ? getWebsitePageFromHash(url)
      : websitePageByHash[url]
    if (!page) return

    event.preventDefault()
    openPreviewPage(page)
  }
  const handleWebsiteClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && !event.target.closest("[data-articles-submenu]")) {
      event.currentTarget.querySelector<HTMLDetailsElement>("[data-articles-submenu]")?.removeAttribute("open")
    }

    if (mode !== "preview" || event.defaultPrevented || event.button !== 0
      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const link = event.target instanceof Element ? event.target.closest("a") : null
    if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return
    const href = link.getAttribute("href")
    if (previewGallery && (href === "#home" || href === "#portfolios")) {
      event.preventDefault()
      setPreviewGallery(null)
      openPreviewPage("home", href)
      return
    }

    const gallery = galleries.find((item) => publicGalleryPath(item.id, item.workspaceSlug) === href)
    if (!gallery) return

    event.preventDefault()
    setPreviewGallery(gallery)
    window.scrollTo(0, 0)
  }

  if (mode === "preview" && isDraftLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f2ea] px-5 text-[#171814]">
        <div className="max-w-md rounded-lg border border-[#ded6ca] bg-white p-8 text-center shadow-sm" role="status">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a7655]">PhotoView.io</p>
          <h1 className="mt-3 text-2xl font-semibold">Loading your saved website preview…</h1>
          <p className="mt-3 text-sm leading-6 text-[#6f675c]">Your account-specific draft is being prepared.</p>
        </div>
      </main>
    )
  }

  if (mode === "preview" && draftLoadError) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f2ea] px-5 text-[#171814]">
        <div className="max-w-md rounded-lg border border-[#ded6ca] bg-white p-8 text-center shadow-sm" role="alert">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a7655]">PhotoView.io</p>
          <h1 className="mt-3 text-2xl font-semibold">Preview could not be loaded</h1>
          <p className="mt-3 text-sm leading-6 text-[#6f675c]">{draftLoadError}</p>
          <a className="mt-5 inline-flex min-h-11 items-center rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white" href={`/dashboard?panel=website&${currentWebsiteQuery().slice(1)}`}>
            Back to website builder
          </a>
        </div>
      </main>
    )
  }

  if (mode === "preview" && previewGallery) {
    return (
      <div onClickCapture={handleWebsiteClick}>
        <button
          className="flex w-full items-center gap-2 bg-[#1f2a24] px-5 py-3 text-sm font-semibold text-white"
          onClick={() => setPreviewGallery(null)}
          type="button"
        >
          Back to website preview
        </button>
        <PublicGalleryView
          gallery={previewGallery}
          galleryGridHref="#portfolios"
          hidePhotoFileNames={settings.hideWebsitePhotoFileNames}
          hidePhotoNavigationButtons={settings.hidePhotoNavigationButtons}
          preventImageRightClick={settings.preventImageRightClick}
          websiteHomeHref="#home"
        />
      </div>
    )
  }

  return (
    <main
      className={`website-font-size-scaled min-h-screen ${pageClass} ${fontClass}`}
      data-prevent-image-right-click={settings.preventImageRightClick ? "true" : undefined}
      onClickCapture={handleWebsiteClick}
      onContextMenuCapture={(event) => {
        if (settings.preventImageRightClick && event.target instanceof HTMLImageElement) {
          event.preventDefault()
        }
      }}
      style={{
        ...websiteBackgroundStyle,
        ...getWebsiteFontSizeStyle(settings.siteFontSize),
        color: accessibleSiteTextColor,
      }}
    >
      {mode === "preview" && (
      <div
        className="sticky top-0 z-50 isolate border-b border-white/10 bg-[#1f2a24] text-white shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
        data-testid="website-preview-toolbar"
      >
        <div className="mx-auto flex max-w-[1120px] flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            className="flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-[#d8a84f]"
            onClick={() => {
              try {
                const savedUi = window.localStorage.getItem(WEBSITE_BUILDER_UI_STORAGE_KEY)
                const parsedUi = savedUi ? JSON.parse(savedUi) as Record<string, unknown> : {}
                window.localStorage.setItem(
                  WEBSITE_BUILDER_UI_STORAGE_KEY,
                  JSON.stringify({
                    ...parsedUi,
                    returnToBuilder: true,
                  }),
                )
              } catch {
                window.localStorage.setItem(WEBSITE_BUILDER_UI_STORAGE_KEY, JSON.stringify({ returnToBuilder: true }))
              }

              window.location.assign(`/dashboard?panel=website&${currentWebsiteQuery().slice(1)}`)
            }}
            type="button"
          >
            <ArrowLeft className="size-4" />
            Back to builder
          </button>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {publishStatus === "error" && <span className="max-w-sm text-xs font-semibold text-red-400">{publishMessage || "Publish failed"}</span>}
            {publishStatus === "published" && publishMessage && <span className="max-w-md text-xs font-semibold text-emerald-300">{publishMessage}</span>}
            {publishedUrl && (
              <a
                className={`rounded-md border px-3 py-2 text-xs font-semibold ${borderClass}`}
                href={publishedUrl}
                onClick={() => setLiveSiteOpenStatus("opened")}
                rel="noreferrer"
                target="_blank"
              >
                {liveSiteOpenStatus === "opened" ? "Opened in new tab ✓" : "View live site ↗"}
              </a>
            )}
            <button
              className="flex items-center gap-2 rounded-md bg-[#1f2a24] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
              disabled={!hasDraft || publishStatus === "publishing" || publishStatus === "published"}
              onClick={() => void publishWebsite()}
              type="button"
            >
              <Globe2 className="size-4" />
              {publishStatus === "publishing" ? "Publishing…" : publishStatus === "published" ? "Published" : "Publish website"}
            </button>
            <div className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${borderClass} ${theme.accentClass}`}>
              Draft preview
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 bg-black/15 px-5 py-2 text-center text-xs leading-5 text-white/75" role="status">
          <strong className="text-white">Next step:</strong> review each page, then select Publish website. Your saved draft stays private until you publish it.
        </div>
      </div>
      )}

      {isStoryPortfolioWebsite && activePage === "home" ? (
        <StoryPortfolioExperience
          accentColor={settings.siteAccentColor}
          backgroundColor={settings.siteBackgroundColor}
          featuredHeadline={settings.pageCopy.featuredWorkHeadline}
          featuredBody={settings.pageCopy.featuredWorkBody}
          featuredHeadlineAlignment={settings.headlineAlignment["home:featuredPortfolio"]}
          featuredHeadlineStyle={getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["home:featuredPortfolio"], settings.siteFontSize)}
          footerSize={settings.footerSize}
          heroButtonHref={heroButtonUrl}
          heroButtonLabel={settings.heroButtonLabel}
          heroContentVerticalAlignment={settings.heroContentVerticalAlignment}
          heroEyebrow={settings.heroEyebrow}
          heroHeadline={settings.heroHeadline}
          heroHeadlineScrollSlowdown={settings.heroHeadlineScrollSlowdown}
          heroHeadlineScrollDuration={getWebsiteHeroScrollDuration(settings.heroHeadlineScrollSpeed)}
          heroHeadlineStyle={getWebsiteHeroHeadlineStyle(settings.heroHeadlineSize)}
          heroImageFit={settings.heroImageFit}
          heroImagePosition={settings.heroImagePosition}
          heroLayout={settings.heroLayout}
          heroMediaSource={settings.heroImageMode === "featured" ? "" : normalizedHeroCoverSources[0] ?? ""}
          heroOverlayStrength={settings.heroOverlayStrength}
          heroSubhead={settings.heroSubhead}
          heroVideoUrl={showHeroVideo ? settings.heroVideoUrl : ""}
          homeBlockOrder={settings.homeBlockOrder}
          introBody={settings.pageCopy.introBody}
          introHeadline={settings.pageCopy.introHeadline}
          introHeadlineAlignment={settings.headlineAlignment["home:textBlock"]}
          introHeadlineStyle={getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["home:textBlock"], settings.siteFontSize)}
          filmStripHeadline={filmStripGallery?.name ?? "Photo film strip"}
          filmStripPhotos={filmStripPhotos.slice(0, settings.filmStripImageCount)}
          navItems={navItems}
          onNavigate={(key, href) => openPreviewPage(key as WebsitePreviewPageKey, href)}
          showHero={settings.enabledBlocks.hero}
          showFeaturedHeadline={settings.showSectionHeadings["home:featuredPortfolio"] ?? true}
          showFeaturedBody={settings.showSectionBodies["home:featuredPortfolio"] ?? true}
          showFeaturedPortfolio={settings.enabledBlocks.featuredPortfolio || quietSequenceUsesPortfolioGrid}
          showFilmStripHeadline={settings.showSectionHeadings["home:filmStrip"] ?? true}
          showHeroBody={settings.showSectionBodies["home:hero"] ?? true}
          showHeroButton={settings.enabledBlocks.callToAction}
          showHeroEyebrow={settings.showHeroEyebrow}
          showHeroHeadline={settings.showSectionHeadings["home:hero"] ?? true}
          showIntro={settings.enabledBlocks.textBlock}
          showIntroBody={settings.showSectionBodies["home:textBlock"] ?? true}
          showIntroHeadline={settings.showSectionHeadings["home:textBlock"] ?? true}
          showPortfolioGrid={settings.enabledBlocks.portfolioGrid}
          showPortfolioGridHeadline={settings.showSectionHeadings["home:portfolioGrid"] ?? true}
          showFilmStrip={settings.enabledBlocks.filmStrip}
          siteName={settings.showSiteIdentity ? settings.siteName.trim() || "Photography Portfolio" : ""}
          portfolioGridHeadline={settings.pageCopy.portfolioGridHeadline}
          portfolioGridHeadlineAlignment={settings.headlineAlignment["home:portfolioGrid"]}
          portfolioGridHeadlineStyle={getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["home:portfolioGrid"], settings.siteFontSize)}
          roomArtworkSize={settings.roomArtworkSize}
          roomFrameStyle={settings.roomFrameStyle}
          roomScene={settings.roomScene}
          signatureRailSide={settings.signatureRailSide}
          signatureRailTheme={settings.signatureRailTheme}
          signatureRailWidth={settings.signatureRailWidth}
          stories={storyPortfolioItems}
          template={settings.template as StoryPortfolioTemplate}
          textColor={accessibleSiteTextColor}
          textAlign={settings.headlineAlignment["home:hero"]}
        />
      ) : null}

      {!(isStoryPortfolioWebsite && activePage === "home") ? (
      <header
        className={`${contentWidthClass} relative z-40 flex flex-col items-start justify-between gap-4 border-b border-current/10 px-6 py-4 sm:flex-row sm:items-center sm:gap-5`}
        style={{
          backgroundColor: settings.siteBackgroundImageUrl ? "transparent" : settings.siteBackgroundColor,
          color: accessibleSiteTextColor,
        }}
      >
        {settings.showSiteIdentity && (settings.siteLogoUrl || settings.siteName.trim()) ? (
          <button
            className="flex w-full min-w-0 items-center gap-3 text-left sm:w-auto"
            onClick={() => openPreviewPage("home")}
            type="button"
          >
            {settings.siteLogoUrl && (
              <span className="relative size-11 shrink-0 overflow-hidden rounded-md">
                <Image alt={settings.siteName.trim() ? "" : "Website logo"} className="object-contain" fill priority sizes="44px" src={settings.siteLogoUrl} unoptimized />
              </span>
            )}
            {settings.siteName.trim() && <span className="min-w-0 truncate text-base font-semibold">{settings.siteName.trim()}</span>}
          </button>
        ) : <span />}
        <nav className="flex flex-wrap gap-3 text-sm">
          {navItems.map((page) => (
            page.key === "articles" && articleSubmenuItems.length > 0 ? (
              <div className="flex items-center" key={page.href}>
                <a
                  aria-current={activePage === page.key ? "page" : undefined}
                  className={`${mutedClass} ${activePage === page.key ? "font-semibold text-[#b27a1f]" : ""} inline-flex min-h-11 items-center hover:text-[#d8a84f]`}
                  href={page.href}
                  onClick={(event) => {
                    event.preventDefault()
                    openPreviewPage(page.key, page.href)
                  }}
                >
                  {page.label}
                </a>
                <details className="group relative" data-articles-submenu>
                  <summary
                    aria-label={`Show ${page.label} sub-pages`}
                    className={`${mutedClass} inline-flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded hover:bg-current/10 hover:text-[#d8a84f]`}
                    title={`Show ${page.label} sub-pages`}
                  >
                    <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="absolute right-0 z-30 mt-2 min-w-48 rounded-md border border-current/15 p-2 text-current shadow-xl" style={{ backgroundColor: settings.siteBackgroundColor }}>
                    {articleSubmenuItems.map((child) => (
                      <button className="block min-h-11 w-full rounded px-3 py-2 text-left hover:bg-current/10" key={child.href} onClick={() => openPreviewPage(child.key, child.href)} type="button">{child.label}</button>
                    ))}
                  </div>
                </details>
              </div>
            ) : (
            <a
              aria-current={activePage === page.key ? "page" : undefined}
              className={`${mutedClass} ${activePage === page.key ? "font-semibold text-[#b27a1f]" : ""} hover:text-[#d8a84f]`}
              href={page.href}
              key={page.href}
              onClick={(event) => {
                event.preventDefault()
                openPreviewPage(page.key, page.href)
              }}
            >
              {page.label}
            </a>
            )
          ))}
        </nav>
      </header>
      ) : null}

      <div className="flex flex-col">
      {activePage === "home" && !isStoryPortfolioWebsite && settings.enabledBlocks.hero && (
        <section
          id="home"
          className={`relative ${contentWidthClass} border-b border-current/10 ${
            isQuietPortfolioIndexWebsite
              ? "flex min-h-[520px] overflow-hidden md:min-h-[640px]"
              : isOverlayHero
              ? "flex flex-col overflow-hidden md:block md:min-h-[560px]"
              : `grid gap-6 p-6 ${heroVerticalItemsClass} ${isStackedHero ? "lg:grid-cols-1" : "lg:grid-cols-[0.9fr_1.1fr]"}`
          }`}
          style={{ containerType: "inline-size", order: homeBlockOrderIndex("hero") }}
        >
          <div
            className={`${heroHorizontalItemsClass} flex flex-col ${
              isQuietPortfolioIndexWebsite
                ? `relative z-20 min-h-[520px] w-full items-center justify-center px-7 py-20 text-center md:min-h-[640px] md:px-12 md:py-24 ${settings.heroOverlayTone === "light" ? "text-[#20231f]" : "text-white"}`
                : isOverlayHero
                ? `order-2 relative z-20 bg-black p-6 text-white md:absolute md:inset-x-0 md:max-w-2xl md:bg-transparent md:p-8 ${overlayHeroCopyPositionClass}`
                : isStackedHero
                  ? "order-2"
                  : ""
            }`}
            style={{ textAlign: settings.headlineAlignment["home:hero"], textShadow: isOverlayHero && !isQuietPortfolioIndexWebsite ? "0 1px 3px #000, 0 2px 12px #0009" : undefined }}
          >
            {settings.showSectionHeadings["home:hero"] && settings.heroHeadline && (
              <h1
                className={`min-w-0 w-full max-w-3xl [overflow-wrap:anywhere] font-semibold leading-tight ${isQuietPortfolioIndexWebsite ? "photoview-quiet-index-reveal" : ""} ${
                  isTravelAtlasWebsite
                    ? "font-mono uppercase tracking-[-0.01em]"
                    : isEditorialMagazineWebsite
                      ? "font-serif leading-[0.98]"
                      : theme.headlineClass
                }`}
                style={getWebsiteHeroHeadlineStyle(settings.heroHeadlineSize)}
              >
                {settings.heroHeadline}
              </h1>
            )}
            {(settings.showSectionBodies["home:hero"] ?? true) && settings.heroSubhead && (
              <p className={`mt-5 max-w-2xl whitespace-pre-wrap text-lg leading-8 ${isQuietPortfolioIndexWebsite ? `photoview-quiet-index-reveal photoview-quiet-index-delay ${settings.heroOverlayTone === "light" ? "text-[#20231f]/78" : "text-white/82"}` : isOverlayHero ? "text-white/85" : mutedClass}`}>{settings.heroSubhead}</p>
            )}
            {settings.enabledBlocks.callToAction && (
              <div className="mt-7 flex flex-wrap gap-3">
                {(contactPageAvailable || heroButtonUrl !== "#contact") && (
                  <a className={`rounded-md px-5 py-3 text-sm font-semibold ${theme.ctaClass}`} href={heroButtonUrl} onClick={(event) => handleWebsiteActionClick(event, heroButtonUrl)}>
                    {settings.heroButtonLabel || "View portfolios"}
                  </a>
                )}
                {settings.enabledPages.contact && settings.visiblePages.contact && contactPageAvailable && (
                  <a className={`rounded-md border px-5 py-3 text-sm font-semibold ${theme.secondaryButtonClass}`} href="#contact" onClick={(event) => handleWebsiteActionClick(event, "#contact")}>
                    Contact
                  </a>
                )}
              </div>
            )}
          </div>
          <div className={`${isQuietPortfolioIndexWebsite ? "absolute inset-0" : isOverlayHero ? "relative order-1 aspect-[16/10] w-full md:!absolute md:inset-0 md:aspect-auto" : "relative aspect-[16/10] md:aspect-auto"} overflow-hidden bg-transparent ${isQuietPortfolioIndexWebsite ? "" : `${shapeClass} ${frameClass}`} ${
            isQuietPortfolioIndexWebsite ? "" : isOverlayHero ? "" : isStackedHero ? "order-1 min-h-[240px] w-full md:aspect-[16/9] md:min-h-[420px]" : "md:min-h-[390px]"
          }`} style={frameStyle}>
            {showHeroVideo ? (
              <video
                aria-label="Website Hero video"
                autoPlay
                className={`absolute inset-0 size-full bg-transparent ${isQuietPortfolioIndexWebsite ? "object-cover [filter:var(--hero-media-tint)]" : "object-contain md:[filter:var(--hero-media-tint)]"}`}
                loop
                muted
                onError={() => setFailedHeroVideoUrl(settings.heroVideoUrl)}
                playsInline
                preload="metadata"
                src={settings.heroVideoUrl}
                style={{ objectPosition: heroObjectPosition, "--hero-media-tint": getWebsiteMediaTint(settings.heroOverlayStrength, settings.heroOverlayTone) } as CSSProperties}
              />
            ) : (
              <WebsiteHeroPreviewImage tintClass={isQuietPortfolioIndexWebsite ? "[filter:var(--hero-media-tint)]" : "md:[filter:var(--hero-media-tint)]"} tintStyle={{ "--hero-media-tint": getWebsiteMediaTint(settings.heroOverlayStrength, settings.heroOverlayTone) } as CSSProperties} key={normalizedHeroCoverSources.join("|")} objectFit={isQuietPortfolioIndexWebsite ? "cover" : "contain"} objectPosition={heroObjectPosition} sources={normalizedHeroCoverSources} />
            )}
            {!isOverlayHero && isTravelAtlasWebsite && (
              <div className="absolute inset-x-5 bottom-5 rounded-md bg-black/55 p-4 text-white backdrop-blur">
                <p className="mt-1 text-sm font-semibold">Locations, dates, and portfolios arranged like field notes.</p>
              </div>
            )}
            {!isOverlayHero && isEditorialMagazineWebsite && (
              <div className="absolute left-5 top-5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#171814] shadow">Cover story</div>
            )}
          </div>
          {isQuietPortfolioIndexWebsite && (
            <a
              aria-label="Explore portfolios"
              className={`photoview-quiet-index-reveal photoview-quiet-index-delay-2 absolute bottom-6 left-1/2 z-30 inline-flex size-11 -translate-x-1/2 items-center justify-center rounded-full border ${settings.heroOverlayTone === "light" ? "border-[#20231f]/30 text-[#20231f]" : "border-white/45 text-white"}`}
              href="#portfolios"
            >
              <ChevronDown aria-hidden="true" className="size-5" />
            </a>
          )}
          {!isOverlayHero && isTravelAtlasWebsite && (
            <div className="grid gap-3 rounded-md border border-current/10 bg-black/5 p-4 font-mono text-xs uppercase tracking-[0.12em] lg:col-span-2 md:grid-cols-3">
              <span>01 Featured route</span>
              <span>02 Portfolio stops</span>
              <span>03 Field notes</span>
            </div>
          )}
          {!isOverlayHero && isEditorialMagazineWebsite && (
            <div className="grid gap-3 border-t border-current/10 pt-4 lg:order-0 lg:col-span-2 md:grid-cols-3">
              {["Cover story", "Recent essay", "Selected gallery"].map((item) => (
                <div className={`rounded-md border p-4 ${borderClass} ${cardClass}`} key={item}>
                  <p className="font-serif text-lg font-semibold">{item}</p>
                  <p className={`mt-1 text-xs ${mutedClass}`}>Magazine-style entry point</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activePage === "home" && !isStoryPortfolioWebsite && settings.enabledBlocks.filmStrip && (
        <section
          className={`${contentWidthClass} scroll-mt-28 border-b border-current/10 p-4`}
          data-website-section="home:filmStrip"
          style={{ order: homeBlockOrderIndex("filmStrip") }}
        >
          <div className="flex gap-2 overflow-x-auto pb-1">
            {filmStripPhotos.slice(0, settings.filmStripImageCount).map((photo) => (
              <a
                className="flex h-28 min-w-32 shrink-0 items-center justify-center bg-transparent transition hover:opacity-80"
                href={filmStripGallery ? publicGalleryPath(filmStripGallery.id, filmStripGallery.workspaceSlug) : "#portfolios"}
                key={`${photo.id}:${photo.source}`}
              >
                <Image
                  alt={photo.title}
                  className="h-full w-auto max-w-52 object-contain"
                  height={photo.height || 900}
                  sizes="208px"
                  src={photo.source}
                  width={photo.width || 1200}
                />
              </a>
            ))}
          </div>
        </section>
      )}

      {activePage === "home" && !isStoryPortfolioWebsite && settings.enabledBlocks.textBlock && (
        <section className={`${contentWidthClass} scroll-mt-28 border-b border-current/10 p-6`} id="intro" style={{ order: homeBlockOrderIndex("textBlock") }}>
          {settings.showSectionHeadings["home:textBlock"] && settings.pageCopy.introHeadline && (
            <h2 className="text-2xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["home:textBlock"], settings.siteFontSize), textAlign: settings.headlineAlignment["home:textBlock"] }}>{settings.pageCopy.introHeadline}</h2>
          )}
          {(settings.showSectionBodies["home:textBlock"] ?? true) && settings.pageCopy.introBody && (
            <p className={`mt-3 whitespace-pre-wrap text-base leading-7 ${mutedClass}`}>{settings.pageCopy.introBody}</p>
          )}
        </section>
      )}

        {activePage === "home" && !isStoryPortfolioWebsite && settings.enabledBlocks.featuredPortfolio && (
          <section className={`${contentWidthClass} scroll-mt-28 border-b border-current/10 p-6`} id={settings.enabledBlocks.portfolioGrid ? undefined : "portfolios"} style={{ order: homeBlockOrderIndex("featuredPortfolio") }}>
            {settings.showSectionHeadings["home:featuredPortfolio"] && settings.pageCopy.featuredWorkHeadline.trim() && (
              <div className="mb-5 flex items-end justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="mt-2 text-3xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["home:featuredPortfolio"], settings.siteFontSize), textAlign: settings.headlineAlignment["home:featuredPortfolio"] }}>{settings.pageCopy.featuredWorkHeadline}</h2>
                </div>
              </div>
            )}
            {(settings.showSectionBodies["home:featuredPortfolio"] ?? true) && settings.pageCopy.featuredWorkBody.trim() && (
              <p className={`mb-5 max-w-3xl text-base leading-7 ${mutedClass}`} style={{ textAlign: settings.headlineAlignment["home:featuredPortfolio"] }}>
                {settings.pageCopy.featuredWorkBody}
              </p>
            )}
            {settings.workDisplayMode === "slideshow" && (
            <Link className={`group block overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={primaryWorkPhotoHref(primaryWorkImage)} style={frameStyle}>
              <div className="relative aspect-[16/9]">
                {primaryWorkImage?.source && <Image alt={primaryWorkImage.title} className="object-contain" fill sizes="100vw" src={primaryWorkImage.source} unoptimized />}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-6 text-white">
                  <p className="text-xs uppercase tracking-[0.18em] opacity-75">Featured work</p>
                  <p className="mt-1 text-3xl font-semibold">
                    {settings.workSourceMode === "single" ? selectedGallery?.name ?? "Selected portfolio" : primaryWorkImage?.title ?? "Featured portfolio"}
                  </p>
                </div>
              </div>
            </Link>
          )}
          {settings.workDisplayMode === "thumbnail-grid" && (
            <div className={`grid gap-4 ${
              settings.featuredPortfolioCardSize === "compact"
                ? "grid-cols-2 md:grid-cols-5"
                : settings.featuredPortfolioCardSize === "small"
                  ? "grid-cols-2 md:grid-cols-4"
                : settings.featuredPortfolioCardSize === "large"
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-2 md:grid-cols-3"
            }`}>
              {settings.workSourceMode === "single"
                ? selectedPortfolioPhotos.map((photo) => (
                    <Link className={`group overflow-hidden ${shapeClass} ${frameClass} ${cardClass}`} href={primaryWorkPhotoHref(photo)} key={photo.id} style={frameStyle}>
                      <div className="relative aspect-[4/3] bg-black">
                        <Image alt={photo.title} className="object-cover transition duration-300 group-hover:scale-[1.03]" fill sizes="25vw" src={photo.source} unoptimized />
                      </div>
                      {photo.displayLabel ? (
                        <div className="p-3">
                          <p className="font-semibold">{photo.displayLabel}</p>
                        </div>
                      ) : null}
                    </Link>
                  ))
                : visibleWorkGalleries.map((gallery) => (
                    <Link className={`group overflow-hidden ${shapeClass} ${frameClass} ${cardClass}`} href={publicGalleryPath(gallery.id, gallery.workspaceSlug)} key={gallery.id} style={frameStyle}>
                      <div className="relative aspect-[4/3] bg-black">
                        <Image alt={gallery.name} className="object-cover transition duration-300 group-hover:scale-[1.03]" fill sizes="25vw" src={gallery.cover} unoptimized />
                      </div>
                      <div className="p-3">
                        <p className="font-semibold">{gallery.name}</p>
                        <p className={`mt-1 text-xs ${mutedClass}`}>{formatImageCount(gallery.images)}</p>
                      </div>
                    </Link>
                  ))}
            </div>
          )}
          {settings.workDisplayMode === "full-frame-grid" && (
            <div className="columns-2 gap-2 md:columns-3 xl:columns-4">
              {(settings.workSourceMode === "single"
                ? selectedPortfolioPhotos.slice(0, 24)
                : workGalleries.flatMap((gallery) => getWebsiteGalleryPhotoItems(gallery).slice(0, 4)).slice(0, 32)
              ).map((photo) => (
                <a className="mb-2 block break-inside-avoid overflow-hidden bg-transparent" href={settings.workSourceMode === "single" ? primaryWorkPhotoHref(photo) : primaryWorkHref} key={`${photo.id}:${photo.source}`}>
                  <Image
                    alt={photo.title}
                    className="h-auto w-full object-contain transition duration-300 hover:opacity-85"
                    height={photo.height || 900}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                    src={photo.source}
                    width={photo.width || 1200}
                  />
                </a>
              ))}
            </div>
          )}
          {settings.workDisplayMode === "film-strip" && (
            <div className="space-y-4">
              <Link className={`relative block aspect-[16/8] overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={primaryWorkPhotoHref(primaryWorkImage)} style={frameStyle}>
                {primaryWorkImage?.source && <Image alt={primaryWorkImage.title} className="object-contain" fill sizes="100vw" src={primaryWorkImage.source} unoptimized />}
              </Link>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {settings.workSourceMode === "single"
                  ? selectedPortfolioPhotos.slice(0, 12).map((photo) => (
                      <Link className={`relative h-20 w-32 shrink-0 overflow-hidden bg-black ${shapeClass} ${frameClass}`} href={primaryWorkPhotoHref(photo)} key={photo.id} style={frameStyle}>
                        <Image alt={photo.title} className="object-cover" fill sizes="128px" src={photo.source} unoptimized />
                      </Link>
                    ))
                  : visibleWorkGalleries.map((gallery) => (
                      <Link className={`relative h-20 w-32 shrink-0 overflow-hidden bg-black ${shapeClass} ${frameClass}`} href={publicGalleryPath(gallery.id, gallery.workspaceSlug)} key={gallery.id} style={frameStyle}>
                        <Image alt={gallery.name} className="object-cover" fill sizes="128px" src={gallery.cover} unoptimized />
                      </Link>
                    ))}
              </div>
            </div>
          )}
          {settings.workDisplayMode === "cover-cards" && (
            <div className="grid gap-5 md:grid-cols-3">
              {settings.workSourceMode === "single"
                ? selectedPortfolioPhotos.slice(0, 6).map((photo) => (
                    <Link className={`relative aspect-[4/5] overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={primaryWorkPhotoHref(photo)} key={photo.id} style={frameStyle}>
                      <Image alt={photo.title} className="object-contain" fill sizes="33vw" src={photo.source} unoptimized />
                      {photo.displayLabel ? (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                          <p className="text-lg font-semibold">{photo.displayLabel}</p>
                        </div>
                      ) : null}
                    </Link>
                  ))
                : visibleWorkGalleries.map((gallery) => (
                    <Link className={`relative aspect-[4/5] overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={publicGalleryPath(gallery.id, gallery.workspaceSlug)} key={gallery.id} style={frameStyle}>
                      <Image alt={gallery.name} className="object-contain" fill sizes="33vw" src={gallery.cover} unoptimized />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                        <p className="text-lg font-semibold">{gallery.name}</p>
                        <p className="text-xs opacity-75">{formatImageCount(gallery.images)}</p>
                      </div>
                    </Link>
                  ))}
            </div>
          )}
        </section>
      )}

      {activePage === "home" && !isStoryPortfolioWebsite && settings.enabledBlocks.portfolioGrid && (
        <section className={`scroll-mt-28 ${isQuietPortfolioIndexWebsite ? `${contentWidthClass} px-5 py-16 md:px-8 md:py-24` : isGalleryWallWebsite ? "w-full px-0 py-8" : `${contentWidthClass} p-6`}`} id="portfolios" style={{ order: homeBlockOrderIndex("portfolioGrid") }}>
          <div className={isGalleryWallWebsite ? "px-7" : ""}>
            {settings.showSectionHeadings["home:portfolioGrid"] && settings.pageCopy.portfolioGridHeadline && (
              <h2 className={isGalleryWallWebsite ? "mt-2 text-2xl font-light" : "mt-2 text-3xl font-semibold"} style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["home:portfolioGrid"], settings.siteFontSize), textAlign: settings.headlineAlignment["home:portfolioGrid"] }}>{settings.pageCopy.portfolioGridHeadline}</h2>
            )}
          </div>
          {settings.portfolioGridDisplayMode === "slideshow" && portfolioGridPrimary && (
            <Link className={`group relative mt-4 block aspect-[16/9] overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={publicGalleryPath(portfolioGridPrimary.id, portfolioGridPrimary.workspaceSlug)} style={frameStyle}>
              <Image alt={portfolioGridPrimary.name} className="object-contain" fill sizes="100vw" src={portfolioGridPrimary.cover} unoptimized />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-6 text-white">
                <p className="text-xs uppercase tracking-[0.18em] opacity-75">All portfolios</p>
                <p className="mt-1 text-3xl font-semibold">{portfolioGridPrimary.name}</p>
              </div>
            </Link>
          )}
          {settings.portfolioGridDisplayMode === "thumbnail-grid" && (
            <div className={`mt-4 grid ${isQuietPortfolioIndexWebsite ? "gap-x-7 gap-y-12 md:grid-cols-2" : isGalleryWallWebsite ? "gap-2 px-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" : "gap-3 md:grid-cols-3"}`}>
              {portfolioGridGalleries.map((gallery, index) => (
                isQuietPortfolioIndexWebsite ? (
                  <article
                    className="photoview-quiet-index-reveal group min-w-0"
                    key={gallery.id}
                    style={{ animationDelay: `${Math.min(index, 10) * 70}ms` }}
                  >
                    <h3 className="mb-3 break-words font-serif text-xl font-normal tracking-[0.01em]">{gallery.name}</h3>
                    <Link className="relative block aspect-[4/3] overflow-hidden bg-[#e7e6e0]" href={publicGalleryPath(gallery.id, gallery.workspaceSlug)}>
                      <Image alt={`${gallery.name} cover`} className="object-cover transition duration-500 group-hover:scale-[1.015]" fill sizes="(min-width: 768px) 50vw, 100vw" src={gallery.cover} unoptimized />
                    </Link>
                  </article>
                ) : (
                  <Link className={`group overflow-hidden bg-black ${isGalleryWallWebsite ? "relative aspect-[16/10]" : `${shapeClass} ${frameClass}`}`} href={publicGalleryPath(gallery.id, gallery.workspaceSlug)} key={gallery.id} style={isGalleryWallWebsite ? undefined : frameStyle}>
                    <div className={isGalleryWallWebsite ? "absolute inset-0" : "relative aspect-[4/3]"}>
                      <Image alt={`${gallery.name} cover`} className="object-cover transition duration-300 group-hover:scale-[1.03]" fill sizes="33vw" src={gallery.cover} unoptimized />
                      <span className="absolute inset-x-0 bottom-0 bg-black/55 px-3 py-2 text-sm font-semibold text-white">{gallery.name}</span>
                    </div>
                  </Link>
                )
              ))}
            </div>
          )}
          {settings.portfolioGridDisplayMode === "full-frame-grid" && (
            <div className="columns-2 gap-2 md:columns-3 xl:columns-4">
              {portfolioGridGalleries
                .flatMap((gallery) => getWebsiteGalleryPhotoItems(gallery).slice(0, 4).map((photo) => ({ gallery, photo })))
                .slice(0, 40)
                .map(({ gallery, photo }) => (
                  <a
                    className="mb-2 block break-inside-avoid overflow-hidden bg-transparent"
                    href={publicGalleryPath(gallery.id, gallery.workspaceSlug)}
                    key={`${gallery.id}:${photo.id}`}
                  >
                    <Image
                      alt={photo.title}
                      className="h-auto w-full object-contain transition duration-300 hover:opacity-85"
                      height={photo.height || 900}
                      sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                      src={photo.source}
                      width={photo.width || 1200}
                    />
                  </a>
                ))}
            </div>
          )}
          {settings.portfolioGridDisplayMode === "film-strip" && portfolioGridPrimary && (
            <div className="mt-4 space-y-4">
              <Link className={`relative block aspect-[16/8] overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={publicGalleryPath(portfolioGridPrimary.id, portfolioGridPrimary.workspaceSlug)} style={frameStyle}>
                <Image alt={portfolioGridPrimary.name} className="object-contain" fill sizes="100vw" src={portfolioGridPrimary.cover} unoptimized />
              </Link>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {portfolioGridGalleries.map((gallery) => (
                  <Link className={`relative h-20 w-32 shrink-0 overflow-hidden bg-black ${shapeClass} ${frameClass}`} href={publicGalleryPath(gallery.id, gallery.workspaceSlug)} key={gallery.id} style={frameStyle}>
                    <Image alt={gallery.name} className="object-cover" fill sizes="128px" src={gallery.cover} unoptimized />
                  </Link>
                ))}
              </div>
            </div>
          )}
          {settings.portfolioGridDisplayMode === "cover-cards" && (
            <div className="mt-4 grid gap-5 md:grid-cols-3">
              {portfolioGridGalleries.map((gallery) => (
                <Link className={`relative aspect-[4/5] overflow-hidden bg-transparent ${shapeClass} ${frameClass}`} href={publicGalleryPath(gallery.id, gallery.workspaceSlug)} key={gallery.id} style={frameStyle}>
                  <Image alt={gallery.name} className="object-contain" fill sizes="33vw" src={gallery.cover} unoptimized />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                    <p className="text-lg font-semibold">{gallery.name}</p>
                    <p className="text-xs opacity-75">{formatImageCount(gallery.images)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
      {activePage === "home" && settings.customBlocks
        .filter((block) => block.visible && (supportsCustomBlocks || block.type === "email-signup"))
        .map((block) => {
          const selectedGalleries = orderWebsitePortfolios(
            getWebsiteCustomPortfolioBlockIds(block, galleries)
              .map((galleryId) => galleries.find((gallery) => gallery.id === galleryId))
              .filter((gallery): gallery is PortfolioGallery => Boolean(gallery?.cover)),
            settings.portfolioOrder,
          )
          if (block.type === "portfolio" && selectedGalleries.length === 0 && mode === "published") return null

          return (
            <section
              className={`${contentWidthClass} scroll-mt-28 border-b border-current/10 p-6`}
              id={`custom-block-${block.id}`}
              key={block.id}
              style={{ order: homeBlockOrderIndex(`custom:${block.id}`) }}
            >
              {block.title && <h2 className="text-3xl font-semibold">{block.title}</h2>}
              {block.body && <p className={`mt-3 max-w-3xl whitespace-pre-line text-base leading-7 ${mutedClass}`}>{block.body}</p>}
              {block.type === "email-signup" && <EmailSignupEmbed embedCode={block.embedCode} />}
              {block.type === "portfolio" && selectedGalleries.length > 0 && (
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  {selectedGalleries.map((gallery) => (
                    <Link
                      className={`group overflow-hidden bg-black ${shapeClass} ${frameClass}`}
                      href={publicGalleryPath(gallery.id, gallery.workspaceSlug)}
                      key={gallery.id}
                      style={frameStyle}
                    >
                      <div className="relative aspect-[4/3]">
                        <Image alt={`${gallery.name} cover`} className="object-cover transition duration-300 group-hover:scale-[1.03]" fill sizes="33vw" src={gallery.cover} unoptimized />
                        <span className="absolute inset-x-0 bottom-0 bg-black/55 px-3 py-2 text-sm font-semibold text-white">{gallery.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      {activePage === "home" && settings.storyAccordion.enabled && (
        <WebsiteStoryAccordion
          accentColor={settings.siteAccentColor}
          backgroundColor={settings.siteBackgroundColor}
          heading={settings.storyAccordion.heading}
          items={settings.storyAccordion.items.map((item) => {
            const gallery = galleries.find((candidate) => candidate.id === item.galleryId)
            return {
              ...item,
              imageAlt: gallery?.name ?? "",
              imageUrl: gallery?.cover ?? "",
            }
          })}
          textColor={accessibleSiteTextColor}
        />
      )}
      {(showPageOnHome("about") || showStandalonePage("about")) && (
        <section className={`${contentWidthClass} scroll-mt-28 p-8`} id="about" style={{ order: sectionOrderIndex("page:about") }}>
          <div className={`grid gap-7 ${showAboutVideo || settings.aboutImageUrl ? "md:grid-cols-[0.72fr_1.28fr] md:items-start" : ""}`}>
            {showAboutVideo ? (
              <div className={`relative aspect-video overflow-hidden bg-black ${shapeClass} ${frameClass}`} style={frameStyle}>
                <video
                  aria-label="About the photographer video"
                  className="absolute inset-0 size-full object-contain"
                  controls
                  onError={() => setFailedAboutVideoUrl(settings.aboutVideoUrl)}
                  playsInline
                  poster={settings.aboutImageUrl || undefined}
                  preload="metadata"
                  src={settings.aboutVideoUrl}
                />
              </div>
            ) : settings.aboutImageUrl ? (
              <div className={`relative aspect-[4/5] overflow-hidden bg-black ${shapeClass} ${frameClass}`} style={frameStyle}>
                <Image alt="About the photographer" className="object-cover" fill sizes="360px" src={settings.aboutImageUrl} unoptimized />
              </div>
            ) : null}
            <div>
              {settings.showSectionHeadings["page:about"] && settings.pageCopy.aboutHeadline && (
                <h2 className="text-4xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["page:about"], settings.siteFontSize), textAlign: settings.headlineAlignment["page:about"] }}>{settings.pageCopy.aboutHeadline}</h2>
              )}
              {(settings.showSectionBodies["page:about"] ?? true) && settings.pageCopy.aboutBody && (
                <p className={`mt-5 whitespace-pre-wrap text-lg leading-8 ${mutedClass}`} style={getWebsiteAboutBodyFontSizeStyle(settings.aboutBodyFontSize, settings.siteFontSize)}>{settings.pageCopy.aboutBody}</p>
              )}
              {settings.pageCopy.aboutButtonLabel && (contactPageAvailable || aboutButtonUrl !== "#contact") && (
                <Link className={`mt-4 inline-flex rounded-md px-5 py-3 text-sm font-semibold ${theme.ctaClass}`} href={aboutButtonUrl} onClick={(event) => handleWebsiteActionClick(event, aboutButtonUrl)}>
                  {settings.pageCopy.aboutButtonLabel}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {(showPageOnHome("blog") || showStandalonePage("blog")) && (
        <section className={`${contentWidthClass} scroll-mt-28 p-8`} id="trips" style={{ order: sectionOrderIndex("page:blog") }}>
          <div>
            {settings.showSectionHeadings["page:blog"] && settings.pageCopy.blogHeadline && (
              <h2 className="text-4xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["page:blog"], settings.siteFontSize), textAlign: settings.headlineAlignment["page:blog"] }}>{settings.pageCopy.blogHeadline}</h2>
            )}
            {(settings.showSectionBodies["page:blog"] ?? true) && settings.pageCopy.blogBody && <p className={`mt-5 text-lg leading-8 ${mutedClass}`}>{settings.pageCopy.blogBody}</p>}
          </div>
          <div className="mt-8 grid gap-4">
            {settings.tripEntries.map((trip) => {
              const linkedGallery = galleries.find((gallery) => gallery.id === trip.galleryId)
              const tripLinkUrl = settings.tripSecureShareUrls[trip.id]
                ?? (linkedGallery
                  ? publicGalleryPath(linkedGallery.id, linkedGallery.workspaceSlug)
                  : getSafeWebsiteTripLinkUrl(trip.linkUrl))

              return (
                <article className="rounded-md border border-current/15 bg-black/[0.03] p-4" key={trip.id}>
                  {trip.imageUrl ? (
                    <figure className="mb-5">
                      <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-black/10">
                        <Image
                          alt={trip.imageAlt || trip.title}
                          className="object-contain"
                          fill
                          sizes="(max-width: 768px) 100vw, 1100px"
                          src={trip.imageUrl}
                        />
                      </div>
                      {trip.imageCaption ? (
                        <figcaption className={`mt-2 text-sm leading-6 ${mutedClass}`}>{trip.imageCaption}</figcaption>
                      ) : null}
                    </figure>
                  ) : null}
                  <h3 className="text-2xl font-semibold">{trip.title}</h3>
                  {getSubscriberTripMeta(trip.meta) && (
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] opacity-60">{getSubscriberTripMeta(trip.meta)}</p>
                  )}
                  <p className={`mt-4 text-base leading-7 ${mutedClass}`}>{trip.body}</p>
                  {tripLinkUrl && trip.linkLabel ? (
                    <Link className="mt-4 inline-flex text-sm font-semibold underline" href={tripLinkUrl}>
                      {trip.linkLabel}
                    </Link>
                  ) : null}
                </article>
              )
            })}
          </div>
        </section>
      )}

      {(showPageOnHome("gear") || showStandalonePage("gear")) && (
        <section className={`${contentWidthClass} scroll-mt-28 p-8`} id="gear" style={{ order: sectionOrderIndex("page:gear") }}>
          {settings.showSectionHeadings["page:gear"] && settings.pageCopy.gearHeadline && (
            <h2 className="text-4xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["page:gear"], settings.siteFontSize), textAlign: settings.headlineAlignment["page:gear"] }}>{settings.pageCopy.gearHeadline}</h2>
          )}
          {(settings.showSectionBodies["page:gear"] ?? true) && settings.pageCopy.gearBody && <p className={`mt-5 text-lg leading-8 ${mutedClass}`}>{settings.pageCopy.gearBody}</p>}
          {completedGearCategories.length > 0 && (
            <WebsiteGearGrid categories={settings.gearCategories} itemSize={settings.gearItemSize} mutedClass={mutedClass} />
          )}
        </section>
      )}

      {(showPageOnHome("articles") || showStandalonePage("articles")) && (
        <section className={`${contentWidthClass} scroll-mt-28 p-8`} id="articles" style={{ order: sectionOrderIndex("page:articles") }}>
          {settings.articleEntries.length < 2 && settings.showSectionHeadings["page:articles"] && settings.pageCopy.articlesHeadline && (
            <h2 className="text-4xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["page:articles"], settings.siteFontSize), textAlign: settings.headlineAlignment["page:articles"] }}>{settings.pageCopy.articlesHeadline}</h2>
          )}
          {settings.articleEntries.length < 2 && (settings.showSectionBodies["page:articles"] ?? true) && settings.pageCopy.articlesBody && <WebsiteArticleBody body={settings.pageCopy.articlesBody} className={`mt-5 whitespace-pre-wrap space-y-4 text-lg leading-8 ${mutedClass}`} />}
          {settings.articleEntries.length >= 2 && (
            <div>
              {selectedArticle ? (
                <article key={selectedArticle.id}>
                  <button className="inline-flex min-h-11 items-center text-sm font-semibold underline" onClick={() => openPreviewPage("articles")} type="button">Back to articles</button>
                  <h2 className="mt-5 text-4xl font-semibold">{selectedArticle.title}</h2>
                  {selectedArticle.imageUrl ? <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-xl bg-black"><Image alt={selectedArticle.imageAlt || selectedArticle.title} className="object-contain" fill sizes="(max-width: 1100px) 100vw, 1100px" src={selectedArticle.imageUrl} /></div> : null}
                  <WebsiteArticleBody body={selectedArticle.body} className={`mt-6 whitespace-pre-wrap space-y-4 text-lg leading-8 ${mutedClass}`} />
                </article>
              ) : (
                <>
                  <h2 className="text-4xl font-semibold">{settings.navigationLabels.articles || "Useful Articles"}</h2>
                  <div className="mt-7 grid gap-5 md:grid-cols-2">
                    {visibleArticleEntries.map((entry, index) => (
                      <article className={`rounded-xl border ${borderClass}`} key={entry.id}>
                        <div className="p-6"><p className={`text-xs font-semibold uppercase tracking-[0.14em] ${mutedClass}`}>Article {index + 1}</p><h3 className="mt-2 text-2xl font-semibold">{entry.title}</h3>{entry.summary ? <p className={`mt-3 leading-7 ${mutedClass}`}>{entry.summary}</p> : null}<button className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline" onClick={() => openArticle(entry.id)} type="button">Read article</button></div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      )}

      {(showPageOnHome("contact") || showStandalonePage("contact")) && !(mode === "published" && !settings.contactEmail) && (
        <section className={`${contentWidthClass} scroll-mt-28 p-8`} id="contact" style={{ order: sectionOrderIndex("page:contact") }}>
          {settings.showSectionHeadings["page:contact"] && settings.pageCopy.contactHeadline && (
            <h2 className="text-4xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(settings.headlineSize["page:contact"], settings.siteFontSize), textAlign: settings.headlineAlignment["page:contact"] }}>{settings.pageCopy.contactHeadline}</h2>
          )}
          {(settings.showSectionBodies["page:contact"] ?? true) && settings.pageCopy.contactIntro && <p className={`mt-5 whitespace-pre-wrap text-lg leading-8 ${mutedClass}`}>{settings.pageCopy.contactIntro}</p>}
            <ContactForm
              buttonClassName={`rounded-md px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${theme.ctaClass}`}
              className="mt-6 grid gap-3 md:grid-cols-2"
              disabled={mode !== "published" || !settings.contactEmail}
              disabledLabel={settings.contactEmail ? "Available on the published website" : "Add a contact email to enable this form"}
              fieldClassName={`h-11 rounded-md border bg-transparent px-3 text-sm font-normal outline-none ${borderClass}`}
              workspaceSlug={settings.subdomain}
            />
        </section>
      )}

      {settings.customPages.map((customPage, customPageIndex) => {
        const customPageKey = `custom:${customPage.id}` as const
        const shouldShow = (activePage === "home" && customPage.visible) || activePage === customPageKey
        if (!shouldShow) return null

        return (
          <section
            className={`${contentWidthClass} scroll-mt-28 p-8`}
            id={`custom-${customPage.id}`}
            key={customPage.id}
            style={{ order: sectionOrderIndex("page:custom") + customPageIndex / 10 }}
          >
            {customPage.showHeadline && customPage.title && (
              <h2 className="text-4xl font-semibold" style={{ ...getWebsiteSectionHeadlineSizeStyle(customPage.headlineSize, settings.siteFontSize), textAlign: customPage.headlineAlignment }}>{customPage.title}</h2>
            )}
            {customPage.showBody && customPage.body && (
              <p className={`mt-5 whitespace-pre-wrap text-lg leading-8 ${mutedClass}`}>{customPage.body}</p>
            )}
          </section>
        )
      })}
      </div>

      <footer
        className={`relative z-10 border-t ${borderClass} px-5 ${settings.footerSize === "compact" ? "py-4" : settings.footerSize === "spacious" ? "py-14" : "py-9"}`}
        data-testid="subscriber-website-footer"
        style={{ backgroundColor: settings.siteBackgroundColor, color: accessibleSiteTextColor }}
      >
        <div className={`${contentWidthClass} text-sm ${mutedClass}`}>
          {mode !== "published" ? (
            <div className={`${settings.footerSize === "compact" ? "mb-3 px-3 py-2" : settings.footerSize === "spacious" ? "mb-8 px-5 py-4" : "mb-6 px-4 py-3"} flex flex-col gap-2 rounded-md border border-current/10 bg-current/[0.025] text-xs sm:flex-row sm:items-center sm:justify-between`}>
              <span className="font-semibold uppercase tracking-[0.12em]">
                {hasDraft ? "Draft preview" : "Default preview"}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="size-3.5" />
                {`${settings.subdomain || "yourname"}.photoview.io`}
              </span>
            </div>
          ) : null}
          {settings.includeHomeInFooter || footerNavItems.length > 0 ? (
            <nav aria-label="Subscriber footer navigation" className={`${settings.footerSize === "compact" ? "mb-3 gap-y-1" : settings.footerSize === "spacious" ? "mb-8 gap-y-4" : "mb-6 gap-y-3"} flex flex-wrap gap-x-6 font-medium`}>
              {settings.includeHomeInFooter ? (
                <a
                  aria-current={activePage === "home" ? "page" : undefined}
                  className={`${activePage === "home" ? "font-semibold" : ""} inline-flex min-h-11 items-center hover:underline sm:min-h-0`}
                  href="#home"
                  onClick={(event) => {
                    event.preventDefault()
                    openPreviewPage("home", "#home")
                  }}
                >
                  Home
                </a>
              ) : null}
              {footerNavItems.map((page) => (
                <a
                  aria-current={activePage === page.key ? "page" : undefined}
                  className={`${activePage === page.key ? "font-semibold" : ""} inline-flex min-h-11 items-center hover:underline sm:min-h-0`}
                  href={page.href}
                  key={page.href}
                  onClick={(event) => {
                    event.preventDefault()
                    openPreviewPage(page.key, page.href)
                  }}
                >
                  {page.parent === "articles" ? `Articles · ${page.label}` : page.label}
                </a>
              ))}
            </nav>
          ) : null}
          <p className={`max-w-4xl text-xs opacity-75 ${settings.footerSize === "compact" ? "leading-4" : settings.footerSize === "spacious" ? "leading-6" : "leading-5"}`}>{SUBSCRIBER_WEBSITE_CONTENT_NOTICE}</p>
          <div className={`${settings.footerSize === "compact" ? "mt-3 gap-2 pt-3" : settings.footerSize === "spacious" ? "mt-8 gap-5 pt-7" : "mt-6 gap-4 pt-5"} flex flex-col border-t border-current/10 sm:flex-row sm:items-center sm:justify-between`}>
            <a className="inline-flex min-h-11 items-center font-semibold text-current underline-offset-4 hover:underline sm:min-h-0" href="https://photoview.io" rel="noreferrer" target="_blank">
              Created with PhotoView.io
            </a>
            <nav aria-label="PhotoView.io policies" className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <a className="inline-flex min-h-11 items-center hover:underline sm:min-h-0" href="https://photoview.io/terms" rel="noreferrer" target="_blank">Terms</a>
              <a className="inline-flex min-h-11 items-center hover:underline sm:min-h-0" href="https://photoview.io/privacy" rel="noreferrer" target="_blank">Privacy</a>
              <a className="inline-flex min-h-11 items-center hover:underline sm:min-h-0" href="https://photoview.io/copyright" rel="noreferrer" target="_blank">Copyright &amp; DMCA</a>
            </nav>
          </div>
        </div>
      </footer>
    </main>
  )
}
