import type {
  WebsiteArticleEntry,
  WebsiteTripEntry,
  WebsiteWorkPhotoItem,
} from "@/components/portfolio/portfolio-dashboard-model"
import type {
  WebsiteHeroImageFit,
  WebsiteHeroImageMode,
  WebsiteHeroImagePosition,
  WebsiteHeroLayout,
  WebsiteHeroOverlayTone,
} from "@/components/portfolio/website-builder/website-hero-controls"
import type {
  WebsitePortfolioCardSize,
  WebsiteWorkDisplayMode,
  WebsiteWorkSourceMode,
} from "@/components/portfolio/website-builder/website-portfolio-content-controls"
import type {
  WebsiteFontStyle,
  WebsiteImageShape,
} from "@/components/portfolio/website-builder/website-template-controls"
import type { GearAffiliateSettings } from "@/components/portfolio/website-gear-editor"
import type { WebsiteImageFrame } from "@/lib/website-image-frame"
import type {
  WebsiteBuilderPageKey,
  WebsiteContentWidthMode,
  WebsiteFooterSize,
  WebsiteCustomBlock,
  WebsiteCustomPage,
  WebsiteHomeBlockOrderKey,
  WebsiteHomeSectionKey,
  WebsiteHeadlineAlignment,
  WebsiteNavigationPlacement,
  WebsiteSectionOrderKey,
  WebsiteTemplate,
} from "@/lib/website-builder-rules"
import type { WebsiteGearCategory, WebsiteGearItemSize } from "@/lib/website-gear"
import type { WebsiteStoryAccordionSettings } from "@/lib/website-story-accordion"
import type {
  WebsiteRoomArtworkSize,
  WebsiteRoomFrameStyle,
  WebsiteRoomScene,
  WebsiteSignatureRailSide,
  WebsiteSignatureRailTheme,
  WebsiteSignatureRailWidth,
} from "@/lib/website-room-scene"

export type WebsiteHeroVerticalAlignment = "top" | "middle" | "bottom"

export type WebsiteBuilderSettings = {
  aboutBodyFontSize: number
  aboutImageUrl: string
  aboutVideoUrl: string
  articleEntries: WebsiteArticleEntry[]
  contentWidthMode: WebsiteContentWidthMode
  contactEmail: string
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
  featuredGalleryIds: string[]
  portfolioOrder: string[]
  portfolioGridGalleryIds: string[]
  portfolioGridOrder: string[]
  portfolioGridSelectedGalleryId: string
  portfolioGridSelectedGroupId: string
  portfolioGridSourceMode: WebsiteWorkSourceMode
  featuredPortfolioCardSize: WebsitePortfolioCardSize
  featuredPortfolioLimit: number
  filmStripGalleryId: string
  filmStripImageCount: number
  footerSize: WebsiteFooterSize
  gearAffiliate: GearAffiliateSettings
  gearCategories: WebsiteGearCategory[]
  gearItemSize: WebsiteGearItemSize
  headlineAlignment: Record<WebsiteSectionOrderKey, WebsiteHeadlineAlignment>
  headlineSize: Record<WebsiteSectionOrderKey, number>
  heroButtonLabel: string
  heroButtonUrl: string
  heroContentVerticalAlignment: WebsiteHeroVerticalAlignment
  heroEyebrow: string
  heroGalleryId: string
  heroHeadline: string
  heroHeadlineScrollSlowdown: number
  heroHeadlineScrollSpeed: number
  heroHeadlineSize: number
  heroImageFit: WebsiteHeroImageFit
  heroImageMode: WebsiteHeroImageMode
  heroImagePosition: WebsiteHeroImagePosition
  heroImageUrl: string
  heroLayout: WebsiteHeroLayout
  heroLibraryPhotoKey: string
  heroOverlayStrength: number
  heroOverlayTone: WebsiteHeroOverlayTone
  heroSubhead: string
  heroVideoPosterUrl: string
  heroVideoUrl: string
  hidePhotoNavigationButtons: boolean
  hideWebsitePhotoFileNames: boolean
  includeHomeInFooter: boolean
  homeBlockOrder: WebsiteHomeBlockOrderKey[]
  homeSectionOrder: WebsiteHomeSectionKey[]
  imageFrame: WebsiteImageFrame
  imageFrameThickness: number
  imageShape: WebsiteImageShape
  roomArtworkSize: WebsiteRoomArtworkSize
  roomFrameStyle: WebsiteRoomFrameStyle
  roomScene: WebsiteRoomScene
  signatureRailSide: WebsiteSignatureRailSide
  signatureRailTheme: WebsiteSignatureRailTheme
  signatureRailWidth: WebsiteSignatureRailWidth
  navigationLabels: Record<WebsiteBuilderPageKey, string>
  navigationPlacement: Record<WebsiteBuilderPageKey, WebsiteNavigationPlacement>
  pageCopy: {
    aboutBody: string
    aboutButtonLabel: string
    aboutButtonUrl: string
    aboutHeadline: string
    articlesBody: string
    articlesHeadline: string
    blogBody: string
    blogHeadline: string
    contactHeadline: string
    contactIntro: string
    customBody: string
    featuredWorkBody: string
    featuredWorkHeadline: string
    gearBody: string
    gearHeadline: string
    introBody: string
    introHeadline: string
    portfolioGridHeadline: string
  }
  pageOrder: WebsiteBuilderPageKey[]
  portfolioGridDisplayMode: WebsiteWorkDisplayMode
  preventImageRightClick: boolean
  sectionOrder: WebsiteSectionOrderKey[]
  scrollStackCardHeight: number
  selectedGalleryId: string
  showHeroEyebrow: boolean
  showSectionBodies: Record<WebsiteSectionOrderKey, boolean>
  showSectionHeadings: Record<WebsiteSectionOrderKey, boolean>
  showSiteIdentity: boolean
  siteAccentColor: string
  siteBackgroundColor: string
  siteBackgroundImageBrightness: number
  siteBackgroundImageLibrary: string[]
  siteBackgroundImageScreenBack: number
  siteBackgroundImageUrl: string
  siteFontSize: number
  siteFontStyle: WebsiteFontStyle
  siteLogoUrl: string
  siteName: string
  siteTextColor: string
  subdomain: string
  template: WebsiteTemplate
  storyAccordion: WebsiteStoryAccordionSettings
  tripEntries: WebsiteTripEntry[]
  visiblePages: {
    about: boolean
    articles: boolean
    blog: boolean
    contact: boolean
    custom: boolean
    gear: boolean
  }
  workDisplayMode: WebsiteWorkDisplayMode
  workSourceMode: WebsiteWorkSourceMode
}

export type WebsiteBuilderSectionKey =
  | "about"
  | "articles"
  | "contact"
  | "featuredPortfolio"
  | "filmStrip"
  | "gear"
  | "hero"
  | "portfolioGrid"
  | "textBlock"

export type WebsiteBuilderTool = "identity" | "pages" | "style"

export type WebsiteBuilderNavItem = {
  customPageId: string | null
  id: string
  label: string
  pageKey: WebsiteBuilderPageKey
  placement: WebsiteNavigationPlacement
}

export type { WebsiteWorkPhotoItem }
