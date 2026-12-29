"use client"

import { normalizeWatermarkColor } from "@/lib/watermark-style"
import { PortfolioSettingsSection } from "@/components/portfolio/portfolio-settings-section"
import { ClientReviewNotifications } from "@/components/portfolio/client-review-notifications"
import { ClientSelectionResults } from "@/components/portfolio/client-selection-results"
import {
  BarChart3,
  Camera,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cloud,
  Clock,
  CreditCard,
  Copy,
  Download,
  Eye,
  EyeOff,
  Folder,
  Gift,
  Globe2,
  Info,
  Images,
  ImagePlus,
  GripVertical,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  MousePointer2,
  Play,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  Save,
  QrCode,
  Search,
  Settings2,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  StickyNote,
  Sun,
  Tag,
  User,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { isMovVideo, isSupportedHeroVideo, prepareHeroVideoForUpload } from "@/lib/client-video-conversion"
import { createPhotoDragAutoScroller } from "@/lib/photo-drag-auto-scroll"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { type CSSProperties, type FocusEvent as ReactFocusEvent, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react"
import { AskAiHelp } from "@/components/ai/ask-ai-help"
import { LogoutButton } from "@/components/auth/logout-button"
import { ArchiveStoragePanel } from "@/components/portfolio/archive-storage-panel"
import { SafeImage } from "@/components/portfolio/safe-image"
import { WatermarkSettingsPreview } from "@/components/portfolio/watermark-settings-preview"
import {
  inferShowcaseCategory,
  libraryFilterOptions,
  settingsTabs,
  slugify,
  starterGallery,
  type AccountSummary,
  type ActivePanel,
  type AiPortfolioAction,
  type AiPortfolioSuggestion,
  type LibraryPhotoItem,
  type MobileImportPreview,
  type ShowcaseSubmitStatus,
  type WebsiteWorkPhotoItem,
  type LibraryFilter,
  type SettingsTab,
} from "@/components/portfolio/portfolio-dashboard-model"
import {
  AccountPortalButton,
  AccountUsageMeter,
  formatAccountDate,
  formatAccountStatus,
  formatBytes,
} from "@/components/portfolio/account-controls"
import { PrivacyBadge } from "@/components/portfolio/privacy-badge"
import { ReleaseNotifications } from "@/components/portfolio/release-notifications"
import { PhotoViewWorkspaceOverview } from "@/components/portfolio/photoview-workspace-overview"
import { SUBSCRIBER_SHOWCASE_ENABLED } from "@/lib/release-flags"
import { SmugMugZipImport } from "@/components/uploads/smugmug-zip-import"
import { WebsiteManagementPanel } from "@/components/portfolio/website-management-panel"
import { WebsiteBuilderToolbar } from "@/components/portfolio/website-builder/website-builder-toolbar"
import { WebsiteAddressDialog } from "@/components/portfolio/website-builder/website-address-dialog"
import {
  type WebsiteBuilderNavItem,
  type WebsiteBuilderSectionKey,
  type WebsiteBuilderSettings,
} from "@/components/portfolio/website-builder/website-builder-model"
import { WebsiteAdditionalPagesMenu } from "@/components/portfolio/website-builder/website-additional-pages-menu"
import { WebsiteHomeBlockMenu } from "@/components/portfolio/website-builder/website-home-block-menu"
import { WebsiteIdentityControls } from "@/components/portfolio/website-builder/website-identity-controls"
import { WebsiteLiveCanvas } from "@/components/portfolio/website-builder/website-live-canvas"
import { WebsiteSectionEditor } from "@/components/portfolio/website-builder/website-section-editor"
import { useWebsiteBuilderState } from "@/components/portfolio/website-builder/use-website-builder-state"
import { WebsiteTemplateControls } from "@/components/portfolio/website-builder/website-template-controls"
import { WebsiteTemplateSelector } from "@/components/portfolio/website-builder/website-template-selector"
import { WebsiteStoryAccordionControls } from "@/components/portfolio/website-builder/website-story-accordion-controls"
import { normalizeWebsitePortfolioOrder, orderWebsitePortfolios } from "@/lib/website-portfolio-order"
import { revealWebsiteCustomBlockControl } from "@/lib/website-custom-block-control"
import { socialAccountFields, SocialIcon } from "@/components/portfolio/social-account-fields"
import { TemplateGalleryPreview } from "@/components/portfolio/template-gallery-preview"
import { getWebsiteTemplatePreviewLayout } from "@/components/portfolio/website-template-mini-preview"
import { SocialScheduler } from "@/components/social/social-scheduler"
import { BlobUpload } from "@/components/uploads/blob-upload"
import { ToursWalkthrough } from "@/components/website/merlin-walkthrough"
import { TestimonialBell } from "@/components/testimonials/testimonial-bell"
import { WebsiteCanvasHint } from "@/components/website/website-canvas-hint"
import { type ClientPhotoUploadResult, uploadPhotoFromClient } from "@/lib/client-photo-upload"
import { resolvePortfolioGroupName } from "@/lib/portfolio-grouping"
import { uploadPortfolioVideo } from "@/lib/client-video-upload"
import { persistDashboardTheme, restoreDashboardTheme } from "@/lib/dashboard-theme-preference"
import { getDashboardPanelNavigationTarget, type DashboardNavigationControl } from "@/lib/dashboard-navigation"
import {
  LATEST_LIGHTROOM_PLUGIN_VERSION,
  LIGHTROOM_PLUGIN_DOWNLOAD_PATH,
} from "@/lib/lightroom-plugin-version"
import {
  ADOBE_BRIDGE_EXTENSION_DOWNLOAD_PATH,
  LATEST_ADOBE_BRIDGE_EXTENSION_VERSION,
} from "@/lib/adobe-bridge-extension-version"
import { mapWithConcurrency } from "@/lib/async-concurrency"
import { normalizeSocialAccountInput, normalizeSocialAccounts } from "@/lib/social-account-url"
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
  normalizeWebsiteAboutBodyFontSize,
  normalizeWebsiteFontSize,
  normalizeWebsiteSectionHeadlineSizes,
} from "@/lib/website-font-size"
import {
  DEFAULT_SCROLL_STACK_CARD_HEIGHT,
  normalizeScrollStackCardHeight,
} from "@/lib/website-scroll-stack"
import {
  DEFAULT_WEBSITE_HERO_HEADLINE_SIZE,
  DEFAULT_WEBSITE_HERO_SCROLL_SLOWDOWN,
  DEFAULT_WEBSITE_HERO_SCROLL_SPEED,
  normalizeWebsiteHeroHeadlineSize,
  normalizeWebsiteHeroScrollSlowdown,
  normalizeWebsiteHeroScrollSpeed,
} from "@/lib/website-hero-typography"
import {
  DEFAULT_WEBSITE_STORY_ACCORDION,
  normalizeWebsiteStoryAccordion,
} from "@/lib/website-story-accordion"
import {
  activeGalleryPhoto,
  defaultSiteSettings,
  embedPhotoKey,
  embedPortfolioPath,
  embedGalleryPath,
  getDisplayUrl,
  getMeteredPhotoUrl,
  getPhotoCover,
  getThumbnailUrl,
  type PhotoLabelField,
  isRenderableImage,
  isRenderableAsset,
  isPublicPortfolioGallery,
  isVisibleRenderableImage,
  isVisibleRenderableAsset,
  isVideoAsset,
  mergeSiteSettings,
  mobilePortfolioPath,
  normalizeAssetUrl,
  photoMatchesCover,
  publicGalleryPath,
  SITE_SETTINGS_STORAGE_KEY,
  siteTemplatePresets,
  type EmbedProfile,
  type EmbedScope,
  type PortfolioGallery,
  type PortfolioPhoto,
  type SiteSettings,
  type SmartFolderProfile,
  uniqueGalleryPhotos,
} from "@/lib/gallery-utils"
import { getWebsitePhotoDisplayLabel } from "@/lib/website-photo-labels"
import {
  normalizeWatermarkFont,
  normalizeWatermarkPosition,
  WATERMARK_FONT_OPTIONS,
  WATERMARK_POSITION_OPTIONS,
} from "@/lib/watermark-style"
import {
  createDefaultWebsiteGearCategories,
  normalizeWebsiteGearCategories,
  normalizeWebsiteGearItemSize,
  type WebsiteGearCategory,
} from "@/lib/website-gear"
import {
  getWebsiteEditHint,
  type WebsiteControlTarget,
  type WebsiteWalkthroughDestination,
  type WebsiteWalkthroughGoal,
} from "@/lib/website-walkthroughs"
import { socialSchedulerNetworks, type SocialSchedule, type SocialSchedulerNetwork } from "@/lib/social-scheduler"
import { type SubscriberOnboardingProgress } from "@/lib/onboarding-progress-rules"
import { type PortfolioGroupSummary } from "@/lib/portfolio-groups"
import {
  defaultGalleryPresentationDefaults,
  type GalleryPresentationDefaults,
} from "@/lib/gallery-presentation-defaults"
import { getWebsiteImageFramePresentation } from "@/lib/website-image-frame"
import { getWebsiteTemplateHomeCapabilities } from "@/lib/website-template-capabilities"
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
} from "@/lib/website-room-scene"
import {
  DEFAULT_WEBSITE_HOME_SECTION_ORDER,
  DEFAULT_WEBSITE_NAVIGATION_PLACEMENT,
  DEFAULT_WEBSITE_PAGE_ORDER,
  DEFAULT_WEBSITE_SECTION_ORDER,
  carryWebsiteTemplateSettings,
  findReusableWebsiteCustomBlock,
  getWebsiteHomeBlockOffsetTarget,
  getWebsiteSectionOffsetTarget,
  getWebsiteContentWidthClass,
  getWebsiteTemplateEnabledBlocks,
  getWebsiteTemplateHomeSectionOrder,
  getWebsiteTemplateSectionOrder,
  MAX_WEBSITE_CUSTOM_BLOCKS,
  MAX_WEBSITE_CUSTOM_PAGES,
  normalizeWebsiteContentWidthMode,
  normalizeWebsiteFooterSize,
  normalizeWebsiteCustomBlocks,
  normalizeWebsiteCustomPages,
  normalizeWebsiteHomeBlockOrder,
  normalizeWebsiteHeadlineAlignment,
  normalizeLegacyAboutButton,
  normalizeWebsitePageOrder,
  normalizeWebsiteNavigationPlacement,
  normalizeWebsiteSectionOrder,
  SELECTABLE_WEBSITE_TEMPLATE_IDS,
  type WebsiteBuilderPageKey,
  type WebsiteCustomBlock,
  type WebsiteCustomPage,
  type WebsiteHomeBlockOrderKey,
  type WebsiteHomeSectionKey,
  type WebsiteSectionOrderKey,
  type WebsiteTemplate,
  type WebsiteTemplateSwitchChoice,
} from "@/lib/website-builder-rules"

type Gallery = PortfolioGallery
type ImportWorkspaceTab = "bridge" | "lightroom" | "phone" | "smart-folders" | "smugmug" | "photo-upload"
type SmugMugAlbum = {
  albumKey: string
  imageCount: number
  name: string
  privacy: string
  uri: string
  webUri: string
}
type SmugMugConnectionPayload = {
  albums: SmugMugAlbum[]
  configured: boolean
  connected: boolean
  connection?: { id: string; name: string; verifiedAt: string | null }
  error?: string
}

const SITE_STORAGE_KEY = SITE_SETTINGS_STORAGE_KEY
const IMAGE_BRIGHTNESS_STORAGE_KEY = "photo-portfolio-image-brightness"
const GALLERY_TILE_SIZE_STORAGE_KEY = "photo-portfolio-gallery-tile-size"
const PORTFOLIO_PHOTO_SCALE_STORAGE_KEY = "photo-portfolio-photo-scale"
const DASHBOARD_SIDEBAR_WIDTH_STORAGE_KEY = "photoview-dashboard-sidebar-width-v1"
const DEFAULT_DASHBOARD_SIDEBAR_WIDTH = 248
const MIN_DASHBOARD_SIDEBAR_WIDTH = 220
const MAX_DASHBOARD_SIDEBAR_WIDTH = 420
const PORTFOLIO_PHOTO_TILE_BASE_SIZE = 240
const WEBSITE_BUILDER_STORAGE_KEY = "photoviewpro-website-builder-v1"
const WEBSITE_BUILDER_UI_STORAGE_KEY = "photoviewpro-website-builder-ui-v1"
const WEBSITE_EDIT_HINTS_STORAGE_KEY = "photoviewpro-website-edit-hints-v1"
const MOBILE_IMPORT_PAGE_SIZE = 50
const HERO_VIDEO_MAX_BYTES = 200 * 1024 * 1024
const HERO_VIDEO_MAX_SECONDS = 90


function getLocalVideoDuration(file: File) {
  return new Promise<number>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const video = document.createElement("video")
    const cleanUp = () => {
      video.removeAttribute("src")
      video.load()
      URL.revokeObjectURL(objectUrl)
    }

    video.preload = "metadata"
    video.onloadedmetadata = () => {
      const duration = video.duration
      cleanUp()
      if (!Number.isFinite(duration) || duration <= 0) {
        reject(new Error("The MP4 duration could not be read."))
        return
      }
      resolve(duration)
    }
    video.onerror = () => {
      cleanUp()
      reject(new Error("This MP4 video could not be read."))
    }
    video.src = objectUrl
  })
}

function restoreDashboardViewportAfterLayoutChange() {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      const main = document.querySelector("main")
      if (main && main.getBoundingClientRect().bottom <= 0) {
        window.scrollTo({ behavior: "auto", left: 0, top: 0 })
      }
    })
  })
}

const websiteTemplates: Array<{ id: WebsiteTemplate; label: string; description: string; bestFor: string }> = [
  { id: "client-proofs", label: "Client Proofs", description: "A quiet client collection with instructions and a simple portfolio grid. Enable selections and notes on each portfolio separately.", bestFor: "Wedding, portrait, and commissioned photo selections" },
  {
    id: "blank-canvas",
    label: "Blank canvas",
    description: "A completely open starting point with every built-in Home section hidden, ready to turn on, style, and reorder.",
    bestFor: "Photographers who want to build their own layout from scratch",
  },
  {
    id: "scroll-stack",
    label: "Scroll stack",
    description: "A cinematic opening flows into large portfolio panels that layer through the scroll, followed by a continuously moving image strip.",
    bestFor: "Story-led portfolios, campaigns, travel, lifestyle, and editorial work",
  },
  {
    id: "kinetic-headline",
    label: "Kinetic headline",
    description: "A full-bleed visual stage with a continuously scrolling oversized headline and restrained navigation.",
    bestFor: "Commercial campaigns, architecture, cities, and bold brand work",
  },
  {
    id: "atelier-split",
    label: "Atelier split",
    description: "A luxury identity panel beside a numbered project carousel with a segmented navigation bar.",
    bestFor: "Interiors, architecture, fashion, and premium studios",
  },
  {
    id: "triptych-stage",
    label: "Triptych stage",
    description: "Three full-height photographs form an immersive edge-to-edge stage with minimal controls.",
    bestFor: "Portraits, fashion, black-and-white, and character studies",
  },
  {
    id: "commercial-casebook",
    label: "Commercial casebook",
    description: "A concise positioning statement followed by mixed-size, labeled project cards.",
    bestFor: "Commissioned work, campaigns, directors, and creative studios",
  },
  {
    id: "studio-split",
    label: "Studio split",
    description: "A fixed dark identity panel and a rounded full-height visual stage for photographs or hero video.",
    bestFor: "Hospitality, destination, architecture, and production studios",
  },
  {
    id: "swiss-sequence",
    label: "Swiss sequence",
    description: "Tiny utility type, generous white space, and an asymmetric editorial sequence.",
    bestFor: "Fashion, fine art, editorial, and highly curated work",
  },
  {
    id: "object-stage",
    label: "Object stage",
    description: "Photographs float through generous negative space like objects arranged in a studio.",
    bestFor: "Products, still life, design, food, and crafted objects",
  },
  {
    id: "specimen-wall",
    label: "Specimen wall",
    description: "A nearly invisible interface and quiet collection wall with details revealed on hover.",
    bestFor: "Macro, nature, scientific, archival, and fine-art collections",
  },
  {
    id: "quiet-sequence",
    label: "Quiet sequence",
    description: "Fixed portfolio navigation, one precise image at a time, and an optional thumbnail index.",
    bestFor: "Architecture, landscape, artwork, and deliberate series",
  },
  {
    id: "acclaim-portfolio",
    label: "Acclaim portfolio",
    description: "A centered photographic stage with persistent navigation and a structured recognition strip.",
    bestFor: "Wedding, editorial, established professionals, and award-winning work",
  },
  {
    id: "cinematic-home",
    label: "Cinematic home",
    description: "Full-screen lead image, strong portfolio grid, and minimal navigation.",
    bestFor: "Travel, landscape, fine art",
  },
  {
    id: "editorial-rail",
    label: "Editorial rail",
    description: "A fixed ivory navigation rail and a single full-frame photograph presented with exceptional restraint.",
    bestFor: "Editorial, sports, portraits, and assignments",
  },
  {
    id: "masonry-journal",
    label: "Masonry journal",
    description: "A dark portfolio rail beside a dense, full-frame masonry wall that preserves every image shape.",
    bestFor: "Mixed-orientation portfolios and broad bodies of work",
  },
  {
    id: "dark-filmstrip",
    label: "Dark filmstrip",
    description: "A cinematic image stage with project context, full-frame viewing, and a navigable film strip.",
    bestFor: "Adventure, equestrian, landscape, and cinematic projects",
  },
  {
    id: "coral-panorama",
    label: "Coral panorama",
    description: "An oversized studio identity above a horizontally scrolling two-row contact sheet with a two-image viewing mode.",
    bestFor: "Commercial, lifestyle, fashion, and high-volume assignment work",
  },
  {
    id: "editorial-story",
    label: "Editorial story",
    description: "An immersive cover photograph, narrative introduction, and story-first portfolio controls.",
    bestFor: "Documentary projects and photo essays",
  },
  {
    id: "cinematic-chapters",
    label: "Cinematic chapters",
    description: "A dark image stage with chapter navigation, frame view, and a contact-sheet alternative.",
    bestFor: "Night work and cinematic series",
  },
  {
    id: "museum-index",
    label: "Museum index",
    description: "A spacious exhibition-catalog layout with a project index and precise single-image viewing.",
    bestFor: "Fine art and collector-facing work",
  },
  {
    id: "quiet-portfolio-index",
    label: "Quiet portfolio index",
    description: "A softly screened photograph introduces the work before a spacious two-column portfolio index.",
    bestFor: "Landscape, nature, fine art, and photographers with several collections",
  },
  {
    id: "story-journal",
    label: "Story journal",
    description: "Homepage copy, trip/blog emphasis, and selected portfolios woven into the page.",
    bestFor: "Trips, essays, long-form stories",
  },
  {
    id: "clean-grid",
    label: "Clean portfolio grid",
    description: "Fast scanning, clear gallery cards, and a simple About and Contact path.",
    bestFor: "Prosumer portfolios and collections",
  },
  {
    id: "creator-studio",
    label: "Creator studio",
    description: "Adds gear, articles, social links, and a stronger creator/publisher layout.",
    bestFor: "Photography creators",
  },
  {
    id: "museum-wall",
    label: "Museum wall",
    description: "Quiet white space, framed featured images, and a refined gallery entrance.",
    bestFor: "Fine art and black-and-white work",
  },
  {
    id: "travel-atlas",
    label: "Travel atlas",
    description: "A destination-led homepage with trip sections, map-like pacing, and portfolio links.",
    bestFor: "Travel portfolios and location stories",
  },
  {
    id: "editorial-magazine",
    label: "Editorial magazine",
    description: "Large headline, layered image moments, and article-forward homepage rhythm.",
    bestFor: "Storytelling and essays",
  },
  {
    id: "minimal-white",
    label: "Minimal white",
    description: "Bright, sparse, typography-led pages where the photographs do most of the work.",
    bestFor: "Clean personal portfolios",
  },
  {
    id: "darkroom",
    label: "Darkroom",
    description: "Deep black presentation with a single dramatic lead image and restrained navigation.",
    bestFor: "Night, landscape, and cinematic images",
  },
  {
    id: "mosaic-board",
    label: "Mosaic board",
    description: "Mixed-size tiles for portfolios with portrait, landscape, square, and panoramic work.",
    bestFor: "Mixed-orientation collections",
  },
  {
    id: "landing-portfolios",
    label: "Landing + portfolios",
    description: "A simple sales-style introduction followed quickly by selected portfolio cards.",
    bestFor: "Photographers who want a clear welcome page",
  },
  {
    id: "portfolio-index",
    label: "Portfolio index",
    description: "Structured browsing with a left-side portfolio list and a clean cover grid.",
    bestFor: "Large collections and many galleries",
  },
  {
    id: "article-first",
    label: "Article first",
    description: "Prioritizes useful articles, recent posts, and SEO content around the portfolio.",
    bestFor: "Photographers building search traffic",
  },
  {
    id: "split-hero",
    label: "Split hero",
    description: "A balanced opening with a strong statement beside a featured image and quick portfolio links.",
    bestFor: "Personal brands and polished intros",
  },
  {
    id: "panorama-scroll",
    label: "Panorama scroll",
    description: "Wide image bands and horizontal-feeling sections built for landscapes and big travel work.",
    bestFor: "Panoramas and destination work",
  },
  {
    id: "about-first",
    label: "About first",
    description: "Leads with the photographer's story, then moves visitors into featured portfolios.",
    bestFor: "Relationship-driven photographers",
  },
  {
    id: "gear-notebook",
    label: "Gear notebook",
    description: "Blends portfolios with gear notes, field stories, and useful recommendations.",
    bestFor: "Creators with gear and article content",
  },
  {
    id: "social-hub",
    label: "Social hub",
    description: "A compact homepage that routes visitors to portfolios, articles, social profiles, and contact.",
    bestFor: "Photographers sharing across platforms",
  },
  {
    id: "wedding-air",
    label: "Wedding air",
    description: "Soft whites, gentle serif headlines, and romantic image placement without becoming a proofing site.",
    bestFor: "Romantic, people, and event-adjacent portfolios",
  },
  {
    id: "fashion-panel",
    label: "Fashion panel",
    description: "A stylish editorial split with oversized type, image panels, and a confident photographer mark.",
    bestFor: "Portrait, fashion, and personal brand work",
  },
  {
    id: "street-poster",
    label: "Street poster",
    description: "Bold high-contrast typography over a gritty image stage with a strong call to view work.",
    bestFor: "Street, black-and-white, and urban collections",
  },
  {
    id: "portrait-card",
    label: "Portrait card",
    description: "Centered identity card, clean portrait lead, and simple pathways into portfolios and contact.",
    bestFor: "Portrait photographers and creators",
  },
  {
    id: "coastal-clean",
    label: "Coastal clean",
    description: "Cool blue-white palette, wide imagery, and relaxed spacing for bright scenic portfolios.",
    bestFor: "Coastal, nature, and travel work",
  },
  {
    id: "monochrome-zine",
    label: "Monochrome zine",
    description: "Black-and-white editorial blocks, small caps, and a printed-magazine browsing feel.",
    bestFor: "Documentary and black-and-white series",
  },
  {
    id: "botanical-soft",
    label: "Botanical soft",
    description: "Warm green notes, cream backgrounds, and calmer story sections around the photography.",
    bestFor: "Nature, gardens, macro, and quiet travel",
  },
  {
    id: "bold-color",
    label: "Bold color",
    description: "Confident color blocking, punchy headline scale, and graphic cards for vivid portfolios.",
    bestFor: "Color-forward creative work",
  },
  {
    id: "fine-art-index",
    label: "Fine art index",
    description: "Gallery catalog pacing with generous white space, labels, and collection-first browsing.",
    bestFor: "Fine art portfolios and print-ready collections",
  },
  {
    id: "gallery-wall",
    label: "Gallery wall",
    description: "A clean title bar above a full-screen wall of selected portfolio cover images.",
    bestFor: "Portfolio cover grids and visual indexes",
  },
  {
    id: "gallery-room",
    label: "Gallery room",
    description: "Stage a selected photograph in a choice of real interiors, with responsive artwork-first viewing on phones.",
    bestFor: "Fine art, print sales, interiors, and collector-facing work",
  },
  {
    id: "adventure-map",
    label: "Adventure map",
    description: "Location-led hero, route-inspired navigation, and featured trips arranged like field notes.",
    bestFor: "Travel, expedition, and location portfolios",
  },
  {
    id: "gallery-luxe",
    label: "Gallery luxe",
    description: "Elegant dark champagne tones, premium spacing, and a polished gallery presentation.",
    bestFor: "Collectors, premium portfolios, and showcase sites",
  },
  {
    id: "studio-card",
    label: "Studio card",
    description: "A compact studio homepage with a strong business card feel and quick portfolio access.",
    bestFor: "Simple professional photographer websites",
  },
]

const websiteTemplateOptions = SELECTABLE_WEBSITE_TEMPLATE_IDS
  .map((templateId) => websiteTemplates.find((template) => template.id === templateId))
  .filter((template): template is (typeof websiteTemplates)[number] => Boolean(template))

const websiteBlockOptions: Array<{ key: keyof WebsiteBuilderSettings["enabledBlocks"]; label: string; note: string }> = [
  { key: "hero", label: "Hero", note: "The first screen visitors see, using a selected image or rotating portfolio covers." },
  { key: "filmStrip", label: "Film strip", note: "A movable row of full-frame previews from one portfolio." },
  { key: "textBlock", label: "Intro text", note: "A short welcome, artist statement, or positioning paragraph." },
  { key: "callToAction", label: "Hero button", note: "Add calls to view portfolios, contact you, or read articles." },
  { key: "portfolioGrid", label: "All portfolios", note: "Show the complete public portfolio collection. This is separate from Featured work." },
  { key: "featuredPortfolio", label: "Featured work", note: "Highlight a curated selection. Hiding it does not hide the separate All portfolios block." },
  { key: "gear", label: "What's in My Bag", note: "Show gear and affiliate links when that page is enabled." },
  { key: "articles", label: "Articles", note: "Surface fresh writing for SEO and reader engagement." },
]

const websitePageOptions: Array<{ key: keyof WebsiteBuilderSettings["enabledPages"]; label: string; note: string }> = [
  { key: "home", label: "Home", note: "The website landing page built from the blocks below." },
  { key: "about", label: "About me", note: "Photographer bio, story, portraits, and contact context." },
  { key: "gear", label: "What's in My Bag", note: "Camera gear, recommendations, and affiliate links." },
  { key: "blog", label: "Trips / Blog", note: "Travel notes, shoots, stories, and updates." },
  { key: "articles", label: "Useful Articles", note: "SEO-friendly educational content for prospects and visitors." },
  { key: "contact", label: "Contact", note: "A simple way for visitors to reach the photographer." },
  { key: "custom", label: "Custom page", note: "One extra subscriber-defined page to start." },
]
type WebsiteTemplateStylePreset = Pick<
  WebsiteBuilderSettings,
  "imageFrame" | "imageFrameThickness" | "imageShape" | "siteAccentColor" | "siteBackgroundColor" | "siteFontStyle" | "siteTextColor" | "workDisplayMode"
> & Partial<Pick<WebsiteBuilderSettings, "featuredPortfolioCardSize" | "featuredPortfolioLimit" | "heroLayout" | "heroOverlayStrength" | "heroOverlayTone" | "homeSectionOrder" | "sectionOrder" | "workSourceMode">>

const websiteTemplateStylePresets: Record<WebsiteTemplate, WebsiteTemplateStylePreset> = {
  "acclaim-portfolio": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#222222", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#222222", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "portfolioGrid", "featuredPortfolio", "textBlock"] },
  "adventure-map": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#d87934", siteBackgroundColor: "#f4efe2", siteFontStyle: "mono", siteTextColor: "#1f261f", workDisplayMode: "film-strip" },
  "article-first": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#0f5f73", siteBackgroundColor: "#f8f5ef", siteFontStyle: "editorial", siteTextColor: "#141414", workDisplayMode: "cover-cards" },
  "about-first": { imageFrame: "print", imageFrameThickness: 8, imageShape: "arch", siteAccentColor: "#a87844", siteBackgroundColor: "#f2e8da", siteFontStyle: "classic", siteTextColor: "#27211b", workDisplayMode: "cover-cards" },
  "atelier-split": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#183c2e", siteBackgroundColor: "#efebe3", siteFontStyle: "classic", siteTextColor: "#183c2e", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "blank-canvas": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#1f2a24", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#1e211d", workDisplayMode: "thumbnail-grid", featuredPortfolioCardSize: "compact", featuredPortfolioLimit: 0, homeSectionOrder: ["hero", "filmStrip", "textBlock", "featuredPortfolio", "portfolioGrid"] },
  "bold-color": { imageFrame: "none", imageFrameThickness: 1, imageShape: "pill", siteAccentColor: "#ffcf33", siteBackgroundColor: "#1436d8", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "slideshow", homeSectionOrder: ["hero", "portfolioGrid", "textBlock", "featuredPortfolio"] },
  "botanical-soft": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "pill", siteAccentColor: "#6d8f61", siteBackgroundColor: "#eef2e4", siteFontStyle: "classic", siteTextColor: "#25301f", workDisplayMode: "thumbnail-grid" },
  "cinematic-chapters": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#b88945", siteBackgroundColor: "#080808", siteFontStyle: "clean", siteTextColor: "#f3f0e9", workDisplayMode: "film-strip", workSourceMode: "featured", homeSectionOrder: ["hero", "featuredPortfolio", "textBlock", "portfolioGrid"] },
  "cinematic-home": { imageFrame: "gold", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#d8a84f", siteBackgroundColor: "#101210", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "film-strip" },
  "coral-panorama": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#eb5b43", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#eb5b43", workDisplayMode: "full-frame-grid", workSourceMode: "all", homeSectionOrder: ["portfolioGrid", "hero", "featuredPortfolio", "textBlock", "filmStrip"] },
  "dark-filmstrip": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#b4a083", siteBackgroundColor: "#101010", siteFontStyle: "classic", siteTextColor: "#f4f1eb", workDisplayMode: "film-strip", workSourceMode: "featured", homeSectionOrder: ["hero", "filmStrip", "featuredPortfolio", "textBlock", "portfolioGrid"] },
  "client-proofs": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#222222", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#171814", workDisplayMode: "thumbnail-grid", homeSectionOrder: ["textBlock", "portfolioGrid", "hero", "featuredPortfolio"] },
  "clean-grid": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#222222", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#171814", workDisplayMode: "thumbnail-grid", homeSectionOrder: ["portfolioGrid", "hero", "featuredPortfolio", "textBlock"] },
  "coastal-clean": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "soft", siteAccentColor: "#4795bd", siteBackgroundColor: "#edf7fb", siteFontStyle: "clean", siteTextColor: "#14303f", workDisplayMode: "slideshow" },
  "commercial-casebook": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#171717", siteBackgroundColor: "#f3f3f0", siteFontStyle: "clean", siteTextColor: "#171717", workDisplayMode: "cover-cards", workSourceMode: "featured", homeSectionOrder: ["textBlock", "portfolioGrid", "featuredPortfolio", "hero"] },
  "creator-studio": { imageFrame: "gold", imageFrameThickness: 3, imageShape: "soft", siteAccentColor: "#d8a84f", siteBackgroundColor: "#f7f1e4", siteFontStyle: "clean", siteTextColor: "#211b13", workDisplayMode: "cover-cards" },
  darkroom: { imageFrame: "gold", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#bf8a35", siteBackgroundColor: "#000000", siteFontStyle: "classic", siteTextColor: "#ffffff", workDisplayMode: "film-strip" },
  "editorial-rail": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#6e9ba0", siteBackgroundColor: "#f6f5f1", siteFontStyle: "clean", siteTextColor: "#202224", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "filmStrip", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "editorial-story": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#9d442f", siteBackgroundColor: "#f2efea", siteFontStyle: "editorial", siteTextColor: "#181817", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "textBlock", "featuredPortfolio", "portfolioGrid"] },
  "editorial-magazine": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#c75f3c", siteBackgroundColor: "#fbf7ef", siteFontStyle: "editorial", siteTextColor: "#171814", workDisplayMode: "cover-cards", homeSectionOrder: ["textBlock", "hero", "featuredPortfolio", "portfolioGrid"] },
  "fashion-panel": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#c99a5a", siteBackgroundColor: "#f4eee7", siteFontStyle: "editorial", siteTextColor: "#17110d", workDisplayMode: "slideshow" },
  "fine-art-index": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#282828", siteBackgroundColor: "#faf8f3", siteFontStyle: "classic", siteTextColor: "#171814", workDisplayMode: "thumbnail-grid" },
  "gallery-wall": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#ffffff", siteBackgroundColor: "#9a9d9d", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "thumbnail-grid", workSourceMode: "featured", homeSectionOrder: ["portfolioGrid", "featuredPortfolio", "hero", "textBlock"] },
  "gallery-room": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#d8a84f", siteBackgroundColor: "#141813", siteFontStyle: "classic", siteTextColor: "#ffffff", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "filmStrip", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "gallery-luxe": { imageFrame: "gold", imageFrameThickness: 4, imageShape: "soft", siteAccentColor: "#caa46a", siteBackgroundColor: "#17130f", siteFontStyle: "classic", siteTextColor: "#f7ead8", workDisplayMode: "cover-cards" },
  "gear-notebook": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#2d6e63", siteBackgroundColor: "#f3ead9", siteFontStyle: "mono", siteTextColor: "#25211b", workDisplayMode: "thumbnail-grid", homeSectionOrder: ["textBlock", "portfolioGrid", "hero", "featuredPortfolio"] },
  "landing-portfolios": { imageFrame: "gold", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#d8a84f", siteBackgroundColor: "#f9f6ef", siteFontStyle: "clean", siteTextColor: "#171814", workDisplayMode: "thumbnail-grid" },
  "kinetic-headline": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#f15b40", siteBackgroundColor: "#101821", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "portfolioGrid", "featuredPortfolio", "textBlock"] },
  "minimal-white": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#111111", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#161616", workDisplayMode: "thumbnail-grid" },
  "masonry-journal": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#d9d2c5", siteBackgroundColor: "#f4f1eb", siteFontStyle: "clean", siteTextColor: "#171717", workDisplayMode: "full-frame-grid", workSourceMode: "all", homeSectionOrder: ["portfolioGrid", "hero", "filmStrip", "featuredPortfolio", "textBlock"] },
  "monochrome-zine": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "square", siteAccentColor: "#ffffff", siteBackgroundColor: "#111111", siteFontStyle: "mono", siteTextColor: "#ffffff", workDisplayMode: "cover-cards" },
  "object-stage": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#252525", siteBackgroundColor: "#f4f2ed", siteFontStyle: "clean", siteTextColor: "#171717", workDisplayMode: "full-frame-grid", workSourceMode: "all", homeSectionOrder: ["hero", "portfolioGrid", "featuredPortfolio", "textBlock"] },
  "mosaic-board": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#d8a84f", siteBackgroundColor: "#f4f0e8", siteFontStyle: "clean", siteTextColor: "#171814", workDisplayMode: "thumbnail-grid" },
  "museum-index": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#7d2f29", siteBackgroundColor: "#f7f4ee", siteFontStyle: "classic", siteTextColor: "#161616", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "quiet-portfolio-index": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#5b665d", siteBackgroundColor: "#f7f5ef", siteFontStyle: "classic", siteTextColor: "#20231f", workDisplayMode: "thumbnail-grid", heroLayout: "overlay", heroOverlayStrength: 72, heroOverlayTone: "light", homeSectionOrder: ["hero", "portfolioGrid", "featuredPortfolio", "textBlock"] },
  "museum-wall": { imageFrame: "print", imageFrameThickness: 10, imageShape: "square", siteAccentColor: "#8c785c", siteBackgroundColor: "#f8f4ec", siteFontStyle: "classic", siteTextColor: "#171814", workDisplayMode: "thumbnail-grid", homeSectionOrder: ["featuredPortfolio", "portfolioGrid", "hero", "textBlock"] },
  "panorama-scroll": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "soft", siteAccentColor: "#5c7e92", siteBackgroundColor: "#eef3f4", siteFontStyle: "clean", siteTextColor: "#1d2e35", workDisplayMode: "slideshow", homeSectionOrder: ["hero", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "portfolio-index": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#6c6c5f", siteBackgroundColor: "#f6f3ec", siteFontStyle: "clean", siteTextColor: "#1f1f1d", workDisplayMode: "thumbnail-grid" },
  "portrait-card": { imageFrame: "print", imageFrameThickness: 8, imageShape: "arch", siteAccentColor: "#a87855", siteBackgroundColor: "#efe2d7", siteFontStyle: "classic", siteTextColor: "#211713", workDisplayMode: "cover-cards", homeSectionOrder: ["textBlock", "featuredPortfolio", "hero", "portfolioGrid"] },
  "quiet-sequence": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#202020", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#202020", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "filmStrip", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "scroll-stack": { imageFrame: "none", imageFrameThickness: 1, imageShape: "pill", siteAccentColor: "#d7ef45", siteBackgroundColor: "#eef0e7", siteFontStyle: "clean", siteTextColor: "#11140f", workDisplayMode: "film-strip", workSourceMode: "featured", homeSectionOrder: ["hero", "featuredPortfolio", "filmStrip", "textBlock", "portfolioGrid"] },
  "social-hub": { imageFrame: "gold", imageFrameThickness: 2, imageShape: "pill", siteAccentColor: "#d8a84f", siteBackgroundColor: "#101210", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "film-strip" },
  "specimen-wall": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#161616", siteBackgroundColor: "#ffffff", siteFontStyle: "clean", siteTextColor: "#161616", workDisplayMode: "full-frame-grid", workSourceMode: "all", homeSectionOrder: ["portfolioGrid", "hero", "featuredPortfolio", "textBlock"] },
  "split-hero": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#a97945", siteBackgroundColor: "#f3eadf", siteFontStyle: "clean", siteTextColor: "#1e1a16", workDisplayMode: "slideshow", homeSectionOrder: ["hero", "textBlock", "portfolioGrid", "featuredPortfolio"] },
  "studio-card": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "pill", siteAccentColor: "#d8a84f", siteBackgroundColor: "#f7f2e8", siteFontStyle: "clean", siteTextColor: "#1e211d", workDisplayMode: "cover-cards" },
  "studio-split": { imageFrame: "none", imageFrameThickness: 1, imageShape: "pill", siteAccentColor: "#ffffff", siteBackgroundColor: "#111111", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "slideshow", workSourceMode: "featured", homeSectionOrder: ["hero", "featuredPortfolio", "portfolioGrid", "textBlock"] },
  "street-poster": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#f4cc55", siteBackgroundColor: "#111111", siteFontStyle: "mono", siteTextColor: "#ffffff", workDisplayMode: "slideshow" },
  "story-journal": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "soft", siteAccentColor: "#a87645", siteBackgroundColor: "#f5eadb", siteFontStyle: "classic", siteTextColor: "#251f18", workDisplayMode: "cover-cards", homeSectionOrder: ["textBlock", "featuredPortfolio", "hero", "portfolioGrid"] },
  "swiss-sequence": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#111111", siteBackgroundColor: "#fbfbf8", siteFontStyle: "mono", siteTextColor: "#111111", workDisplayMode: "full-frame-grid", workSourceMode: "all", homeSectionOrder: ["portfolioGrid", "hero", "featuredPortfolio", "textBlock"] },
  "travel-atlas": { imageFrame: "thin", imageFrameThickness: 2, imageShape: "soft", siteAccentColor: "#d87934", siteBackgroundColor: "#efe8da", siteFontStyle: "mono", siteTextColor: "#1d251e", workDisplayMode: "film-strip", homeSectionOrder: ["hero", "portfolioGrid", "textBlock", "featuredPortfolio"] },
  "triptych-stage": { imageFrame: "none", imageFrameThickness: 1, imageShape: "square", siteAccentColor: "#ffffff", siteBackgroundColor: "#000000", siteFontStyle: "clean", siteTextColor: "#ffffff", workDisplayMode: "slideshow", workSourceMode: "all", homeSectionOrder: ["portfolioGrid", "hero", "featuredPortfolio", "textBlock"] },
  "wedding-air": { imageFrame: "thin", imageFrameThickness: 1, imageShape: "pill", siteAccentColor: "#d7a7a1", siteBackgroundColor: "#fff7f4", siteFontStyle: "classic", siteTextColor: "#2b2020", workDisplayMode: "cover-cards" },
}

const websiteTemplatesWithoutPositionableHeroCopy = new Set<WebsiteTemplate>([
  "acclaim-portfolio",
  "commercial-casebook",
  "coral-panorama",
  "gallery-room",
  "editorial-rail",
  "masonry-journal",
  "object-stage",
  "quiet-sequence",
  "specimen-wall",
  "swiss-sequence",
  "triptych-stage",
])
const websitePageLabels: Record<WebsiteBuilderPageKey, string> = {
  about: "About me",
  articles: "Useful Articles",
  blog: "Trips / Blog",
  contact: "Contact",
  custom: "Custom page",
  gear: "What's in My Bag",
  home: "Home",
}
const websiteSectionLabels: Record<WebsiteBuilderSectionKey, string> = {
  about: "About page",
  articles: "Useful Articles",
  contact: "Contact form",
  featuredPortfolio: "Featured work",
  filmStrip: "Film strip",
  gear: "What's in My Bag",
  hero: "Hero",
  portfolioGrid: "All portfolios",
  textBlock: "Intro text",
}
const websitePreviewNavLabels: Record<WebsiteBuilderPageKey, string> = {
  about: "About",
  articles: "Articles",
  blog: "Trips",
  contact: "Contact",
  custom: "Custom",
  gear: "What's in My Bag",
  home: "Home",
}
const websiteBuilderPageKeys = Object.keys(websitePageLabels) as WebsiteBuilderPageKey[]
const websiteBuilderSectionKeys = Object.keys(websiteSectionLabels) as WebsiteBuilderSectionKey[]
function getWebsitePhotoTitle(photo: PortfolioPhoto, fallback: string) {
  return photo.caption?.trim() || photo.title?.trim() || photo.fileName?.trim() || fallback
}

function getWebsiteGalleryPhotoItems(gallery?: Gallery, hideWebsitePhotoFileNames = false): WebsiteWorkPhotoItem[] {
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

function getHomeBlockFromSectionKey(sectionKey: WebsiteSectionOrderKey): WebsiteHomeSectionKey | null {
  if (!sectionKey.startsWith("home:")) return null

  return sectionKey.replace("home:", "") as WebsiteHomeSectionKey
}

function getPageFromSectionKey(sectionKey: WebsiteSectionOrderKey): Exclude<WebsiteBuilderPageKey, "home"> | null {
  if (!sectionKey.startsWith("page:")) return null

  return sectionKey.replace("page:", "") as Exclude<WebsiteBuilderPageKey, "home">
}

function getWebsiteBuilderSectionForPage(pageKey: WebsiteBuilderPageKey): WebsiteBuilderSectionKey {
  if (pageKey === "home") return "hero"
  if (pageKey === "about") return "about"
  if (pageKey === "gear") return "gear"
  if (pageKey === "contact") return "contact"

  return "articles"
}

function createDefaultWebsiteSettings(galleries: Gallery[], subscriberName = "Photography Portfolio"): WebsiteBuilderSettings {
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
    gearAffiliate: {
      accountId: "",
      affiliateStatus: "unanswered",
      customRetailerUrl: "",
      retailer: "",
    },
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
    includeHomeInFooter: false,
    hideWebsitePhotoFileNames: false,
    heroLibraryPhotoKey: "",
    homeSectionOrder: [...DEFAULT_WEBSITE_HOME_SECTION_ORDER],
    homeBlockOrder: [...DEFAULT_WEBSITE_HOME_SECTION_ORDER],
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
    siteName: subscriberName,
    siteTextColor: "#171814",
    showSiteIdentity: true,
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
    workDisplayMode: "thumbnail-grid",
    workSourceMode: "featured",
  }
}

function mergeWebsiteBuilderSettings(
  current: WebsiteBuilderSettings,
  parsedSettings: Partial<WebsiteBuilderSettings>,
): WebsiteBuilderSettings {
  const isLegacyDefaultCustomTrips = parsedSettings.customPageTitle === "Trips"
  const normalizedLegacyAboutButton = normalizeLegacyAboutButton(
    parsedSettings.pageCopy?.aboutButtonLabel,
    parsedSettings.pageCopy?.aboutButtonUrl,
  )
  const legacyCustomPage: WebsiteCustomPage = {
    body: parsedSettings.pageCopy?.customBody ?? current.pageCopy.customBody,
    headlineAlignment: parsedSettings.headlineAlignment?.["page:custom"] ?? current.headlineAlignment["page:custom"],
    headlineSize: parsedSettings.headlineSize?.["page:custom"] ?? current.headlineSize["page:custom"],
    id: "custom-1",
    navigationLabel: parsedSettings.navigationLabels?.custom ?? current.navigationLabels.custom,
    navigationPlacement: parsedSettings.navigationPlacement?.custom ?? current.navigationPlacement.custom,
    showBody: parsedSettings.showSectionBodies?.["page:custom"] ?? current.showSectionBodies["page:custom"],
    showHeadline: parsedSettings.showSectionHeadings?.["page:custom"] ?? current.showSectionHeadings["page:custom"],
    showInNavigation: isLegacyDefaultCustomTrips
      ? false
      : parsedSettings.enabledPages?.custom ?? current.enabledPages.custom,
    title: isLegacyDefaultCustomTrips
      ? current.customPageTitle
      : parsedSettings.customPageTitle ?? current.customPageTitle,
    visible: isLegacyDefaultCustomTrips
      ? false
      : parsedSettings.visiblePages?.custom ?? parsedSettings.enabledPages?.custom ?? current.visiblePages.custom,
  }
  const customBlocks = normalizeWebsiteCustomBlocks(parsedSettings.customBlocks)
  return {
    ...current,
    ...parsedSettings,
    articleEntries: Array.isArray(parsedSettings.articleEntries) ? parsedSettings.articleEntries : current.articleEntries,
    aboutBodyFontSize: normalizeWebsiteAboutBodyFontSize(parsedSettings.aboutBodyFontSize, current.aboutBodyFontSize),
    contentWidthMode: normalizeWebsiteContentWidthMode(parsedSettings.contentWidthMode),
    footerSize: normalizeWebsiteFooterSize(parsedSettings.footerSize),
    includeHomeInFooter: parsedSettings.includeHomeInFooter === true,
    siteFontSize: normalizeWebsiteFontSize(parsedSettings.siteFontSize, current.siteFontSize),
    customBlocks,
    customPageTitle: isLegacyDefaultCustomTrips ? current.customPageTitle : parsedSettings.customPageTitle ?? current.customPageTitle,
    customPages: normalizeWebsiteCustomPages(parsedSettings.customPages, legacyCustomPage),
    gearItemSize: normalizeWebsiteGearItemSize(parsedSettings.gearItemSize),
    enabledBlocks: {
      ...current.enabledBlocks,
      ...parsedSettings.enabledBlocks,
    },
    enabledPages: {
      ...current.enabledPages,
      ...parsedSettings.enabledPages,
      home: true,
      custom: isLegacyDefaultCustomTrips ? false : parsedSettings.enabledPages?.custom ?? current.enabledPages.custom,
    },
    visiblePages: {
      ...current.visiblePages,
      ...(parsedSettings.visiblePages ?? parsedSettings.enabledPages),
      custom: isLegacyDefaultCustomTrips
        ? false
        : parsedSettings.visiblePages?.custom ?? parsedSettings.enabledPages?.custom ?? current.visiblePages.custom,
    },
    featuredGalleryIds: Array.isArray(parsedSettings.featuredGalleryIds) ? parsedSettings.featuredGalleryIds : current.featuredGalleryIds,
    portfolioOrder: normalizeWebsitePortfolioOrder(parsedSettings.portfolioOrder, current.portfolioOrder),
    portfolioGridGalleryIds: Array.isArray(parsedSettings.portfolioGridGalleryIds)
      ? parsedSettings.portfolioGridGalleryIds
      : current.portfolioGridGalleryIds,
    portfolioGridOrder: normalizeWebsitePortfolioOrder(parsedSettings.portfolioGridOrder, current.portfolioGridOrder),
    portfolioGridSelectedGalleryId: typeof parsedSettings.portfolioGridSelectedGalleryId === "string"
      ? parsedSettings.portfolioGridSelectedGalleryId
      : current.portfolioGridSelectedGalleryId,
    portfolioGridSelectedGroupId: typeof parsedSettings.portfolioGridSelectedGroupId === "string"
      ? parsedSettings.portfolioGridSelectedGroupId
      : current.portfolioGridSelectedGroupId,
    portfolioGridSourceMode: parsedSettings.portfolioGridSourceMode === "featured"
      || parsedSettings.portfolioGridSourceMode === "gallery"
      || parsedSettings.portfolioGridSourceMode === "single"
      || parsedSettings.portfolioGridSourceMode === "all"
        ? parsedSettings.portfolioGridSourceMode
        : current.portfolioGridSourceMode,
    featuredPortfolioCardSize:
      parsedSettings.featuredPortfolioCardSize === "compact"
      || parsedSettings.featuredPortfolioCardSize === "small"
      || parsedSettings.featuredPortfolioCardSize === "large"
        ? parsedSettings.featuredPortfolioCardSize
        : "medium",
    featuredPortfolioLimit: Math.max(0, Math.floor(Number(parsedSettings.featuredPortfolioLimit) || 0)),
    filmStripGalleryId: typeof parsedSettings.filmStripGalleryId === "string"
      ? parsedSettings.filmStripGalleryId
      : current.filmStripGalleryId,
    filmStripImageCount: Math.max(3, Math.min(16, Number(parsedSettings.filmStripImageCount) || current.filmStripImageCount)),
    heroImageFit:
      parsedSettings.heroImageFit === "contain" || parsedSettings.heroImageFit === "cover"
        ? parsedSettings.heroImageFit
        : current.heroImageFit,
    heroEyebrow:
      typeof parsedSettings.heroEyebrow === "string"
      && ["selected story", "selected work"].includes(parsedSettings.heroEyebrow.trim().toLowerCase())
        ? ""
        : parsedSettings.heroEyebrow ?? current.heroEyebrow,
    heroHeadlineSize: normalizeWebsiteHeroHeadlineSize(parsedSettings.heroHeadlineSize, current.heroHeadlineSize),
    heroContentVerticalAlignment:
      parsedSettings.heroContentVerticalAlignment === "top"
      || parsedSettings.heroContentVerticalAlignment === "bottom"
        ? parsedSettings.heroContentVerticalAlignment
        : "middle",
    heroHeadlineScrollSlowdown: normalizeWebsiteHeroScrollSlowdown(parsedSettings.heroHeadlineScrollSlowdown, current.heroHeadlineScrollSlowdown),
    heroHeadlineScrollSpeed: normalizeWebsiteHeroScrollSpeed(parsedSettings.heroHeadlineScrollSpeed, current.heroHeadlineScrollSpeed),
    heroOverlayTone: parsedSettings.heroOverlayTone === "light" ? "light" : "dark",
    gearAffiliate: {
      ...current.gearAffiliate,
      ...parsedSettings.gearAffiliate,
    },
    gearCategories: normalizeWebsiteGearCategories(parsedSettings.gearCategories),
    pageCopy: {
      ...current.pageCopy,
      ...parsedSettings.pageCopy,
      ...normalizedLegacyAboutButton,
    },
    navigationLabels: {
      ...current.navigationLabels,
      ...parsedSettings.navigationLabels,
      gear:
        !parsedSettings.navigationLabels?.gear || parsedSettings.navigationLabels.gear === "Gear"
          ? current.navigationLabels.gear
          : parsedSettings.navigationLabels.gear,
    },
    navigationPlacement: normalizeWebsiteNavigationPlacement(parsedSettings.navigationPlacement),
    headlineAlignment: normalizeWebsiteHeadlineAlignment(parsedSettings.headlineAlignment),
    headlineSize: normalizeWebsiteSectionHeadlineSizes(parsedSettings.headlineSize, DEFAULT_WEBSITE_SECTION_ORDER),
    homeBlockOrder: normalizeWebsiteHomeBlockOrder(
      parsedSettings.homeBlockOrder,
      customBlocks,
      parsedSettings.homeSectionOrder ?? current.homeSectionOrder,
    ),
    hidePhotoNavigationButtons:
      typeof parsedSettings.hidePhotoNavigationButtons === "boolean"
        ? parsedSettings.hidePhotoNavigationButtons
        : current.hidePhotoNavigationButtons,
    hideWebsitePhotoFileNames:
      typeof parsedSettings.hideWebsitePhotoFileNames === "boolean"
        ? parsedSettings.hideWebsitePhotoFileNames
        : current.hideWebsitePhotoFileNames,
    roomArtworkSize: normalizeWebsiteRoomArtworkSize(parsedSettings.roomArtworkSize),
    roomFrameStyle: normalizeWebsiteRoomFrameStyle(parsedSettings.roomFrameStyle),
    roomScene: normalizeWebsiteRoomScene(parsedSettings.roomScene),
    signatureRailSide: normalizeWebsiteSignatureRailSide(parsedSettings.signatureRailSide),
    signatureRailTheme: normalizeWebsiteSignatureRailTheme(parsedSettings.signatureRailTheme),
    signatureRailWidth: normalizeWebsiteSignatureRailWidth(parsedSettings.signatureRailWidth),
    pageOrder: normalizeWebsitePageOrder(parsedSettings.pageOrder),
    portfolioGridDisplayMode:
      parsedSettings.portfolioGridDisplayMode ?? parsedSettings.workDisplayMode ?? current.portfolioGridDisplayMode,
    preventImageRightClick:
      typeof parsedSettings.preventImageRightClick === "boolean"
        ? parsedSettings.preventImageRightClick
        : current.preventImageRightClick,
    sectionOrder: normalizeWebsiteSectionOrder(parsedSettings.sectionOrder),
    scrollStackCardHeight: normalizeScrollStackCardHeight(
      parsedSettings.scrollStackCardHeight,
      current.scrollStackCardHeight,
    ),
    siteBackgroundImageBrightness: normalizeWebsiteBackgroundBrightness(
      parsedSettings.siteBackgroundImageBrightness,
      current.siteBackgroundImageBrightness,
    ),
    siteBackgroundImageLibrary: normalizeWebsiteBackgroundImageLibrary(
      parsedSettings.siteBackgroundImageLibrary,
      parsedSettings.siteBackgroundImageUrl ?? current.siteBackgroundImageUrl,
    ),
    siteBackgroundImageScreenBack: normalizeWebsiteBackgroundScreenBack(
      parsedSettings.siteBackgroundImageScreenBack,
      current.siteBackgroundImageScreenBack,
    ),
    showHeroEyebrow:
      typeof parsedSettings.heroEyebrow === "string"
      && ["selected story", "selected work"].includes(parsedSettings.heroEyebrow.trim().toLowerCase())
        ? false
        : parsedSettings.showHeroEyebrow ?? current.showHeroEyebrow,
    showSectionBodies: {
      ...current.showSectionBodies,
      ...parsedSettings.showSectionBodies,
    },
    showSectionHeadings: {
      ...current.showSectionHeadings,
      ...parsedSettings.showSectionHeadings,
      ...(typeof (parsedSettings as Partial<WebsiteBuilderSettings> & { showFeaturedWorkHeadline?: boolean }).showFeaturedWorkHeadline === "boolean"
        ? {
            "home:featuredPortfolio": (parsedSettings as Partial<WebsiteBuilderSettings> & { showFeaturedWorkHeadline?: boolean })
              .showFeaturedWorkHeadline,
          }
        : {}),
    },
    storyAccordion: normalizeWebsiteStoryAccordion(parsedSettings.storyAccordion ?? current.storyAccordion),
    tripEntries: Array.isArray(parsedSettings.tripEntries) ? parsedSettings.tripEntries : current.tripEntries,
  }
}

function normalizeWebsiteSettingsForGalleries(
  current: WebsiteBuilderSettings,
  galleries: Gallery[],
): WebsiteBuilderSettings {
  const homeSectionOrder = DEFAULT_WEBSITE_HOME_SECTION_ORDER
  const galleryIds = galleries.map((gallery) => gallery.id)
  const galleryIdSet = new Set(galleryIds)
  const validHeroLibraryKeys = new Set(
    galleries.flatMap((gallery) =>
      (gallery.photos ?? [])
        .filter(isVisibleRenderableImage)
        .map((photo) => `${gallery.id}:${photo.id}`),
    ),
  )
  const validFeaturedGalleryIds = current.featuredGalleryIds.filter((galleryId) => galleryIdSet.has(galleryId))
  const validPortfolioGridGalleryIds = current.portfolioGridGalleryIds.filter((galleryId) => galleryIdSet.has(galleryId))
  const customBlocks = current.customBlocks.map((block) => ({
    ...block,
    galleryIds: block.galleryIds.filter((galleryId) => galleryIdSet.has(galleryId)),
  }))

  return {
    ...current,
    customBlocks,
    featuredGalleryIds: validFeaturedGalleryIds,
    portfolioOrder: normalizeWebsitePortfolioOrder(current.portfolioOrder, galleryIds),
    portfolioGridGalleryIds: validPortfolioGridGalleryIds,
    portfolioGridOrder: normalizeWebsitePortfolioOrder(current.portfolioGridOrder, galleryIds),
    portfolioGridSelectedGalleryId: galleryIdSet.has(current.portfolioGridSelectedGalleryId)
      ? current.portfolioGridSelectedGalleryId
      : galleries[0]?.id ?? "",
    filmStripGalleryId: galleryIdSet.has(current.filmStripGalleryId)
      ? current.filmStripGalleryId
      : galleries[0]?.id ?? "",
    selectedGalleryId: galleryIdSet.has(current.selectedGalleryId)
      ? current.selectedGalleryId
      : galleries[0]?.id ?? "",
    heroGalleryId: galleryIdSet.has(current.heroGalleryId)
      ? current.heroGalleryId
      : validFeaturedGalleryIds[0] ?? galleries[0]?.id ?? "",
    heroLibraryPhotoKey: validHeroLibraryKeys.has(current.heroLibraryPhotoKey)
      ? current.heroLibraryPhotoKey
      : "",
    homeSectionOrder: [
      ...(current.homeSectionOrder ?? []).filter((sectionKey) => homeSectionOrder.includes(sectionKey)),
      ...homeSectionOrder.filter((sectionKey) => !(current.homeSectionOrder ?? []).includes(sectionKey)),
    ],
    homeBlockOrder: normalizeWebsiteHomeBlockOrder(current.homeBlockOrder, customBlocks, current.homeSectionOrder),
    pageOrder: normalizeWebsitePageOrder(current.pageOrder),
    navigationPlacement: normalizeWebsiteNavigationPlacement(current.navigationPlacement),
    sectionOrder: normalizeWebsiteSectionOrder(current.sectionOrder),
    visiblePages: {
      about: current.visiblePages?.about ?? current.enabledPages.about,
      articles: current.visiblePages?.articles ?? current.enabledPages.articles,
      blog: current.visiblePages?.blog ?? current.enabledPages.blog,
      contact: current.visiblePages?.contact ?? current.enabledPages.contact,
      custom: current.visiblePages?.custom ?? current.enabledPages.custom,
      gear: current.visiblePages?.gear ?? current.enabledPages.gear,
    },
  }
}

export function PortfolioDashboard({
  initialGalleries,
  initialOnboardingProgress,
  initialPortfolioGroups,
  initialWelcomeTourPending = false,
  loginSessionId,
  readOnlyReason = null,
  serviceNotice = null,
  storageLimitBytes,
  subscriberEmail,
  subscriberName,
  workspaceSlug,
}: {
  initialGalleries: Gallery[]
  initialOnboardingProgress: SubscriberOnboardingProgress | null
  initialPortfolioGroups: PortfolioGroupSummary[]
  initialWelcomeTourPending?: boolean
  loginSessionId: string
  readOnlyReason?: string | null
  serviceNotice?: string | null
  storageLimitBytes: number
  subscriberEmail: string
  subscriberName: string
  workspaceSlug: string
}) {
  const router = useRouter()
  const startingGalleries: Gallery[] = useMemo(
    () => (initialGalleries.length > 0 ? initialGalleries : [starterGallery]).map((gallery) => ({
      ...gallery,
      workspaceSlug: gallery.workspaceSlug || workspaceSlug || undefined,
    })),
    [initialGalleries, workspaceSlug],
  )
  const siteStorageKey = `${SITE_STORAGE_KEY}:${workspaceSlug}`
  const activeWebsiteId = typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.search).get("websiteId")
  const websiteApiQuery = activeWebsiteId ? `?websiteId=${encodeURIComponent(activeWebsiteId)}` : ""
  const websiteBuilderStorageKey = `${WEBSITE_BUILDER_STORAGE_KEY}:${workspaceSlug}:${activeWebsiteId ?? "primary"}`
  const websiteBuilderUiStorageKey = `${WEBSITE_BUILDER_UI_STORAGE_KEY}:${workspaceSlug}:${activeWebsiteId ?? "primary"}`
  const [galleries, setGalleries] = useState(startingGalleries)
  const [activeGalleryId, setActiveGalleryId] = useState(startingGalleries[0].id)
  const [activePhotoIndex, setActivePhotoIndex] = useState(-1)
  const [activePanel, setActivePanel] = useState<ActivePanel>("photos")
  const [panelNavigationTarget, setPanelNavigationTarget] = useState<"library" | "website" | null>(null)
  const [isPanelNavigationPending, startPanelNavigationTransition] = useTransition()
  const [settingsTab, setSettingsTab] = useState<SettingsTab>("setup")
  const [importWorkspaceTab, setImportWorkspaceTab] = useState<ImportWorkspaceTab>("lightroom")
  const [areGalleriesOpen, setAreGalleriesOpen] = useState(false)
  const [arePortfolioGroupsOpen, setArePortfolioGroupsOpen] = useState(false)
  const [areWebsitesOpen, setAreWebsitesOpen] = useState(false)
  const [portfolioDashboardScope, setPortfolioDashboardScope] = useState<"gallery" | "all">("all")
  const [websiteChoices, setWebsiteChoices] = useState<Array<{
    id: string
    isPrimary: boolean
    name: string
    status: "DRAFT" | "ACTIVE" | "BILLING_FAILED" | "DISABLED" | "DELETED"
  }>>([])
  const [websiteChoicesStatus, setWebsiteChoicesStatus] = useState<"idle" | "loading" | "error">("idle")
  const [loadedWebsiteName, setLoadedWebsiteName] = useState("My Website")
  const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState(false)
  const [dashboardSidebarWidth, setDashboardSidebarWidth] = useState(DEFAULT_DASHBOARD_SIDEBAR_WIDTH)
  const [dashboardSidebarWidthReady, setDashboardSidebarWidthReady] = useState(false)
  const initialDefaultGalleryProtection = initialPortfolioGroups.find((group) => group.id === "default") ?? {
    canUndoPresentationApply: false,
    id: "default",
    name: "My Gallery",
    passwordProtected: false,
    presentationDefaults: defaultGalleryPresentationDefaults,
    twoFactorEnabled: false,
  }
  const initialNamedGalleries = initialPortfolioGroups.filter((group) => group.id !== "default")
  const [defaultGalleryProtection, setDefaultGalleryProtection] = useState(initialDefaultGalleryProtection)
  const [namedGalleries, setNamedGalleries] = useState(initialNamedGalleries)
  const [selectedPortfolioGroupName, setSelectedPortfolioGroupName] = useState<string | null>(() => {
    const firstNamedGallery = startingGalleries.find((portfolio) => portfolio.galleryName?.trim())?.galleryName?.trim()
      ?? initialNamedGalleries[0]?.name
    return firstNamedGallery || (startingGalleries.length > 0 ? "Unfiled portfolios" : null)
  })
  const [showNewPortfolioGroup, setShowNewPortfolioGroup] = useState(false)
  const [isNamingDefaultGallery, setIsNamingDefaultGallery] = useState(false)
  const [portfolioGroupCreateStatus, setPortfolioGroupCreateStatus] = useState<"idle" | "saving" | "error">("idle")
  const [portfolioGroupCreateError, setPortfolioGroupCreateError] = useState("")
  const [portfolioGroupRenameStatus, setPortfolioGroupRenameStatus] = useState<"idle" | "saving">("idle")
  const [portfolioGroupRenameTarget, setPortfolioGroupRenameTarget] = useState<PortfolioGroupSummary | null>(null)
  const [portfolioGroupRenameName, setPortfolioGroupRenameName] = useState("")
  const [portfolioGroupRenameError, setPortfolioGroupRenameError] = useState("")
  const [portfolioGroupDeleteStatus, setPortfolioGroupDeleteStatus] = useState<"idle" | "deleting">("idle")
  const [galleryProtectionEnabled, setGalleryProtectionEnabled] = useState(false)
  const [galleryProtectionPassword, setGalleryProtectionPassword] = useState("")
  const [galleryProtectionTwoFactor, setGalleryProtectionTwoFactor] = useState(false)
  const [galleryProtectionStatus, setGalleryProtectionStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [galleryProtectionError, setGalleryProtectionError] = useState("")
  const [galleryPresentationDraft, setGalleryPresentationDraft] = useState<GalleryPresentationDefaults>(defaultGalleryPresentationDefaults)
  const [galleryPresentationApplyExisting, setGalleryPresentationApplyExisting] = useState(false)
  const [galleryPresentationStatus, setGalleryPresentationStatus] = useState<"idle" | "saving" | "saved" | "undoing" | "error">("idle")
  const [galleryPresentationMessage, setGalleryPresentationMessage] = useState("")
  const [theme, setTheme] = useState<"dark" | "light">("light")
  const [themeStorageReady, setThemeStorageReady] = useState(false)
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings)
  const {
    aboutImageUploadError,
    aboutImageUploadStatus,
    aboutVideoConversionProgress,
    aboutVideoUploadError,
    aboutVideoUploadStatus,
    activeCustomPageId,
    draggedWebsitePage,
    draggedWebsiteSection,
    heroImageUploadStatus,
    heroLibraryQuery,
    heroVideoConversionProgress,
    heroVideoUploadError,
    heroVideoUploadStatus,
    pendingWebsiteControl,
    pendingWebsiteCustomBlockControl,
    savedWebsiteSettingsSnapshot,
    setAboutImageUploadError,
    setAboutImageUploadStatus,
    setAboutVideoConversionProgress,
    setAboutVideoUploadError,
    setAboutVideoUploadStatus,
    setActiveCustomPageId,
    setDraggedWebsitePage,
    setDraggedWebsiteSection,
    setHeroImageUploadStatus,
    setHeroLibraryQuery,
    setHeroVideoConversionProgress,
    setHeroVideoUploadError,
    setHeroVideoUploadStatus,
    setPendingWebsiteControl,
    setPendingWebsiteCustomBlockControl,
    setSavedWebsiteSettingsSnapshot,
    setSiteBackgroundImageUploadError,
    setSiteBackgroundImageUploadStatus,
    setSiteLogoUploadError,
    setSiteLogoUploadStatus,
    setWebsiteAddressDraft,
    setWebsiteAddressError,
    setWebsiteAddressStatus,
    setWebsiteBuilderPage,
    setWebsiteBuilderSection,
    setWebsiteBuilderTool,
    setWebsiteCanvasHint,
    setWebsiteEditHintsEnabled,
    setWebsiteInlineEditorHost,
    setWebsiteInspectorOpen,
    setWebsitePreviewDevice,
    setWebsiteHasUnpublishedChanges,
    setWebsitePublishedAt,
    setWebsitePublishOpen,
    setWebsiteSaveStatus,
    setWebsiteSettings,
    siteBackgroundImageUploadError,
    siteBackgroundImageUploadStatus,
    siteLogoUploadError,
    siteLogoUploadStatus,
    websiteAddressDraft,
    websiteAddressError,
    websiteAddressStatus,
    websiteBuilderPage,
    websiteBuilderSection,
    websiteBuilderTool,
    websiteCanvasHint,
    websiteEditHintsEnabled,
    websiteInlineEditorHost,
    websiteInspectorOpen,
    websiteInspectorScrollRef,
    websitePreviewDevice,
    websitePreviewScrollRef,
    websiteHasUnpublishedChanges,
    websitePublishedAt,
    websitePublishOpen,
    websiteSaveStatus,
    websiteSettings,
  } = useWebsiteBuilderState(() => createDefaultWebsiteSettings(startingGalleries, subscriberName))
  const websiteCustomBlockActionRef = useRef(false)
  const websiteSaveInFlightRef = useRef<Promise<void> | null>(null)
  const [websitePreviewStatus, setWebsitePreviewStatus] = useState<"idle" | "opening">("idle")
  const [previewTemplate, setPreviewTemplate] = useState<SiteSettings["siteTemplate"] | null>(null)
  const [imageBrightness, setImageBrightness] = useState(100)
  const [galleryTileSize, setGalleryTileSize] = useState(320)
  const [portfolioPhotoScale, setPortfolioPhotoScale] = useState(100)
  const [isShowcaseOpen, setIsShowcaseOpen] = useState(false)
  const [showNewGallery, setShowNewGallery] = useState(false)
  const [onboardingExpanded, setOnboardingExpanded] = useState(
    (initialOnboardingProgress?.completedSteps ?? 0) < 2,
  )
  const [onboardingPreviewed, setOnboardingPreviewed] = useState(
    initialOnboardingProgress?.hasPreviewed ?? false,
  )
  const [onboardingShared, setOnboardingShared] = useState(
    initialOnboardingProgress?.hasShared ?? false,
  )
  const [welcomeTourOpen, setWelcomeTourOpen] = useState(false)
  const [welcomeTourPending, setWelcomeTourPending] = useState(initialWelcomeTourPending)
  const [welcomeTourStatus, setWelcomeTourStatus] = useState<"idle" | "saving" | "error">("idle")
  const [welcomeTourError, setWelcomeTourError] = useState("")
  const welcomeVideoRef = useRef<HTMLVideoElement | null>(null)
  const [tourOpenRequest, setTourOpenRequest] = useState(0)
  const [tourStartGoal, setTourStartGoal] = useState<WebsiteWalkthroughGoal | null>(null)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [siteOrigin, setSiteOrigin] = useState("")
  const [hasLoadedSavedGalleries] = useState(true)
  const selectedWebsiteChoice = websiteChoices.find((website) => (
    activeWebsiteId ? website.id === activeWebsiteId : website.isPrimary
  ))
  const activeWebsiteName = selectedWebsiteChoice?.name ?? loadedWebsiteName

  const openDashboardPanel = (panel: "library" | "website") => {
    setPanelNavigationTarget(panel)
    setIsMobileNavigationOpen(false)
    if (panel === "website") setAreWebsitesOpen(false)
    startPanelNavigationTransition(() => setActivePanel(panel))
  }

  const activateDashboardNavigationControl = (control: DashboardNavigationControl) => {
    const panel = getDashboardPanelNavigationTarget(control)
    if (panel === "library" || panel === "website") {
      openDashboardPanel(panel)
      return
    }
    setAreWebsitesOpen((current) => !current)
  }

  useEffect(() => {
    if (isPanelNavigationPending || panelNavigationTarget !== activePanel) return
    setPanelNavigationTarget(null)
  }, [activePanel, isPanelNavigationPending, panelNavigationTarget])

  const loadWebsiteChoices = useCallback(async () => {
    setWebsiteChoicesStatus("loading")
    try {
      const response = await fetch("/api/websites", { cache: "no-store", credentials: "same-origin" })
      if (!response.ok) throw new Error("Websites could not be loaded.")
      const payload = await response.json() as {
        websites?: Array<{
          id: string
          isPrimary: boolean
          name: string
          status: "DRAFT" | "ACTIVE" | "BILLING_FAILED" | "DISABLED" | "DELETED"
        }>
      }
      const choices = payload.websites ?? []
      setWebsiteChoices(choices)
      const selected = choices.find((website) => (
        activeWebsiteId ? website.id === activeWebsiteId : website.isPrimary
      ))
      if (selected) setLoadedWebsiteName(selected.name)
      setWebsiteChoicesStatus("idle")
    } catch {
      setWebsiteChoicesStatus("error")
    }
  }, [activeWebsiteId])

  const selectWebsiteToEdit = (websiteId: string) => {
    const searchParams = new URLSearchParams({ panel: "website", websiteId })
    router.push(`/dashboard?${searchParams.toString()}`)
  }
  useEffect(() => {
    void loadWebsiteChoices()
  }, [loadWebsiteChoices])
  useEffect(() => {
    if (!welcomeTourPending) return

    const promptKey = `photoview-welcome-video:${loginSessionId}`
    if (window.sessionStorage.getItem(promptKey) !== "seen") setWelcomeTourOpen(true)
  }, [loginSessionId, welcomeTourPending])
  const [isRemotePortfolioEnabled] = useState(true)
  const [portfolioSaveStatus, setPortfolioSaveStatus] = useState<"local" | "saving" | "saved" | "error">("saved")
  const [portfolioSaveError, setPortfolioSaveError] = useState("")
  const [portfolioSaveConflict, setPortfolioSaveConflict] = useState(false)
  const lastPersistedGalleriesRef = useRef(JSON.stringify(startingGalleries))
  const [hasLoadedWebsiteSettings, setHasLoadedWebsiteSettings] = useState(false)
  const [hasLoadedDisplayPreferences, setHasLoadedDisplayPreferences] = useState(false)
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle")
  const [smugMugStatus, setSmugMugStatus] = useState<"idle" | "loading" | "ready" | "importing" | "error">("idle")
  const [smugMugConnection, setSmugMugConnection] = useState<SmugMugConnectionPayload | null>(null)
  const [selectedSmugMugAlbums, setSelectedSmugMugAlbums] = useState<string[]>([])
  const [smugMugProgress, setSmugMugProgress] = useState("")
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>("all")
  const [libraryGalleryFilter, setLibraryGalleryFilter] = useState("all")
  const [libraryQuery, setLibraryQuery] = useState("")
  const [librarySelectedKeys, setLibrarySelectedKeys] = useState<string[]>([])
  const [libraryPreviewKey, setLibraryPreviewKey] = useState<string | null>(null)
  const [libraryPreviewFullLoaded, setLibraryPreviewFullLoaded] = useState(false)
  const [libraryTagDrafts, setLibraryTagDrafts] = useState<Record<string, string>>({})
  const [libraryBulkTags, setLibraryBulkTags] = useState("")
  const [libraryBulkCaption, setLibraryBulkCaption] = useState("")
  const [libraryBulkLocation, setLibraryBulkLocation] = useState("")
  const [libraryBulkDate, setLibraryBulkDate] = useState("")
  const [libraryBulkCaptionBlankOnly, setLibraryBulkCaptionBlankOnly] = useState(true)
  const [libraryBulkStatus, setLibraryBulkStatus] = useState<"idle" | "applied">("idle")
  const [libraryDeleteStatus, setLibraryDeleteStatus] = useState<"idle" | "deleting">("idle")
  const [libraryPhotoSaveStatus, setLibraryPhotoSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [libraryDetailsWidth, setLibraryDetailsWidth] = useState(360)
  const [libraryDetailsExpanded, setLibraryDetailsExpanded] = useState(false)
  const [libraryBulkMoveStatus, setLibraryBulkMoveStatus] = useState<"idle" | "moving" | "error">("idle")
  const [libraryBulkMoveTargetId, setLibraryBulkMoveTargetId] = useState("")
  const [photoMoveStatus, setPhotoMoveStatus] = useState<"idle" | "moving" | "error">("idle")
  const [photoMoveTargetId, setPhotoMoveTargetId] = useState("")
  const [portfolioDeleteStatus, setPortfolioDeleteStatus] = useState<"idle" | "deleting">("idle")
  const [portfolioDeleteTarget, setPortfolioDeleteTarget] = useState<Gallery | null>(null)
  const [portfolioDeleteConfirmation, setPortfolioDeleteConfirmation] = useState("")
  const [shareTargetId, setShareTargetId] = useState<string>("all")
  const [secureShareUrls, setSecureShareUrls] = useState<Record<string, string>>({})
  const [secureShareLinkStatus, setSecureShareLinkStatus] = useState<"loading" | "ready" | "error">("loading")
  const [shareLinkCopyStatus, setShareLinkCopyStatus] = useState<"idle" | "copied" | "error">("idle")
  const [mobileLinkCopyStatus, setMobileLinkCopyStatus] = useState<"idle" | "copied" | "error">("idle")
  const [lightroomCopyStatus, setLightroomCopyStatus] = useState<"idle" | "url-copied" | "key-copied" | "error">("idle")
  const [lightroomKeyStatus, setLightroomKeyStatus] = useState<"idle" | "generating" | "generated" | "error">("idle")
  const [lightroomKeyMessage, setLightroomKeyMessage] = useState("")
  const [activeEmbedProfileId, setActiveEmbedProfileId] = useState(defaultSiteSettings.embedProfiles[0].id)
  const [activeSmartFolderProfileId, setActiveSmartFolderProfileId] = useState(defaultSiteSettings.desktopUploader.profiles[0].id)
  const [embedCopyStatus, setEmbedCopyStatus] = useState<"idle" | "copied" | "error">("idle")
  const [siteSettingsSaveStatus, setSiteSettingsSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [siteSettingsSaveError, setSiteSettingsSaveError] = useState("")
  const [mobileIncludedGalleryIds, setMobileIncludedGalleryIds] = useState<string[]>(() =>
    startingGalleries.filter((gallery) => gallery.privacy === "Public").map((gallery) => gallery.id),
  )
  const [savedSiteSettingsSnapshot, setSavedSiteSettingsSnapshot] = useState<string | null>(null)
  const [watermarkUploadStatus, setWatermarkUploadStatus] = useState<"idle" | "uploading" | "uploaded" | "error">("idle")
  const [watermarkUploadError, setWatermarkUploadError] = useState("")
  const [showcaseSubmitStatus, setShowcaseSubmitStatus] = useState<ShowcaseSubmitStatus>("idle")
  const [showcaseSubmittedIds, setShowcaseSubmittedIds] = useState<string[]>([])
  const [accountSummary, setAccountSummary] = useState<AccountSummary | null>(null)
  const [accountSummaryStatus, setAccountSummaryStatus] = useState<"idle" | "loading" | "ready" | "error">("idle")
  const [portfolioViewMode, setPortfolioViewMode] = useState<"grid" | "viewer">("grid")
  const [portfolioViewerFullLoaded, setPortfolioViewerFullLoaded] = useState(false)
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false)
  const [aiAssistantStatus, setAiAssistantStatus] = useState<"idle" | "asking" | "error">("idle")
  const [aiAssistantMode, setAiAssistantMode] = useState<"ai" | "local" | null>(null)
  const [aiAssistantNote, setAiAssistantNote] = useState("")
  const [aiAssistantSuggestion, setAiAssistantSuggestion] = useState<AiPortfolioSuggestion | null>(null)
  const [aiDescriptionUndo, setAiDescriptionUndo] = useState<{ galleryId: string; previousDescription: string } | null>(null)
  const portfolioDescriptionRef = useRef<HTMLTextAreaElement>(null)
  const [draggedPhotoId, setDraggedPhotoId] = useState<string | null>(null)
  const photoDragAutoScrollRef = useRef<ReturnType<typeof createPhotoDragAutoScroller> | null>(null)
  const getPhotoDragAutoScroller = useCallback(() => {
    if (!photoDragAutoScrollRef.current) {
      photoDragAutoScrollRef.current = createPhotoDragAutoScroller({
        cancelFrame: (frame) => window.cancelAnimationFrame(frame),
        getViewportHeight: () => window.innerHeight,
        requestFrame: (callback) => window.requestAnimationFrame(callback),
        scrollBy: (delta) => window.scrollBy({ behavior: "auto", top: delta }),
      })
    }
    return photoDragAutoScrollRef.current
  }, [])
  const stopPhotoDragAutoScroll = useCallback(() => {
    photoDragAutoScrollRef.current?.stop()
  }, [])
  const updatePhotoDragAutoScroll = useCallback((pointerY: number) => {
    getPhotoDragAutoScroller().updatePointer(pointerY)
  }, [getPhotoDragAutoScroller])
  const librarySplitRef = useRef<HTMLDivElement>(null)
  const libraryClickTimerRef = useRef<number | null>(null)
  const [mobileImportName, setMobileImportName] = useState("Phone Portfolio")
  const [mobileImportClient, setMobileImportClient] = useState("")
  const [mobileImportPreviews, setMobileImportPreviews] = useState<MobileImportPreview[]>([])
  const [mobileImportPage, setMobileImportPage] = useState(0)
  const [mobileImportStatus, setMobileImportStatus] = useState<"idle" | "uploading" | "done" | "error">("idle")
  const [mobileImportProgress, setMobileImportProgress] = useState({ completed: 0, failed: 0, total: 0 })
  const mobileImportPreviewUrlsRef = useRef<string[]>([])
  useEffect(() => {
    if (!draggedPhotoId) return
    const handlePhotoDragOver = (event: DragEvent) => updatePhotoDragAutoScroll(event.clientY)
    document.addEventListener("dragover", handlePhotoDragOver)
    return () => {
      document.removeEventListener("dragover", handlePhotoDragOver)
      stopPhotoDragAutoScroll()
    }
  }, [draggedPhotoId, stopPhotoDragAutoScroll, updatePhotoDragAutoScroll])
  const activeGallery = galleries.find((gallery) => gallery.id === activeGalleryId) ?? galleries[0]
  const activeWebsiteTemplate = websiteTemplates.find((template) => template.id === websiteSettings.template) ?? websiteTemplates[0]
  const websitePublicGalleries = galleries.filter(isPublicPortfolioGallery)
  const websiteOrderedPublicGalleries = orderWebsitePortfolios(websitePublicGalleries, websiteSettings.portfolioOrder)
  const websiteFeaturedGalleries = orderWebsitePortfolios(
    websiteSettings.featuredGalleryIds
      .map((galleryId) => websitePublicGalleries.find((gallery) => gallery.id === galleryId))
      .filter((gallery): gallery is Gallery => Boolean(gallery)),
    websiteSettings.portfolioOrder,
  )
  const websiteFeaturedGalleryIdsKey = websiteSettings.featuredGalleryIds.join("|")
  const websiteSelectedGallery = websitePublicGalleries.find((gallery) => gallery.id === websiteSettings.selectedGalleryId) ?? websitePublicGalleries[0]
  const websiteFilmStripGallery = websitePublicGalleries.find((gallery) => gallery.id === websiteSettings.filmStripGalleryId) ?? websitePublicGalleries[0]
  const websiteFilmStripPhotos = getWebsiteGalleryPhotoItems(websiteFilmStripGallery, websiteSettings.hideWebsitePhotoFileNames)
  const websiteHeroGallery = websitePublicGalleries.find((gallery) => gallery.id === websiteSettings.heroGalleryId) ?? websiteFeaturedGalleries[0] ?? websitePublicGalleries[0]
  const websiteWorkGalleries =
    websiteSettings.workSourceMode === "all"
      ? websiteOrderedPublicGalleries
      : websiteSettings.workSourceMode === "single"
        ? websiteSelectedGallery
          ? [websiteSelectedGallery]
          : websitePublicGalleries.slice(0, 1)
        : websiteFeaturedGalleries.length > 0
          ? websiteFeaturedGalleries
          : websitePublicGalleries.slice(0, 4)
  const websiteVisibleWorkGalleries = websiteSettings.featuredPortfolioLimit > 0
    ? websiteWorkGalleries.slice(0, websiteSettings.featuredPortfolioLimit)
    : websiteWorkGalleries
  const websiteOrderedPortfolioGridGalleries = orderWebsitePortfolios(websitePublicGalleries, websiteSettings.portfolioGridOrder)
  const websiteSelectedPortfolioGridGallery = websitePublicGalleries.find(
    (gallery) => gallery.id === websiteSettings.portfolioGridSelectedGalleryId,
  ) ?? websitePublicGalleries[0]
  const websiteChosenPortfolioGridGalleries = orderWebsitePortfolios(
    websiteSettings.portfolioGridGalleryIds
      .map((galleryId) => websitePublicGalleries.find((gallery) => gallery.id === galleryId))
      .filter((gallery): gallery is Gallery => Boolean(gallery)),
    websiteSettings.portfolioGridOrder,
  )
  const websitePortfolioGridGalleries = websiteSettings.portfolioGridSourceMode === "all"
    ? websiteOrderedPortfolioGridGalleries
    : websiteSettings.portfolioGridSourceMode === "single"
      ? websiteSelectedPortfolioGridGallery ? [websiteSelectedPortfolioGridGallery] : []
      : websiteSettings.portfolioGridSourceMode === "gallery"
        ? websiteOrderedPortfolioGridGalleries.filter((gallery) => gallery.portfolioGroupId === websiteSettings.portfolioGridSelectedGroupId)
      : websiteChosenPortfolioGridGalleries
  const websitePortfolioGridPrimary = websitePortfolioGridGalleries[0]
  const websiteSelectedPortfolioPhotos = getWebsiteGalleryPhotoItems(websiteSelectedGallery, websiteSettings.hideWebsitePhotoFileNames)
  const websiteStoryPortfolioItems = websiteWorkGalleries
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
        href: "#",
        id: gallery.id,
        imageCount: gallery.images,
        name: gallery.name,
        photos: getWebsiteGalleryPhotoItems(gallery, websiteSettings.hideWebsitePhotoFileNames),
        summary: getWebsitePhotoDisplayLabel(gallery, coverPhoto, websiteSettings.hideWebsitePhotoFileNames),
      }
    })
  const websitePrimaryWorkImage =
    websiteSettings.workSourceMode === "single"
      ? websiteSelectedPortfolioPhotos[0]
      : websiteWorkGalleries[0]
        ? {
            displayLabel: "",
            height: null,
            id: websiteWorkGalleries[0].id,
            source: websiteWorkGalleries[0].cover,
            title: websiteWorkGalleries[0].name,
            width: null,
          }
        : undefined
  const websiteFontClass =
    websiteSettings.siteFontStyle === "editorial"
      ? "website-font-editorial"
      : websiteSettings.siteFontStyle === "classic"
        ? "website-font-classic"
        : websiteSettings.siteFontStyle === "mono"
          ? "website-font-notes"
          : "website-font-clean"
  const websiteHeadingClass =
    websiteSettings.siteFontStyle === "mono"
      ? "website-font-notes uppercase tracking-[0.08em]"
      : websiteSettings.siteFontStyle === "editorial"
        ? "website-font-editorial tracking-normal"
        : websiteSettings.siteFontStyle === "classic"
          ? "website-font-classic"
          : "website-font-clean"
  const websiteShapeClass =
    websiteSettings.imageShape === "square"
      ? "rounded-none"
      : websiteSettings.imageShape === "pill"
        ? "rounded-[2.5rem]"
        : websiteSettings.imageShape === "arch"
          ? "rounded-t-[999px] rounded-b-xl"
          : "rounded-xl"
  const websiteFramePresentation = getWebsiteImageFramePresentation(websiteSettings.imageFrame, websiteSettings.imageFrameThickness)
  const websiteBackgroundStyle = getWebsiteBackgroundStyle({
    backgroundColor: websiteSettings.siteBackgroundColor,
    brightnessPercent: websiteSettings.siteBackgroundImageBrightness,
    imageUrl: websiteSettings.siteBackgroundImageUrl,
    screenBackPercent: websiteSettings.siteBackgroundImageScreenBack,
  })
  const websiteContentWidthClass = getWebsiteContentWidthClass(websiteSettings.contentWidthMode)
  const activeCustomPage = websiteSettings.customPages.find((page) => page.id === activeCustomPageId)
    ?? websiteSettings.customPages[0]
  const websiteFrameClass = websiteFramePresentation.className
  const websiteFrameThickness = websiteFramePresentation.thickness
  const websiteFrameStyle = websiteFramePresentation.style
  const getWebsiteHeroGallerySource = (gallery?: Gallery) => {
    if (!gallery) return ""

    const firstVisiblePhoto = (gallery.photos ?? []).find(isVisibleRenderableImage)
    return gallery.cover || getDisplayUrl(firstVisiblePhoto) || (firstVisiblePhoto ? getThumbnailUrl(firstVisiblePhoto) : "") || ""
  }
  const websiteDefaultHeroSource = getWebsiteHeroGallerySource(websiteFeaturedGalleries[0]) || getWebsiteHeroGallerySource(websitePublicGalleries[0])
  const websiteHeroLibraryItems = useMemo(
    () =>
      websitePublicGalleries.flatMap((gallery) =>
        (gallery.photos ?? [])
          .filter(isVisibleRenderableImage)
          .map((photo) => ({
            gallery,
            key: `${gallery.id}:${photo.id}`,
            photo,
            source: getDisplayUrl(photo) ?? getThumbnailUrl(photo) ?? gallery.cover,
          })),
      ),
    [websitePublicGalleries],
  )
  const filteredWebsiteHeroLibraryItems = useMemo(() => {
    const query = heroLibraryQuery.trim().toLowerCase()
    if (!query) return websiteHeroLibraryItems.slice(0, 60)

    return websiteHeroLibraryItems
      .filter(({ gallery, photo }) =>
        [
          gallery.name,
          gallery.client,
          photo.title,
          photo.fileName,
          photo.caption,
          photo.location,
          photo.trip,
          ...(photo.tags ?? []),
        ].some((value) => value?.toLowerCase().includes(query)),
      )
      .slice(0, 60)
  }, [heroLibraryQuery, websiteHeroLibraryItems])
  const websiteHeroLibraryItem = websiteHeroLibraryItems.find((item) => item.key === websiteSettings.heroLibraryPhotoKey)
  const websiteTripLibraryItems = useMemo(
    () =>
      galleries.flatMap((gallery) =>
        (gallery.photos ?? [])
          .filter(isVisibleRenderableImage)
          .map((photo) => ({
            galleryId: gallery.id,
            galleryName: gallery.name,
            key: `${gallery.id}:${photo.id}`,
            photoId: photo.id,
            source: getMeteredPhotoUrl(gallery.accessId ?? gallery.id, photo, "display") ?? "",
            title: photo.title || photo.fileName || gallery.name,
          }))
      ),
    [galleries],
  )
  const websiteHeroImageSource =
    websiteSettings.heroImageMode === "video"
      ? websiteSettings.heroVideoPosterUrl || websiteDefaultHeroSource
      : websiteSettings.heroImageMode === "upload"
      ? websiteSettings.heroImageUrl || websiteDefaultHeroSource
      : websiteSettings.heroImageMode === "library"
        ? websiteHeroLibraryItem?.source ?? websiteDefaultHeroSource
      : websiteSettings.heroImageMode === "portfolio"
        ? getWebsiteHeroGallerySource(websiteHeroGallery) || websiteDefaultHeroSource
        : websiteDefaultHeroSource
  const isWebsiteHeroVideo = websiteSettings.heroImageMode === "video" && Boolean(websiteSettings.heroVideoUrl)
  const websiteSettingsSnapshot = JSON.stringify(websiteSettings)
  const hasUnsavedWebsiteChanges = savedWebsiteSettingsSnapshot !== null && websiteSettingsSnapshot !== savedWebsiteSettingsSnapshot
  const siteSettingsSnapshot = JSON.stringify(siteSettings)
  const hasUnsavedSiteSettingsChanges = savedSiteSettingsSnapshot !== null && siteSettingsSnapshot !== savedSiteSettingsSnapshot
  const hasUnsavedSettingsChanges = hasUnsavedSiteSettingsChanges || hasUnsavedWebsiteChanges
  const orderedWebsiteSectionKeys = normalizeWebsiteSectionOrder(websiteSettings.sectionOrder)
  const websiteSectionOrderIndex = (sectionKey: WebsiteSectionOrderKey) => {
    const index = orderedWebsiteSectionKeys.indexOf(sectionKey)

    return index === -1 ? 99 : index
  }
  const orderedWebsiteNavPageOptions = [
    websitePageOptions.find((pageOption) => pageOption.key === "home"),
    ...orderedWebsiteSectionKeys
      .map((sectionKey) => getPageFromSectionKey(sectionKey))
      .filter((pageKey): pageKey is Exclude<WebsiteBuilderPageKey, "home"> => Boolean(pageKey))
      .map((pageKey) => websitePageOptions.find((pageOption) => pageOption.key === pageKey)),
  ].filter((pageOption): pageOption is (typeof websitePageOptions)[number] => Boolean(pageOption))
  const orderedWebsiteBuilderPageOptions = normalizeWebsitePageOrder(websiteSettings.pageOrder)
    .map((pageKey) => websitePageOptions.find((pageOption) => pageOption.key === pageKey))
    .filter((pageOption): pageOption is (typeof websitePageOptions)[number] => Boolean(pageOption))
  const orderedWebsiteHomeBlockKeys = normalizeWebsiteHomeBlockOrder(
    websiteSettings.homeBlockOrder,
    websiteSettings.customBlocks,
    websiteSettings.homeSectionOrder,
  )
  const websiteTemplateHomeCapabilities = getWebsiteTemplateHomeCapabilities(websiteSettings.template)
  const visibleWebsiteHomeBlockKeys = orderedWebsiteHomeBlockKeys.filter((blockKey) =>
    blockKey.startsWith("custom:")
      ? websiteTemplateHomeCapabilities.supportsCustomBlocks || websiteSettings.customBlocks.some(
          (block) => block.id === blockKey.slice("custom:".length) && block.type === "email-signup",
        )
      : websiteTemplateHomeCapabilities.blocks.includes(blockKey as WebsiteHomeSectionKey),
  )
  const pinnedWebsiteHomeBlock = websiteSettings.template === "scroll-stack" ? "hero" as const : null
  const websiteHomeBlockOffsetTarget = (blockKey: WebsiteHomeBlockOrderKey, offset: -1 | 1) =>
    getWebsiteHomeBlockOffsetTarget(
      visibleWebsiteHomeBlockKeys,
      blockKey,
      offset,
      pinnedWebsiteHomeBlock,
    )
  const websiteSectionOffsetTarget = (sectionKey: WebsiteSectionOrderKey, offset: -1 | 1) =>
    getWebsiteSectionOffsetTarget(orderedWebsiteSectionKeys, sectionKey, offset)
  const websiteHomeBlockOrderIndex = (blockKey: WebsiteHomeBlockOrderKey) => {
    const index = orderedWebsiteHomeBlockKeys.indexOf(blockKey)

    return index === -1 ? 99 : index
  }
  const orderedWebsiteStandalonePageOptions = orderedWebsiteBuilderPageOptions.filter(
    (pageOption) => pageOption.key !== "home" && pageOption.key !== "custom",
  )
  const orderedWebsiteNavItems = orderedWebsiteNavPageOptions.reduce<WebsiteBuilderNavItem[]>((items, page) => {
    if (page.key === "custom") {
      items.push(...websiteSettings.customPages
        .filter((customPage) => customPage.showInNavigation)
        .map((customPage) => ({
          customPageId: customPage.id,
          id: `custom:${customPage.id}`,
          label: customPage.navigationLabel || customPage.title,
          pageKey: "custom" as const,
          placement: customPage.navigationPlacement,
        })))
      return items
    }

    if (!websiteSettings.enabledPages[page.key]) return items

    items.push({
      customPageId: null,
      id: page.key,
      label: websiteSettings.navigationLabels[page.key] || websitePreviewNavLabels[page.key],
      pageKey: page.key,
      placement: websiteSettings.navigationPlacement[page.key],
    })
    return items
  }, [])
  const getWebsiteSectionLabel = (sectionKey: WebsiteSectionOrderKey) => {
    const homeBlock = getHomeBlockFromSectionKey(sectionKey)
    if (homeBlock) return websiteBlockOptions.find((block) => block.key === homeBlock)?.label ?? homeBlock

    const pageKey = getPageFromSectionKey(sectionKey)
    if (!pageKey) return sectionKey

    if (pageKey === "custom") return activeCustomPage?.title || "Custom page"

    return websitePageOptions.find((pageOption) => pageOption.key === pageKey)?.label ?? pageKey
  }
  const isWebsiteSectionVisible = (sectionKey: WebsiteSectionOrderKey) => {
    const homeBlock = getHomeBlockFromSectionKey(sectionKey)
    if (homeBlock) return websiteSettings.enabledBlocks[homeBlock]

    const pageKey = getPageFromSectionKey(sectionKey)
    if (!pageKey) return false

    return pageKey === "custom" ? Boolean(activeCustomPage?.visible) : websiteSettings.visiblePages[pageKey]
  }
  const selectWebsiteSection = (sectionKey: WebsiteSectionOrderKey) => {
    setWebsiteBuilderTool("pages")
    setWebsiteInspectorOpen(true)
    const homeBlock = getHomeBlockFromSectionKey(sectionKey)
    if (homeBlock) {
      setWebsiteBuilderPage("home")
      setWebsiteBuilderSection(homeBlock)
      return
    }

    const pageKey = getPageFromSectionKey(sectionKey)
    if (pageKey) {
      setWebsiteBuilderPage(pageKey)
      setWebsiteBuilderSection(getWebsiteBuilderSectionForPage(pageKey))
    }
  }
  const showWebsiteControl = (sectionKey: WebsiteSectionOrderKey, control: WebsiteControlTarget, customBlockId?: string) => {
    if (customBlockId) {
      websiteCustomBlockActionRef.current = true
      setWebsiteBuilderTool("pages")
      setWebsiteBuilderPage("home")
      setWebsiteInspectorOpen(false)
      setWebsiteCanvasHint(null)
      setPendingWebsiteCustomBlockControl({ control, customBlockId })
      return
    }
    selectWebsiteSection(sectionKey)
    setPendingWebsiteControl({ control, sectionKey })
    setWebsiteCanvasHint(null)
  }
  const getWebsiteCanvasMenuPath = (sectionKey: WebsiteSectionOrderKey, control: WebsiteControlTarget, customBlockId?: string) => {
    const customBlock = customBlockId ? websiteSettings.customBlocks.find((block) => block.id === customBlockId) : null
    const sectionLabel = customBlock?.title.trim() || (customBlock?.type === "portfolio" ? "Portfolio collection" : customBlock ? "Text block" : getWebsiteSectionLabel(sectionKey))
    const controlLabel = {
      body: "Body text",
      content: "Content",
      headline: "Headline",
      media: "Image controls",
      section: "Section controls",
      visibility: "Visibility",
    }[control]
    const menuGroup = sectionKey.startsWith("home:") ? "Home page blocks" : "Pages"
    return `${menuGroup} → ${sectionLabel} → ${controlLabel}`
  }
  const inferWebsiteCanvasTarget = (target: HTMLElement): { control: WebsiteControlTarget; customBlockId?: string; sectionKey: WebsiteSectionOrderKey } | null => {
    const explicitCustomSection = target.closest<HTMLElement>("[data-website-custom-section]")
    const explicitCustomControl = target.closest<HTMLElement>("[data-website-edit-control]")
    const customBlockId = explicitCustomSection?.dataset.websiteCustomSection
    const customBlock = customBlockId ? websiteSettings.customBlocks.find((block) => block.id === customBlockId) : null
    if (customBlockId && customBlock) {
      return {
        control: (explicitCustomControl?.dataset.websiteEditControl as WebsiteControlTarget | undefined) ?? "section",
        customBlockId,
        sectionKey: customBlock.type === "portfolio" ? "home:portfolioGrid" : "home:textBlock",
      }
    }

    const explicitSection = target.closest<HTMLElement>("[data-website-section]")
    const explicitControl = target.closest<HTMLElement>("[data-website-edit-control]")
    if (explicitSection) {
      return {
        control: (explicitControl?.dataset.websiteEditControl as WebsiteControlTarget | undefined) ?? "section",
        sectionKey: explicitSection.dataset.websiteSection as WebsiteSectionOrderKey,
      }
    }

    const inferredSections: Array<[string, WebsiteSectionOrderKey, WebsiteControlTarget]> = [
      ["[data-scroll-stack-intro]", "home:textBlock", "content"],
      ["[data-scroll-stack-featured-work]", "home:featuredPortfolio", "content"],
      ["[data-scroll-stack-portfolio-grid]", "home:portfolioGrid", "content"],
      ["[data-scroll-stack-filmstrip], [data-scroll-stack-photo-filmstrip]", "home:filmStrip", "content"],
      ["[data-story-hero-layout], [data-story-hero-copy]", "home:hero", "section"],
      ["[data-coral-contact-sheet], [data-coral-two-up-viewer]", "home:portfolioGrid", "content"],
    ]
    for (const [selector, sectionKey, defaultControl] of inferredSections) {
      if (!target.closest(selector)) continue
      const tagName = target.tagName
      const control = /^H[1-6]$/.test(tagName)
        ? "headline"
        : tagName === "P"
          ? "body"
          : target.closest("img, video, picture")
            ? sectionKey === "home:hero" ? "media" : "content"
            : defaultControl
      return { control, sectionKey }
    }

    const normalizedText = target.textContent?.replace(/\s+/g, " ").trim() ?? ""
    const textTargets: Array<[string, WebsiteSectionOrderKey, WebsiteControlTarget]> = [
      [websiteSettings.heroHeadline, "home:hero", "headline"],
      [websiteSettings.heroEyebrow, "home:hero", "headline"],
      [websiteSettings.heroSubhead, "home:hero", "body"],
      [websiteSettings.pageCopy.introHeadline, "home:textBlock", "headline"],
      [websiteSettings.pageCopy.introBody, "home:textBlock", "body"],
      [websiteSettings.pageCopy.featuredWorkHeadline, "home:featuredPortfolio", "headline"],
      [websiteSettings.pageCopy.portfolioGridHeadline, "home:portfolioGrid", "headline"],
      [websiteFilmStripGallery?.name ?? "", "home:filmStrip", "headline"],
    ]
    const textMatch = textTargets.find(([text]) => text.trim().length > 0 && normalizedText === text.trim())
    if (textMatch) return { control: textMatch[2], sectionKey: textMatch[1] }

    if (target.closest("[data-story-template], [data-inspired-template]")) {
      if (target.closest("img, video, picture")) return { control: "content", sectionKey: "home:featuredPortfolio" }
      if (/^H[1-6]$/.test(target.tagName)) return { control: "headline", sectionKey: "home:hero" }
    }

    return null
  }
  const handleWebsiteCanvasInteraction = (event: ReactMouseEvent<HTMLDivElement> | ReactFocusEvent<HTMLDivElement>) => {
    if (!websiteEditHintsEnabled) return

    const target = event.target as HTMLElement
    if (target.closest("[data-website-ignore-hint]")) return

    const resolvedTarget = inferWebsiteCanvasTarget(target)
    if (!resolvedTarget) return
    const { control, customBlockId, sectionKey } = resolvedTarget
    if (!DEFAULT_WEBSITE_SECTION_ORDER.includes(sectionKey)) return

    const editTarget = target.closest<HTMLElement>("[data-website-edit-control]")
    const section = target.closest<HTMLElement>("[data-website-section]")
    const anchor = editTarget ?? section ?? target.closest<HTMLElement>("section, main, header, aside, article") ?? target
    const rect = anchor.getBoundingClientRect()
    const tooltipWidth = Math.min(304, window.innerWidth - 24)
    const tooltipHeight = 210
    const roomOnRight = window.innerWidth - rect.right
    const roomOnLeft = rect.left
    const left = roomOnRight >= tooltipWidth + 20
      ? rect.right + 10
      : roomOnLeft >= tooltipWidth + 20
        ? rect.left - tooltipWidth - 10
        : Math.max(12, Math.min(window.innerWidth - tooltipWidth - 12, rect.left))
    const top = Math.max(12, Math.min(window.innerHeight - tooltipHeight - 12, rect.top))
    const customBlock = customBlockId ? websiteSettings.customBlocks.find((block) => block.id === customBlockId) : null
    const copy = getWebsiteEditHint(customBlock?.title.trim() || getWebsiteSectionLabel(sectionKey), control)
    const menuPath = getWebsiteCanvasMenuPath(sectionKey, control, customBlockId)

    setWebsiteCanvasHint((current) => (
      current?.sectionKey === sectionKey
        && current.control === control
        && Math.abs(current.highlightLeft - rect.left) < 2
        && Math.abs(current.highlightTop - rect.top) < 2
        ? current
        : {
            control,
            customBlockId,
            description: copy.description,
            height: rect.height,
            highlightLeft: rect.left,
            highlightTop: rect.top,
            left,
            menuPath,
            sectionKey,
            title: copy.title,
            top,
            width: rect.width,
          }
    ))
  }
  const navigateWebsiteWalkthrough = (destination: WebsiteWalkthroughDestination) => {
    if (destination.kind === "panel") {
      setActivePanel(destination.panel)
      return
    }
    if (destination.kind === "settings") {
      setActivePanel("settings")
      setSettingsTab(destination.tab)
      return
    }
    if (destination.kind === "scheduler") {
      setActivePanel("settings")
      setSettingsTab("scheduler")
      return
    }
    if (activePanel !== "website") setActivePanel("website")

    if (destination.kind === "story-accordion") {
      setWebsiteBuilderTool("pages")
      setWebsiteInspectorOpen(false)
      window.setTimeout(() => {
        const controls = document.querySelector<HTMLDetailsElement>("[data-website-story-accordion-controls]")
        if (!controls) return
        controls.open = true
        controls.scrollIntoView({ behavior: "smooth", block: "start" })
        controls.querySelector<HTMLElement>("input, textarea, select, button")?.focus({ preventScroll: true })
      }, 100)
      return
    }
    if (destination.kind === "email-signup") {
      setWebsiteBuilderPage("home")
      setWebsiteBuilderTool("pages")
      setWebsiteInspectorOpen(false)
      window.setTimeout(() => {
        const controls = document.querySelector<HTMLDetailsElement>('[data-website-custom-block-type="email-signup"]')
        const addButton = document.querySelector<HTMLButtonElement>("[data-website-email-signup-add]")
        const target = controls ?? addButton
        if (!target) return
        if (controls) controls.open = true
        target.scrollIntoView({ behavior: "smooth", block: "center" })
        target.querySelector<HTMLElement>("input, textarea, select, button")?.focus({ preventScroll: true })
        if (!controls) addButton?.focus({ preventScroll: true })
      }, 100)
      return
    }
    if (destination.kind === "section") {
      showWebsiteControl(destination.sectionKey, destination.control)
      return
    }
    if (destination.kind === "tool") {
      setWebsiteInspectorOpen(false)
      setWebsiteBuilderTool(destination.tool)
      return
    }
    if (destination.kind === "address") {
      setWebsiteAddressDraft(websiteSettings.subdomain)
      setWebsiteAddressError("")
      setWebsiteAddressStatus("idle")
      setWebsitePublishOpen(true)
      return
    }

    void saveWebsiteDraft(websiteSettings, { requireRemote: true })
      .then(() => router.push(`/website-preview${websiteApiQuery}`))
      .catch(() => undefined)
  }

  function openTours(goal: WebsiteWalkthroughGoal | null = null) {
    setTourStartGoal(goal)
    setTourOpenRequest((current) => current + 1)
  }

  function deferWelcomeVideo() {
    window.sessionStorage.setItem(`photoview-welcome-video:${loginSessionId}`, "seen")
    welcomeVideoRef.current?.pause()
    setWelcomeTourOpen(false)
  }

  async function dismissWelcomeVideo() {
    if (welcomeTourStatus === "saving") return

    setWelcomeTourStatus("saving")
    setWelcomeTourError("")
    try {
      const response = await fetch("/api/account/welcome-tour", { method: "POST" })
      if (!response.ok) throw new Error("The welcome message could not be dismissed.")

      window.sessionStorage.setItem(`photoview-welcome-video:${loginSessionId}`, "seen")
      welcomeVideoRef.current?.pause()
      setWelcomeTourPending(false)
      setWelcomeTourOpen(false)
      setWelcomeTourStatus("idle")
    } catch (error) {
      setWelcomeTourStatus("error")
      setWelcomeTourError(error instanceof Error ? error.message : "Please try again.")
    }
  }
  function saveWebsiteDraft(
    settingsToSave: WebsiteBuilderSettings = websiteSettings,
    options: { requireRemote?: boolean } = {},
  ) {
    if (websiteSaveInFlightRef.current) return websiteSaveInFlightRef.current

    const operation = persistWebsiteDraft(settingsToSave, options)
    const trackedOperation = operation.finally(() => {
      if (websiteSaveInFlightRef.current === trackedOperation) websiteSaveInFlightRef.current = null
    })
    websiteSaveInFlightRef.current = trackedOperation
    return trackedOperation
  }

  async function openWebsitePreview() {
    if (websitePreviewStatus === "opening") return
    setWebsitePreviewStatus("opening")
    try {
      await saveWebsiteDraft(websiteSettings, { requireRemote: true })
      router.push(`/website-preview${websiteApiQuery}`)
    } catch {
      setWebsitePreviewStatus("idle")
    }
  }

  async function persistWebsiteDraft(
    settingsToSave: WebsiteBuilderSettings,
    options: { requireRemote?: boolean },
  ) {
    if (readOnlyReason) {
      setWebsiteSaveStatus("error")
      if (options.requireRemote) throw new Error(readOnlyReason)
      return
    }

    window.localStorage.setItem(websiteBuilderStorageKey, JSON.stringify(settingsToSave))
    window.localStorage.setItem(
      websiteBuilderUiStorageKey,
      JSON.stringify({ page: websiteBuilderPage, section: websiteBuilderSection }),
    )
    const savedSnapshot = JSON.stringify(settingsToSave)
    setWebsiteSaveStatus("saving")

    try {
      const response = await fetch(`/api/website/draft${websiteApiQuery}`, {
        body: JSON.stringify({ settings: settingsToSave }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "PUT",
      })

      if (response.ok) {
        const payload = await response.json() as { hasUnpublishedChanges?: boolean }
        setSavedWebsiteSettingsSnapshot(savedSnapshot)
        setWebsiteHasUnpublishedChanges(payload.hasUnpublishedChanges ?? true)
        setWebsiteSaveStatus("saved")
        return
      }

      if (response.status === 401 || response.status === 404) {
        if (options.requireRemote) {
          setWebsiteSaveStatus("error")
          throw new Error("PhotoView could not save this product to your account.")
        }
        setSavedWebsiteSettingsSnapshot(savedSnapshot)
        setWebsiteSaveStatus("local")
        return
      }

      setWebsiteSaveStatus("error")
      if (options.requireRemote) throw new Error("PhotoView could not save this product to your account.")
    } catch (error) {
      if (options.requireRemote) {
        setWebsiteSaveStatus("error")
        throw error
      }
      setSavedWebsiteSettingsSnapshot(savedSnapshot)
      setWebsiteSaveStatus("local")
    }
  }
  async function saveWebsiteAddress() {
    if (readOnlyReason) {
      setWebsiteAddressError(readOnlyReason)
      setWebsiteAddressStatus("error")
      return
    }

    setWebsiteAddressError("")
    setWebsiteAddressStatus("saving")

    try {
      const response = await fetch(`/api/website/address${websiteApiQuery}`, {
        body: JSON.stringify({ subdomain: websiteAddressDraft }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "PUT",
      })
      const payload = await response.json().catch(() => ({})) as { error?: string; subdomain?: string }
      if (!response.ok || !payload.subdomain) {
        throw new Error(payload.error || "Could not save this PhotoView.io address.")
      }

      const nextSettings = {
        ...websiteSettings,
        subdomain: payload.subdomain,
      }
      setWebsiteSettings(nextSettings)
      await saveWebsiteDraft(nextSettings)
      setWebsiteAddressStatus("saved")
      setWebsitePublishOpen(false)
    } catch (error) {
      setWebsiteAddressError(error instanceof Error ? error.message : "Could not save this PhotoView.io address.")
      setWebsiteAddressStatus("error")
    }
  }
  const importAndSaveWebsiteGear = (gearCategories: WebsiteGearCategory[]) => {
    const nextSettings = { ...websiteSettings, gearCategories }
    setWebsiteSettings(nextSettings)
    void saveWebsiteDraft(nextSettings)
  }
  const selectWebsiteBuilderPage = (pageKey: WebsiteBuilderPageKey) => {
    if (websiteInspectorOpen && websiteBuilderPage === pageKey) {
      setWebsiteInspectorOpen(false)
      return
    }

    setWebsiteBuilderTool("pages")
    setWebsiteInspectorOpen(true)
    setWebsiteBuilderPage(pageKey)
    setWebsiteBuilderSection(getWebsiteBuilderSectionForPage(pageKey))
  }
  const selectWebsiteCustomPage = (customPageId: string) => {
    if (websiteInspectorOpen && websiteBuilderPage === "custom" && activeCustomPageId === customPageId) {
      setWebsiteInspectorOpen(false)
      return
    }

    setActiveCustomPageId(customPageId)
    setWebsiteBuilderTool("pages")
    setWebsiteInspectorOpen(true)
    setWebsiteBuilderPage("custom")
    setWebsiteBuilderSection("articles")
  }
  const updateWebsiteCustomPage = (
    customPageId: string,
    update: Partial<WebsiteCustomPage> | ((page: WebsiteCustomPage) => WebsiteCustomPage),
  ) => {
    setWebsiteSettings((current) => ({
      ...current,
      customPages: current.customPages.map((page) => page.id === customPageId
        ? typeof update === "function" ? update(page) : { ...page, ...update }
        : page),
    }))
  }
  const addWebsiteCustomPage = () => {
    if (websiteSettings.customPages.length >= MAX_WEBSITE_CUSTOM_PAGES) return

    const id = `custom-${Date.now()}`
    const pageNumber = websiteSettings.customPages.length + 1
    const customPage: WebsiteCustomPage = {
      body: "",
      headlineAlignment: "left",
      headlineSize: DEFAULT_WEBSITE_SECTION_HEADLINE_SIZE,
      id,
      navigationLabel: `Page ${pageNumber}`,
      navigationPlacement: "top",
      showBody: true,
      showHeadline: true,
      showInNavigation: true,
      title: `Custom page ${pageNumber}`,
      visible: true,
    }
    setWebsiteSettings((current) => ({ ...current, customPages: [...current.customPages, customPage] }))
    setActiveCustomPageId(id)
    setWebsiteBuilderPage("custom")
    setWebsiteBuilderSection("articles")
    setWebsiteBuilderTool("pages")
    setWebsiteInspectorOpen(true)
  }
  const removeWebsiteCustomPage = (customPageId: string) => {
    const customPage = websiteSettings.customPages.find((page) => page.id === customPageId)
    if (!customPage || !window.confirm(`Remove "${customPage.title}" from this website?`)) return

    const remainingPages = websiteSettings.customPages.filter((page) => page.id !== customPageId)
    setWebsiteSettings((current) => ({ ...current, customPages: remainingPages }))
    setActiveCustomPageId(remainingPages[0]?.id ?? "")
    if (remainingPages.length === 0) {
      setWebsiteBuilderPage("home")
      setWebsiteBuilderSection("hero")
      setWebsiteInspectorOpen(false)
    }
  }
  const addWebsiteCustomBlock = (type: WebsiteCustomBlock["type"]) => {
    if (websiteCustomBlockActionRef.current) return

    setWebsiteBuilderTool("pages")
    setWebsiteBuilderPage("home")
    setWebsiteInspectorOpen(false)
    setWebsiteCanvasHint(null)

    if (websiteSettings.customBlocks.length >= MAX_WEBSITE_CUSTOM_BLOCKS) {
      const reusableBlock = findReusableWebsiteCustomBlock(websiteSettings.customBlocks, type)
      if (!reusableBlock) return

      websiteCustomBlockActionRef.current = true
      setWebsiteSettings((current) => ({
        ...current,
        customBlocks: current.customBlocks.map((block) => block.id === reusableBlock.id
          ? { ...block, visible: true }
          : block),
      }))
      setPendingWebsiteCustomBlockControl({ control: "headline", customBlockId: reusableBlock.id })
      return
    }

    websiteCustomBlockActionRef.current = true
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `block-${crypto.randomUUID()}`
      : `block-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const customBlock: WebsiteCustomBlock = {
      body: type === "text"
        ? "Add a short introduction, story, or note that helps visitors move through the page."
        : type === "email-signup"
          ? "Get new work, studio notes, and occasional updates by email."
          : "",
      embedCode: "",
      galleryIds: type === "portfolio" ? galleries.slice(0, 3).map((gallery) => gallery.id) : [],
      id,
      ...(type === "portfolio" ? { portfolioGroupId: "", portfolioSourceMode: "selected" as const } : {}),
      title: type === "portfolio" ? "Portfolio collection" : type === "email-signup" ? "Stay in touch" : "Text block",
      type,
      visible: true,
    }
    setWebsiteSettings((current) => ({
      ...current,
      customBlocks: [...current.customBlocks, customBlock],
      homeBlockOrder: [...normalizeWebsiteHomeBlockOrder(current.homeBlockOrder, current.customBlocks), `custom:${id}`],
    }))
    setPendingWebsiteCustomBlockControl({ control: "headline", customBlockId: id })
  }
  const addWebsiteGallerySections = (portfolioGroupIds: string[]) => {
    const availableSlots = Math.max(0, MAX_WEBSITE_CUSTOM_BLOCKS - websiteSettings.customBlocks.length)
    const selectedGroups = portfolioGroupIds
      .map((groupId) => websitePortfolioGroups.find((group) => group.id === groupId))
      .filter((group): group is typeof websitePortfolioGroups[number] => Boolean(group))
      .slice(0, availableSlots)
    if (selectedGroups.length === 0) return

    const createdAt = Date.now()
    const newBlocks: WebsiteCustomBlock[] = selectedGroups.map((group, index) => ({
      body: "",
      embedCode: "",
      galleryIds: [],
      id: `gallery-section-${createdAt}-${index + 1}`,
      portfolioGroupId: group.id,
      portfolioSourceMode: "gallery",
      title: group.name,
      type: "portfolio",
      visible: true,
    }))

    setWebsiteSettings((current) => ({
      ...current,
      customBlocks: [...current.customBlocks, ...newBlocks],
      homeBlockOrder: [
        ...normalizeWebsiteHomeBlockOrder(current.homeBlockOrder, current.customBlocks),
        ...newBlocks.map((block) => `custom:${block.id}` as const),
      ],
    }))
  }
  const updateWebsiteCustomBlock = (customBlockId: string, update: Partial<WebsiteCustomBlock>) => {
    setWebsiteSettings((current) => ({
      ...current,
      customBlocks: current.customBlocks.map((block) => block.id === customBlockId ? { ...block, ...update } : block),
    }))
  }
  const removeWebsiteCustomBlock = (customBlockId: string) => {
    const customBlock = websiteSettings.customBlocks.find((block) => block.id === customBlockId)
    if (!customBlock || !window.confirm(`Remove "${customBlock.title}" from the Home page?`)) return

    setWebsiteSettings((current) => {
      const customBlocks = current.customBlocks.filter((block) => block.id !== customBlockId)
      return {
        ...current,
        customBlocks,
        homeBlockOrder: normalizeWebsiteHomeBlockOrder(
          current.homeBlockOrder.filter((key) => key !== `custom:${customBlockId}`),
          customBlocks,
          current.homeSectionOrder,
        ),
      }
    })
  }
  const moveWebsiteHomeBlock = (draggedKey: WebsiteHomeBlockOrderKey, targetKey: WebsiteHomeBlockOrderKey) => {
    if (draggedKey === targetKey) return

    setWebsiteSettings((current) => {
      const currentOrder = normalizeWebsiteHomeBlockOrder(current.homeBlockOrder, current.customBlocks, current.homeSectionOrder)
      const draggedIndex = currentOrder.indexOf(draggedKey)
      const targetIndex = currentOrder.indexOf(targetKey)
      if (draggedIndex === -1 || targetIndex === -1) return current

      const nextOrder = [...currentOrder]
      const [movedKey] = nextOrder.splice(draggedIndex, 1)
      nextOrder.splice(targetIndex, 0, movedKey)
      if (
        current.template === "acclaim-portfolio"
        || current.template === "atelier-split"
        || current.template === "commercial-casebook"
        || current.template === "kinetic-headline"
        || current.template === "object-stage"
        || current.template === "quiet-sequence"
        || current.template === "scroll-stack"
        || current.template === "specimen-wall"
        || current.template === "studio-split"
        || current.template === "swiss-sequence"
        || current.template === "triptych-stage"
        || current.template === "editorial-story"
        || current.template === "cinematic-chapters"
        || current.template === "museum-index"
        || current.template === "editorial-rail"
        || current.template === "masonry-journal"
        || current.template === "dark-filmstrip"
        || current.template === "coral-panorama"
      ) {
        const heroIndex = nextOrder.indexOf("hero")
        if (heroIndex > 0) {
          nextOrder.splice(heroIndex, 1)
          nextOrder.unshift("hero")
        }
      }

      const nextHomeSectionOrder = nextOrder.filter(
        (key): key is WebsiteHomeSectionKey => DEFAULT_WEBSITE_HOME_SECTION_ORDER.includes(key as WebsiteHomeSectionKey),
      )

      return { ...current, homeBlockOrder: nextOrder, homeSectionOrder: nextHomeSectionOrder }
    })
  }
  const moveWebsiteHomeBlockByOffset = (blockKey: WebsiteHomeBlockOrderKey, offset: -1 | 1) => {
    const targetKey = websiteHomeBlockOffsetTarget(blockKey, offset)
    if (targetKey) moveWebsiteHomeBlock(blockKey, targetKey)
  }
  const applyWebsiteTemplate = (templateId: WebsiteTemplate, choice: WebsiteTemplateSwitchChoice) => {
    setWebsiteBuilderTool("style")
    setWebsiteInspectorOpen(false)
    window.requestAnimationFrame(() => websitePreviewScrollRef.current?.scrollTo({ behavior: "auto", top: 0 }))
    setWebsiteSettings((current) => {
      if (choice === "carry") return carryWebsiteTemplateSettings(current, templateId)

      const preset = websiteTemplateStylePresets[templateId]
      const enabledBlocks = getWebsiteTemplateEnabledBlocks(templateId, current.enabledBlocks)

      return {
        ...current,
        ...preset,
        ...(templateId === "client-proofs" ? {
          pageCopy: { ...current.pageCopy, introHeadline: "Your photographs. Your selections.", introBody: "Open your portfolio, choose Review and select photos, and enter your name. Mark the photos you want and add a private note where needed. Your saved choices go straight to your photographer.", portfolioGridHeadline: "Choose your portfolio" },
          enabledPages: { ...current.enabledPages, about: false, articles: false, blog: false, custom: false, gear: false, home: true, contact: true },
        } : {}),
        portfolioGridDisplayMode: preset.workDisplayMode,
        enabledBlocks: {
          ...enabledBlocks,
          filmStrip: templateId === "dark-filmstrip" || templateId === "scroll-stack" ? true : enabledBlocks.filmStrip,
        },
        homeSectionOrder: getWebsiteTemplateHomeSectionOrder(templateId, preset.homeSectionOrder),
        homeBlockOrder: normalizeWebsiteHomeBlockOrder(
          getWebsiteTemplateHomeSectionOrder(templateId, preset.homeSectionOrder),
          current.customBlocks,
        ),
        sectionOrder: getWebsiteTemplateSectionOrder(templateId, preset.homeSectionOrder, current.sectionOrder),
        headlineAlignment: templateId === "quiet-portfolio-index"
          ? {
              ...current.headlineAlignment,
              "home:hero": "center",
              "home:portfolioGrid": "left",
            }
          : current.headlineAlignment,
        template: templateId,
      }
    })
  }
  const handleWebsitePreviewSectionKeyDown = (
    event: ReactKeyboardEvent<HTMLElement>,
    pageKey: WebsiteBuilderPageKey,
    sectionKey: WebsiteBuilderSectionKey,
  ) => {
    if (event.currentTarget !== event.target || (event.key !== "Enter" && event.key !== " ")) return

    event.preventDefault()
    setWebsiteBuilderTool("pages")
    setWebsiteInspectorOpen(true)
    setWebsiteBuilderPage(pageKey)
    setWebsiteBuilderSection(sectionKey)
  }
  const syncPageOrderFromSections = (sectionOrder: WebsiteSectionOrderKey[]) => [
    "home" as WebsiteBuilderPageKey,
    ...sectionOrder
      .map((sectionKey) => getPageFromSectionKey(sectionKey))
      .filter((pageKey): pageKey is Exclude<WebsiteBuilderPageKey, "home"> => Boolean(pageKey)),
  ]
  const syncHomeOrderFromSections = (sectionOrder: WebsiteSectionOrderKey[]) =>
    sectionOrder
      .map((sectionKey) => getHomeBlockFromSectionKey(sectionKey))
      .filter((sectionKey): sectionKey is WebsiteHomeSectionKey => Boolean(sectionKey))
  const moveWebsiteSection = (draggedKey: WebsiteSectionOrderKey, targetKey: WebsiteSectionOrderKey) => {
    if (draggedKey === targetKey) return

    setWebsiteSettings((current) => {
      const currentOrder = normalizeWebsiteSectionOrder(current.sectionOrder)
      const draggedIndex = currentOrder.indexOf(draggedKey)
      const targetIndex = currentOrder.indexOf(targetKey)

      if (draggedIndex === -1 || targetIndex === -1) return current

      const nextOrder = [...currentOrder]
      const [movedSection] = nextOrder.splice(draggedIndex, 1)
      nextOrder.splice(targetIndex, 0, movedSection)

      return {
        ...current,
        homeSectionOrder: syncHomeOrderFromSections(nextOrder),
        pageOrder: syncPageOrderFromSections(nextOrder),
        sectionOrder: nextOrder,
      }
    })
  }
  const moveWebsiteSectionByOffset = (sectionKey: WebsiteSectionOrderKey, offset: -1 | 1) => {
    const targetKey = websiteSectionOffsetTarget(sectionKey, offset)

    if (targetKey) moveWebsiteSection(sectionKey, targetKey)
  }
  const moveWebsitePage = (draggedPage: WebsiteBuilderPageKey, targetPage: WebsiteBuilderPageKey) => {
    if (draggedPage === targetPage) return

    setWebsiteSettings((current) => {
      const currentPageOrder = normalizeWebsitePageOrder(current.pageOrder)
      const draggedIndex = currentPageOrder.indexOf(draggedPage)
      const targetIndex = currentPageOrder.indexOf(targetPage)
      if (draggedIndex === -1 || targetIndex === -1) return current

      const nextPageOrder = [...currentPageOrder]
      const [movedPage] = nextPageOrder.splice(draggedIndex, 1)
      nextPageOrder.splice(targetIndex, 0, movedPage)

      const orderedStandalonePages = nextPageOrder.filter((pageKey): pageKey is Exclude<WebsiteBuilderPageKey, "home"> => pageKey !== "home")
      let pageCursor = 0
      const nextSectionOrder = normalizeWebsiteSectionOrder(current.sectionOrder).map((sectionKey) => {
        if (!getPageFromSectionKey(sectionKey)) return sectionKey
        const pageKey = orderedStandalonePages[pageCursor++]
        return pageKey ? `page:${pageKey}` as WebsiteSectionOrderKey : sectionKey
      })

      return {
        ...current,
        pageOrder: nextPageOrder,
        sectionOrder: nextSectionOrder,
      }
    })
  }
  const moveWebsitePageByOffset = (pageKey: WebsiteBuilderPageKey, offset: -1 | 1) => {
    const currentOrder = normalizeWebsitePageOrder(websiteSettings.pageOrder)
    const currentIndex = currentOrder.indexOf(pageKey)
    const targetPage = currentOrder[currentIndex + offset]
    if (targetPage) moveWebsitePage(pageKey, targetPage)
  }
  const toggleWebsiteSectionVisibility = (sectionKey: WebsiteSectionOrderKey, isVisible: boolean) => {
    const homeBlock = getHomeBlockFromSectionKey(sectionKey)
    if (homeBlock) {
      setWebsiteSettings((current) => ({
        ...current,
        enabledBlocks: {
          ...current.enabledBlocks,
          [homeBlock]: isVisible,
        },
      }))
      return
    }

    const pageKey = getPageFromSectionKey(sectionKey)
    if (!pageKey) return
    if (pageKey === "custom" && activeCustomPage) {
      updateWebsiteCustomPage(activeCustomPage.id, { visible: isVisible })
      return
    }

    setWebsiteSettings((current) => ({
      ...current,
      visiblePages: {
        ...current.visiblePages,
        [pageKey]: isVisible,
      },
    }))
  }
  const toggleWebsiteSectionNavigation = (pageKey: Exclude<WebsiteBuilderPageKey, "home">, isVisible: boolean) => {
    setWebsiteSettings((current) => ({
      ...current,
      enabledPages: {
        ...current.enabledPages,
        [pageKey]: isVisible,
      },
    }))
  }
  const activeWebsiteSectionKey = (
    websiteBuilderPage === "home" ? `home:${websiteBuilderSection}` : `page:${websiteBuilderPage}`
  ) as WebsiteSectionOrderKey
  const activeWebsiteHomeBlock = getHomeBlockFromSectionKey(activeWebsiteSectionKey)
  const activeWebsitePageSection = getPageFromSectionKey(activeWebsiteSectionKey)
  useEffect(() => {
    const savedTheme = restoreDashboardTheme()
    if (savedTheme) setTheme(savedTheme)
    setThemeStorageReady(true)
  }, [])

  useEffect(() => {
    if (!themeStorageReady) return
    persistDashboardTheme(theme)
  }, [theme, themeStorageReady])

  useEffect(() => {
    if (activePanel !== "website") return
    const preview = websitePreviewScrollRef.current
    if (!preview) return

    const scrollToActiveSection = () => {
      const section = preview.querySelector<HTMLElement>(`[data-website-section="${activeWebsiteSectionKey}"]`)
      if (!section) return
      const previewTop = preview.getBoundingClientRect().top
      const sectionTop = section.getBoundingClientRect().top
      preview.scrollTo({
        behavior: "auto",
        top: Math.max(0, preview.scrollTop + sectionTop - previewTop - preview.clientHeight / 4),
      })
    }

    const frame = window.requestAnimationFrame(scrollToActiveSection)
    const settleTimer = window.setTimeout(scrollToActiveSection, 400)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(settleTimer)
    }
  }, [activePanel, activeWebsiteSectionKey, websitePreviewScrollRef])

  useEffect(() => {
    window.scrollTo({ behavior: "auto", top: 0 })
  }, [activeGalleryId, activePanel, settingsTab])
  useEffect(() => {
    if (!pendingWebsiteControl || pendingWebsiteControl.sectionKey !== activeWebsiteSectionKey || !websiteInspectorOpen) return

    const frame = window.requestAnimationFrame(() => {
      const inspector = websiteInspectorScrollRef.current
      const field = inspector?.querySelector<HTMLElement>(`[data-website-editor-field="${pendingWebsiteControl.control}"]`)
        ?? inspector?.querySelector<HTMLElement>("[data-website-editor-field='section']")
      if (!field) return

      field.scrollIntoView({ behavior: "smooth", block: "center" })
      const focusTarget = field.matches("input, textarea, select, button")
        ? field
        : field.querySelector<HTMLElement>("input, textarea, select, button")
      focusTarget?.focus({ preventScroll: true })
      field.animate(
        [
          { boxShadow: "0 0 0 0 rgba(216, 168, 79, 0)" },
          { boxShadow: "0 0 0 4px rgba(216, 168, 79, 0.55)" },
          { boxShadow: "0 0 0 0 rgba(216, 168, 79, 0)" },
        ],
        { duration: 1100, easing: "ease-out" },
      )
      setPendingWebsiteControl(null)
    })

    return () => window.cancelAnimationFrame(frame)
  }, [
    activeWebsiteSectionKey,
    pendingWebsiteControl,
    setPendingWebsiteControl,
    websiteInspectorOpen,
    websiteInspectorScrollRef,
  ])
  useEffect(() => {
    if (
      !pendingWebsiteCustomBlockControl
      || activePanel !== "website"
      || websiteBuilderTool !== "pages"
      || websiteBuilderPage !== "home"
      || websiteInspectorOpen
    ) return

    let disposed = false
    let attemptCount = 0
    let retryTimer = 0

    const finish = () => {
      websiteCustomBlockActionRef.current = false
      setPendingWebsiteCustomBlockControl(null)
    }
    const revealControl = () => {
      if (disposed) return
      if (revealWebsiteCustomBlockControl(document, pendingWebsiteCustomBlockControl)) {
        finish()
        return
      }

      attemptCount += 1
      if (attemptCount >= 100) {
        finish()
        return
      }
      retryTimer = window.setTimeout(revealControl, 50)
    }

    revealControl()

    return () => {
      disposed = true
      window.clearTimeout(retryTimer)
    }
  }, [
    activePanel,
    pendingWebsiteCustomBlockControl,
    setPendingWebsiteCustomBlockControl,
    websiteBuilderPage,
    websiteBuilderTool,
    websiteInspectorOpen,
  ])
  useEffect(() => {
    const savedPreference = window.localStorage.getItem(WEBSITE_EDIT_HINTS_STORAGE_KEY)
    if (savedPreference === "false") {
      queueMicrotask(() => setWebsiteEditHintsEnabled(false))
    }
  }, [setWebsiteEditHintsEnabled])
  const activeWebsiteSectionHeading = (() => {
    switch (activeWebsiteSectionKey) {
      case "home:hero":
        return websiteSettings.heroHeadline
      case "home:textBlock":
        return websiteSettings.pageCopy.introHeadline
      case "home:featuredPortfolio":
        return websiteSettings.pageCopy.featuredWorkHeadline
      case "home:portfolioGrid":
        return websiteSettings.pageCopy.portfolioGridHeadline
      case "page:about":
        return websiteSettings.pageCopy.aboutHeadline
      case "page:gear":
        return websiteSettings.pageCopy.gearHeadline
      case "page:blog":
        return websiteSettings.pageCopy.blogHeadline
      case "page:articles":
        return websiteSettings.pageCopy.articlesHeadline
      case "page:contact":
        return websiteSettings.pageCopy.contactHeadline
      case "page:custom":
        return activeCustomPage?.title ?? ""
      default:
        return ""
    }
  })()
  const activeWebsiteSectionBody = (() => {
    switch (activeWebsiteSectionKey) {
      case "home:hero":
        return websiteSettings.heroSubhead
      case "home:textBlock":
        return websiteSettings.pageCopy.introBody
      case "home:featuredPortfolio":
        return websiteSettings.pageCopy.featuredWorkBody
      case "page:about":
        return websiteSettings.pageCopy.aboutBody
      case "page:gear":
        return websiteSettings.pageCopy.gearBody
      case "page:blog":
        return websiteSettings.pageCopy.blogBody
      case "page:articles":
        return websiteSettings.pageCopy.articlesBody
      case "page:contact":
        return websiteSettings.pageCopy.contactIntro
      case "page:custom":
        return activeCustomPage?.body ?? ""
      default:
        return null
    }
  })()
  const activeWebsiteShowHeadline = activeWebsiteSectionKey === "page:custom"
    ? activeCustomPage?.showHeadline ?? true
    : websiteSettings.showSectionHeadings[activeWebsiteSectionKey] ?? true
  const activeWebsiteShowBody = activeWebsiteSectionKey === "page:custom"
    ? activeCustomPage?.showBody ?? true
    : websiteSettings.showSectionBodies[activeWebsiteSectionKey] ?? true
  const activeWebsiteHeadlineAlignment = activeWebsiteSectionKey === "page:custom"
    ? activeCustomPage?.headlineAlignment ?? "left"
    : websiteSettings.headlineAlignment[activeWebsiteSectionKey]
  const updateWebsiteSectionHeading = (sectionKey: WebsiteSectionOrderKey, value: string) => {
    setWebsiteSettings((current) => {
      switch (sectionKey) {
        case "home:hero":
          return { ...current, heroHeadline: value }
        case "home:textBlock":
          return { ...current, pageCopy: { ...current.pageCopy, introHeadline: value } }
        case "home:featuredPortfolio":
          return { ...current, pageCopy: { ...current.pageCopy, featuredWorkHeadline: value } }
        case "home:portfolioGrid":
          return { ...current, pageCopy: { ...current.pageCopy, portfolioGridHeadline: value } }
        case "page:about":
          return { ...current, pageCopy: { ...current.pageCopy, aboutHeadline: value } }
        case "page:gear":
          return { ...current, pageCopy: { ...current.pageCopy, gearHeadline: value } }
        case "page:blog":
          return { ...current, pageCopy: { ...current.pageCopy, blogHeadline: value } }
        case "page:articles":
          return { ...current, pageCopy: { ...current.pageCopy, articlesHeadline: value } }
        case "page:contact":
          return { ...current, pageCopy: { ...current.pageCopy, contactHeadline: value } }
        case "page:custom":
          return {
            ...current,
            customPages: current.customPages.map((page) => page.id === activeCustomPageId ? { ...page, title: value } : page),
          }
        default:
          return current
      }
    })
  }
  const updateWebsiteSectionBody = (sectionKey: WebsiteSectionOrderKey, value: string) => {
    setWebsiteSettings((current) => {
      switch (sectionKey) {
        case "home:hero":
          return { ...current, heroSubhead: value }
        case "home:textBlock":
          return { ...current, pageCopy: { ...current.pageCopy, introBody: value } }
        case "home:featuredPortfolio":
          return { ...current, pageCopy: { ...current.pageCopy, featuredWorkBody: value } }
        case "page:about":
          return { ...current, pageCopy: { ...current.pageCopy, aboutBody: value } }
        case "page:gear":
          return { ...current, pageCopy: { ...current.pageCopy, gearBody: value } }
        case "page:blog":
          return { ...current, pageCopy: { ...current.pageCopy, blogBody: value } }
        case "page:articles":
          return { ...current, pageCopy: { ...current.pageCopy, articlesBody: value } }
        case "page:contact":
          return { ...current, pageCopy: { ...current.pageCopy, contactIntro: value } }
        case "page:custom":
          return {
            ...current,
            customPages: current.customPages.map((page) => page.id === activeCustomPageId ? { ...page, body: value } : page),
          }
        default:
          return current
      }
    })
  }
  const isTravelAtlasWebsite = websiteSettings.template === "travel-atlas"
  const isEditorialMagazineWebsite = websiteSettings.template === "editorial-magazine"
  const isGalleryWallWebsite = websiteSettings.template === "gallery-wall"
  const isStoryPortfolioWebsite = websiteSettings.template === "acclaim-portfolio"
    || websiteSettings.template === "atelier-split"
    || websiteSettings.template === "commercial-casebook"
    || websiteSettings.template === "kinetic-headline"
    || websiteSettings.template === "object-stage"
    || websiteSettings.template === "quiet-sequence"
    || websiteSettings.template === "scroll-stack"
    || websiteSettings.template === "specimen-wall"
    || websiteSettings.template === "studio-split"
    || websiteSettings.template === "swiss-sequence"
    || websiteSettings.template === "triptych-stage"
  const websiteTemplateHasPositionableHeroCopy = !websiteTemplatesWithoutPositionableHeroCopy.has(websiteSettings.template)
    || websiteSettings.template === "editorial-story"
    || websiteSettings.template === "cinematic-chapters"
    || websiteSettings.template === "museum-index"
    || websiteSettings.template === "editorial-rail"
    || websiteSettings.template === "gallery-room"
    || websiteSettings.template === "masonry-journal"
    || websiteSettings.template === "dark-filmstrip"
    || websiteSettings.template === "coral-panorama"
  const activeWebsiteLayout = getWebsiteTemplatePreviewLayout(websiteSettings.template) ?? "split"
  const isCenteredWebsite = activeWebsiteLayout === "center"
  const isPosterWebsite = activeWebsiteLayout === "poster"
  const isOverlayHero = websiteSettings.heroLayout === "overlay"
  const isStackedHero = websiteSettings.heroLayout === "stacked"
  const websiteHeroVerticalItemsClass = websiteSettings.heroContentVerticalAlignment === "top"
    ? "items-start"
    : websiteSettings.heroContentVerticalAlignment === "bottom"
      ? "items-end"
      : "items-center"
  const websiteOverlayHeroCopyPositionClass = websiteSettings.heroContentVerticalAlignment === "top"
    ? "top-0 bottom-auto"
    : websiteSettings.heroContentVerticalAlignment === "bottom"
      ? "top-auto bottom-0"
      : "top-1/2 bottom-auto -translate-y-1/2"
  const websiteHeroHorizontalItemsClass = websiteSettings.headlineAlignment["home:hero"] === "center"
    ? "items-center"
    : websiteSettings.headlineAlignment["home:hero"] === "right"
      ? "items-end"
      : "items-start"
  const websiteHeroObjectPosition = websiteSettings.heroImagePosition === "left" ? "left center" : websiteSettings.heroImagePosition === "right" ? "right center" : "center"
  const activePhotos = activeGallery.photos ?? []
  const portfolioPhotos = activePhotos.filter(isRenderableAsset)
  const renderablePhotos = uniqueGalleryPhotos(activePhotos, activeGallery.cover, activeGallery.coverPhotoId)
  const visiblePhotoCount = activePhotos.filter(isVisibleRenderableAsset).length
  const hiddenPhotos = activePhotos.filter((photo) => photo.hidden)
  const activePhoto = activeGalleryPhoto(
    activePhotos,
    renderablePhotos,
    activePhotoIndex,
    activeGallery.cover,
    activeGallery.coverPhotoId,
  )
  const activeDownloadPhoto = activePhoto
    ?? activePhotos.find((photo) => activeGallery.coverPhotoId === photo.id)
    ?? activePhotos.find((photo) => photoMatchesCover(photo, activeGallery.cover, activeGallery.coverPhotoId))
    ?? activePhotos.find(isRenderableAsset)
  const activeDownloadUrl = getMeteredPhotoUrl(activeGallery.id, activeDownloadPhoto, "download")
  const activeImageSource = getDisplayUrl(activePhoto) ?? activeGallery.cover
  const activeThumbnailSource = activePhoto ? getThumbnailUrl(activePhoto) : activeGallery.cover
  const activeAssetIsVideo = Boolean(activePhoto && isVideoAsset(activePhoto))
  const isActiveImageCover = normalizeAssetUrl(activeImageSource) === normalizeAssetUrl(activeGallery.cover)
  const activeImageStyle = { filter: `brightness(${imageBrightness}%)` }
  const portfolioPhotoTileMinimum = Math.round(PORTFOLIO_PHOTO_TILE_BASE_SIZE * portfolioPhotoScale / 100)
  const galleryItemCount = renderablePhotos.length + 1
  const isDark = theme === "dark"
  const settingsSaveButtonClass = hasUnsavedSettingsChanges
    ? "border-[#9f1f17] bg-[#b42318] text-white shadow-sm hover:bg-[#941b14]"
    : isDark
      ? "border-white/15 bg-white/10 text-white/65"
      : "border-[#d4cdc0] bg-[#f5f2ec] text-[#777064]"
  const renderSettingsSaveControl = () => {
    const isSaving = siteSettingsSaveStatus === "saving"
    const isSaved = siteSettingsSaveStatus === "saved" && !hasUnsavedSettingsChanges
    const hasError = siteSettingsSaveStatus === "error"

    return (
      <div className="flex min-w-36 flex-col items-end gap-1.5">
        <button
          aria-busy={isSaving}
          className={`flex h-9 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-default ${settingsSaveButtonClass}`}
          disabled={isSaving || !hasUnsavedSettingsChanges}
          onClick={() => void saveSiteSettings()}
          type="button"
        >
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : isSaved ? <Check className="size-4" /> : <Save className="size-4" />}
          {isSaving ? "Saving…" : isSaved ? "Saved" : hasError ? "Try again" : "Save"}
        </button>
        <p
          aria-live="polite"
          className={`min-h-4 text-right text-xs font-semibold ${hasError ? "text-[#b42318]" : isSaved ? "text-[#277348]" : mutedTextClass}`}
          role={hasError ? "alert" : "status"}
        >
          {isSaving ? "Saving your changes…" : isSaved ? "Changes saved successfully." : hasError ? siteSettingsSaveError : hasUnsavedSettingsChanges ? "Changes have not been saved yet." : ""}
        </p>
      </div>
    )
  }
  const pageClass = isDark ? "bg-black text-white" : "bg-white text-[#1e211d]"
  const headerClass = isDark
    ? "border-white/10 bg-black/90"
    : "border-[#ded8cc] bg-white/90"
  const surfaceClass = isDark
    ? "border-white/10 bg-black text-white"
    : "border-[#ded8cc] bg-white text-[#1e211d]"
  const softSurfaceClass = isDark ? "bg-black" : "bg-white"
  const mutedTextClass = isDark ? "text-white/60" : "text-[#777064]"
  const fieldClass = isDark
    ? "border-white/15 bg-black text-white placeholder:text-white/35 focus:border-[#d8a84f]"
    : "border-[#d7d0c4] bg-white text-[#1e211d] placeholder:text-[#9a9287] focus:border-[#b08336]"
  const storageBytes = galleries.reduce(
    (gallerySum, gallery) =>
      gallerySum + (gallery.photos ?? []).reduce(
        (photoSum, photo) =>
          photoSum + (photo.bytes ?? 0) + (photo.displayBytes ?? 0) + (photo.thumbnailBytes ?? 0),
        0,
      ),
    0,
  )
  const storagePhotoCount = galleries.reduce((sum, gallery) => sum + (gallery.photos?.length ?? 0), 0)
  const storagePercent = storageLimitBytes > 0
    ? Math.min(Math.round((storageBytes / storageLimitBytes) * 100), 100)
    : 0
  const homeCoverOptions = useMemo(
    () => Array.from(new Set(galleries.map((gallery) => gallery.cover).filter(Boolean))),
    [galleries],
  )
  const shareableGalleries = useMemo(
    () => galleries.filter((gallery) => gallery.privacy !== "Client portal"),
    [galleries],
  )
  const shareLinkTargets = useMemo(() => [
    { type: "workspace" as const },
    ...shareableGalleries.map((gallery) => ({ gallerySlug: gallery.id, type: "gallery" as const })),
    ...(activeGallery.photos ?? []).filter(isVisibleRenderableAsset).slice(0, 100).map((photo) => ({
      gallerySlug: activeGallery.id,
      photoId: photo.id,
      type: "photo" as const,
    })),
  ].slice(0, 200), [activeGallery.id, activeGallery.photos, shareableGalleries])
  const shareLinkTargetsKey = JSON.stringify(shareLinkTargets)

  useEffect(() => {
    let cancelled = false
    setSecureShareLinkStatus("loading")
    fetch("/api/secure-share-links", {
      body: JSON.stringify({ targets: shareLinkTargets }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Secure share links could not be prepared")
        return response.json() as Promise<{ urls?: Record<string, string> }>
      })
      .then((payload) => {
        if (cancelled) return
        setSecureShareUrls(payload.urls ?? {})
        setSecureShareLinkStatus("ready")
      })
      .catch(() => {
        if (cancelled) return
        setSecureShareUrls({})
        setSecureShareLinkStatus("error")
      })
    return () => {
      cancelled = true
    }
  // The serialized key changes only when an actual share target changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shareLinkTargetsKey])

  const shareTargetGallery = shareTargetId === "all" ? null : shareableGalleries.find((gallery) => gallery.id === shareTargetId) ?? null
  const shareTargetKey = shareTargetGallery ? `gallery:${shareTargetGallery.id}` : "workspace"
  const shareTargetUrl = secureShareUrls[shareTargetKey] ?? ""
  const shareTargetTitle = shareTargetGallery ? shareTargetGallery.name : "PhotoView.io portfolio"
  const publicGalleryUrl = secureShareUrls[`gallery:${activeGallery.id}`] ?? ""

  useEffect(() => {
    setShareLinkCopyStatus("idle")
  }, [shareTargetId, shareTargetUrl])
  const onboardingSignals = {
    hasCover: Boolean(initialOnboardingProgress?.hasCover) || galleries.some(
      (gallery) => gallery.images > 0 && Boolean(gallery.coverPhotoId || gallery.cover),
    ),
    hasPhotos: Boolean(initialOnboardingProgress?.hasPhotos) || storagePhotoCount > 0,
    hasPortfolio: Boolean(initialOnboardingProgress?.hasPortfolio) || galleries.some(
      (gallery) => gallery.id !== starterGallery.id,
    ),
    hasPreviewed: onboardingPreviewed,
    hasShared: onboardingShared,
    hasVisibility: Boolean(initialOnboardingProgress?.hasVisibility) || galleries.some(
      (gallery) => gallery.images > 0 && ["Password", "Private link", "Public"].includes(gallery.privacy),
    ),
  }
  const onboardingSteps = [
    {
      complete: onboardingSignals.hasPortfolio,
      description: "Name the first body of work you want visitors to see.",
      id: "portfolio",
      label: "Create a portfolio",
    },
    {
      complete: onboardingSignals.hasPhotos,
      description: "Add a focused set of photographs from desktop or phone.",
      id: "photos",
      label: "Upload photographs",
    },
    {
      complete: onboardingSignals.hasCover,
      description: "Choose the image that represents this portfolio in the grid.",
      id: "cover",
      label: "Select a cover",
    },
    {
      complete: onboardingSignals.hasVisibility,
      description: "Choose public, private link, or password access.",
      id: "visibility",
      label: "Choose visibility",
    },
    {
      complete: onboardingSignals.hasPreviewed,
      description: "Check the finished experience before sending it to anyone.",
      id: "preview",
      label: "Preview the portfolio",
    },
    {
      complete: onboardingSignals.hasShared,
      description: "Copy or send the finished portfolio link.",
      id: "share",
      label: "Publish and share",
    },
  ] as const
  const onboardingCompletedSteps = onboardingSteps.filter((step) => step.complete).length
  const onboardingPercent = Math.round((onboardingCompletedSteps / onboardingSteps.length) * 100)
  const nextOnboardingStep = onboardingSteps.find((step) => !step.complete)
  const embeddableGalleries = galleries.filter(
    (gallery) => (gallery.embedEnabled ?? true) && gallery.privacy === "Public",
  )
  const embedPhotoOptions = embeddableGalleries.flatMap((gallery) =>
    (gallery.photos ?? [])
      .filter(isVisibleRenderableAsset)
      .map((photo) => ({
        gallery,
        key: embedPhotoKey(gallery.id, photo.id),
        photo,
      })),
  )
  const activeEmbedProfile = siteSettings.embedProfiles.find((profile) => profile.id === activeEmbedProfileId)
    ?? siteSettings.embedProfiles[0]
    ?? defaultSiteSettings.embedProfiles[0]
  const embedScope = activeEmbedProfile.scope
  const selectedEmbedGallery = embeddableGalleries.find((gallery) => gallery.id === activeEmbedProfile.singleGalleryId) ?? embeddableGalleries[0]
  const selectedEmbedGalleryIds = activeEmbedProfile.galleryIds.filter((galleryId) =>
    embeddableGalleries.some((gallery) => gallery.id === galleryId),
  )
  const validEmbedPhotoKeys = activeEmbedProfile.photoKeys.filter((photoKey) =>
    embedPhotoOptions.some((option) => option.key === photoKey),
  )
  const embedSelectionValid = embedScope === "all"
    || (embedScope === "one" && Boolean(selectedEmbedGallery))
    || (embedScope === "multiple" && selectedEmbedGalleryIds.length > 0)
    || (embedScope === "images" && validEmbedPhotoKeys.length > 0)
  const embedPath = embedScope === "one" && selectedEmbedGallery
    ? embedGalleryPath(selectedEmbedGallery.id, selectedEmbedGallery.workspaceSlug || workspaceSlug)
    : embedScope === "multiple"
      ? embedPortfolioPath(workspaceSlug, { galleryIds: selectedEmbedGalleryIds })
      : embedScope === "images"
        ? embedPortfolioPath(workspaceSlug, { photoKeys: validEmbedPhotoKeys })
        : embedPortfolioPath(workspaceSlug)
  const embedGalleryUrl = `${siteOrigin}${embedPath}`
  const embedTitle = embedScope === "one" && selectedEmbedGallery
    ? selectedEmbedGallery.name
    : embedScope === "multiple"
      ? `${selectedEmbedGalleryIds.length} selected portfolios`
      : embedScope === "images"
        ? `${validEmbedPhotoKeys.length} selected photographs`
        : "All portfolios"
  const emailInviteUrl = `mailto:?subject=${encodeURIComponent(`Portfolio link: ${shareTargetTitle}`)}&body=${encodeURIComponent(`I wanted to share this PhotoView.io portfolio with you:\n\n${shareTargetUrl}`)}`
  const qrCodeUrl = `/api/qr-code?target=${encodeURIComponent(shareTargetUrl)}`
  const embedCode = [
    `<div style="width:100%;max-width:1200px;margin:0 auto;">`,
    `  <iframe src="${embedGalleryUrl}" title="${embedTitle} on PhotoView.io" width="100%" height="720" style="display:block;width:100%;border:0;background:#000;" loading="lazy" allow="fullscreen" allowfullscreen></iframe>`,
    `</div>`,
  ].join("\n")
  const mobileImportSelectedCount = mobileImportPreviews.filter((preview) => preview.selected).length
  const mobileImportPageCount = Math.max(1, Math.ceil(mobileImportPreviews.length / MOBILE_IMPORT_PAGE_SIZE))
  const mobileImportVisiblePreviews = mobileImportPreviews.slice(
    mobileImportPage * MOBILE_IMPORT_PAGE_SIZE,
    (mobileImportPage + 1) * MOBILE_IMPORT_PAGE_SIZE,
  )
  const libraryItems = useMemo<LibraryPhotoItem[]>(
    () =>
      galleries.flatMap((gallery) =>
        (gallery.photos ?? [])
          .filter(isRenderableAsset)
          .map((photo) => ({
            gallery,
            key: `${gallery.id}:${photo.id}`,
            photo,
          })),
      ),
    [galleries],
  )
  const filteredLibraryItems = useMemo(() => {
    const query = libraryQuery.trim().toLowerCase()

    return libraryItems.filter((item) => {
      const { gallery, photo } = item
      const tags = photo.tags ?? []
      const matchesGallery = libraryGalleryFilter === "all" || gallery.id === libraryGalleryFilter
      const matchesFilter =
        libraryFilter === "all" ||
        (libraryFilter === "visible" && !photo.hidden) ||
        (libraryFilter === "hidden" && Boolean(photo.hidden)) ||
        (libraryFilter === "untagged" && tags.length === 0) ||
        (libraryFilter === "uncaptioned" && !photo.caption?.trim())

      if (!matchesGallery || !matchesFilter) return false
      if (!query) return true

      return [
        gallery.name,
        gallery.client,
        photo.title,
        photo.fileName,
        photo.caption,
        photo.category,
        photo.location,
        photo.trip,
        photo.capturedDate,
        photo.camera,
        photo.lens,
        photo.notes,
        photo.story,
        ...tags,
      ].some((value) => value?.toLowerCase().includes(query))
    })
  }, [libraryFilter, libraryGalleryFilter, libraryItems, libraryQuery])
  const selectedLibraryItems = libraryItems.filter((item) => librarySelectedKeys.includes(item.key))
  const activeLibraryItem =
    selectedLibraryItems[0] ??
    filteredLibraryItems[0] ??
    null
  const libraryPreviewItem = libraryPreviewKey
    ? libraryItems.find((item) => item.key === libraryPreviewKey) ?? null
    : null
  const previewableLibraryItems = filteredLibraryItems.filter((item) => !isVideoAsset(item.photo))
  const libraryPreviewIndex = libraryPreviewItem
    ? previewableLibraryItems.findIndex((item) => item.key === libraryPreviewItem.key)
    : -1
  useEffect(() => {
    setPhotoMoveTargetId("")
    setPhotoMoveStatus("idle")
    setLibraryPhotoSaveStatus("idle")
  }, [activeLibraryItem?.key])
  useEffect(() => {
    if (!libraryPreviewKey) return
    if (!libraryPreviewItem) setLibraryPreviewKey(null)
  }, [libraryPreviewItem, libraryPreviewKey])
  useEffect(() => {
    if (!libraryPreviewItem) return

    function handleLibraryPreviewKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") setLibraryPreviewKey(null)
      if (event.key === "ArrowLeft") showAdjacentLibraryPreview(-1)
      if (event.key === "ArrowRight") showAdjacentLibraryPreview(1)
    }

    window.addEventListener("keydown", handleLibraryPreviewKeydown)
    return () => window.removeEventListener("keydown", handleLibraryPreviewKeydown)
  })
  useEffect(() => {
    setLibraryPreviewFullLoaded(false)
  }, [libraryPreviewItem?.key])
  useEffect(() => {
    setPortfolioViewerFullLoaded(false)
  }, [activePhoto?.id, portfolioViewMode])
  useEffect(() => () => {
    if (libraryClickTimerRef.current !== null) {
      window.clearTimeout(libraryClickTimerRef.current)
    }
  }, [])
  const libraryHiddenCount = libraryItems.filter((item) => item.photo.hidden).length
  const libraryTaggedCount = libraryItems.filter((item) => (item.photo.tags ?? []).length > 0).length
  const configuredSocialAccounts = socialAccountFields.filter((platform) =>
    siteSettings.socialAccounts[platform.key].trim(),
  )
  const schedulerGalleries = galleries.map((gallery) => ({
    id: gallery.id,
    name: gallery.name,
    publicUrl: secureShareUrls[`gallery:${gallery.id}`] ?? "",
    photos: (gallery.photos ?? []).filter(isRenderableImage).map((photo) => ({
      caption: photo.caption,
      hidden: photo.hidden,
      id: photo.id,
      imageUrl: getThumbnailUrl(photo),
      title: photo.title || photo.fileName,
    })),
    socialSchedule: gallery.socialSchedule,
  }))
  const schedulerNetworks = socialAccountFields
    .filter((platform) => socialSchedulerNetworks.includes(platform.key as SocialSchedulerNetwork))
    .map((platform) => ({
      brandColor: platform.brandColor,
      configured: Boolean(siteSettings.socialAccounts[platform.key].trim()),
      id: platform.key as SocialSchedulerNetwork,
      label: platform.label,
    }))
  const getDirectSocialShareUrl = (
    platform: keyof SiteSettings["socialAccounts"],
    url = shareTargetUrl,
    title = shareTargetTitle,
  ) => {
    switch (platform) {
      case "facebook":
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
      case "linkedin":
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
      case "pinterest":
        return `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(title)}`
      case "x":
        return `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`
      default:
        return siteSettings.socialAccounts[platform]
    }
  }
  const renderConfiguredSocialButtons = (url: string, title: string, context: string, className = "") => {
    if (configuredSocialAccounts.length === 0 || !url) return null

    return (
      <div className={`flex flex-wrap gap-1.5 ${className}`}>
        {configuredSocialAccounts.map((platform) => {
          const icon = (
            <span className="flex size-7 items-center justify-center rounded-full bg-white text-[12px] shadow-sm" style={{ color: platform.brandColor }}>
              <SocialIcon platform={platform.key} />
            </span>
          )

          if (platform.shareStyle === "direct") {
            return (
              <a
                aria-label={`Share ${context} on ${platform.label}`}
                href={getDirectSocialShareUrl(platform.key, url, title)}
                key={platform.key}
                onClick={() => recordShareEvent(platform.key, url, activeGallery.id)}
                rel="noreferrer"
                target="_blank"
                title={`Share on ${platform.label}`}
              >
                {icon}
              </a>
            )
          }

          return (
            <button
              aria-label={`Share ${context} on ${platform.label}`}
              key={platform.key}
              onClick={() => {
                navigator.clipboard?.writeText(`${title}\n${url}`)
                recordShareEvent(platform.key, url, activeGallery.id)
                window.open(siteSettings.socialAccounts[platform.key], "_blank", "noreferrer")
              }}
              title={`Share on ${platform.label}`}
              type="button"
            >
              {icon}
            </button>
          )
        })}
      </div>
    )
  }
  const mobileEligibleGalleries = galleries.filter((gallery) => gallery.privacy === "Public")
  const mobileExcludedGalleries = galleries.filter((gallery) => gallery.privacy !== "Public")
  const selectedMobileGalleryIds = mobileIncludedGalleryIds.filter((galleryId) =>
    mobileEligibleGalleries.some((gallery) => gallery.id === galleryId),
  )
  const mobilePreviewGallery = mobileEligibleGalleries.find((gallery) =>
    selectedMobileGalleryIds.includes(gallery.id) && gallery.id === activeGallery.id,
  ) ?? mobileEligibleGalleries.find((gallery) => selectedMobileGalleryIds.includes(gallery.id))
  const mobileCompanionPath = mobilePortfolioPath(
    workspaceSlug,
    mobileEligibleGalleries.length > 0 && selectedMobileGalleryIds.length === mobileEligibleGalleries.length
      ? undefined
      : selectedMobileGalleryIds,
  )
  const mobileCompanionUrl = `${siteOrigin}${mobileCompanionPath}`
  const mobileCompanionEmailUrl = `mailto:?subject=${encodeURIComponent("PhotoView.io mobile companion")}&body=${encodeURIComponent(`Open this PhotoView.io mobile companion link on your phone:\n\n${mobileCompanionUrl}\n\nTo add it as an icon:\n- iPhone Safari: tap Share, then Add to Home Screen, then Add.\n- Android Chrome: tap the menu, then Add to Home screen or Install app.`)}`
  const activeTemplatePreviewKey = previewTemplate ?? siteSettings.siteTemplate
  const activeTemplatePreview = siteTemplatePresets[activeTemplatePreviewKey]
  const activeSettingsTab = settingsTabs.find((tab) => tab.id === settingsTab) ?? settingsTabs[0]
  const settingsAiQuestions = useMemo(() => [
    activeSettingsTab.helpQuestion,
    "What should I review before launching my PhotoView.io account?",
  ], [activeSettingsTab.helpQuestion])
  const dashboardAiQuestions = useMemo(() => {
    if (activePanel === "library") {
      return [
        "How should I organize and move photos in my Library?",
        "What is the difference between a Gallery, Portfolio, and Photo?",
      ]
    }
    if (activePanel === "settings") return settingsAiQuestions

    return [
      "How do I edit or undo an AI portfolio description?",
      "How do I order portfolio photos by date?",
      "How do I customize a portfolio view?",
      "Where do I report a bug or request a feature?",
    ]
  }, [activePanel, settingsAiQuestions])
  const dashboardHint = activePanel === "library"
    ? "Library is the workspace for finding, selecting, tagging, captioning, moving, and deleting photos across portfolios."
    : "Start here: choose a portfolio, upload photographs, set the cover and display order, then preview before sharing. Portfolio changes save automatically."
  const isActivePhotoSubmittedToShowcase = SUBSCRIBER_SHOWCASE_ENABLED && activePhoto
    ? showcaseSubmittedIds.includes(`${activeGallery.id}:${activePhoto.id}`)
    : false
  const lightroomApiBaseUrl =
    siteSettings.lightroomImport.apiBaseUrl.trim() || siteOrigin || "http://localhost:3000"
  const lightroomImportEndpoint = `${lightroomApiBaseUrl.replace(/\/+$/, "")}/api/lightroom/import`
  const desktopUploaderBaseUrl = lightroomApiBaseUrl
  const activeSmartFolderProfile = siteSettings.desktopUploader.profiles.find(
    (profile) => profile.id === activeSmartFolderProfileId,
  ) ?? siteSettings.desktopUploader.profiles[0] ?? defaultSiteSettings.desktopUploader.profiles[0]
  const encodedSmartFolderRoutes = encodeURIComponent(JSON.stringify(
    siteSettings.desktopUploader.profiles.map((profile) => ({
      clientName: profile.clientName,
      folder: profile.watchFolder,
      galleryName: profile.galleryName,
      recursive: profile.recursive,
    })),
  )).replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
  const desktopUploaderCommand = [
    "npm run photoviewpro:watch --",
    `--api-url ${desktopUploaderBaseUrl}`,
    siteSettings.lightroomImport.apiKey ? `--api-key ${siteSettings.lightroomImport.apiKey}` : "",
    `--routes ${encodedSmartFolderRoutes}`,
  ].filter(Boolean).join(" ")

  const showPreviousPhoto = useCallback(() => {
    setActivePhotoIndex((current) => {
      if (current === -1) return renderablePhotos.length - 1
      if (current === 0) return -1
      return current - 1
    })
  }, [renderablePhotos.length])

  const showNextPhoto = useCallback(() => {
    setActivePhotoIndex((current) => {
      if (current === -1) return renderablePhotos.length > 0 ? 0 : -1
      if (current >= renderablePhotos.length - 1) return -1
      return current + 1
    })
  }, [renderablePhotos.length])

  const toggleMobileGallery = useCallback(
    (galleryId: string) => {
      setMobileIncludedGalleryIds((current) => {
        const currentSet = current.filter((id) =>
          galleries.some((gallery) => gallery.id === id && gallery.privacy === "Public"),
        )

        if (currentSet.includes(galleryId)) {
          return currentSet.length === 1 ? currentSet : currentSet.filter((id) => id !== galleryId)
        }

        return [...currentSet, galleryId]
      })
    },
    [galleries],
  )

  useEffect(() => {
    setSiteOrigin(window.location.origin)
    setPortfolioSaveStatus("saved")
  }, [])

  useEffect(() => {
    setMobileIncludedGalleryIds((current) => {
      const galleryIds = galleries.map((gallery) => gallery.id)
      const existingIds = current.filter((galleryId) => galleryIds.includes(galleryId))
      const newIds = galleryIds.filter((galleryId) => !current.includes(galleryId))

      return [...existingIds, ...newIds]
    })
  }, [galleries])

  useEffect(() => {
    setWebsiteSettings((current) => normalizeWebsiteSettingsForGalleries(current, galleries))
  }, [galleries, setWebsiteSettings])

  useEffect(() => {
    if (!hasLoadedWebsiteSettings || !websiteFeaturedGalleryIdsKey) return

    const galleryIds = new Set(galleries.map((gallery) => gallery.id))
    const configuredFeaturedGalleryIds = websiteFeaturedGalleryIdsKey.split("|")
    const validFeaturedGalleryIds = configuredFeaturedGalleryIds.filter((galleryId) => galleryIds.has(galleryId))
    const nextFeaturedGalleryIds = validFeaturedGalleryIds.length > 0
      ? validFeaturedGalleryIds
      : galleries.slice(0, 4).map((gallery) => gallery.id)

    if (
      nextFeaturedGalleryIds.length === configuredFeaturedGalleryIds.length
      && nextFeaturedGalleryIds.every((galleryId, index) => galleryId === configuredFeaturedGalleryIds[index])
    ) return

    setWebsiteSettings((current) => ({ ...current, featuredGalleryIds: nextFeaturedGalleryIds }))
  }, [galleries, hasLoadedWebsiteSettings, setWebsiteSettings, websiteFeaturedGalleryIdsKey])

  useEffect(() => {
    if (websiteSettings.customPages.some((page) => page.id === activeCustomPageId)) return
    setActiveCustomPageId(websiteSettings.customPages[0]?.id ?? "")
  }, [activeCustomPageId, setActiveCustomPageId, websiteSettings.customPages])

  useEffect(() => {
    try {
      const savedSettings = window.localStorage.getItem(siteStorageKey)
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings) as Partial<SiteSettings>
        const mergedSettings = mergeSiteSettings(parsedSettings)
        setSiteSettings(mergedSettings)
        setSavedSiteSettingsSnapshot(JSON.stringify(mergedSettings))
      } else {
        setSavedSiteSettingsSnapshot(JSON.stringify(defaultSiteSettings))
      }
    } catch {
      window.localStorage.removeItem(siteStorageKey)
      setSavedSiteSettingsSnapshot(JSON.stringify(defaultSiteSettings))
    }

  }, [siteStorageKey])

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("reviewPortfolio")
    if (requested === activeGalleryId && activePanel === "settings" && settingsTab === "gallery") {
      const section = document.getElementById("client-photo-selections")
      if (section instanceof HTMLDetailsElement) section.open = true
      section?.scrollIntoView({ block: "start" })
    }
  }, [activeGalleryId, activePanel, settingsTab])


  useEffect(() => {
    let isActive = true
    let localWebsiteSettings: WebsiteBuilderSettings | null = null

    try {
      const searchParams = new URLSearchParams(window.location.search)
      if (searchParams.get("panel") === "website") {
        setActivePanel("website")
        if (searchParams.get("address") === "1") setWebsitePublishOpen(true)
      }
      if (searchParams.get("panel") === "settings") {
        setActivePanel("settings")
        const reviewPortfolio = searchParams.get("reviewPortfolio")
        if (reviewPortfolio) setActiveGalleryId(reviewPortfolio)
        const requestedSettings = searchParams.get("settings")
        const matchingSettings = settingsTabs.find((tab) => tab.id === requestedSettings)
        if (matchingSettings) setSettingsTab(matchingSettings.id)
        if (requestedSettings === "imports") {
          const requestedImport = searchParams.get("import")
          if (["bridge", "lightroom", "phone", "smart-folders", "smugmug", "photo-upload"].includes(requestedImport ?? "")) {
            setImportWorkspaceTab(requestedImport as ImportWorkspaceTab)
          } else if (searchParams.has("smugmug")) {
            setImportWorkspaceTab("smugmug")
          }
        }
      }

      const savedBuilderUi = window.localStorage.getItem(websiteBuilderUiStorageKey)
      if (savedBuilderUi) {
        const parsedUi = JSON.parse(savedBuilderUi) as {
          page?: string
          returnToBuilder?: boolean
          section?: string
        }

        if (parsedUi.returnToBuilder && !searchParams.get("reviewPortfolio")) {
          setActivePanel("website")
          window.localStorage.setItem(
            websiteBuilderUiStorageKey,
            JSON.stringify({
              page: parsedUi.page,
              section: parsedUi.section,
            }),
          )
        }

        if (parsedUi.page && websiteBuilderPageKeys.includes(parsedUi.page as WebsiteBuilderPageKey)) {
          setWebsiteBuilderPage(parsedUi.page as WebsiteBuilderPageKey)
        }

        if (parsedUi.section && websiteBuilderSectionKeys.includes(parsedUi.section as WebsiteBuilderSectionKey)) {
          setWebsiteBuilderSection(parsedUi.section as WebsiteBuilderSectionKey)
        }
      }

      const savedWebsiteSettings = window.localStorage.getItem(websiteBuilderStorageKey)
      if (savedWebsiteSettings) {
        const parsedWebsiteSettings = JSON.parse(savedWebsiteSettings) as Partial<WebsiteBuilderSettings>
        localWebsiteSettings = normalizeWebsiteSettingsForGalleries(
          mergeWebsiteBuilderSettings(createDefaultWebsiteSettings(startingGalleries, subscriberName), parsedWebsiteSettings),
          startingGalleries,
        )
        setWebsiteSettings(localWebsiteSettings)
        setSavedWebsiteSettingsSnapshot(JSON.stringify(localWebsiteSettings))
      }

    } catch {
      window.localStorage.removeItem(websiteBuilderStorageKey)
    }

    void fetch(`/api/website/draft${websiteApiQuery}`, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok || !isActive) return
        const payload = await response.json() as { hasUnpublishedChanges?: boolean; publishedAt?: string | null; settings?: Partial<WebsiteBuilderSettings>; websiteName?: string }
        if (!isActive) return
        setWebsiteHasUnpublishedChanges(Boolean(payload.hasUnpublishedChanges))
        setWebsitePublishedAt(payload.publishedAt ?? null)
        if (payload.websiteName?.trim()) setLoadedWebsiteName(payload.websiteName.trim())
        if (payload.settings) {
          const nextSettings = normalizeWebsiteSettingsForGalleries(
            mergeWebsiteBuilderSettings(createDefaultWebsiteSettings(startingGalleries, subscriberName), payload.settings),
            startingGalleries,
          )
          setWebsiteSettings(nextSettings)
          setSavedWebsiteSettingsSnapshot(JSON.stringify(nextSettings))
          window.localStorage.setItem(websiteBuilderStorageKey, JSON.stringify(payload.settings))
          return
        }

        if (localWebsiteSettings) return

        const defaults = normalizeWebsiteSettingsForGalleries(
          createDefaultWebsiteSettings(startingGalleries, subscriberName),
          startingGalleries,
        )
        setWebsiteSettings(defaults)
        setSavedWebsiteSettingsSnapshot(JSON.stringify(defaults))
        window.localStorage.removeItem(websiteBuilderStorageKey)
      })
      .catch(() => {
        if (!localWebsiteSettings && isActive) {
          const defaults = normalizeWebsiteSettingsForGalleries(
            createDefaultWebsiteSettings(startingGalleries, subscriberName),
            startingGalleries,
          )
          setWebsiteSettings(defaults)
          setSavedWebsiteSettingsSnapshot(JSON.stringify(defaults))
        }
      })

    setHasLoadedWebsiteSettings(true)

    return () => {
      isActive = false
    }
  }, [
    setSavedWebsiteSettingsSnapshot,
    setWebsiteBuilderPage,
    setWebsiteBuilderSection,
    setWebsitePublishOpen,
    setWebsiteHasUnpublishedChanges,
    setWebsitePublishedAt,
    setWebsiteSettings,
    startingGalleries,
    subscriberName,
    websiteApiQuery,
    websiteBuilderStorageKey,
    websiteBuilderUiStorageKey,
  ])

  useEffect(() => {
    if (!hasUnsavedSettingsChanges) return
    if (websiteSaveStatus === "saved" || websiteSaveStatus === "local") {
      setWebsiteSaveStatus("idle")
    }
    if (siteSettingsSaveStatus === "saved") {
      setSiteSettingsSaveStatus("idle")
    }
  }, [hasUnsavedSettingsChanges, setWebsiteSaveStatus, siteSettingsSaveStatus, websiteSaveStatus])

  useEffect(() => {
    if (!hasUnsavedSettingsChanges) return

    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", warnBeforeLeaving)
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving)
  }, [hasUnsavedSettingsChanges])

  useEffect(() => {
    if (!SUBSCRIBER_SHOWCASE_ENABLED) return

    let active = true
    fetch("/api/showcase?mine=1", { cache: "no-store", credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((body: { keys?: unknown } | null) => {
        if (!active || !Array.isArray(body?.keys)) return
        setShowcaseSubmittedIds(body.keys.filter((key): key is string => typeof key === "string"))
      })
      .catch(() => null)
    return () => { active = false }
  }, [])

  useEffect(() => {
    const savedBrightness = Number(window.localStorage.getItem(IMAGE_BRIGHTNESS_STORAGE_KEY))
    const savedTileSize = Number(window.localStorage.getItem(GALLERY_TILE_SIZE_STORAGE_KEY))
    const savedPhotoScale = Number(window.localStorage.getItem(PORTFOLIO_PHOTO_SCALE_STORAGE_KEY))
    const savedSidebarWidthValue = window.localStorage.getItem(DASHBOARD_SIDEBAR_WIDTH_STORAGE_KEY)
    const savedSidebarWidth = savedSidebarWidthValue === null ? Number.NaN : Number(savedSidebarWidthValue)

    if (Number.isFinite(savedBrightness) && savedBrightness >= 50 && savedBrightness <= 150) {
      setImageBrightness(savedBrightness)
    }

    if (Number.isFinite(savedTileSize) && savedTileSize >= 180 && savedTileSize <= 460) {
      setGalleryTileSize(savedTileSize)
    }

    if (Number.isFinite(savedPhotoScale) && savedPhotoScale >= 50 && savedPhotoScale <= 150) {
      setPortfolioPhotoScale(savedPhotoScale)
    }

    if (Number.isFinite(savedSidebarWidth)) {
      setDashboardSidebarWidth(Math.min(MAX_DASHBOARD_SIDEBAR_WIDTH, Math.max(MIN_DASHBOARD_SIDEBAR_WIDTH, savedSidebarWidth)))
    }

    setHasLoadedDisplayPreferences(true)
    setDashboardSidebarWidthReady(true)
  }, [])

  useEffect(() => {
    if (!dashboardSidebarWidthReady) return
    window.localStorage.setItem(DASHBOARD_SIDEBAR_WIDTH_STORAGE_KEY, String(dashboardSidebarWidth))
  }, [dashboardSidebarWidth, dashboardSidebarWidthReady])

  useEffect(() => {
    if (!hasLoadedSavedGalleries || !isRemotePortfolioEnabled || readOnlyReason) return

    const serializedGalleries = JSON.stringify(galleries)
    if (serializedGalleries === lastPersistedGalleriesRef.current) return

    setPortfolioSaveStatus("saving")
    setPortfolioSaveError("")
    setPortfolioSaveConflict(false)

    const syncTimer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/portfolio/galleries", {
          body: JSON.stringify({ galleries }),
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          method: "PUT",
        })

        if (!response.ok) {
          const result = await response.json().catch(() => null) as { code?: string; error?: string } | null
          if (response.status === 409 || result?.code === "STALE_PORTFOLIO_STATE") {
            setPortfolioSaveConflict(true)
          }
          throw new Error(result?.error || "A portfolio change could not be saved.")
        }

        lastPersistedGalleriesRef.current = serializedGalleries
        setPortfolioSaveStatus("saved")
        setLastSyncedAt(new Date().toISOString())
      } catch (error) {
        setPortfolioSaveError(error instanceof Error ? error.message : "A portfolio change could not be saved.")
        setPortfolioSaveStatus("error")
      }
    }, 900)

    return () => window.clearTimeout(syncTimer)
  }, [galleries, hasLoadedSavedGalleries, isRemotePortfolioEnabled, readOnlyReason])

  useEffect(() => {
    if (hasLoadedWebsiteSettings) {
      window.localStorage.setItem(websiteBuilderStorageKey, JSON.stringify(websiteSettings))
      setWebsiteSaveStatus("idle")
    }
  }, [hasLoadedWebsiteSettings, setWebsiteSaveStatus, websiteBuilderStorageKey, websiteSettings])

  useEffect(() => {
    if (hasLoadedWebsiteSettings) {
      window.localStorage.setItem(
        websiteBuilderUiStorageKey,
        JSON.stringify({
          page: websiteBuilderPage,
          section: websiteBuilderSection,
        }),
      )
    }
  }, [hasLoadedWebsiteSettings, websiteBuilderPage, websiteBuilderSection, websiteBuilderUiStorageKey])

  useEffect(() => {
    if (hasLoadedDisplayPreferences) {
      window.localStorage.setItem(IMAGE_BRIGHTNESS_STORAGE_KEY, String(imageBrightness))
    }
  }, [imageBrightness, hasLoadedDisplayPreferences])

  useEffect(() => {
    if (hasLoadedDisplayPreferences) {
      window.localStorage.setItem(GALLERY_TILE_SIZE_STORAGE_KEY, String(galleryTileSize))
    }
  }, [galleryTileSize, hasLoadedDisplayPreferences])

  useEffect(() => {
    if (hasLoadedDisplayPreferences) {
      window.localStorage.setItem(PORTFOLIO_PHOTO_SCALE_STORAGE_KEY, String(portfolioPhotoScale))
    }
  }, [hasLoadedDisplayPreferences, portfolioPhotoScale])

  useEffect(() => {
    setActivePhotoIndex(-1)
  }, [activeGallery.id])

  useEffect(() => {
    if (activePhotoIndex < -1) {
      setActivePhotoIndex(-1)
      return
    }

    if (activePhotoIndex >= renderablePhotos.length) {
      setActivePhotoIndex(renderablePhotos.length > 0 ? renderablePhotos.length - 1 : -1)
    }
  }, [activePhotoIndex, renderablePhotos.length])

  useEffect(() => {
    if (!isShowcaseOpen) return

    function handleShowcaseKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsShowcaseOpen(false)
      }

      if (event.key === "ArrowLeft") {
        showPreviousPhoto()
      }

      if (event.key === "ArrowRight") {
        showNextPhoto()
      }
    }

    window.addEventListener("keydown", handleShowcaseKeydown)
    return () => window.removeEventListener("keydown", handleShowcaseKeydown)
  }, [isShowcaseOpen, showNextPhoto, showPreviousPhoto])

  useEffect(() => {
    if (isShowcaseOpen || activePanel !== "photos" || showNewGallery) return

    function handleGalleryKeydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable

      if (isTyping) return

      if (event.key === "ArrowLeft") {
        event.preventDefault()
        showPreviousPhoto()
      }

      if (event.key === "ArrowRight") {
        event.preventDefault()
        showNextPhoto()
      }
    }

    window.addEventListener("keydown", handleGalleryKeydown)
    return () => window.removeEventListener("keydown", handleGalleryKeydown)
  }, [activePanel, isShowcaseOpen, showNewGallery, showNextPhoto, showPreviousPhoto])

  useEffect(() => {
    if (settingsTab !== "account" || accountSummary) return

    const controller = new AbortController()
    setAccountSummaryStatus("loading")

    fetch("/api/account/summary", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load account")
        return response.json() as Promise<{ account: AccountSummary }>
      })
      .then(({ account }) => {
        setAccountSummary(account)
        setAccountSummaryStatus("ready")
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setAccountSummaryStatus("error")
      })

    return () => controller.abort()
  }, [accountSummary, settingsTab])

  useEffect(() => {
    return () => {
      mobileImportPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
      mobileImportPreviewUrlsRef.current = []
    }
  }, [])

  const portfolioGalleryNames = useMemo(
    () => Array.from(new Set([
      ...namedGalleries.map((gallery) => gallery.name.trim()),
      ...galleries.map((gallery) => gallery.galleryName?.trim()).filter((name): name is string => Boolean(name)),
    ])).sort(),
    [galleries, namedGalleries],
  )
  const groupedPortfolios = useMemo(() => {
    const groups = new Map<string, Gallery[]>()
    const galleryNameById = new Map(namedGalleries.map((gallery) => [gallery.id, gallery.name.trim()]))
    galleries.forEach((portfolio) => {
      const groupName = resolvePortfolioGroupName(portfolio, galleryNameById)
      groups.set(groupName, [...(groups.get(groupName) ?? []), portfolio])
    })
    return Array.from(groups.entries())
  }, [galleries, namedGalleries])
  const unfiledPortfolioCount = groupedPortfolios.find(([groupName]) => groupName === "Unfiled portfolios")?.[1].length ?? 0
  const currentPortfolioGroupName = selectedPortfolioGroupName === "Unfiled portfolios"
    ? "Unfiled portfolios"
    : selectedPortfolioGroupName && portfolioGalleryNames.includes(selectedPortfolioGroupName)
      ? selectedPortfolioGroupName
      : portfolioGalleryNames[0] ?? (unfiledPortfolioCount > 0 ? "Unfiled portfolios" : null)
  const currentPortfolioGroupDisplayName = currentPortfolioGroupName === "Unfiled portfolios"
    ? "My Gallery"
    : currentPortfolioGroupName ?? "My Gallery"
  const currentPortfolioGroup = namedGalleries.find((gallery) => gallery.name === currentPortfolioGroupName)
  const currentGalleryPortfolios = useMemo(
    () => groupedPortfolios.find(([groupName]) => groupName === currentPortfolioGroupName)?.[1] ?? [],
    [currentPortfolioGroupName, groupedPortfolios],
  )
  const currentPortfolioGroupCount = currentGalleryPortfolios.length
  const visibleDashboardPortfolios = portfolioDashboardScope === "gallery" ? currentGalleryPortfolios : galleries
  const visibleDashboardPhotoCount = visibleDashboardPortfolios.reduce((sum, portfolio) => sum + portfolio.images, 0).toLocaleString()
  const portfolioGroupChoices = [
    ...portfolioGalleryNames.map((name) => ({ displayName: name, name })),
    ...(unfiledPortfolioCount > 0 ? [{ displayName: "My Gallery", name: "Unfiled portfolios" }] : []),
  ]
  const websitePortfolioGroups = useMemo(() => {
    const groups = [defaultGalleryProtection, ...namedGalleries]
    return groups.map((group) => ({
      id: group.id,
      name: group.name,
      portfolioCount: galleries.filter((portfolio) => {
        if (!isPublicPortfolioGallery(portfolio)) return false
        if (portfolio.portfolioGroupId) return portfolio.portfolioGroupId === group.id
        if (group.id === "default") return !portfolio.galleryName?.trim()
        return portfolio.galleryName?.trim() === group.name
      }).length,
    })).filter((group) => group.portfolioCount > 0)
  }, [defaultGalleryProtection, galleries, namedGalleries])
  const settingsPortfolioGroup = activeGallery.galleryName?.trim()
    ? namedGalleries.find((group) => group.name === activeGallery.galleryName?.trim())
    : defaultGalleryProtection
  const settingsPortfolioCount = settingsPortfolioGroup
    ? galleries.filter((portfolio) => portfolio.portfolioGroupId === settingsPortfolioGroup.id || (
        !portfolio.portfolioGroupId && (
          settingsPortfolioGroup.id === "default"
            ? !portfolio.galleryName?.trim()
            : portfolio.galleryName?.trim() === settingsPortfolioGroup.name
        )
      )).length
    : 0

  useEffect(() => {
    if (!settingsPortfolioGroup) return
    setGalleryProtectionEnabled(settingsPortfolioGroup.passwordProtected)
    setGalleryProtectionTwoFactor(settingsPortfolioGroup.twoFactorEnabled)
    setGalleryProtectionPassword("")
    setGalleryProtectionStatus("idle")
    setGalleryProtectionError("")
    setGalleryPresentationDraft(settingsPortfolioGroup.presentationDefaults)
    setGalleryPresentationApplyExisting(false)
    setGalleryPresentationStatus("idle")
    setGalleryPresentationMessage("")
  }, [settingsPortfolioGroup])

  function acceptGalleryPresentationResponse(payload: {
    galleries?: Gallery[]
    groups?: PortfolioGroupSummary[]
  }) {
    if (payload.galleries) setGalleries(payload.galleries)
    if (payload.groups) {
      const defaultGroup = payload.groups.find((group) => group.id === "default")
      if (defaultGroup) setDefaultGalleryProtection(defaultGroup)
      setNamedGalleries(payload.groups.filter((group) => group.id !== "default"))
    }
  }

  async function runGalleryPresentationAction(body: Record<string, unknown>) {
    if (!settingsPortfolioGroup) throw new Error("This Gallery must be created before presentation defaults can be changed.")
    const response = await fetch(`/api/portfolio/groups/${encodeURIComponent(settingsPortfolioGroup.id)}`, {
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
      method: "PATCH",
    })
    const payload = await response.json() as {
      appliedPortfolioCount?: number
      error?: string
      galleries?: Gallery[]
      groups?: PortfolioGroupSummary[]
      restored?: boolean
      restoredPortfolioCount?: number
    }
    if (!response.ok) throw new Error(payload.error || "The presentation change could not be saved.")
    acceptGalleryPresentationResponse(payload)
    return payload
  }

  async function saveGalleryPresentationDefaults() {
    if (!settingsPortfolioGroup) return
    if (galleryPresentationApplyExisting && !window.confirm(
      `Apply these presentation defaults to all ${settingsPortfolioCount} existing portfolio${settingsPortfolioCount === 1 ? "" : "s"} in “${settingsPortfolioGroup.name}”? Each portfolio keeps a private restore point. Photos, ordering, covers, privacy, and website templates will not change.`,
    )) return

    setGalleryPresentationStatus("saving")
    setGalleryPresentationMessage("")
    try {
      const payload = await runGalleryPresentationAction({
        action: "save-presentation",
        applyToExisting: galleryPresentationApplyExisting,
        defaults: galleryPresentationDraft,
      })
      setGalleryPresentationApplyExisting(false)
      setGalleryPresentationStatus("saved")
      setGalleryPresentationMessage(galleryPresentationApplyExisting
        ? `Defaults saved and applied to ${payload.appliedPortfolioCount ?? 0} existing portfolio${payload.appliedPortfolioCount === 1 ? "" : "s"}.`
        : "Defaults saved. Customized existing portfolios were not changed.")
    } catch (error) {
      setGalleryPresentationStatus("error")
      setGalleryPresentationMessage(error instanceof Error ? error.message : "The presentation defaults could not be saved.")
    }
  }

  async function undoGalleryPresentationApply() {
    if (!settingsPortfolioGroup || !window.confirm(
      `Restore the previous presentation settings for every affected portfolio in “${settingsPortfolioGroup.name}”? Photos, ordering, and website templates will not change.`,
    )) return
    setGalleryPresentationStatus("undoing")
    setGalleryPresentationMessage("")
    try {
      const payload = await runGalleryPresentationAction({ action: "undo-presentation-apply" })
      setGalleryPresentationStatus("saved")
      setGalleryPresentationMessage(`Restored ${payload.restoredPortfolioCount ?? 0} portfolio${payload.restoredPortfolioCount === 1 ? "" : "s"} to their previous presentation settings.`)
    } catch (error) {
      setGalleryPresentationStatus("error")
      setGalleryPresentationMessage(error instanceof Error ? error.message : "The Gallery-wide restore could not be completed.")
    }
  }

  async function changePortfolioPresentation(action: "reset-portfolio" | "restore-portfolio") {
    if (!settingsPortfolioGroup) return
    setGalleryPresentationStatus("saving")
    setGalleryPresentationMessage("")
    try {
      const payload = await runGalleryPresentationAction({ action, portfolioSlug: activeGallery.id })
      setGalleryPresentationStatus("saved")
      setGalleryPresentationMessage(action === "reset-portfolio"
        ? `“${activeGallery.name}” now uses the Gallery defaults.`
        : payload.restored === false
          ? `“${activeGallery.name}” has no earlier presentation settings to restore.`
          : `“${activeGallery.name}” was restored to its previous presentation settings.`)
    } catch (error) {
      setGalleryPresentationStatus("error")
      setGalleryPresentationMessage(error instanceof Error ? error.message : "The Portfolio presentation could not be changed.")
    }
  }

  async function saveGalleryProtection() {
    if (!settingsPortfolioGroup) {
      setGalleryProtectionError("This Gallery must be created before protection can be saved.")
      setGalleryProtectionStatus("error")
      return
    }
    if (galleryProtectionEnabled && !settingsPortfolioGroup.passwordProtected && galleryProtectionPassword.trim().length < 8) {
      setGalleryProtectionError("Use at least 8 characters for a new Gallery password.")
      setGalleryProtectionStatus("error")
      return
    }

    setGalleryProtectionStatus("saving")
    setGalleryProtectionError("")
    try {
      const response = await fetch(`/api/portfolio/groups/${encodeURIComponent(settingsPortfolioGroup.id)}`, {
        body: JSON.stringify({
          password: galleryProtectionPassword,
          passwordProtected: galleryProtectionEnabled,
          twoFactorEnabled: galleryProtectionEnabled && galleryProtectionTwoFactor,
        }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
      const payload = await response.json() as { error?: string; group?: PortfolioGroupSummary }
      if (!response.ok || !payload.group) throw new Error(payload.error || "Could not update Gallery protection.")

      if (payload.group.id === "default") {
        setDefaultGalleryProtection(payload.group)
      } else {
        setNamedGalleries((current) => current.map((group) => group.id === payload.group!.id ? payload.group! : group))
      }
      setGalleryProtectionPassword("")
      setGalleryProtectionEnabled(payload.group.passwordProtected)
      setGalleryProtectionTwoFactor(payload.group.twoFactorEnabled)
      setGalleryProtectionStatus("saved")
    } catch (error) {
      setGalleryProtectionError(error instanceof Error ? error.message : "Could not update Gallery protection.")
      setGalleryProtectionStatus("error")
    }
  }

  async function addPortfolioGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const name = String(new FormData(form).get("name") ?? "").trim()
    if (!name) return
    if (isNamingDefaultGallery && !window.confirm(
      `Rename “My Gallery” to “${name}”? This changes the gallery name for ${unfiledPortfolioCount} portfolio${unfiledPortfolioCount === 1 ? "" : "s"}. No portfolios or photos will be moved or deleted.`,
    )) return

    setPortfolioGroupCreateStatus("saving")
    setPortfolioGroupCreateError("")
    try {
      const response = await fetch("/api/portfolio/groups", {
        body: JSON.stringify({ name }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const payload = await response.json() as { error?: string; group?: PortfolioGroupSummary }
      if (!response.ok || !payload.group) throw new Error(payload.error || "Could not create gallery")

      setNamedGalleries((current) => current.some((gallery) => gallery.id === payload.group?.id) ? current : [...current, payload.group!])
      if (isNamingDefaultGallery) {
        setGalleries((current) => current.map((portfolio) =>
          portfolio.galleryName?.trim()
            ? portfolio
            : { ...portfolio, galleryName: payload.group!.name, portfolioGroupId: payload.group!.id },
        ))
      }
      setSelectedPortfolioGroupName(payload.group.name)
      setArePortfolioGroupsOpen(true)
      setAreGalleriesOpen(true)
      setShowNewPortfolioGroup(false)
      setIsNamingDefaultGallery(false)
      setPortfolioGroupCreateStatus("idle")
      form.reset()
    } catch (error) {
      setPortfolioGroupCreateStatus("error")
      setPortfolioGroupCreateError(error instanceof Error ? error.message : "Could not create gallery")
    }
  }

  function openNewPortfolioGroup() {
    setPortfolioGroupCreateError("")
    setPortfolioGroupCreateStatus("idle")
    setIsNamingDefaultGallery(false)
    setShowNewPortfolioGroup(true)
  }

  function openDefaultGalleryRename() {
    setPortfolioGroupCreateError("")
    setPortfolioGroupCreateStatus("idle")
    setIsNamingDefaultGallery(true)
    setShowNewPortfolioGroup(true)
  }

  function openPortfolioGroupRename(group: PortfolioGroupSummary) {
    setPortfolioGroupRenameTarget(group)
    setPortfolioGroupRenameName(group.name)
    setPortfolioGroupRenameError("")
  }

  function closePortfolioGroupRename() {
    if (portfolioGroupRenameStatus === "saving") return
    setPortfolioGroupRenameTarget(null)
    setPortfolioGroupRenameName("")
    setPortfolioGroupRenameError("")
  }

  async function renamePortfolioGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!portfolioGroupRenameTarget || portfolioGroupRenameStatus === "saving") return
    const group = portfolioGroupRenameTarget
    const requestedName = portfolioGroupRenameName.trim()
    if (!requestedName) {
      setPortfolioGroupRenameError("Enter a gallery name.")
      return
    }
    if (requestedName === group.name) {
      closePortfolioGroupRename()
      return
    }
    const portfolioCount = galleries.filter((portfolio) => portfolio.galleryName === group.name).length
    if (!window.confirm(
      `Rename “${group.name}” to “${requestedName}”? This changes the gallery name for ${portfolioCount} portfolio${portfolioCount === 1 ? "" : "s"}. No portfolios or photos will be moved or deleted.`,
    )) return

    setPortfolioGroupRenameStatus("saving")
    setPortfolioGroupRenameError("")
    try {
      const response = await fetch(`/api/portfolio/groups/${encodeURIComponent(group.id)}`, {
        body: JSON.stringify({ name: requestedName }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
      const payload = await response.json() as { error?: string; group?: PortfolioGroupSummary }
      if (!response.ok || !payload.group) throw new Error(payload.error || "Could not rename gallery")

      setNamedGalleries((current) => current.map((candidate) => candidate.id === group.id ? payload.group! : candidate))
      setGalleries((current) => current.map((portfolio) =>
        portfolio.galleryName === group.name ? { ...portfolio, galleryName: payload.group!.name } : portfolio,
      ))
      setSelectedPortfolioGroupName((current) => current === group.name ? payload.group!.name : current)
      setPortfolioGroupRenameTarget(null)
      setPortfolioGroupRenameName("")
    } catch (error) {
      setPortfolioGroupRenameError(error instanceof Error ? error.message : "PhotoView.io could not rename this gallery.")
    } finally {
      setPortfolioGroupRenameStatus("idle")
    }
  }

  async function deletePortfolioGroup(group: PortfolioGroupSummary) {
    if (portfolioGroupDeleteStatus === "deleting") return
    const portfolioCount = galleries.filter((portfolio) => portfolio.galleryName === group.name).length
    if (portfolioCount > 0) {
      window.alert(
        `“${group.name}” still contains ${portfolioCount} portfolio${portfolioCount === 1 ? "" : "s"}. Move those portfolios to another gallery or My Gallery first. Nothing was deleted.`,
      )
      return
    }
    if (!window.confirm(`Delete the empty “${group.name}” gallery? This cannot delete portfolios or photos.`)) return

    setPortfolioGroupDeleteStatus("deleting")
    try {
      const response = await fetch(`/api/portfolio/groups/${encodeURIComponent(group.id)}`, {
        credentials: "same-origin",
        method: "DELETE",
      })
      const payload = await response.json() as { error?: string }
      if (!response.ok) throw new Error(payload.error || "Could not delete gallery")

      setNamedGalleries((current) => current.filter((candidate) => candidate.id !== group.id))
      setSelectedPortfolioGroupName((current) => current === group.name ? null : current)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "PhotoView.io could not delete this gallery.")
    } finally {
      setPortfolioGroupDeleteStatus("idle")
    }
  }

  async function addGallery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get("name") ?? "").trim()
    const client = String(formData.get("client") ?? "").trim()
    const galleryName = String(formData.get("galleryName") ?? "").trim()
    const status = String(formData.get("status") ?? "Draft") as Gallery["status"]

    if (!name) return

    const idBase = slugify(name) || `gallery-${Date.now()}`
    const id = galleries.some((gallery) => gallery.id === idBase) ? `${idBase}-${Date.now()}` : idBase
    const targetPortfolioGroup = galleryName
      ? namedGalleries.find((group) => group.name === galleryName)
      : defaultGalleryProtection
    const presentationDefaults = targetPortfolioGroup?.presentationDefaults ?? defaultGalleryPresentationDefaults
    const gallery: Gallery = {
      id,
      name,
      client: client || "Personal",
      status,
      privacy: "Private link",
      images: 0,
      favorites: 0,
      galleryName: galleryName || undefined,
      portfolioGroupId: galleryName
        ? namedGalleries.find((group) => group.name === galleryName)?.id
        : "default",
      revenue: "$0",
      cover: activeGallery.cover,
      description: "New portfolio gallery ready for uploads, curation, and sharing.",
      allowDownloads: true,
      infoPaneDefaultOpen: false,
      infoPaneEnabled: false,
      captionAlignment: presentationDefaults.captionAlignment,
      captionSize: presentationDefaults.captionSize,
      galleryPresentationMode: "inherit",
      photoLabelFields: presentationDefaults.photoLabelFields,
      photoLabelMode: presentationDefaults.photoLabelFields[0] ?? "none",
      portfolioOpenMode: presentationDefaults.portfolioOpenMode,
      showFileNames: presentationDefaults.photoLabelFields.length > 0,
      viewerThumbnailSize: presentationDefaults.viewerThumbnailSize,
      watermarkEnabled: false,
      watermarkMode: "text",
      watermarkOpacity: 55,
      watermarkPosition: "bottom-right",
      watermarkSize: 140,
      watermarkText: client || "Personal",
      workspaceSlug: workspaceSlug || undefined,
    }

    try {
      await createPortfolioGalleriesNow([gallery])
      setGalleries((current) => [gallery, ...current])
      setActiveGalleryId(id)
      setShowNewGallery(false)
      form.reset()
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "PhotoView.io could not create this portfolio.")
    }
  }

  function updateActiveGallery(updates: Partial<Gallery>) {
    const presentationChanged = [
      "captionAlignment",
      "captionSize",
      "photoLabelFields",
      "photoLabelMode",
      "portfolioOpenMode",
      "showFileNames",
      "viewerThumbnailSize",
    ].some((field) => Object.prototype.hasOwnProperty.call(updates, field))
    const normalizedUpdates = Object.prototype.hasOwnProperty.call(updates, "galleryName")
      ? {
          ...updates,
          portfolioGroupId: updates.galleryName
            ? namedGalleries.find((group) => group.name === updates.galleryName)?.id
            : "default",
        }
      : updates
    const portfolioUpdates = presentationChanged
      ? { ...normalizedUpdates, galleryPresentationMode: "custom" as const }
      : normalizedUpdates
    setGalleries((current) =>
      current.map((gallery) =>
        gallery.id === activeGallery.id ? { ...gallery, ...portfolioUpdates } : gallery,
      ),
    )
  }

  function persistActiveGalleryField(updates: Partial<Gallery>) {
    const nextGalleries = galleries.map((gallery) =>
      gallery.id === activeGallery.id ? { ...gallery, ...updates } : gallery,
    )
    setGalleries(nextGalleries)
    void syncPortfolioGalleriesNow(nextGalleries).catch((error) => {
      setPortfolioSaveError(error instanceof Error ? error.message : "A portfolio detail could not be saved.")
      setPortfolioSaveStatus("error")
    })
  }

  function saveSocialSchedule(galleryId: string, socialSchedule: SocialSchedule) {
    setGalleries((current) =>
      current.map((gallery) =>
        gallery.id === galleryId ? { ...gallery, socialSchedule } : gallery,
      ),
    )
  }

  function parseTagInput(value: string) {
    return Array.from(
      new Set(
        value
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    )
  }

  function updateLibraryPhoto(galleryId: string, photoId: string, updates: Partial<PortfolioPhoto>) {
    if (Object.keys(updates).some((field) => field !== "hidden")) {
      setLibraryPhotoSaveStatus("idle")
    }
    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== galleryId) return gallery

        const photos = (gallery.photos ?? []).map((photo) =>
          photo.id === photoId ? { ...photo, ...updates } : photo,
        )

        return {
          ...gallery,
          images: photos.filter(isVisibleRenderableAsset).length,
          photos,
        }
      }),
    )

    if (updates.hidden !== undefined) persistPhotoVisibility(galleryId, photoId, updates.hidden)
  }

  function copyPreviousPhotoDetails(item: LibraryPhotoItem) {
    const gallery = galleries.find((candidate) => candidate.id === item.gallery.id)
    const photos = gallery?.photos ?? []
    const currentIndex = photos.findIndex((photo) => photo.id === item.photo.id)
    if (currentIndex <= 0) return

    const previous = photos[currentIndex - 1]
    updateLibraryPhoto(item.gallery.id, item.photo.id, {
      camera: previous.camera ?? "",
      caption: previous.caption ?? "",
      category: previous.category ?? "",
      capturedDate: previous.capturedDate ?? "",
      lens: previous.lens ?? "",
      location: previous.location ?? "",
      notes: previous.notes ?? "",
      story: previous.story ?? "",
      tags: [...(previous.tags ?? [])],
      trip: previous.trip ?? "",
    })
    setLibraryTagDrafts((current) => ({
      ...current,
      [item.key]: (previous.tags ?? []).join(", "),
    }))
  }

  async function saveLibraryPhotoDetails(item: LibraryPhotoItem) {
    if (libraryPhotoSaveStatus === "saving" || readOnlyReason) return

    setLibraryPhotoSaveStatus("saving")
    try {
      const response = await fetch(`/api/portfolio/galleries/${encodeURIComponent(item.gallery.id)}/photos/${encodeURIComponent(item.photo.id)}`, {
        body: JSON.stringify({
          camera: item.photo.camera ?? "",
          caption: item.photo.caption ?? "",
          category: item.photo.category ?? "",
          capturedDate: item.photo.capturedDate ?? "",
          lens: item.photo.lens ?? "",
          location: item.photo.location ?? "",
          notes: item.photo.notes ?? "",
          story: item.photo.story ?? "",
          tags: item.photo.tags ?? [],
          trip: item.photo.trip ?? "",
        }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })

      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null
        throw new Error(result?.error || "Photo details could not be saved.")
      }

      setLibraryPhotoSaveStatus("saved")
      setLastSyncedAt(new Date().toISOString())
    } catch {
      setLibraryPhotoSaveStatus("error")
    }
  }

  function resizeLibraryDetails(nextWidth: number) {
    const availableWidth = librarySplitRef.current?.clientWidth ?? 1200
    const maximumWidth = Math.max(360, Math.min(760, availableWidth - 360))
    setLibraryDetailsWidth(Math.min(maximumWidth, Math.max(320, nextWidth)))
  }

  function beginLibraryDetailsResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return

    event.preventDefault()
    const startX = event.clientX
    const startWidth = libraryDetailsWidth
    const previousCursor = document.body.style.cursor
    const previousUserSelect = document.body.style.userSelect
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"

    const handlePointerMove = (pointerEvent: PointerEvent) => {
      resizeLibraryDetails(startWidth + startX - pointerEvent.clientX)
    }
    const handlePointerUp = () => {
      document.body.style.cursor = previousCursor
      document.body.style.userSelect = previousUserSelect
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
  }

  function handleLibraryDetailsResizeKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      resizeLibraryDetails(libraryDetailsWidth + 24)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      resizeLibraryDetails(libraryDetailsWidth - 24)
    } else if (event.key === "Home") {
      event.preventDefault()
      resizeLibraryDetails(320)
    } else if (event.key === "End") {
      event.preventDefault()
      resizeLibraryDetails(760)
    }
  }

  function resizeDashboardSidebar(nextWidth: number) {
    setDashboardSidebarWidth(Math.min(MAX_DASHBOARD_SIDEBAR_WIDTH, Math.max(MIN_DASHBOARD_SIDEBAR_WIDTH, nextWidth)))
  }

  function beginDashboardSidebarResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return

    event.preventDefault()
    const startX = event.clientX
    const startWidth = dashboardSidebarWidth
    const previousCursor = document.body.style.cursor
    const previousUserSelect = document.body.style.userSelect
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"

    const handlePointerMove = (pointerEvent: PointerEvent) => {
      resizeDashboardSidebar(startWidth + pointerEvent.clientX - startX)
    }
    const handlePointerUp = () => {
      document.body.style.cursor = previousCursor
      document.body.style.userSelect = previousUserSelect
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
  }

  function handleDashboardSidebarResizeKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      resizeDashboardSidebar(dashboardSidebarWidth - 24)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      resizeDashboardSidebar(dashboardSidebarWidth + 24)
    } else if (event.key === "Home") {
      event.preventDefault()
      resizeDashboardSidebar(MIN_DASHBOARD_SIDEBAR_WIDTH)
    } else if (event.key === "End") {
      event.preventDefault()
      resizeDashboardSidebar(MAX_DASHBOARD_SIDEBAR_WIDTH)
    }
  }

  function bulkUpdateLibraryPhotos(updates: Partial<PortfolioPhoto>) {
    if (librarySelectedKeys.length === 0) return

    const selectedKeys = new Set(librarySelectedKeys)

    setGalleries((current) =>
      current.map((gallery) => {
        const photos = (gallery.photos ?? []).map((photo) =>
          selectedKeys.has(`${gallery.id}:${photo.id}`) ? { ...photo, ...updates } : photo,
        )

        return {
          ...gallery,
          images: photos.filter(isVisibleRenderableAsset).length,
          photos,
        }
      }),
    )

    if (updates.hidden !== undefined) {
      selectedLibraryItems.forEach((item) => {
        persistPhotoVisibility(item.gallery.id, item.photo.id, updates.hidden ?? false)
        if (updates.hidden) removePhotoFromShowcaseSubmission(item.gallery.id, item.photo.id)
      })
    }
  }

  function applyMetadataToSelectedLibraryPhotos() {
    const tags = parseTagInput(libraryBulkTags)
    const caption = libraryBulkCaption.trim()
    const location = libraryBulkLocation.trim()
    const capturedDate = libraryBulkDate.trim()
    if ((tags.length === 0 && !caption && !location && !capturedDate) || librarySelectedKeys.length === 0) return

    const selectedKeys = new Set(librarySelectedKeys)

    setGalleries((current) =>
      current.map((gallery) => ({
        ...gallery,
        photos: (gallery.photos ?? []).map((photo) => {
          if (!selectedKeys.has(`${gallery.id}:${photo.id}`)) return photo

          return {
            ...photo,
            ...(caption && (!libraryBulkCaptionBlankOnly || !photo.caption?.trim()) ? { caption } : {}),
            ...(capturedDate ? { capturedDate } : {}),
            ...(location ? { location } : {}),
            ...(tags.length > 0 ? { tags: Array.from(new Set([...(photo.tags ?? []), ...tags])) } : {}),
          }
        }),
      })),
    )
    setLibraryBulkTags("")
    setLibraryBulkCaption("")
    setLibraryBulkLocation("")
    setLibraryBulkDate("")
    setLibraryBulkStatus("applied")
  }

  function toggleLibrarySelection(key: string) {
    setLibrarySelectedKeys((current) =>
      current.includes(key) ? current.filter((selectedKey) => selectedKey !== key) : [...current, key],
    )
  }

  function openLibraryItem(item: LibraryPhotoItem) {
    setLibrarySelectedKeys([item.key])
  }

  function selectLibraryItemAfterClick(item: LibraryPhotoItem) {
    if (isVideoAsset(item.photo)) {
      openLibraryItem(item)
      return
    }

    if (libraryClickTimerRef.current !== null) {
      window.clearTimeout(libraryClickTimerRef.current)
    }

    libraryClickTimerRef.current = window.setTimeout(() => {
      openLibraryItem(item)
      libraryClickTimerRef.current = null
    }, 220)
  }

  function enlargeLibraryItem(item: LibraryPhotoItem) {
    if (isVideoAsset(item.photo)) return
    if (libraryClickTimerRef.current !== null) {
      window.clearTimeout(libraryClickTimerRef.current)
      libraryClickTimerRef.current = null
    }
    openLibraryItem(item)
    setLibraryPreviewKey(item.key)
  }

  function showAdjacentLibraryPreview(direction: -1 | 1) {
    if (previewableLibraryItems.length < 2) return
    const currentIndex = libraryPreviewIndex >= 0 ? libraryPreviewIndex : 0
    const nextIndex = (currentIndex + direction + previewableLibraryItems.length) % previewableLibraryItems.length
    const nextItem = previewableLibraryItems[nextIndex]
    openLibraryItem(nextItem)
    setLibraryPreviewKey(nextItem.key)
  }

  async function deleteLibraryPhotos(items: LibraryPhotoItem[]) {
    if (items.length === 0 || libraryDeleteStatus === "deleting") return

    const description = items.length === 1
      ? `"${items[0].photo.caption || items[0].photo.title || items[0].photo.fileName}"`
      : `${items.length.toLocaleString()} selected photos`
    if (!window.confirm(`Permanently delete ${description}? This removes the originals, display images, and thumbnails. This cannot be undone.`)) return

    setLibraryDeleteStatus("deleting")
    const results = await mapWithConcurrency(items, 4, async (item) => {
      try {
        const response = await fetch(`/api/portfolio/galleries/${encodeURIComponent(item.gallery.id)}/photos/${encodeURIComponent(item.photo.id)}`, {
          method: "DELETE",
        })
        return { item, ok: response.ok }
      } catch {
        return { item, ok: false }
      }
    })
    const deleted = results.filter((result) => result.ok).map((result) => result.item)
    const failed = results.filter((result) => !result.ok).map((result) => result.item)
    const deletedKeys = new Set(deleted.map((item) => item.key))
    const deletedByGallery = new Map<string, Set<string>>()

    deleted.forEach((item) => {
      const photoIds = deletedByGallery.get(item.gallery.id) ?? new Set<string>()
      photoIds.add(item.photo.id)
      deletedByGallery.set(item.gallery.id, photoIds)
      removePhotoFromShowcaseSubmission(item.gallery.id, item.photo.id)
    })

    if (deleted.length > 0) {
      setGalleries((current) => current.map((gallery) => {
        const deletedPhotoIds = deletedByGallery.get(gallery.id)
        if (!deletedPhotoIds) return gallery

        const removedPhotos = (gallery.photos ?? []).filter((photo) => deletedPhotoIds.has(photo.id))
        const photos = (gallery.photos ?? []).filter((photo) => !deletedPhotoIds.has(photo.id))
        const deletedCover = removedPhotos.some((photo) =>
          gallery.coverPhotoId === photo.id || getPhotoCover(photo) === gallery.cover,
        )
        const replacementCover = deletedCover
          ? chooseReplacementCover(photos, gallery.cover)
          : { cover: gallery.cover, coverPhotoId: gallery.coverPhotoId }

        return {
          ...gallery,
          ...replacementCover,
          images: photos.filter(isVisibleRenderableAsset).length,
          photos,
        }
      }))
      setLibrarySelectedKeys((current) => current.filter((key) => !deletedKeys.has(key)))
      setLastSyncedAt(new Date().toISOString())
    }

    setLibraryDeleteStatus("idle")
    if (failed.length > 0) {
      window.alert(`${failed.length.toLocaleString()} photo${failed.length === 1 ? "" : "s"} could not be deleted. The failed items remain selected so you can try again.`)
    }
  }

  function openPortfolioDeleteConfirmation() {
    if (portfolioDeleteStatus === "deleting") return
    setPortfolioDeleteConfirmation("")
    setPortfolioDeleteTarget(activeGallery)
  }

  function closePortfolioDeleteConfirmation() {
    if (portfolioDeleteStatus === "deleting") return
    setPortfolioDeleteTarget(null)
    setPortfolioDeleteConfirmation("")
  }

  async function deleteConfirmedPortfolio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!portfolioDeleteTarget || portfolioDeleteConfirmation !== "DELETE" || portfolioDeleteStatus === "deleting") return

    setPortfolioDeleteStatus("deleting")
    try {
      const response = await fetch(`/api/portfolio/galleries/${encodeURIComponent(portfolioDeleteTarget.id)}`, {
        method: "DELETE",
      })
      if (!response.ok) throw new Error("Portfolio deletion failed")
      const result = await response.json() as { replacement?: Gallery | null }

      const deletedPortfolioId = portfolioDeleteTarget.id
      const remainingGalleries = galleries.filter((gallery) => gallery.id !== deletedPortfolioId)
      const nextGalleries = result.replacement ? [...remainingGalleries, result.replacement] : remainingGalleries
      const nextGallery = nextGalleries[0]
      ;(portfolioDeleteTarget.photos ?? []).forEach((photo) => removePhotoFromShowcaseSubmission(deletedPortfolioId, photo.id))
      setGalleries(nextGalleries)
      setLibrarySelectedKeys((current) => current.filter((key) => !key.startsWith(`${deletedPortfolioId}:`)))
      setActiveGalleryId(nextGallery?.id ?? "")
      setActivePhotoIndex(-1)
      setPortfolioViewMode("grid")
      setLastSyncedAt(new Date().toISOString())
      setPortfolioDeleteTarget(null)
      setPortfolioDeleteConfirmation("")
    } catch {
      window.alert("PhotoView.io could not delete this portfolio. Nothing was removed. Please try again.")
    } finally {
      setPortfolioDeleteStatus("idle")
    }
  }

  function handleGalleryPhotoUploaded(uploadedFile: ClientPhotoUploadResult) {
    if (!uploadedFile.photo || !uploadedFile.gallery) return

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== uploadedFile.gallery?.id) return gallery

        const existingPhotos = gallery.photos ?? []
        const nextPhotos = [...existingPhotos, uploadedFile.photo as PortfolioPhoto]
        const uploadedPhoto = uploadedFile.photo as PortfolioPhoto
        const canBecomeCover = !isVideoAsset(uploadedPhoto)
        const nextCover = existingPhotos.length === 0 && canBecomeCover ? getPhotoCover(uploadedPhoto) ?? gallery.cover : gallery.cover

        return {
          ...gallery,
          cover: nextCover,
          coverPhotoId: existingPhotos.length === 0 && canBecomeCover ? uploadedFile.photo?.id : gallery.coverPhotoId,
          images: nextPhotos.filter(isVisibleRenderableAsset).length,
          photos: nextPhotos,
        }
      }),
    )

    setActiveGalleryId(uploadedFile.gallery.id)
    setActivePhotoIndex((current) => (current === -1 ? (activePhotos.length === 0 ? 0 : current) : current))
  }

  function handleMobileImportFiles(files: FileList | null) {
    mobileImportPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    mobileImportPreviewUrlsRef.current = []

    const assetFiles = Array.from(files ?? []).filter((file) => file.type.startsWith("image/") || isSupportedHeroVideo(file))
    const previews = assetFiles.map((file, index) => {
      const url = URL.createObjectURL(file)
      mobileImportPreviewUrlsRef.current.push(url)

      return {
        file,
        id: `${file.name}-${file.size}-${file.lastModified}-${index}`,
        isVideo: isSupportedHeroVideo(file),
        selected: true,
        url,
      }
    })

    setMobileImportPreviews(previews)
    setMobileImportPage(0)
    setMobileImportStatus("idle")
    setMobileImportProgress({ completed: 0, failed: 0, total: previews.length })
  }

  function toggleMobileImportSelection(previewId: string) {
    setMobileImportPreviews((current) =>
      current.map((preview) =>
        preview.id === previewId ? { ...preview, selected: !preview.selected } : preview,
      ),
    )
  }

  async function syncPortfolioGalleriesNow(nextGalleries: Gallery[]) {
    if (!isRemotePortfolioEnabled) return

    const response = await fetch("/api/portfolio/galleries", {
      body: JSON.stringify({ galleries: nextGalleries }),
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      method: "PUT",
    })

    if (!response.ok) {
      const result = await response.json().catch(() => null) as { error?: string } | null
      throw new Error(result?.error || "A portfolio change could not be saved.")
    }

    lastPersistedGalleriesRef.current = JSON.stringify(nextGalleries)
  }

  async function createPortfolioGalleriesNow(newGalleries: Gallery[]) {
    if (!isRemotePortfolioEnabled || newGalleries.length === 0) return

    const response = await fetch("/api/portfolio/galleries", {
      body: JSON.stringify({ galleries: newGalleries }),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })

    if (!response.ok) {
      const result = await response.json().catch(() => null) as { error?: string } | null
      throw new Error(result?.error || "A portfolio could not be created.")
    }
  }

  async function startMobileImport() {
    const selectedPreviews = mobileImportPreviews.filter((preview) => preview.selected)
    const name = mobileImportName.trim()

    if (!name || selectedPreviews.length === 0 || mobileImportStatus === "uploading") return

    const idBase = slugify(name) || `phone-portfolio-${Date.now()}`
    const galleryId = galleries.some((gallery) => gallery.id === idBase) ? `${idBase}-${Date.now()}` : idBase
    const newGallery: Gallery = {
      id: galleryId,
      name,
      client: mobileImportClient.trim() || "Personal",
      status: "Draft",
      privacy: "Private link",
      images: 0,
      favorites: 0,
      revenue: "$0",
      cover: activeGallery.cover,
      description: "Imported from a mobile device. Choose a cover, hide weak images, and drag the order before sharing.",
      allowDownloads: true,
      embedEnabled: true,
      infoPaneDefaultOpen: false,
      infoPaneEnabled: false,
      photoLabelMode: "caption",
      photos: [],
      showFileNames: false,
      watermarkEnabled: false,
      watermarkMode: "text",
      watermarkOpacity: 55,
      watermarkPosition: "bottom-right",
      watermarkSize: 140,
      watermarkText: mobileImportClient.trim() || "PhotoView.io",
    }

    setMobileImportStatus("uploading")
    setMobileImportProgress({ completed: 0, failed: 0, total: selectedPreviews.length })

    try {
      await createPortfolioGalleriesNow([newGallery])

      const uploadedPhotos: PortfolioPhoto[] = []

      for (const [index, preview] of selectedPreviews.entries()) {
        try {
          const extension = preview.file.name.split(".").pop()?.toLowerCase() || "jpg"
          const safeName = slugify(preview.file.name.replace(/\.[^/.]+$/, "")) || `phone-photo-${index + 1}`
          const uploaded = preview.isVideo
            ? await uploadPortfolioVideo(galleryId, preview.file)
            : await uploadPhotoFromClient(
                `mobile/${galleryId}/${String(index + 1).padStart(3, "0")}-${safeName}.${extension}`,
                preview.file,
                {
                  galleryId,
                  title: preview.file.name.replace(/\.[^/.]+$/, "") || `Phone photo ${index + 1}`,
                },
              )

          if (uploaded.photo) {
            uploadedPhotos.push(uploaded.photo as PortfolioPhoto)
          }

          setMobileImportProgress((current) => ({
            ...current,
            completed: current.completed + 1,
          }))
        } catch {
          setMobileImportProgress((current) => ({
            ...current,
            failed: current.failed + 1,
          }))
        }
      }

      const importedGallery: Gallery = {
        ...newGallery,
        cover: getPhotoCover(uploadedPhotos.find((photo) => !isVideoAsset(photo))) ?? newGallery.cover,
        images: uploadedPhotos.filter(isVisibleRenderableAsset).length,
        photos: uploadedPhotos,
      }
      const nextGalleries = [importedGallery, ...galleries]

      setGalleries(nextGalleries)
      setActiveGalleryId(galleryId)
      setActivePanel("photos")
      setPortfolioViewMode("grid")
      setActivePhotoIndex(-1)
      setMobileImportStatus("done")
      await syncPortfolioGalleriesNow(nextGalleries)
      window.requestAnimationFrame(() => {
        document.getElementById("portfolio-view")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      })
    } catch {
      setMobileImportStatus("error")
    }
  }

  async function saveSiteSettings() {
    if (siteSettingsSaveStatus === "saving") return

    const normalizedSettings = {
      ...siteSettings,
      socialAccounts: normalizeSocialAccounts(siteSettings.socialAccounts),
    }

    const nextGalleries = galleries.map((gallery) => ({
      ...gallery,
      allowVisitorCopy: normalizedSettings.allowVisitorCopy,
      allowVisitorDownloads: normalizedSettings.allowVisitorDownloads,
      preferHdrDisplay: normalizedSettings.preferHdrDisplay,
    }))

    setSiteSettings(normalizedSettings)
    setGalleries(nextGalleries)
    window.localStorage.setItem(siteStorageKey, JSON.stringify(normalizedSettings))
    setSiteSettingsSaveStatus("saving")
    setSiteSettingsSaveError("")

    try {
      await syncPortfolioGalleriesNow(nextGalleries)
      if (hasUnsavedWebsiteChanges) {
        await saveWebsiteDraft(websiteSettings, { requireRemote: true })
      }
      setSavedSiteSettingsSnapshot(JSON.stringify(normalizedSettings))
      setSiteSettingsSaveStatus("saved")
    } catch (error) {
      setSiteSettingsSaveStatus("error")
      setSiteSettingsSaveError(error instanceof Error ? error.message : "Changes were not saved. Check your connection and try again.")
    }
  }

  function updateActiveEmbedProfile(updates: Partial<EmbedProfile>) {
    setSiteSettings((current) => ({
      ...current,
      embedProfiles: current.embedProfiles.map((profile) =>
        profile.id === activeEmbedProfile.id ? { ...profile, ...updates } : profile),
    }))
    setEmbedCopyStatus("idle")
  }

  function addEmbedProfile() {
    const nextNumber = siteSettings.embedProfiles.length + 1
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `embed-${crypto.randomUUID()}`
      : `embed-${Date.now()}`
    const profile: EmbedProfile = {
      galleryIds: embeddableGalleries.map((gallery) => gallery.id),
      id,
      name: `Embed ${nextNumber}`,
      photoKeys: [],
      scope: "all",
      singleGalleryId: embeddableGalleries[0]?.id ?? "",
    }

    setSiteSettings((current) => ({
      ...current,
      embedProfiles: [...current.embedProfiles, profile],
    }))
    setActiveEmbedProfileId(id)
    setEmbedCopyStatus("idle")
  }

  function deleteActiveEmbedProfile() {
    if (siteSettings.embedProfiles.length <= 1) return
    if (!window.confirm(`Delete “${activeEmbedProfile.name}”? The embed already pasted on an outside website will keep working, but this saved setup tab will be removed.`)) return

    const activeIndex = siteSettings.embedProfiles.findIndex((profile) => profile.id === activeEmbedProfile.id)
    const remainingProfiles = siteSettings.embedProfiles.filter((profile) => profile.id !== activeEmbedProfile.id)
    const nextProfile = remainingProfiles[Math.min(Math.max(activeIndex, 0), remainingProfiles.length - 1)]
    setSiteSettings((current) => ({
      ...current,
      embedProfiles: current.embedProfiles.filter((profile) => profile.id !== activeEmbedProfile.id),
    }))
    setActiveEmbedProfileId(nextProfile.id)
    setEmbedCopyStatus("idle")
  }

  function updateLightroomImport(updates: Partial<SiteSettings["lightroomImport"]>) {
    setSiteSettings((current) => ({
      ...current,
      lightroomImport: {
        ...current.lightroomImport,
        ...updates,
      },
    }))
  }

  async function generateLightroomApiKey() {
    setLightroomKeyStatus("generating")
    setLightroomKeyMessage("")
    try {
      const response = await fetch("/api/import/token", { method: "POST" })
      const body = await response.json().catch(() => null)
      if (!response.ok || !body?.token) {
        throw new Error(body?.error || "The private import key could not be generated.")
      }
      setLightroomCopyStatus("idle")
      updateLightroomImport({ apiKey: body.token })
      setLightroomKeyStatus("generated")
      setLightroomKeyMessage(importWorkspaceTab === "bridge"
        ? "Private import key generated. Click Copy, then paste it into the Adobe Bridge extension."
        : "Private import key generated. Click Copy, then paste it into Lightroom Classic.")
    } catch (error) {
      setLightroomKeyStatus("error")
      setLightroomKeyMessage(error instanceof Error ? error.message : "The private import key could not be generated.")
    }
  }

  async function copyLightroomValue(value: string, target: "url" | "key") {
    try {
      if (!value || !navigator.clipboard) throw new Error("Clipboard access is unavailable")
      await navigator.clipboard.writeText(value)
      setLightroomCopyStatus(target === "url" ? "url-copied" : "key-copied")
    } catch {
      setLightroomCopyStatus("error")
    }
  }

  function updateDesktopUploader(updates: Partial<SiteSettings["desktopUploader"]>) {
    setSiteSettings((current) => ({
      ...current,
      desktopUploader: {
        ...current.desktopUploader,
        ...updates,
      },
    }))
  }

  function updateActiveSmartFolderProfile(updates: Partial<SmartFolderProfile>) {
    setSiteSettings((current) => {
      const profiles = current.desktopUploader.profiles.map((profile) =>
        profile.id === activeSmartFolderProfile.id ? { ...profile, ...updates } : profile)
      const firstProfile = profiles[0]

      return {
        ...current,
        desktopUploader: {
          ...current.desktopUploader,
          clientName: firstProfile.clientName,
          galleryName: firstProfile.galleryName,
          profiles,
          recursive: firstProfile.recursive,
          watchFolder: firstProfile.watchFolder,
        },
      }
    })
  }

  function addSmartFolderProfile() {
    if (siteSettings.desktopUploader.profiles.length >= 12) return
    const nextNumber = siteSettings.desktopUploader.profiles.length + 1
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `smart-folder-${crypto.randomUUID()}`
      : `smart-folder-${Date.now()}`
    const profile: SmartFolderProfile = {
      clientName: "",
      galleryName: `Desktop Uploads ${nextNumber}`,
      id,
      name: `Smart Folder ${nextNumber}`,
      recursive: false,
      watchFolder: `$HOME/Pictures/PhotoView-Exports-${nextNumber}`,
    }

    updateDesktopUploader({ profiles: [...siteSettings.desktopUploader.profiles, profile] })
    setActiveSmartFolderProfileId(id)
  }

  function deleteActiveSmartFolderProfile() {
    if (siteSettings.desktopUploader.profiles.length <= 1) return
    if (!window.confirm(`Delete “${activeSmartFolderProfile.name}”? Files already uploaded to its PhotoView portfolio will remain there.`)) return

    const activeIndex = siteSettings.desktopUploader.profiles.findIndex(
      (profile) => profile.id === activeSmartFolderProfile.id,
    )
    const profiles = siteSettings.desktopUploader.profiles.filter(
      (profile) => profile.id !== activeSmartFolderProfile.id,
    )
    const nextProfile = profiles[Math.min(Math.max(activeIndex, 0), profiles.length - 1)]
    updateDesktopUploader({
      clientName: profiles[0].clientName,
      galleryName: profiles[0].galleryName,
      profiles,
      recursive: profiles[0].recursive,
      watchFolder: profiles[0].watchFolder,
    })
    setActiveSmartFolderProfileId(nextProfile.id)
  }

  function openGallery(galleryId: string) {
    setActiveGalleryId(galleryId)
    setActivePhotoIndex(-1)
    setPortfolioViewMode("grid")
    setActivePanel("photos")
    setIsMobileNavigationOpen(false)
    window.requestAnimationFrame(() => {
      document.getElementById("portfolio-view")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    })
  }

  function runOnboardingAction(stepId: (typeof onboardingSteps)[number]["id"]) {
    if (stepId === "portfolio") {
      setShowNewGallery(true)
      return
    }

    if (stepId === "photos" || stepId === "cover") {
      if (!onboardingSignals.hasPortfolio) {
        setShowNewGallery(true)
        return
      }
      openGallery(activeGallery.id)
      return
    }

    if (stepId === "visibility") {
      setActivePanel("settings")
      setSettingsTab("gallery")
      return
    }

    if (stepId === "preview") {
      window.open(publicGalleryPath(activeGallery.id, activeGallery.workspaceSlug || workspaceSlug), "_blank", "noopener,noreferrer")
      setOnboardingPreviewed(true)
      fetch("/api/account/onboarding", {
        body: JSON.stringify({ action: "preview", galleryId: activeGallery.id }),
        headers: { "content-type": "application/json" },
        method: "POST",
      }).catch(() => setOnboardingPreviewed(false))
      return
    }

    setActivePanel("settings")
    setSettingsTab("sharing")
  }

  function openPhotoViewer(photoId: string) {
    const index = renderablePhotos.findIndex((photo) => photo.id === photoId)
    if (index < 0) return
    setActivePhotoIndex(index)
    setPortfolioViewMode("viewer")
  }

  function chooseReplacementCover(photos: PortfolioPhoto[], fallbackCover: string) {
    const replacement = photos.find(isVisibleRenderableImage)

    return {
      cover: getPhotoCover(replacement) ?? fallbackCover,
      coverPhotoId: replacement?.id,
    }
  }

  function persistCoverSelection(galleryId: string, photoId: string, coverUrl: string) {
    fetch(`/api/portfolio/galleries/${encodeURIComponent(galleryId)}/cover`, {
      body: JSON.stringify({ coverUrl, photoId }),
      headers: { "content-type": "application/json" },
      method: "POST",
    }).catch(() => undefined)
  }

  function persistPhotoVisibility(galleryId: string, photoId: string, hidden: boolean) {
    fetch(`/api/portfolio/galleries/${encodeURIComponent(galleryId)}/photos/${encodeURIComponent(photoId)}`, {
      body: JSON.stringify({ hidden }),
      headers: { "content-type": "application/json" },
      method: "PATCH",
    }).catch(() => undefined)
  }

  function persistPhotoCaption(galleryId: string, photoId: string, caption: string) {
    fetch(`/api/portfolio/galleries/${encodeURIComponent(galleryId)}/photos/${encodeURIComponent(photoId)}`, {
      body: JSON.stringify({ caption }),
      headers: { "content-type": "application/json" },
      method: "PATCH",
    }).catch(() => undefined)
  }

  function recordShareEvent(network: string, shareUrl = shareTargetUrl, galleryId = shareTargetGallery?.id ?? "all") {
    fetch("/api/portfolio/share-events", {
      body: JSON.stringify({ galleryId, network, shareUrl }),
      headers: { "content-type": "application/json" },
      method: "POST",
    })
      .then((response) => {
        if (response.ok) setOnboardingShared(true)
      })
      .catch(() => undefined)
  }

  function buildAiPortfolioPayload(action: AiPortfolioAction) {
    return {
      action,
      gallery: {
        client: activeGallery.client,
        description: activeGallery.description,
        id: activeGallery.id,
        infoLocation: activeGallery.infoLocation ?? "",
        name: activeGallery.name,
        privacy: activeGallery.privacy,
        publicUrl: publicGalleryUrl,
      },
      photos: portfolioPhotos.map((photo) => ({
        caption: photo.caption ?? "",
        category: photo.category ?? "",
        fileName: photo.fileName ?? "",
        height: photo.height ?? null,
        hidden: Boolean(photo.hidden),
        id: photo.id,
        location: photo.location ?? "",
        tags: photo.tags ?? [],
        title: photo.title ?? "",
        trip: photo.trip ?? "",
        width: photo.width ?? null,
      })),
    }
  }

  async function requestAiPortfolioSuggestion(action: AiPortfolioAction) {
    if (portfolioPhotos.length === 0 || aiAssistantStatus === "asking") return

    setAiAssistantOpen(true)
    setAiAssistantStatus("asking")
    setAiAssistantNote("")

    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000)

    try {
      const response = await fetch("/api/ai/portfolio", {
        body: JSON.stringify(buildAiPortfolioPayload(action)),
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: controller.signal,
      })
      const payload = await response.json() as {
        error?: string
        mode?: "ai" | "local"
        note?: string
        suggestion?: AiPortfolioSuggestion
      }

      if (!response.ok || !payload.suggestion) {
        throw new Error(payload.error ?? "Portfolio assistant is unavailable.")
      }

      setAiAssistantSuggestion(payload.suggestion)
      setAiAssistantMode(payload.mode ?? "ai")
      setAiAssistantNote(payload.note ?? "")
      setAiAssistantStatus("idle")
    } catch (error) {
      setAiAssistantStatus("error")
      setAiAssistantNote(
        error instanceof DOMException && error.name === "AbortError"
          ? "The portfolio assistant took too long to respond. Please try again."
          : error instanceof Error
            ? error.message
            : "Portfolio assistant is unavailable.",
      )
    } finally {
      window.clearTimeout(timeoutId)
    }
  }

  function findPortfolioPhoto(photoId: string) {
    return portfolioPhotos.find((photo) => photo.id === photoId)
  }

  function applyAiCoverSuggestion() {
    if (!aiAssistantSuggestion?.coverPhotoId) return
    const photo = findPortfolioPhoto(aiAssistantSuggestion.coverPhotoId)
    if (!photo || photo.hidden) return

    setPhotoAsCover(photo)
  }

  function applyAiOrderSuggestion() {
    if (!aiAssistantSuggestion?.orderedPhotoIds.length) return

    const suggestedOrder = new Map(aiAssistantSuggestion.orderedPhotoIds.map((photoId, index) => [photoId, index]))

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        const photos = [...(gallery.photos ?? [])]
        const visibleSortedPhotos = photos
          .filter((photo) => !photo.hidden && suggestedOrder.has(photo.id))
          .sort((a, b) => (suggestedOrder.get(a.id) ?? 0) - (suggestedOrder.get(b.id) ?? 0))
        const untouchedPhotos = photos.filter((photo) => photo.hidden || !suggestedOrder.has(photo.id))

        return {
          ...gallery,
          photos: [...visibleSortedPhotos, ...untouchedPhotos],
        }
      }),
    )

    setActivePhotoIndex(-1)
  }

  function applyAiCaptionAndTagSuggestions() {
    if (!aiAssistantSuggestion?.captionUpdates.length) return
    const updatesByPhotoId = new Map(aiAssistantSuggestion.captionUpdates.map((update) => [update.photoId, update]))

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        return {
          ...gallery,
          photos: (gallery.photos ?? []).map((photo) => {
            const update = updatesByPhotoId.get(photo.id)
            if (!update) return photo

            return {
              ...photo,
              caption: photo.caption?.trim() ? photo.caption : update.caption,
              tags: Array.from(new Set([...(photo.tags ?? []), ...update.tags])).slice(0, 12),
            }
          }),
        }
      }),
    )
  }

  function applyAiPortfolioIntro() {
    if (!aiAssistantSuggestion?.intro) return
    setAiDescriptionUndo({
      galleryId: activeGallery.id,
      previousDescription: activeGallery.description,
    })
    persistActiveGalleryField({ description: aiAssistantSuggestion.intro })
    setAiAssistantNote("AI description applied. You can edit it below or undo it.")
  }

  function undoAiPortfolioIntro() {
    if (!aiDescriptionUndo || aiDescriptionUndo.galleryId !== activeGallery.id) return
    persistActiveGalleryField({ description: aiDescriptionUndo.previousDescription })
    setAiDescriptionUndo(null)
    setAiAssistantNote("The previous portfolio description was restored.")
  }

  function focusPortfolioDescription() {
    setAiAssistantOpen(true)
    window.requestAnimationFrame(() => {
      portfolioDescriptionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
      portfolioDescriptionRef.current?.focus({ preventScroll: true })
    })
  }

  function copyAiSocialPost(platform: keyof AiPortfolioSuggestion["socialPosts"]) {
    const text = aiAssistantSuggestion?.socialPosts[platform]
    if (!text) return

    navigator.clipboard?.writeText(text)
    recordShareEvent(`ai-${platform}`, publicGalleryUrl, activeGallery.id)
  }

  function setCurrentPhotoAsCover() {
    if (activePhoto && isVideoAsset(activePhoto)) return
    const cover = getPhotoCover(activePhoto)
    if (!cover || !activePhoto) return

    updateActiveGallery({ cover, coverPhotoId: activePhoto.id })
    persistCoverSelection(activeGallery.id, activePhoto.id, cover)
    setActivePhotoIndex(-1)
  }

  function setPhotoAsCover(photo: PortfolioPhoto) {
    if (isVideoAsset(photo)) return
    const cover = getPhotoCover(photo)
    if (!cover) return

    updateActiveGallery({ cover, coverPhotoId: photo.id })
    persistCoverSelection(activeGallery.id, photo.id, cover)
  }

  function reorderPortfolioPhoto(draggedId: string, targetId: string) {
    if (draggedId === targetId) return

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        const photos = [...(gallery.photos ?? [])]
        const fromIndex = photos.findIndex((photo) => photo.id === draggedId)
        const toIndex = photos.findIndex((photo) => photo.id === targetId)
        if (fromIndex < 0 || toIndex < 0) return gallery

        const [draggedPhoto] = photos.splice(fromIndex, 1)
        photos.splice(toIndex, 0, draggedPhoto)

        return { ...gallery, photos }
      }),
    )

    const activePhotoId = activePhoto?.id
    if (activePhotoId) {
      const nextVisiblePhotos = [...renderablePhotos]
      const fromIndex = nextVisiblePhotos.findIndex((photo) => photo.id === draggedId)
      const toIndex = nextVisiblePhotos.findIndex((photo) => photo.id === targetId)
      if (fromIndex >= 0 && toIndex >= 0) {
        const [draggedPhoto] = nextVisiblePhotos.splice(fromIndex, 1)
        nextVisiblePhotos.splice(toIndex, 0, draggedPhoto)
        setActivePhotoIndex(Math.max(0, nextVisiblePhotos.findIndex((photo) => photo.id === activePhotoId)))
      }
    }
  }

  function togglePortfolioPhotoVisibility(photoId: string, isVisible: boolean) {
    const currentCover = activeGallery.cover
    const nextHidden = !isVisible

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        const photos = (gallery.photos ?? []).map((photo) =>
          photo.id === photoId ? { ...photo, hidden: !isVisible } : photo,
        )
        const toggledPhoto = gallery.photos?.find((photo) => photo.id === photoId)
        const hiddenCurrentCover = !isVisible && (
          gallery.coverPhotoId === photoId || getPhotoCover(toggledPhoto) === currentCover
        )
        const replacementCover = hiddenCurrentCover
          ? chooseReplacementCover(photos, gallery.cover)
          : { cover: gallery.cover, coverPhotoId: gallery.coverPhotoId }

        return {
          ...gallery,
          ...replacementCover,
          images: photos.filter(isVisibleRenderableAsset).length,
          photos,
        }
      }),
    )
    persistPhotoVisibility(activeGallery.id, photoId, nextHidden)
    if (nextHidden) removePhotoFromShowcaseSubmission(activeGallery.id, photoId)
  }

  function hideCurrentPhoto() {
    if (!activePhoto) return

    const hiddenPhotoId = activePhoto.id
    const currentCover = activeGallery.cover

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        const photos = (gallery.photos ?? []).map((photo) =>
          photo.id === hiddenPhotoId ? { ...photo, hidden: true } : photo,
        )
        const hiddenCover = gallery.coverPhotoId === hiddenPhotoId || getPhotoCover(activePhoto) === currentCover
        const replacementCover = hiddenCover
          ? chooseReplacementCover(photos, gallery.cover)
          : { cover: gallery.cover, coverPhotoId: gallery.coverPhotoId }

        return {
          ...gallery,
          ...replacementCover,
          images: photos.filter(isVisibleRenderableAsset).length,
          photos,
        }
      }),
    )
    persistPhotoVisibility(activeGallery.id, hiddenPhotoId, true)
    removePhotoFromShowcaseSubmission(activeGallery.id, hiddenPhotoId)
    setActivePhotoIndex((current) => Math.max(0, Math.min(current, renderablePhotos.length - 2)))
  }

  function toggleActivePortfolioVisibility() {
    if (activeGallery.privacy === "Public") {
      persistActiveGalleryField({ privacy: "Private link" })
      return
    }

    if (activeGallery.privacy === "Private link") {
      persistActiveGalleryField({ privacy: "Public" })
    }
  }

  async function deletePortfolioPhoto(photo: PortfolioPhoto) {
    if (!window.confirm(`Permanently delete "${photo.title}"? This removes the original, display image, and thumbnail. This cannot be undone.`)) return

    const deletedPhotoId = photo.id
    const currentCover = activeGallery.cover

    try {
      const response = await fetch(`/api/portfolio/galleries/${encodeURIComponent(activeGallery.id)}/photos/${encodeURIComponent(deletedPhotoId)}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Photo deletion failed")
    } catch {
      window.alert("PhotoView.io could not permanently delete this photo. Nothing was removed. Please try again.")
      return
    }

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        const photos = (gallery.photos ?? []).filter((photo) => photo.id !== deletedPhotoId)
        const deletedCover = gallery.coverPhotoId === deletedPhotoId || getPhotoCover(photo) === currentCover
        const replacementCover = deletedCover
          ? chooseReplacementCover(photos, gallery.cover)
          : { cover: gallery.cover, coverPhotoId: gallery.coverPhotoId }

        return {
          ...gallery,
          ...replacementCover,
          images: photos.filter(isVisibleRenderableAsset).length,
          photos,
        }
      }),
    )
    removePhotoFromShowcaseSubmission(activeGallery.id, deletedPhotoId)
    if (activePhoto?.id === deletedPhotoId) {
      setActivePhotoIndex((current) => Math.max(0, Math.min(current, renderablePhotos.length - 2)))
    }
  }

  async function movePhotoToPortfolio(sourceGalleryId: string, photoId: string, targetGalleryId: string) {
    if (!targetGalleryId || sourceGalleryId === targetGalleryId || photoMoveStatus === "moving") return
    const sourcePortfolio = galleries.find((gallery) => gallery.id === sourceGalleryId)
    const targetPortfolio = galleries.find((gallery) => gallery.id === targetGalleryId)
    const photo = sourcePortfolio?.photos?.find((candidate) => candidate.id === photoId)
    if (!sourcePortfolio || !targetPortfolio || !photo) return

    const confirmed = window.confirm(
      `Move “${photo.title || photo.fileName}” from “${sourcePortfolio.name}” to “${targetPortfolio.name}”? The original file is not duplicated and your total storage does not change.`,
    )
    if (!confirmed) return

    setPhotoMoveStatus("moving")
    try {
      const response = await fetch(
        `/api/portfolio/galleries/${encodeURIComponent(sourceGalleryId)}/photos/${encodeURIComponent(photoId)}/move`,
        {
          body: JSON.stringify({ targetGalleryId }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      )
      const payload = await response.json() as { error?: string }
      if (!response.ok) throw new Error(payload.error || "Could not move photo")

      setGalleries((current) => current.map((gallery) => {
        if (gallery.id === sourceGalleryId) {
          const photos = (gallery.photos ?? []).filter((candidate) => candidate.id !== photoId)
          const movedCover = gallery.coverPhotoId === photoId || getPhotoCover(photo) === gallery.cover
          const replacementCover = movedCover
            ? chooseReplacementCover(photos, starterGallery.cover)
            : { cover: gallery.cover, coverPhotoId: gallery.coverPhotoId }
          return {
            ...gallery,
            ...replacementCover,
            images: photos.filter(isVisibleRenderableAsset).length,
            photos,
          }
        }
        if (gallery.id === targetGalleryId) {
          const existingPhotos = gallery.photos ?? []
          const photos = [...existingPhotos, photo]
          const useMovedPhotoAsCover = existingPhotos.length === 0
          return {
            ...gallery,
            ...(useMovedPhotoAsCover ? { cover: getPhotoCover(photo) ?? gallery.cover, coverPhotoId: photo.id } : {}),
            images: photos.filter(isVisibleRenderableAsset).length,
            photos,
          }
        }
        return gallery
      }))
      setLibrarySelectedKeys((current) => current.map((key) =>
        key === `${sourceGalleryId}:${photoId}` ? `${targetGalleryId}:${photoId}` : key,
      ))
      removePhotoFromShowcaseSubmission(sourceGalleryId, photoId)
      setActivePhotoIndex(-1)
      setPhotoMoveTargetId("")
      setLastSyncedAt(new Date().toISOString())
      setPhotoMoveStatus("idle")
    } catch (error) {
      setPhotoMoveStatus("error")
      window.alert(error instanceof Error ? error.message : "PhotoView.io could not move this photo.")
    }
  }

  async function moveLibraryPhotosToPortfolio(items: LibraryPhotoItem[], targetGalleryId: string) {
    if (!targetGalleryId || libraryBulkMoveStatus === "moving") return
    const targetPortfolio = galleries.find((gallery) => gallery.id === targetGalleryId)
    const eligibleItems = items.filter((item) => item.gallery.id !== targetGalleryId)
    if (!targetPortfolio || eligibleItems.length === 0) {
      window.alert("Every selected photo is already in that portfolio.")
      return
    }
    const skippedCount = items.length - eligibleItems.length
    const confirmed = window.confirm(
      `Move ${eligibleItems.length} selected photo${eligibleItems.length === 1 ? "" : "s"} to “${targetPortfolio.name}”? The files are not duplicated and total storage does not change.${skippedCount > 0 ? ` ${skippedCount} photo${skippedCount === 1 ? " is" : "s are"} already there and will be skipped.` : ""}`,
    )
    if (!confirmed) return

    setLibraryBulkMoveStatus("moving")
    const results = await mapWithConcurrency(eligibleItems, 1, async (item) => {
      try {
        const response = await fetch(
          `/api/portfolio/galleries/${encodeURIComponent(item.gallery.id)}/photos/${encodeURIComponent(item.photo.id)}/move`,
          {
            body: JSON.stringify({ targetGalleryId }),
            headers: { "Content-Type": "application/json" },
            method: "POST",
          },
        )
        return { item, ok: response.ok }
      } catch {
        return { item, ok: false }
      }
    })
    const movedItems = results.filter((result) => result.ok).map((result) => result.item)
    const failedItems = results.filter((result) => !result.ok).map((result) => result.item)

    if (movedItems.length > 0) {
      setGalleries((current) => movedItems.reduce((next, item) => {
        const sourcePortfolio = next.find((gallery) => gallery.id === item.gallery.id)
        const destinationPortfolio = next.find((gallery) => gallery.id === targetGalleryId)
        const photo = sourcePortfolio?.photos?.find((candidate) => candidate.id === item.photo.id)
        if (!sourcePortfolio || !destinationPortfolio || !photo) return next

        return next.map((gallery) => {
          if (gallery.id === sourcePortfolio.id) {
            const photos = (gallery.photos ?? []).filter((candidate) => candidate.id !== photo.id)
            const movedCover = gallery.coverPhotoId === photo.id || getPhotoCover(photo) === gallery.cover
            const replacementCover = movedCover
              ? chooseReplacementCover(photos, starterGallery.cover)
              : { cover: gallery.cover, coverPhotoId: gallery.coverPhotoId }
            return {
              ...gallery,
              ...replacementCover,
              images: photos.filter(isVisibleRenderableAsset).length,
              photos,
            }
          }
          if (gallery.id === destinationPortfolio.id) {
            const existingPhotos = gallery.photos ?? []
            const photos = [...existingPhotos, photo]
            return {
              ...gallery,
              ...(existingPhotos.length === 0 ? { cover: getPhotoCover(photo) ?? gallery.cover, coverPhotoId: photo.id } : {}),
              images: photos.filter(isVisibleRenderableAsset).length,
              photos,
            }
          }
          return gallery
        })
      }, current))
      movedItems.forEach((item) => removePhotoFromShowcaseSubmission(item.gallery.id, item.photo.id))
      setLibrarySelectedKeys([
        ...movedItems.map((item) => `${targetGalleryId}:${item.photo.id}`),
        ...failedItems.map((item) => item.key),
      ])
      setLastSyncedAt(new Date().toISOString())
    }

    setLibraryBulkMoveTargetId("")
    setLibraryBulkMoveStatus(failedItems.length > 0 ? "error" : "idle")
    if (failedItems.length > 0) {
      window.alert(`${failedItems.length} photo${failedItems.length === 1 ? "" : "s"} could not be moved. Those photos remain in their original portfolios and stay selected.`)
    }
  }

  function deleteCurrentPhoto() {
    if (activePhoto) deletePortfolioPhoto(activePhoto)
  }

  function updateCurrentPhotoCaption(caption: string) {
    if (!activePhoto) return

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        return {
          ...gallery,
          photos: (gallery.photos ?? []).map((photo) =>
            photo.id === activePhoto.id ? { ...photo, caption } : photo,
          ),
        }
      }),
    )
  }

  function removePhotoFromShowcaseSubmission(galleryId: string, photoId: string) {
    if (!SUBSCRIBER_SHOWCASE_ENABLED) return

    const submissionKey = `${galleryId}:${photoId}`
    setShowcaseSubmittedIds((current) => current.filter((key) => key !== submissionKey))
    void fetch("/api/showcase", {
      body: JSON.stringify({ galleryId, photoId }),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "DELETE",
    }).then((response) => {
      if (!response.ok) setShowcaseSubmittedIds((current) => Array.from(new Set([...current, submissionKey])))
    }).catch(() => setShowcaseSubmittedIds((current) => Array.from(new Set([...current, submissionKey]))))
  }

  async function submitCurrentPhotoToShowcase() {
    if (!SUBSCRIBER_SHOWCASE_ENABLED || !activePhoto) return
    const submissionKey = `${activeGallery.id}:${activePhoto.id}`
    if (showcaseSubmittedIds.includes(submissionKey)) {
      setShowcaseSubmitStatus("duplicate")
      window.setTimeout(() => setShowcaseSubmitStatus("idle"), 2200)
      return
    }

    try {
      const response = await fetch("/api/showcase", {
        body: JSON.stringify({ category: inferShowcaseCategory(activeGallery), galleryId: activeGallery.id, photoId: activePhoto.id }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const body = await response.json().catch(() => null) as { error?: string } | null
      if (!response.ok) throw new Error(body?.error || "This photo could not be added to the showcase.")
      setShowcaseSubmittedIds((current) => Array.from(new Set([submissionKey, ...current])))
      setShowcaseSubmitStatus("submitted")
      window.setTimeout(() => setShowcaseSubmitStatus("idle"), 2200)
    } catch (error) {
      setShowcaseSubmitStatus("idle")
      window.alert(error instanceof Error ? error.message : "This photo could not be added to the showcase.")
    }
  }

  function removeCurrentPhotoFromShowcase() {
    if (!activePhoto) return

    removePhotoFromShowcaseSubmission(activeGallery.id, activePhoto.id)
    setShowcaseSubmitStatus("removed")
    window.setTimeout(() => setShowcaseSubmitStatus("idle"), 2200)
  }

  function toggleCurrentPhotoShowcaseSubmission() {
    if (isActivePhotoSubmittedToShowcase) {
      removeCurrentPhotoFromShowcase()
      return
    }

    void submitCurrentPhotoToShowcase()
  }

  function moveCurrentPhoto(direction: -1 | 1) {
    if (!activePhoto) return

    setGalleries((current) =>
      current.map((gallery) => {
        if (gallery.id !== activeGallery.id) return gallery

        const photos = [...(gallery.photos ?? [])]
        const currentIndex = photos.findIndex((photo) => photo.id === activePhoto.id)
        const nextIndex = currentIndex + direction
        if (currentIndex < 0 || nextIndex < 0 || nextIndex >= photos.length) return gallery

        const [photo] = photos.splice(currentIndex, 1)
        photos.splice(nextIndex, 0, photo)

        return { ...gallery, photos }
      }),
    )

    setActivePhotoIndex((current) => Math.max(0, Math.min(current + direction, renderablePhotos.length - 1)))
  }

  function updateImageBrightness(value: string) {
    setImageBrightness(Number(value))
  }

  function handleViewerTouchEnd(endX: number) {
    if (touchStartX === null) return

    const distance = endX - touchStartX
    setTouchStartX(null)

    if (Math.abs(distance) < 45) return
    if (distance > 0) {
      showPreviousPhoto()
    } else {
      showNextPhoto()
    }
  }

  async function uploadWatermarkImage(file: File) {
    setWatermarkUploadStatus("uploading")
    setWatermarkUploadError("")

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "png"
      const safeName = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)

      const uploadedPhoto = await uploadPhotoFromClient(
        `watermarks/${activeGallery.id}/${safeName || "watermark"}.${extension}`,
        file,
        {
          assetPurpose: "watermark",
          galleryId: activeGallery.id,
          title: "Custom watermark",
        },
      )

      updateActiveGallery({
        watermarkEnabled: true,
        watermarkImageUrl: uploadedPhoto.url,
        watermarkMode: activeGallery.watermarkMode === "text" ? "image" : activeGallery.watermarkMode ?? "image",
      })
      setWatermarkUploadStatus("uploaded")
    } catch (error) {
      setWatermarkUploadStatus("error")
      setWatermarkUploadError(error instanceof Error ? error.message : "Watermark upload failed. Try another PNG, JPG, or WebP image.")
    }
  }

  async function uploadWebsiteAboutImage(file: File) {
    setAboutImageUploadStatus("uploading")
    setAboutImageUploadError("")

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg"
      const safeName = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)

      const uploadedPhoto = await uploadPhotoFromClient(
        `website/about/${safeName || "about-photo"}.${extension}`,
        file,
        { assetPurpose: "website", galleryId: activeGallery.id, title: "Website About photo" },
      )

      setWebsiteSettings((current) => ({
        ...current,
        aboutImageUrl: uploadedPhoto.url,
      }))
      setAboutImageUploadStatus("uploaded")
    } catch (error) {
      setAboutImageUploadStatus("error")
      setAboutImageUploadError(error instanceof Error ? error.message : "Upload failed. Try another JPG, PNG, WebP, or AVIF image.")
    }
  }

  async function uploadWebsiteAboutVideo(file: File) {
    setAboutVideoUploadStatus("uploading")
    setAboutVideoUploadError("")
    setAboutVideoConversionProgress(isMovVideo(file) ? 0 : null)

    try {
      if (!isSupportedHeroVideo(file)) {
        throw new Error("Choose an MP4 or MOV video.")
      }
      if (file.size > HERO_VIDEO_MAX_BYTES) {
        throw new Error("The About video must be 200 MB or smaller.")
      }

      const uploadFile = await prepareHeroVideoForUpload(file, setAboutVideoConversionProgress)
      setAboutVideoConversionProgress(null)
      if (uploadFile.size > HERO_VIDEO_MAX_BYTES) {
        throw new Error("The converted About video is larger than 200 MB. Choose a smaller video.")
      }

      const durationSeconds = await getLocalVideoDuration(uploadFile)
      if (durationSeconds > HERO_VIDEO_MAX_SECONDS + 0.05) {
        throw new Error("The About video must be 90 seconds or shorter.")
      }

      const initializeResponse = await fetch("/api/website/hero-video", {
        body: JSON.stringify({
          fileName: uploadFile.name,
          fileSize: uploadFile.size,
          galleryId: activeGallery.id,
          placement: "about",
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const initialized = await initializeResponse.json().catch(() => ({})) as { error?: string; reference?: string; uploadUrl?: string }
      if (!initializeResponse.ok || !initialized.reference || !initialized.uploadUrl) {
        throw new Error(initialized.error || "The About video upload could not be started.")
      }

      const uploadResponse = await fetch(initialized.uploadUrl, {
        body: uploadFile,
        headers: { "Content-Type": "video/mp4" },
        method: "PUT",
      })
      if (!uploadResponse.ok) throw new Error("The About video could not be transferred to storage.")

      const completeResponse = await fetch("/api/website/hero-video", {
        body: JSON.stringify({
          fileName: uploadFile.name,
          fileSize: uploadFile.size,
          galleryId: activeGallery.id,
          placement: "about",
          reference: initialized.reference,
        }),
        headers: { "Content-Type": "application/json" },
        method: "PUT",
      })
      const completed = await completeResponse.json().catch(() => ({})) as { error?: string; url?: string }
      if (!completeResponse.ok || !completed.url) {
        throw new Error(completed.error || "The About video could not be saved.")
      }

      setWebsiteSettings((current) => ({
        ...current,
        aboutVideoUrl: completed.url ?? "",
      }))
      setAboutVideoUploadStatus("uploaded")
      restoreDashboardViewportAfterLayoutChange()
    } catch (error) {
      setAboutVideoUploadStatus("error")
      setAboutVideoUploadError(error instanceof Error ? error.message : "The About video could not be uploaded.")
    } finally {
      setAboutVideoConversionProgress(null)
    }
  }

  async function removeWebsiteAboutVideo() {
    if (!websiteSettings.aboutVideoUrl) return
    setAboutVideoUploadStatus("uploading")
    setAboutVideoUploadError("")

    try {
      const response = await fetch("/api/website/hero-video", {
        body: JSON.stringify({ placement: "about", url: websiteSettings.aboutVideoUrl }),
        headers: { "Content-Type": "application/json" },
        method: "DELETE",
      })
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(payload.error || "The About video could not be removed.")
      setWebsiteSettings((current) => ({
        ...current,
        aboutVideoUrl: "",
      }))
      setAboutVideoUploadStatus("idle")
      restoreDashboardViewportAfterLayoutChange()
    } catch (error) {
      setAboutVideoUploadStatus("error")
      setAboutVideoUploadError(error instanceof Error ? error.message : "The About video could not be removed.")
    }
  }

  async function uploadWebsiteLogo(file: File) {
    setSiteLogoUploadStatus("uploading")
    setSiteLogoUploadError("")

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "png"
      const safeName = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
      const uploadedPhoto = await uploadPhotoFromClient(
        `website/identity/${safeName || "logo"}.${extension}`,
        file,
        { assetPurpose: "website", galleryId: activeGallery.id, title: "Website logo" },
      )

      const nextSettings = {
        ...websiteSettings,
        siteLogoUrl: uploadedPhoto.url,
        showSiteIdentity: true,
      }
      setWebsiteSettings(nextSettings)
      await saveWebsiteDraft(nextSettings, { requireRemote: true })
      setSiteLogoUploadStatus("uploaded")
    } catch (error) {
      setSiteLogoUploadStatus("error")
      setSiteLogoUploadError(error instanceof Error ? error.message : "Logo upload failed. Try another JPG, PNG, WebP, or AVIF image.")
    }
  }

  async function uploadWebsiteBackgroundImage(file: File) {
    setSiteBackgroundImageUploadStatus("uploading")
    setSiteBackgroundImageUploadError("")

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg"
      const safeName = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
      const uploadedPhoto = await uploadPhotoFromClient(
        `website/background/${safeName || "site-background"}.${extension}`,
        file,
        { assetPurpose: "website", galleryId: activeGallery.id, title: "Website background image" },
      )

      setWebsiteSettings((current) => ({
        ...current,
        siteBackgroundImageLibrary: normalizeWebsiteBackgroundImageLibrary(
          current.siteBackgroundImageLibrary,
          uploadedPhoto.url,
        ),
        siteBackgroundImageUrl: uploadedPhoto.url,
      }))
      setSiteBackgroundImageUploadStatus("uploaded")
    } catch (error) {
      setSiteBackgroundImageUploadStatus("error")
      setSiteBackgroundImageUploadError(error instanceof Error ? error.message : "Background upload failed. Try another JPG, PNG, WebP, or AVIF image.")
    }
  }

  async function uploadWebsiteGearProductImage(file: File) {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg"
    const safeName = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80)
    const uploadedPhoto = await uploadPhotoFromClient(
      `website/gear/${Date.now()}-${safeName || "product-photo"}.${extension}`,
      file,
      { assetPurpose: "website", galleryId: activeGallery.id, title: "Website gear photo" },
    )

    return uploadedPhoto.url
  }

  async function uploadWebsiteGearImage(categoryId: string, itemId: string, file: File) {
    const imageUrl = await uploadWebsiteGearProductImage(file)

    setWebsiteSettings((current) => ({
      ...current,
      gearCategories: current.gearCategories.map((category) => (
        category.id === categoryId
          ? {
              ...category,
              items: category.items.map((item) => item.id === itemId ? { ...item, imageUrl } : item),
            }
          : category
      )),
    }))
  }

  async function uploadWebsiteHeroImage(file: File) {
    setHeroImageUploadStatus("uploading")

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg"
      const safeName = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)

      const uploadedPhoto = await uploadPhotoFromClient(
        `website/hero/${safeName || "hero-image"}.${extension}`,
        file,
        { assetPurpose: "website", galleryId: activeGallery.id, title: "Website hero image" },
      )

      setWebsiteSettings((current) => ({
        ...current,
        heroImageMode: "upload",
        heroImageUrl: uploadedPhoto.url,
      }))
      setHeroImageUploadStatus("uploaded")
    } catch {
      setHeroImageUploadStatus("error")
    }
  }

  async function uploadWebsiteHeroVideo(file: File) {
    setHeroVideoUploadStatus("uploading")
    setHeroVideoUploadError("")
    setHeroVideoConversionProgress(isMovVideo(file) ? 0 : null)

    try {
      if (!isSupportedHeroVideo(file)) {
        throw new Error("Choose an MP4 or MOV video.")
      }
      if (file.size > HERO_VIDEO_MAX_BYTES) {
        throw new Error("The Hero video must be 200 MB or smaller.")
      }

      const uploadFile = await prepareHeroVideoForUpload(file, setHeroVideoConversionProgress)
      setHeroVideoConversionProgress(null)
      if (uploadFile.size > HERO_VIDEO_MAX_BYTES) {
        throw new Error("The converted Hero video is larger than 200 MB. Choose a smaller video.")
      }

      const durationSeconds = await getLocalVideoDuration(uploadFile)
      if (durationSeconds > HERO_VIDEO_MAX_SECONDS + 0.05) {
        throw new Error("The Hero video must be 90 seconds or shorter.")
      }

      const initializeResponse = await fetch("/api/website/hero-video", {
        body: JSON.stringify({ fileName: uploadFile.name, fileSize: uploadFile.size, galleryId: activeGallery.id }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const initialized = await initializeResponse.json().catch(() => ({})) as { error?: string; reference?: string; uploadUrl?: string }
      if (!initializeResponse.ok || !initialized.reference || !initialized.uploadUrl) {
        throw new Error(initialized.error || "The Hero video upload could not be started.")
      }

      const uploadResponse = await fetch(initialized.uploadUrl, {
        body: uploadFile,
        headers: { "Content-Type": "video/mp4" },
        method: "PUT",
      })
      if (!uploadResponse.ok) throw new Error("The Hero video could not be transferred to storage.")

      const completeResponse = await fetch("/api/website/hero-video", {
        body: JSON.stringify({
          fileName: uploadFile.name,
          fileSize: uploadFile.size,
          galleryId: activeGallery.id,
          reference: initialized.reference,
        }),
        headers: { "Content-Type": "application/json" },
        method: "PUT",
      })
      const completed = await completeResponse.json().catch(() => ({})) as { error?: string; url?: string }
      if (!completeResponse.ok || !completed.url) {
        throw new Error(completed.error || "The Hero video could not be saved.")
      }

      setWebsiteSettings((current) => ({
        ...current,
        heroImageMode: "video",
        heroVideoPosterUrl: "",
        heroVideoUrl: completed.url ?? "",
      }))
      setHeroVideoUploadStatus("uploaded")
      restoreDashboardViewportAfterLayoutChange()
    } catch (error) {
      setHeroVideoUploadStatus("error")
      setHeroVideoUploadError(error instanceof Error ? error.message : "The Hero video could not be uploaded.")
    } finally {
      setHeroVideoConversionProgress(null)
    }
  }

  async function removeWebsiteHeroVideo() {
    if (!websiteSettings.heroVideoUrl) return
    setHeroVideoUploadStatus("uploading")
    setHeroVideoUploadError("")

    try {
      const response = await fetch("/api/website/hero-video", {
        body: JSON.stringify({ url: websiteSettings.heroVideoUrl }),
        headers: { "Content-Type": "application/json" },
        method: "DELETE",
      })
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(payload.error || "The Hero video could not be removed.")
      setWebsiteSettings((current) => ({
        ...current,
        heroImageMode: "featured",
        heroVideoPosterUrl: "",
        heroVideoUrl: "",
      }))
      setHeroVideoUploadStatus("idle")
      restoreDashboardViewportAfterLayoutChange()
    } catch (error) {
      setHeroVideoUploadStatus("error")
      setHeroVideoUploadError(error instanceof Error ? error.message : "The Hero video could not be removed.")
    }
  }

  const loadSmugMugConnection = useCallback(async () => {
    setSmugMugStatus("loading")
    try {
      const response = await fetch("/api/import/smugmug", { cache: "no-store" })
      const payload = await response.json() as SmugMugConnectionPayload
      if (!response.ok) throw new Error(payload.error || "SmugMug could not be loaded.")
      setSmugMugConnection(payload)
      setSelectedSmugMugAlbums((current) => current.filter((uri) => payload.albums.some((album) => album.uri === uri)))
      setSmugMugStatus("ready")
    } catch (error) {
      setSmugMugProgress(error instanceof Error ? error.message : "SmugMug could not be loaded.")
      setSmugMugStatus("error")
    }
  }, [])

  useEffect(() => {
    if (activePanel !== "settings" || settingsTab !== "imports" || importWorkspaceTab !== "smugmug") return
    void loadSmugMugConnection()
  }, [activePanel, importWorkspaceTab, loadSmugMugConnection, settingsTab])

  async function disconnectSmugMug() {
    if (!window.confirm("Disconnect this SmugMug account? Existing imported portfolios and photographs will remain in PhotoView.io.")) return
    setSmugMugStatus("loading")
    const response = await fetch("/api/import/smugmug", { method: "DELETE" })
    if (!response.ok) {
      setSmugMugStatus("error")
      setSmugMugProgress("SmugMug could not be disconnected.")
      return
    }
    setSmugMugConnection((current) => ({ albums: [], configured: current?.configured ?? false, connected: false }))
    setSelectedSmugMugAlbums([])
    setSmugMugProgress("")
    setSmugMugStatus("ready")
  }

  async function refreshPortfolioGalleriesAfterImport() {
    const response = await fetch("/api/portfolio/galleries", { cache: "no-store", credentials: "same-origin" })
    const payload = await response.json() as { galleries?: Gallery[] }
    if (!response.ok || !payload.galleries) throw new Error("Imported portfolios could not be refreshed.")
    const nextGalleries = payload.galleries.map((gallery) => ({ ...gallery, workspaceSlug: gallery.workspaceSlug || workspaceSlug || undefined }))
    lastPersistedGalleriesRef.current = JSON.stringify(nextGalleries)
    setGalleries(nextGalleries)
    if (nextGalleries[0]) setActiveGalleryId((current) => nextGalleries.some((gallery) => gallery.id === current) ? current : nextGalleries[0].id)
  }

  async function importSelectedSmugMugAlbums() {
    if (selectedSmugMugAlbums.length === 0 || smugMugStatus === "importing") return
    setSmugMugStatus("importing")
    setSyncStatus("syncing")
    setSmugMugProgress("Preparing the selected SmugMug galleries...")
    try {
      for (let albumIndex = 0; albumIndex < selectedSmugMugAlbums.length; albumIndex += 1) {
        const albumUri = selectedSmugMugAlbums[albumIndex]
        const album = smugMugConnection?.albums.find((item) => item.uri === albumUri)
        let remaining = 1
        let previousRemaining = Number.POSITIVE_INFINITY
        while (remaining > 0) {
          const response = await fetch("/api/import/smugmug", {
            body: JSON.stringify({ albumUri }),
            headers: { "Content-Type": "application/json" },
            method: "POST",
          })
          const payload = await response.json() as { error?: string; failed?: number; imported?: number; importedTotal?: number; remaining?: number; total?: number }
          if (!response.ok) throw new Error(payload.error || `“${album?.name || "SmugMug gallery"}” could not be imported.`)
          remaining = payload.remaining ?? 0
          setSmugMugProgress(`Gallery ${albumIndex + 1} of ${selectedSmugMugAlbums.length}: ${album?.name || "SmugMug"} — ${(payload.importedTotal ?? 0).toLocaleString()} of ${(payload.total ?? 0).toLocaleString()} photographs imported.`)
          if ((payload.imported ?? 0) === 0 || remaining >= previousRemaining) {
            if ((payload.failed ?? 0) > 0) throw new Error(`Some photographs in “${album?.name || "SmugMug gallery"}” could not be imported. The successful photographs were kept.`)
            break
          }
          previousRemaining = remaining
        }
      }
      await refreshPortfolioGalleriesAfterImport()
      setLastSyncedAt(new Date().toISOString())
      setSyncStatus("synced")
      setSmugMugStatus("ready")
      setSmugMugProgress(`${selectedSmugMugAlbums.length} SmugMug ${selectedSmugMugAlbums.length === 1 ? "gallery" : "galleries"} imported. The new PhotoView.io portfolios are private drafts until you choose to publish them.`)
    } catch (error) {
      await refreshPortfolioGalleriesAfterImport().catch(() => undefined)
      setSyncStatus("error")
      setSmugMugStatus("error")
      setSmugMugProgress(error instanceof Error ? error.message : "SmugMug import failed.")
    }
  }

  return (
    <main
      className={`min-h-screen ${pageClass}`}
      data-dashboard-panel={activePanel}
      data-portfolio-menu-open={areGalleriesOpen || arePortfolioGroupsOpen ? "true" : "false"}
    >
      <div
        className={`grid min-h-screen ${activePanel === "website" ? "lg:grid-cols-1" : "lg:grid-cols-[var(--dashboard-sidebar-width)_minmax(0,1fr)]"}`}
        style={{ "--dashboard-sidebar-width": `${dashboardSidebarWidth}px` } as CSSProperties}
      >
        <aside className={`relative border-b border-[#ded8cc] bg-[#151714] px-5 py-5 text-white lg:sticky lg:top-0 lg:h-screen lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r ${activePanel === "website" ? "hidden" : ""}`}>
          <div className="flex items-center justify-between lg:block">
            <Link
              aria-label="Go to PhotoView dashboard"
              className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8a84f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151714]"
              href="/dashboard"
              onClick={() => {
                setActivePanel("photos")
                setIsMobileNavigationOpen(false)
              }}
            >
              <div className="flex size-10 items-center justify-center rounded-md bg-[#d8a84f] text-[#161713]">
                <Camera className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">PhotoView.io</p>
                <p className="max-w-[145px] truncate text-xs text-white/55" title={subscriberName}>{subscriberName}</p>
                <p className="max-w-[145px] truncate text-[11px] text-white/45" title={subscriberEmail}>{subscriberEmail}</p>
              </div>
            </Link>
            <button
              aria-expanded={isMobileNavigationOpen}
              aria-label={isMobileNavigationOpen ? "Close dashboard navigation" : "Open dashboard navigation"}
              className="flex size-11 items-center justify-center rounded-md border border-white/15 text-white/80 lg:hidden"
              onClick={() => setIsMobileNavigationOpen((current) => !current)}
              type="button"
            >
              {isMobileNavigationOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>

          <div className={`${isMobileNavigationOpen ? "block" : "hidden"} lg:block`}>
          <nav className="mt-7 space-y-2">
            <button
              aria-label="Open or close Gallery organization"
              className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-white/68 hover:bg-white/10 hover:text-white"
              onClick={() => setArePortfolioGroupsOpen((current) => !current)}
              title="Create, switch, or remove empty Galleries; this does not change portfolio contents"
              type="button"
            >
              <Folder className="size-4" />
              <span className="flex-1 text-left">Galleries</span>
              <ChevronRight className={`size-4 transition ${arePortfolioGroupsOpen ? "rotate-90" : ""}`} />
            </button>

            {arePortfolioGroupsOpen && (
              <div className="max-h-[38vh] space-y-3 overflow-y-auto rounded-md border border-white/10 bg-black/10 p-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">Current gallery</p>
                  <div className="mt-1.5 rounded-md border border-white/15 bg-white/[0.07] p-2.5">
                    <p className="break-words text-sm font-semibold leading-5 text-white">{currentPortfolioGroupDisplayName}</p>
                    <p className="mt-2 text-[11px] text-white/45">
                      {currentPortfolioGroupCount} portfolio{currentPortfolioGroupCount === 1 ? "" : "s"}
                    </p>
                    {currentPortfolioGroup && currentPortfolioGroupCount === 0 && (
                      <button
                        className="mt-3 min-h-9 rounded px-1 text-[11px] font-medium text-white/45 hover:bg-white/10 hover:text-red-200 disabled:opacity-40"
                        disabled={portfolioGroupDeleteStatus === "deleting"}
                        onClick={() => void deletePortfolioGroup(currentPortfolioGroup)}
                        title="Delete this empty Gallery; Galleries containing portfolios cannot be deleted"
                        type="button"
                      >
                        Delete empty gallery
                      </button>
                    )}
                  </div>
                </div>
                <button
                  className="flex min-h-11 w-full items-center gap-2 rounded bg-[#d8a84f] px-2.5 py-2.5 text-left text-[11px] font-semibold text-[#151714] hover:bg-[#e5b85f]"
                  onClick={openNewPortfolioGroup}
                  type="button"
                >
                  <Plus className="size-3.5" />
                  <span className="whitespace-nowrap">Add new gallery</span>
                </button>
                {portfolioGroupChoices.length > 1 && (
                  <div>
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">Switch gallery</p>
                    <div className="space-y-1">
                      {portfolioGroupChoices.filter((choice) => choice.name !== currentPortfolioGroupName).map((choice) => (
                      <button
                        className="flex min-h-11 w-full items-center justify-between gap-2 rounded px-2 py-2 text-left text-xs text-white/65 hover:bg-white/10 hover:text-white"
                        key={choice.name}
                        onClick={() => {
                          setSelectedPortfolioGroupName(choice.name)
                          setPortfolioDashboardScope("gallery")
                          setAreGalleriesOpen(true)
                        }}
                        type="button"
                      >
                        <span className="min-w-0 truncate">{choice.displayName}</span>
                        <span className="text-[11px] opacity-70">
                          {choice.name === "Unfiled portfolios"
                            ? unfiledPortfolioCount
                            : groupedPortfolios.find(([groupName]) => groupName === choice.name)?.[1].length ?? 0}
                        </span>
                      </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm ${
                activePanel === "photos"
                  ? "bg-white text-[#171814]"
                  : "text-white/68 hover:bg-white/10 hover:text-white"
              }`}
              onClick={() => {
                setActivePanel("photos")
                setIsMobileNavigationOpen(false)
              }}
              type="button"
            >
              <BarChart3 className="size-4" />
              <span>Dashboard</span>
            </button>

            <button
              aria-current={activePanel === "library" ? "page" : undefined}
              className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm ${
                activePanel === "library"
                  ? "bg-white text-[#171814]"
                  : "text-white/68 hover:bg-white/10 hover:text-white"
              }`}
              disabled={panelNavigationTarget === "library"}
              onClick={() => activateDashboardNavigationControl("library")}
              type="button"
            >
              {panelNavigationTarget === "library" ? <Loader2 className="size-4 animate-spin" /> : <Images className="size-4" />}
              <span>{panelNavigationTarget === "library" ? "Opening Library…" : "Library"}</span>
            </button>

            <div data-testid="dashboard-website-selector">
              <div className={`flex min-h-10 w-full items-stretch rounded-md ${
                activePanel === "website"
                  ? "bg-white text-[#171814]"
                  : "text-white/68 hover:bg-white/10 hover:text-white"
              }`}>
                <button
                  aria-current={activePanel === "website" ? "page" : undefined}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-l-md px-3 py-2 text-sm disabled:cursor-wait"
                  disabled={panelNavigationTarget === "website"}
                  onClick={() => activateDashboardNavigationControl("website-primary")}
                  type="button"
                >
                  {panelNavigationTarget === "website" ? <Loader2 className="size-4 shrink-0 animate-spin" /> : <Globe2 className="size-4 shrink-0" />}
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block">{panelNavigationTarget === "website" ? "Opening website…" : "My Website"}</span>
                    <span className="block truncate text-[10px] opacity-60">{activeWebsiteName}</span>
                  </span>
                </button>
                <button
                  aria-controls="dashboard-website-options"
                  aria-expanded={areWebsitesOpen}
                  aria-label="Choose or manage a website"
                  className="grid w-10 shrink-0 place-items-center rounded-r-md border-l border-current/15 hover:bg-black/10"
                  onClick={() => activateDashboardNavigationControl("website-chooser")}
                  type="button"
                >
                  <ChevronRight className={`size-4 shrink-0 transition ${areWebsitesOpen ? "rotate-90" : ""}`} />
                </button>
              </div>

              {areWebsitesOpen && (
                <div className="mt-1 space-y-1 rounded-md border border-white/10 bg-black/10 p-1" id="dashboard-website-options">
                  {websiteChoicesStatus === "loading" && websiteChoices.length === 0 ? (
                    <p className="flex items-center gap-2 px-2 py-2 text-xs text-white/55"><Loader2 className="size-3.5 animate-spin" />Loading websites…</p>
                  ) : websiteChoicesStatus === "error" && websiteChoices.length === 0 ? (
                    <button className="w-full rounded px-2 py-2 text-left text-xs text-[#f7dd9a] hover:bg-white/10" onClick={() => void loadWebsiteChoices()} type="button">Could not load websites. Try again.</button>
                  ) : (
                    websiteChoices.map((website) => {
                      const isSelected = activeWebsiteId ? website.id === activeWebsiteId : website.isPrimary
                      return (
                        <button
                          aria-current={isSelected ? "page" : undefined}
                          className={`flex min-h-11 w-full items-center justify-between gap-2 rounded px-2 py-2 text-left text-xs ${
                            isSelected ? "bg-[#d8a84f] text-[#151714]" : "text-white/70 hover:bg-white/10 hover:text-white"
                          }`}
                          key={website.id}
                          onClick={() => selectWebsiteToEdit(website.id)}
                          type="button"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{website.name}</span>
                            <span className="block text-[10px] opacity-70">{website.status === "ACTIVE" ? "Live website" : "Draft website"}{website.isPrimary ? " · Primary" : ""}</span>
                          </span>
                          {isSelected && <Check className="size-3.5 shrink-0" />}
                        </button>
                      )
                    })
                  )}
                  <button
                    className="flex min-h-10 w-full items-center gap-2 rounded border-t border-white/10 px-2 py-2 text-left text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
                    onClick={() => {
                      setActivePanel("settings")
                      setSettingsTab("websites")
                      setAreWebsitesOpen(false)
                      setIsMobileNavigationOpen(false)
                    }}
                    type="button"
                  >
                    <Settings2 className="size-3.5" /> Manage websites
                  </button>
                </div>
              )}
            </div>

            <button
              className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm ${
                activePanel === "photos"
                  ? "bg-white/12 text-white"
                  : "text-white/68 hover:bg-white/10 hover:text-white"
              }`}
              onClick={() => {
                setActivePanel("photos")
                setAreGalleriesOpen((current) => !current)
              }}
              type="button"
            >
              <Folder className="size-4" />
              <span className="min-w-0 flex-1 text-left">
                <span className="block">Portfolios</span>
                {selectedPortfolioGroupName && <span className="block truncate text-[10px] opacity-60">{selectedPortfolioGroupName}</span>}
              </span>
              <ChevronRight className={`size-4 transition ${areGalleriesOpen ? "rotate-90" : ""}`} />
            </button>

            {areGalleriesOpen && (
              <div className="max-h-[42vh] space-y-1 overflow-y-auto rounded-md border border-white/10 bg-black/10 p-1">
                <button
                  className="mb-1 flex w-full items-center gap-2 rounded bg-[#d8a84f] px-2 py-2 text-left text-xs font-semibold text-[#151714] hover:bg-[#e5b85f]"
                  onClick={() => {
                    setActivePanel("photos")
                    setShowNewGallery(true)
                  }}
                  type="button"
                >
                  <ImagePlus className="size-3.5" />
                  <span className="min-w-0 flex-1 truncate">Add new portfolio</span>
                </button>
                {groupedPortfolios
                  .filter(([galleryName]) => selectedPortfolioGroupName === null || galleryName === selectedPortfolioGroupName)
                  .map(([galleryName, portfolios]) => (
                  <div className="pt-1" key={galleryName}>
                    <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                      {galleryName}
                    </p>
                    {portfolios.map((portfolio) => (
                      <button
                        className={`flex w-full items-center justify-between gap-2 rounded px-2 py-2 text-left text-xs ${
                          portfolio.id === activeGallery.id
                            ? "bg-[#d8a84f] text-[#151714]"
                            : "text-white/65 hover:bg-white/10 hover:text-white"
                        }`}
                        key={portfolio.id}
                        onClick={() => openGallery(portfolio.id)}
                        type="button"
                      >
                        <span className="min-w-0 truncate">{portfolio.name}</span>
                        <span className="shrink-0 text-[11px] opacity-70">{portfolio.images}</span>
                      </button>
                    ))}
                  </div>
                ))}
                {selectedPortfolioGroupName && !groupedPortfolios.some(([galleryName]) => galleryName === selectedPortfolioGroupName) && (
                  <p className="px-2 py-3 text-xs leading-5 text-white/45">This gallery is empty. Use Add new portfolio and select this gallery.</p>
                )}
              </div>
            )}

            <button
              className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm ${
                activePanel === "settings" && settingsTab === "mobile"
                  ? "bg-white text-[#171814]"
                  : "text-white/68 hover:bg-white/10 hover:text-white"
              }`}
              onClick={() => {
                setActivePanel("settings")
                setSettingsTab("mobile")
                setIsMobileNavigationOpen(false)
              }}
              type="button"
            >
              <Smartphone className="size-4" />
              <span>Mobile Access</span>
            </button>

            <button
              className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm ${
                activePanel === "settings" && settingsTab !== "mobile"
                  ? "bg-white text-[#171814]"
                  : "text-white/68 hover:bg-white/10 hover:text-white"
              }`}
              onClick={() => {
                setActivePanel("settings")
                if (settingsTab === "mobile") setSettingsTab("setup")
                setIsMobileNavigationOpen(false)
              }}
              type="button"
            >
              <Settings2 className="size-4" />
              <span>Settings</span>
            </button>

            <LogoutButton
              className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-white/68 hover:bg-white/10 hover:text-white"
              label="Logout"
            />
          </nav>

          <div className="mt-7 rounded-md border border-white/10 bg-white/[0.06] p-4">
            <p className="text-xs font-medium uppercase text-white/45">Storage</p>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-2xl font-semibold">{formatBytes(storageBytes)}</span>
              <Cloud className="size-5 text-[#d8a84f]" />
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#d8a84f]"
                style={{ width: `${storagePercent}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-white/55">
              {storagePhotoCount.toLocaleString()} originals plus display files
            </p>
          </div>
          <div
            aria-label="Resize dashboard navigation"
            aria-orientation="vertical"
            aria-valuemax={MAX_DASHBOARD_SIDEBAR_WIDTH}
            aria-valuemin={MIN_DASHBOARD_SIDEBAR_WIDTH}
            aria-valuenow={dashboardSidebarWidth}
            className="absolute inset-y-0 right-0 z-20 hidden w-2 cursor-col-resize touch-none items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#d8a84f] lg:flex"
            onKeyDown={handleDashboardSidebarResizeKey}
            onPointerDown={beginDashboardSidebarResize}
            role="separator"
            tabIndex={0}
            title="Drag to resize the navigation column"
          >
            <span aria-hidden="true" className="h-14 w-px rounded-full bg-white/30 transition-colors hover:bg-[#d8a84f]" />
          </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col">
          {activePanel !== "website" && (
            <header
              className={`flex min-w-0 flex-wrap items-center gap-3 overflow-hidden border-b px-5 py-2.5 backdrop-blur sm:flex-nowrap lg:px-7 ${headerClass}`}
              data-testid="dashboard-header-toolbar"
            >
              <div className="flex min-w-0 w-full flex-1 items-center gap-3 sm:w-auto">
                <h1 className="min-w-0 truncate text-lg font-semibold md:text-xl">
                {activePanel === "settings"
                  ? activeSettingsTab.label.endsWith("Settings") ? activeSettingsTab.label : `${activeSettingsTab.label} settings`
                  : activePanel === "library"
                    ? "Library"
                    : activeGallery.name}
                </h1>
                {activePanel === "settings" && (
                  <label className={`hidden min-w-0 items-center gap-2 text-xs font-medium md:flex ${mutedTextClass}`}>
                    <span className="shrink-0">Portfolio</span>
                    <select
                      aria-label="Portfolio being edited in settings"
                      className={`h-9 min-w-0 max-w-56 rounded-md border px-2 text-sm font-medium outline-none ${fieldClass}`}
                      onChange={(event) => setActiveGalleryId(event.target.value)}
                      value={activeGallery.id}
                    >
                      {galleries.map((gallery) => (
                        <option key={gallery.id} value={gallery.id}>{gallery.name}</option>
                      ))}
                    </select>
                  </label>
                )}
                <div className={`hidden min-w-0 border-l pl-3 sm:block ${isDark ? "border-white/15" : "border-[#ded8cc]"}`}>
                  <p className={`truncate text-xs ${mutedTextClass}`}>
                    {syncStatus === "syncing"
                      ? "Syncing SmugMug..."
                      : lastSyncedAt
                        ? `Synced ${new Date(lastSyncedAt).toLocaleTimeString([], {
                            hour: "numeric",
                            minute: "2-digit",
                          })}`
                      : activePanel === "settings"
                        ? "Settings"
                        : activePanel === "library"
                          ? `${libraryItems.length.toLocaleString()} photos across ${galleries.length.toLocaleString()} portfolios`
                          : `${activeGallery.images.toLocaleString()} photos`}
                  </p>
                  <p className={`truncate text-[11px] ${mutedTextClass}`}>
                    {isRemotePortfolioEnabled
                      ? portfolioSaveStatus === "saving"
                        ? "Saving subscriber portfolio..."
                        : portfolioSaveStatus === "error"
                          ? "Database save needs attention"
                          : "Saved to subscriber workspace"
                      : "Local browser portfolio fallback"}
                  </p>
                </div>
                <TestimonialBell isDark={isDark} subscriberEmail={subscriberEmail} subscriberName={subscriberName} />
              </div>
              <div className="flex w-full shrink-0 items-center gap-2 overflow-x-auto pb-0.5 sm:ml-auto sm:w-auto sm:overflow-visible sm:pb-0">
                <button
                  aria-label={`Turn sectional highlighting ${websiteEditHintsEnabled ? "off" : "on"}`}
                  aria-pressed={websiteEditHintsEnabled}
                  className={`flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-xs font-semibold ${
                    websiteEditHintsEnabled
                      ? "border-[#d8a84f] bg-[#fff8e8] text-[#735223]"
                      : isDark
                        ? "border-white/15 bg-white/[0.04]"
                        : "border-[#d4cdc0] bg-white"
                  }`}
                  onClick={() => {
                    const nextValue = !websiteEditHintsEnabled
                    setWebsiteEditHintsEnabled(nextValue)
                    setWebsiteCanvasHint(null)
                    window.localStorage.setItem(WEBSITE_EDIT_HINTS_STORAGE_KEY, String(nextValue))
                  }}
                  title={`${websiteEditHintsEnabled ? "Hide" : "Show"} sectional highlighting and contextual help for this page`}
                  type="button"
                >
                  <MousePointer2 className="size-4" />
                  <span className="hidden xl:inline">Highlights: {websiteEditHintsEnabled ? "On" : "Off"}</span>
                  <span
                    aria-hidden="true"
                    className={`relative h-5 w-9 shrink-0 overflow-hidden rounded-full transition-colors ${websiteEditHintsEnabled ? "bg-[#c58b25]" : isDark ? "bg-white/20" : "bg-[#c9c4ba]"}`}
                  >
                    <span className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform ${websiteEditHintsEnabled ? "translate-x-4" : "translate-x-0"}`} />
                  </span>
                </button>
                <AskAiHelp
                  buttonClassName={`flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium max-lg:w-10 max-lg:justify-center max-lg:gap-0 max-lg:px-0 max-lg:text-[0px] ${
                    isDark ? "border-[#d8a84f]/35 bg-[#d8a84f]/15 text-[#f7dd9a]" : "border-[#d8a84f] bg-[#fff8e8] text-[#735223]"
                  }`}
                  helpContext={activePanel === "settings"
                    ? `${activeSettingsTab.label} settings`
                    : activePanel === "library"
                      ? "Photo Library"
                      : `Portfolio dashboard for ${activeGallery.name}`}
                  suggestedQuestions={dashboardAiQuestions}
                />
                <button
                  aria-label="Watch the PhotoView welcome video"
                  className={`flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium max-lg:w-10 max-lg:justify-center max-lg:gap-0 max-lg:px-0 max-lg:text-[0px] ${
                    isDark ? "border-[#d8a84f]/35 bg-[#d8a84f]/15 text-[#f7dd9a]" : "border-[#d8a84f] bg-[#fff8e8] text-[#735223]"
                  }`}
                  onClick={() => {
                    setWelcomeTourError("")
                    setWelcomeTourOpen(true)
                  }}
                  title="Watch the PhotoView welcome video"
                  type="button"
                >
                  <Play className="size-4" />
                  Welcome Video
                </button>
                <button
                  aria-label="Take a Tour"
                  className={`flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium max-lg:w-10 max-lg:justify-center max-lg:gap-0 max-lg:px-0 max-lg:text-[0px] ${
                    isDark ? "border-[#d8a84f]/35 bg-[#d8a84f]/15 text-[#f7dd9a]" : "border-[#d8a84f] bg-[#fff8e8] text-[#735223]"
                  }`}
                  onClick={() => openTours()}
                  title="Take a guided tour, including Start Here for new subscribers"
                  type="button"
                >
                  <Sparkles className="size-4" />
                  Take a Tour
                </button>
                <ClientReviewNotifications />
                <ReleaseNotifications isDark={isDark} />
                <button
                  aria-label={isDark ? "Use light theme" : "Use dark theme"}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border px-0 text-sm font-medium ${
                    isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d4cdc0] bg-white"
                  }`}
                  onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
                  title={isDark ? "Light theme" : "Dark theme"}
                  type="button"
                >
                  {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                  <span className="sr-only">{isDark ? "Light" : "Dark"}</span>
                </button>
              </div>
            </header>
          )}

          {activePanel !== "website" && activePanel !== "settings" && websiteEditHintsEnabled ? (
            <div className={`border-b px-5 py-2.5 text-sm leading-5 lg:px-7 ${isDark ? "border-white/10 bg-[#172019] text-white/70" : "border-[#ded8cc] bg-[#fffaf0] text-[#6f685d]"}`} data-testid="dashboard-contextual-hint">
              <strong className={isDark ? "text-[#f0c66f]" : "text-[#735223]"}>Helpful hint:</strong> {dashboardHint}
            </div>
          ) : null}

          {readOnlyReason && (
            <div className="border-b border-[#d8a84f]/35 bg-[#fff6df] px-5 py-3 text-sm text-[#5f4721] lg:px-7">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p><strong>Read-only account.</strong> {readOnlyReason}</p>
                <Link className="shrink-0 font-semibold underline underline-offset-4" href="/account">
                  Review billing
                </Link>
              </div>
            </div>
          )}

          {serviceNotice ? (
            <div className="border-b border-amber-300 bg-amber-50 px-5 py-3 text-sm text-amber-950 lg:px-7" role="status">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 size-4 shrink-0" />
                <p><strong>Service notice.</strong> {serviceNotice}</p>
              </div>
            </div>
          ) : null}

          {activePanel === "settings" && (
            <nav
              aria-label="Portfolio settings sections"
              className={`border-b px-5 lg:px-7 ${headerClass}`}
            >
              <div className="flex min-w-0 overflow-x-auto" role="tablist">
                {settingsTabs.map((tab) => {
                  const isSelected = settingsTab === tab.id

                  return (
                    <button
                      aria-selected={isSelected}
                      className={`relative flex h-14 shrink-0 items-center px-4 text-sm font-semibold transition ${
                        isSelected
                          ? isDark
                            ? "text-white"
                            : "text-[#1e211d]"
                          : isDark
                            ? "text-white/55 hover:text-white"
                            : "text-[#777064] hover:text-[#1e211d]"
                      }`}
                      key={tab.id}
                      onClick={() => setSettingsTab(tab.id)}
                      role="tab"
                      title={`${tab.label}: ${tab.description}`}
                      type="button"
                    >
                      {tab.label}
                      <span
                        className={`absolute inset-x-4 bottom-0 h-0.5 rounded-full transition ${
                          isSelected ? "bg-[#d8a84f]" : "bg-transparent"
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            </nav>
          )}

          {activePanel === "settings" && settingsTab === "imports" && (
            <nav
              aria-label="Import systems"
              className={`border-b px-5 py-2 lg:px-7 ${headerClass}`}
              data-testid="import-system-tabs"
            >
              <div className="flex gap-2 overflow-x-auto" role="tablist">
                {([
                  ["lightroom", Images, "Lightroom"],
                  ["bridge", Code2, "Adobe Bridge"],
                  ["phone", Smartphone, "Phone"],
                  ["smart-folders", Folder, "Smart Folders"],
                  ["smugmug", Cloud, "SmugMug Import"],
                  ["photo-upload", Upload, "Photo & Video"],
                ] as const).map(([tabId, TabIcon, label]) => {
                  const isSelected = importWorkspaceTab === tabId
                  return (
                    <button
                      aria-controls={`import-panel-${tabId}`}
                      aria-selected={isSelected}
                      className={`flex min-h-12 min-w-[9.5rem] flex-1 shrink-0 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition xl:min-w-0 ${
                        isSelected
                          ? "border-[#d8a84f] bg-[#fff5d8] text-[#3f2e13] shadow-sm"
                          : isDark
                            ? "border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                            : "border-[#e5ded2] bg-white text-[#625d54] hover:border-[#d8a84f]/70 hover:text-[#1e211d]"
                      }`}
                      id={`import-tab-${tabId}`}
                      key={tabId}
                      onClick={() => setImportWorkspaceTab(tabId)}
                      role="tab"
                      type="button"
                    >
                      <TabIcon className="size-4" />
                      {label}
                    </button>
                  )
                })}
              </div>
            </nav>
          )}

          {activePanel === "settings" && websiteEditHintsEnabled && (
            <section
              aria-label={`${activeSettingsTab.label}${activeSettingsTab.label.endsWith("Settings") ? "" : " settings"} help`}
              className={`border-b px-5 py-3 lg:px-7 ${isDark ? "border-white/10 bg-[#172019]" : "border-[#ded8cc] bg-[#fffaf0]"}`}
              data-testid="settings-help-tools"
            >
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${isDark ? "text-[#f0c66f]" : "text-[#9b6d22]"}`}>
                    Help for {activeSettingsTab.label}
                  </p>
                  <p className={`mt-1 max-w-4xl text-sm leading-5 ${mutedTextClass}`}>
                    {activeSettingsTab.help}
                  </p>
                </div>
              </div>
            </section>
          )}

          <div className={activePanel === "website" ? "px-2 py-3 sm:px-3 lg:px-4" : "px-5 py-5 lg:px-7"}>
            {activePanel === "website" ? (
              <section className="space-y-3">
                <WebsiteBuilderToolbar
                  fieldClass={fieldClass}
                  hasUnsavedChanges={hasUnsavedWebsiteChanges}
                  hasUnpublishedChanges={websiteHasUnpublishedChanges}
                  isDark={isDark}
                  mutedTextClass={mutedTextClass}
                  onBack={() => setActivePanel("photos")}
                  onOpenAddress={() => {
                    setWebsiteAddressDraft(websiteSettings.subdomain)
                    setWebsiteAddressError("")
                    setWebsiteAddressStatus("idle")
                    setWebsitePublishOpen(true)
                  }}
                  onOpenTour={() => openTours()}
                  onPreview={() => void openWebsitePreview()}
                  onSave={() => void saveWebsiteDraft()}
                  onSelectPage={selectWebsiteBuilderPage}
                  onSetPreviewDevice={setWebsitePreviewDevice}
                  onToggleEditHints={() => {
                    const nextValue = !websiteEditHintsEnabled
                    setWebsiteEditHintsEnabled(nextValue)
                    setWebsiteCanvasHint(null)
                    window.localStorage.setItem(WEBSITE_EDIT_HINTS_STORAGE_KEY, String(nextValue))
                  }}
                  onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
                  page={websiteBuilderPage}
                  pageOptions={websitePageOptions}
                  previewStatus={websitePreviewStatus}
                  previewDevice={websitePreviewDevice}
                  publishedAt={websitePublishedAt}
                  saveStatus={websiteSaveStatus}
                  surfaceClass={surfaceClass}
                  websiteEditHintsEnabled={websiteEditHintsEnabled}
                  websiteName={activeWebsiteName}
                />

                <WebsiteTemplateSelector
                  accordionEnabled={websiteSettings.storyAccordion.enabled}
                  isDark={isDark}
                  mutedTextClass={mutedTextClass}
                  onOpenAccordion={() => {
                    setWebsiteSettings((current) => current.storyAccordion.enabled
                      ? current
                      : {
                          ...current,
                          storyAccordion: { ...current.storyAccordion, enabled: true },
                        })
                    navigateWebsiteWalkthrough({ kind: "story-accordion" })
                  }}
                  onSelectTemplate={applyWebsiteTemplate}
                  selectedTemplate={websiteSettings.template}
                  surfaceClass={surfaceClass}
                  templates={websiteTemplateOptions}
                />

                {websiteSettings.template === "client-proofs" && <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">Client Proofs setup: include only this client’s portfolios. In Settings → Portfolio, enable client selections and optional private notes, then save. Choose the appropriate password or sharing protection before sending the link. This template does not change portfolio access or turn selections on automatically.</p>}

                <div className={`grid min-w-0 overflow-visible rounded-md border shadow-sm lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)] ${surfaceClass}`} data-testid="website-builder-workspace">
                  <aside className={`flex min-w-0 flex-col gap-3 border-b p-3 lg:col-start-1 lg:row-start-1 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-y-contain lg:border-b-0 lg:border-r ${isDark ? "border-white/10" : "border-[#ded8cc]"}`}>
                    <div>
                      <p className="text-sm font-semibold">Build your site</p>
                      <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>Set your website identity, then open Template controls, a Home page block, or another page below. The menu follows the Live Canvas from top to bottom.</p>
                    </div>

                    <WebsiteIdentityControls
                      fieldClass={fieldClass}
                      isDark={isDark}
                      isOpen={websiteBuilderTool === "identity"}
                      mutedTextClass={mutedTextClass}
                      onClose={() => setWebsiteBuilderTool("pages")}
                      onRemoveLogo={() => setWebsiteSettings((current) => ({ ...current, siteLogoUrl: "" }))}
                      onSetShowIdentity={(showSiteIdentity) => setWebsiteSettings((current) => ({ ...current, showSiteIdentity }))}
                      onSetSiteName={(siteName) => setWebsiteSettings((current) => ({ ...current, siteName }))}
                      onToggle={() => {
                        setWebsiteBuilderTool((current) => current === "identity" ? "pages" : "identity")
                        setWebsiteInspectorOpen(false)
                      }}
                      onUploadLogo={(file) => void uploadWebsiteLogo(file)}
                      showSiteIdentity={websiteSettings.showSiteIdentity}
                      siteLogoUploadError={siteLogoUploadError}
                      siteLogoUploadStatus={siteLogoUploadStatus}
                      siteLogoUrl={websiteSettings.siteLogoUrl}
                      siteName={websiteSettings.siteName}
                    />

                    <WebsiteTemplateControls
                      fieldClass={fieldClass}
                      frameThickness={websiteFrameThickness}
                      isDark={isDark}
                      isOpen={websiteBuilderTool === "style"}
                      mutedTextClass={mutedTextClass}
                      onClose={() => setWebsiteBuilderTool("pages")}
                      onUseSolidColor={() => {
                        setWebsiteSettings((current) => ({ ...current, siteBackgroundImageUrl: "" }))
                        setSiteBackgroundImageUploadStatus("idle")
                        setSiteBackgroundImageUploadError("")
                      }}
                      onToggle={() => {
                        setWebsiteBuilderTool((current) => current === "style" ? "pages" : "style")
                        setWebsiteInspectorOpen(false)
                      }}
                      onUpdate={(patch) => setWebsiteSettings((current) => ({ ...current, ...patch }))}
                      onUploadBackground={(file) => void uploadWebsiteBackgroundImage(file)}
                      settings={websiteSettings}
                      uploadError={siteBackgroundImageUploadError}
                      uploadStatus={siteBackgroundImageUploadStatus}
                    />

                    <WebsiteStoryAccordionControls
                      fieldClass={fieldClass}
                      galleries={galleries}
                      isDark={isDark}
                      mutedTextClass={mutedTextClass}
                      setSettings={setWebsiteSettings}
                      settings={websiteSettings}
                    />

                    <WebsiteHomeBlockMenu
                      activeSectionKey={activeWebsiteSectionKey}
                      blockOptions={websiteBlockOptions.filter((block) =>
                        websiteTemplateHomeCapabilities.blocks.includes(block.key as WebsiteHomeSectionKey),
                      )}
                      canReorder={websiteTemplateHomeCapabilities.reorderable}
                      canMoveBlockByOffset={(blockKey, offset) => Boolean(websiteHomeBlockOffsetTarget(blockKey, offset))}
                      customBlocks={websiteSettings.customBlocks}
                      customBlockActionPending={Boolean(pendingWebsiteCustomBlockControl)}
                      draggedBlockKey={draggedWebsiteSection}
                      galleries={galleries}
                      inspectorOpen={websiteInspectorOpen}
                      isDark={isDark}
                      maxCustomBlocks={MAX_WEBSITE_CUSTOM_BLOCKS}
                      mutedTextClass={mutedTextClass}
                      onAddCustomBlock={addWebsiteCustomBlock}
                      onAddGallerySections={addWebsiteGallerySections}
                      onCloseSection={() => setWebsiteInspectorOpen(false)}
                      onMoveBlock={moveWebsiteHomeBlock}
                      onMoveBlockByOffset={moveWebsiteHomeBlockByOffset}
                      onOpenSection={selectWebsiteSection}
                      onReorderPortfolios={(portfolioOrder) =>
                        setWebsiteSettings((current) => ({ ...current, portfolioOrder }))
                      }
                      onRemoveCustomBlock={removeWebsiteCustomBlock}
                      onSetDraggedBlock={setDraggedWebsiteSection}
                      onSetEditorHost={setWebsiteInlineEditorHost}
                      onToggleSectionVisibility={toggleWebsiteSectionVisibility}
                      onUpdateCustomBlock={updateWebsiteCustomBlock}
                      orderedBlockKeys={visibleWebsiteHomeBlockKeys}
                      portfolioOrder={websiteSettings.portfolioOrder}
                      portfolioGroups={websitePortfolioGroups}
                      sectionLabel={getWebsiteSectionLabel}
                      sectionVisible={isWebsiteSectionVisible}
                      supportsCustomBlocks={websiteTemplateHomeCapabilities.supportsCustomBlocks}
                    />

                    <WebsiteAdditionalPagesMenu
                      activeCustomPageId={activeCustomPageId}
                      activePage={websiteBuilderPage}
                      customPages={websiteSettings.customPages}
                      draggedPage={draggedWebsitePage}
                      inspectorOpen={websiteInspectorOpen}
                      isDark={isDark}
                      maxCustomPages={MAX_WEBSITE_CUSTOM_PAGES}
                      mutedTextClass={mutedTextClass}
                      onAddCustomPage={addWebsiteCustomPage}
                      onMovePage={moveWebsitePage}
                      onMovePageByOffset={moveWebsitePageByOffset}
                      onRemoveCustomPage={removeWebsiteCustomPage}
                      onSelectCustomPage={selectWebsiteCustomPage}
                      onSelectPage={selectWebsiteBuilderPage}
                      onSetDraggedPage={setDraggedWebsitePage}
                      onSetEditorHost={setWebsiteInlineEditorHost}
                      pageOptions={orderedWebsiteStandalonePageOptions}
                    />

                    <div
                      className={`-mx-3 -mb-3 mt-auto flex shrink-0 items-center justify-between gap-3 border-t px-3 py-2.5 ${hasUnsavedWebsiteChanges ? "border-[#d9a29d] bg-[#fff1f0] text-[#1e211d]" : isDark ? "border-white/10 bg-[#1e211d]" : "border-[#ded8cc] bg-white"}`}
                      data-testid="website-builder-save-footer"
                    >
                      <div className="min-w-0">
                        <p className={`truncate text-xs font-semibold ${hasUnsavedWebsiteChanges ? "text-[#8f2019]" : mutedTextClass}`}>
                          {websiteSaveStatus === "saving" ? "Saving your changes…" : hasUnsavedWebsiteChanges ? "Unsaved changes" : "All changes saved"}
                        </p>
                        <p aria-live="polite" className={`mt-0.5 truncate text-[11px] ${websiteSaveStatus === "error" ? "text-[#b42318]" : websiteSaveStatus === "saved" ? "text-[#277348]" : mutedTextClass}`} role={websiteSaveStatus === "error" ? "alert" : "status"}>
                          {websiteSaveStatus === "saving" ? "Please wait—PhotoView is saving this draft." : websiteSaveStatus === "saved" ? "Saved to your account." : websiteSaveStatus === "local" ? "Saved on this device." : websiteSaveStatus === "error" ? "Save failed. Your edits remain here; try again." : ""}
                        </p>
                      </div>
                      <button
                        aria-busy={websiteSaveStatus === "saving"}
                        className={`flex h-9 shrink-0 items-center gap-2 rounded-md border px-3 text-xs font-semibold disabled:cursor-default ${hasUnsavedWebsiteChanges ? "border-[#9f1f17] bg-[#b42318] text-white hover:bg-[#941b14]" : isDark ? "border-white/15 bg-white/10 text-white/65" : "border-[#d4cdc0] bg-[#f5f2ec] text-[#777064]"}`}
                        disabled={websiteSaveStatus === "saving" || !hasUnsavedWebsiteChanges}
                        onClick={() => void saveWebsiteDraft()}
                        type="button"
                      >
                        {websiteSaveStatus === "saving" ? <Loader2 className="size-4 animate-spin" /> : websiteSaveStatus === "saved" ? <Check className="size-4" /> : <Save className="size-4" />}
                        {websiteSaveStatus === "saving" ? "Saving…" : hasUnsavedWebsiteChanges ? "Save" : "Saved"}
                      </button>
                    </div>
                  </aside>

                  <WebsiteLiveCanvas
                    activeCustomPage={activeCustomPage ?? null}
                    activeWebsiteSectionKey={activeWebsiteSectionKey}
                    activeWebsiteTemplate={activeWebsiteTemplate}
                    galleries={websitePublicGalleries}
                    getWebsiteGalleryPhotoItems={(gallery) => getWebsiteGalleryPhotoItems(gallery, websiteSettings.hideWebsitePhotoFileNames)}
                    getWebsiteSectionLabel={getWebsiteSectionLabel}
                    handleWebsiteCanvasInteraction={handleWebsiteCanvasInteraction}
                    handleWebsitePreviewSectionKeyDown={handleWebsitePreviewSectionKeyDown}
                    isCenteredWebsite={isCenteredWebsite}
                    isDark={isDark}
                    isEditorialMagazineWebsite={isEditorialMagazineWebsite}
                    isGalleryWallWebsite={isGalleryWallWebsite}
                    isOverlayHero={isOverlayHero}
                    isPosterWebsite={isPosterWebsite}
                    isStackedHero={isStackedHero}
                    isStoryPortfolioWebsite={isStoryPortfolioWebsite}
                    isTravelAtlasWebsite={isTravelAtlasWebsite}
                    isWebsiteHeroVideo={isWebsiteHeroVideo}
                    isWebsiteSectionVisible={isWebsiteSectionVisible}
                    mutedTextClass={mutedTextClass}
                    orderedWebsiteNavItems={orderedWebsiteNavItems}
                    previewUrl={`/website-preview${websiteApiQuery}`}
                    saveWebsiteDraft={saveWebsiteDraft}
                    selectWebsiteBuilderPage={selectWebsiteBuilderPage}
                    selectWebsiteCustomPage={selectWebsiteCustomPage}
                    setWebsiteBuilderPage={setWebsiteBuilderPage}
                    setWebsiteBuilderSection={setWebsiteBuilderSection}
                    setWebsiteBuilderTool={setWebsiteBuilderTool}
                    setWebsiteCanvasHint={setWebsiteCanvasHint}
                    setWebsiteInspectorOpen={setWebsiteInspectorOpen}
                    setWebsiteSettings={setWebsiteSettings}
                    uploadWebsiteGearImage={uploadWebsiteGearImage}
                    websiteBackgroundStyle={websiteBackgroundStyle}
                    websiteBuilderPage={websiteBuilderPage}
                    websiteBuilderSection={websiteBuilderSection}
                    websiteContentWidthClass={websiteContentWidthClass}
                    websiteEditHintsEnabled={websiteEditHintsEnabled}
                    websiteFilmStripPhotos={websiteFilmStripPhotos}
                    websiteFontClass={websiteFontClass}
                    websiteFrameClass={websiteFrameClass}
                    websiteFrameStyle={websiteFrameStyle}
                    websiteHeadingClass={websiteHeadingClass}
                    websiteHeroHorizontalItemsClass={websiteHeroHorizontalItemsClass}
                    websiteHeroImageSource={websiteHeroImageSource}
                    websiteHeroObjectPosition={websiteHeroObjectPosition}
                    websiteHeroVerticalItemsClass={websiteHeroVerticalItemsClass}
                    websiteHomeBlockOrderIndex={websiteHomeBlockOrderIndex}
                    websiteInspectorOpen={websiteInspectorOpen}
                    websiteOverlayHeroCopyPositionClass={websiteOverlayHeroCopyPositionClass}
                    websitePageLabels={websitePageLabels}
                    websitePortfolioGridGalleries={websitePortfolioGridGalleries}
                    websitePortfolioGridPrimary={websitePortfolioGridPrimary}
                    websitePreviewDevice={websitePreviewDevice}
                    websitePreviewScrollRef={websitePreviewScrollRef}
                    websitePrimaryWorkImage={websitePrimaryWorkImage}
                    websiteSectionOrderIndex={websiteSectionOrderIndex}
                    websiteSelectedGallery={websiteSelectedGallery}
                    websiteSelectedPortfolioPhotos={websiteSelectedPortfolioPhotos}
                    websiteSettings={websiteSettings}
                    websiteShapeClass={websiteShapeClass}
                    websiteStoryPortfolioItems={websiteStoryPortfolioItems}
                    websiteSupportsCustomBlocks={websiteTemplateHomeCapabilities.supportsCustomBlocks}
                    websiteWorkGalleries={websiteWorkGalleries}
                    websiteVisibleWorkGalleries={websiteVisibleWorkGalleries}
                  />

                  <WebsiteSectionEditor
                    aboutImageUploadError={aboutImageUploadError}
                    aboutImageUploadStatus={aboutImageUploadStatus}
                    aboutVideoConversionProgress={aboutVideoConversionProgress}
                    aboutVideoUploadError={aboutVideoUploadError}
                    aboutVideoUploadStatus={aboutVideoUploadStatus}
                    activeCustomPage={activeCustomPage}
                    activeWebsiteHeadlineAlignment={activeWebsiteHeadlineAlignment}
                    activeWebsiteHomeBlock={activeWebsiteHomeBlock}
                    activeWebsitePageSection={activeWebsitePageSection}
                    activeWebsiteSectionBody={activeWebsiteSectionBody}
                    activeWebsiteSectionHeading={activeWebsiteSectionHeading}
                    activeWebsiteSectionKey={activeWebsiteSectionKey}
                    activeWebsiteShowBody={activeWebsiteShowBody}
                    activeWebsiteShowHeadline={activeWebsiteShowHeadline}
                    allowHeroButtonControl={websiteTemplateHomeCapabilities.heroButton}
                    allowHeroEyebrowControl={websiteTemplateHomeCapabilities.heroEyebrow}
                    canReorderHomeBlocks={websiteTemplateHomeCapabilities.reorderable}
                    canMoveWebsiteHomeBlockByOffset={(blockKey, offset) => Boolean(websiteHomeBlockOffsetTarget(blockKey, offset))}
                    canMoveWebsiteSectionByOffset={(sectionKey, offset) => Boolean(websiteSectionOffsetTarget(sectionKey, offset))}
                    fieldClass={fieldClass}
                    filteredWebsiteHeroLibraryItems={filteredWebsiteHeroLibraryItems}
                    galleries={galleries}
                    getWebsiteSectionLabel={getWebsiteSectionLabel}
                    heroImageUploadStatus={heroImageUploadStatus}
                    heroLibraryQuery={heroLibraryQuery}
                    heroVideoConversionProgress={heroVideoConversionProgress}
                    heroVideoUploadError={heroVideoUploadError}
                    heroVideoUploadStatus={heroVideoUploadStatus}
                    importAndSaveWebsiteGear={importAndSaveWebsiteGear}
                    isDark={isDark}
                    isStoryPortfolioWebsite={isStoryPortfolioWebsite}
                    isWebsiteSectionVisible={isWebsiteSectionVisible}
                    moveWebsiteHomeBlockByOffset={moveWebsiteHomeBlockByOffset}
                    moveWebsiteSectionByOffset={moveWebsiteSectionByOffset}
                    mutedTextClass={mutedTextClass}
                    portfolioGroups={websitePortfolioGroups}
                    removeWebsiteAboutVideo={removeWebsiteAboutVideo}
                    removeWebsiteHeroVideo={removeWebsiteHeroVideo}
                    saveWebsiteDraft={saveWebsiteDraft}
                    setHeroLibraryQuery={setHeroLibraryQuery}
                    setWebsiteBuilderTool={setWebsiteBuilderTool}
                    setWebsiteInspectorOpen={setWebsiteInspectorOpen}
                    setWebsiteSettings={setWebsiteSettings}
                    showActiveBodyControl={activeWebsiteHomeBlock === null || websiteTemplateHomeCapabilities.bodyBlocks.includes(activeWebsiteHomeBlock)}
                    showActiveHeadlineControl={activeWebsiteHomeBlock === null || websiteTemplateHomeCapabilities.headlineBlocks.includes(activeWebsiteHomeBlock)}
                    toggleWebsiteSectionNavigation={toggleWebsiteSectionNavigation}
                    toggleWebsiteSectionVisibility={toggleWebsiteSectionVisibility}
                    updateWebsiteCustomPage={updateWebsiteCustomPage}
                    updateWebsiteSectionBody={updateWebsiteSectionBody}
                    updateWebsiteSectionHeading={updateWebsiteSectionHeading}
                    uploadWebsiteAboutImage={uploadWebsiteAboutImage}
                    uploadWebsiteAboutVideo={uploadWebsiteAboutVideo}
                    uploadWebsiteGearImage={uploadWebsiteGearImage}
                    uploadWebsiteGearProductImage={uploadWebsiteGearProductImage}
                    uploadWebsiteHeroImage={uploadWebsiteHeroImage}
                    uploadWebsiteHeroVideo={uploadWebsiteHeroVideo}
                    websiteBuilderPage={websiteBuilderPage}
                    websiteBuilderSection={websiteBuilderSection}
                    websiteHeroLibraryItem={websiteHeroLibraryItem}
                    websiteInlineEditorHost={websiteInlineEditorHost}
                    websiteInspectorOpen={websiteInspectorOpen}
                    websiteInspectorScrollRef={websiteInspectorScrollRef}
                    websiteTripLibraryItems={websiteTripLibraryItems}
                    websiteSettings={websiteSettings}
                    websiteTemplateHasPositionableHeroCopy={websiteTemplateHasPositionableHeroCopy}
                  />
                </div>

                <WebsiteCanvasHint
                  hint={websiteEditHintsEnabled ? websiteCanvasHint : null}
                  onClose={() => setWebsiteCanvasHint(null)}
                  onShowMe={showWebsiteControl}
                />

                {websitePublishOpen && (
                  <WebsiteAddressDialog
                    addressDraft={websiteAddressDraft}
                    addressError={websiteAddressError}
                    addressStatus={websiteAddressStatus}
                    fieldClass={fieldClass}
                    isDark={isDark}
                    mutedTextClass={mutedTextClass}
                    onCancel={() => setWebsitePublishOpen(false)}
                    onChange={(subdomain) => {
                      setWebsiteAddressError("")
                      setWebsiteAddressStatus("idle")
                      setWebsiteAddressDraft(subdomain)
                    }}
                    onSave={saveWebsiteAddress}
                    surfaceClass={surfaceClass}
                    websiteId={activeWebsiteId}
                  />
                )}
              </section>
            ) : activePanel === "library" ? (
              <section className="space-y-5">
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Images className="size-5 text-[#99702d]" />
                        <h2 className="text-xl font-semibold">Photo library</h2>
                      </div>
                      <p className={`mt-1 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        Search, tag, and organize photos across every portfolio. Advanced fields stay in the details pane so the library remains easy to scan.
                      </p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <div className={`rounded-md border px-3 py-2 ${isDark ? "border-white/10 bg-white/5" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
                        <p className={`text-[11px] uppercase tracking-[0.16em] ${mutedTextClass}`}>Photos</p>
                        <p className="mt-1 text-lg font-semibold">{libraryItems.length.toLocaleString()}</p>
                      </div>
                      <div className={`rounded-md border px-3 py-2 ${isDark ? "border-white/10 bg-white/5" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
                        <p className={`text-[11px] uppercase tracking-[0.16em] ${mutedTextClass}`}>Tagged</p>
                        <p className="mt-1 text-lg font-semibold">{libraryTaggedCount.toLocaleString()}</p>
                      </div>
                      <div className={`rounded-md border px-3 py-2 ${isDark ? "border-white/10 bg-white/5" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
                        <p className={`text-[11px] uppercase tracking-[0.16em] ${mutedTextClass}`}>Hidden</p>
                        <p className="mt-1 text-lg font-semibold">{libraryHiddenCount.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_220px_auto] xl:items-center">
                    <label className={`flex h-11 items-center gap-2 rounded-md border px-3 ${fieldClass}`}>
                      <Search className="size-4 shrink-0 text-[#99702d]" />
                      <input
                        aria-label="Search all photos and portfolios"
                        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                        onChange={(event) => setLibraryQuery(event.target.value)}
                        placeholder="Search title, file, tag, trip, location, camera..."
                        value={libraryQuery}
                      />
                    </label>
                    <label className={`flex h-11 items-center gap-2 rounded-md border px-3 ${fieldClass}`}>
                      <Folder className="size-4 shrink-0 text-[#99702d]" />
                      <select
                        aria-label="Filter by portfolio"
                        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                        onChange={(event) => setLibraryGalleryFilter(event.target.value)}
                        value={libraryGalleryFilter}
                      >
                        <option value="all">All portfolios</option>
                        {galleries.map((gallery) => (
                          <option key={gallery.id} value={gallery.id}>{gallery.name}</option>
                        ))}
                      </select>
                    </label>
                    <div className="flex gap-2 overflow-x-auto">
                      {libraryFilterOptions.map((option) => (
                        <button
                          className={`h-10 shrink-0 rounded-md border px-3 text-sm font-semibold ${
                            libraryFilter === option.id
                              ? "border-[#d8a84f] bg-[#fff8e8] text-[#735223]"
                              : isDark
                                ? "border-white/15 bg-white/10 text-white/70 hover:text-white"
                                : "border-[#d7d0c4] bg-white text-[#5f594f] hover:text-[#1e211d]"
                          }`}
                          key={option.id}
                          onClick={() => setLibraryFilter(option.id)}
                          type="button"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {librarySelectedKeys.length > 0 && (
                    <div className={`mt-4 rounded-md border p-3 ${
                      isDark ? "border-[#d8a84f]/25 bg-[#d8a84f]/10" : "border-[#e0bd69] bg-[#fff8e8]"
                    }`}>
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <p className="text-sm font-semibold">{librarySelectedKeys.length.toLocaleString()} selected</p>
                          <p className={`mt-1 text-xs ${mutedTextClass}`}>Filter by portfolio or search first, then use Select shown to work on that group.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            onClick={() => bulkUpdateLibraryPhotos({ hidden: false })}
                            type="button"
                          >
                            Show
                          </button>
                          <button
                            className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            onClick={() => bulkUpdateLibraryPhotos({ hidden: true })}
                            type="button"
                          >
                            Hide
                          </button>
                          <button
                            className={`flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-60 ${isDark ? "border-red-400/35 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"}`}
                            disabled={libraryDeleteStatus === "deleting"}
                            onClick={() => void deleteLibraryPhotos(selectedLibraryItems)}
                            title="Permanent and irreversible"
                            type="button"
                          >
                            {libraryDeleteStatus === "deleting" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                            {libraryDeleteStatus === "deleting" ? "Deleting…" : `Delete ${librarySelectedKeys.length.toLocaleString()}`}
                          </button>
                          <button
                            className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            onClick={() => {
                              setLibrarySelectedKeys([])
                              setLibraryBulkMoveTargetId("")
                              setLibraryBulkMoveStatus("idle")
                            }}
                            type="button"
                          >
                            Clear selection
                          </button>
                        </div>
                      </div>

                      <div className={`mt-3 rounded-md border p-3 ${isDark ? "border-white/15 bg-black/25" : "border-[#e2d7c5] bg-white"}`}>
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                          <label className="grid min-w-0 flex-1 gap-1 text-xs font-semibold">
                            Move selected photos to portfolio
                            <select
                              aria-label="Bulk move destination portfolio"
                              className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => {
                                setLibraryBulkMoveTargetId(event.target.value)
                                setLibraryBulkMoveStatus("idle")
                              }}
                              value={libraryBulkMoveTargetId}
                            >
                              <option value="">Choose destination portfolio</option>
                              {galleries.map((gallery) => (
                                <option key={gallery.id} value={gallery.id}>
                                  {gallery.galleryName ? `${gallery.galleryName} — ` : ""}{gallery.name}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            className="h-10 rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
                            disabled={!libraryBulkMoveTargetId || libraryBulkMoveStatus === "moving"}
                            onClick={() => void moveLibraryPhotosToPortfolio(selectedLibraryItems, libraryBulkMoveTargetId)}
                            type="button"
                          >
                            {libraryBulkMoveStatus === "moving" ? "Moving selected photos…" : `Move ${librarySelectedKeys.length.toLocaleString()} selected`}
                          </button>
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Photos already in the destination are skipped. Files are not duplicated, and total storage does not increase.
                        </p>
                        {libraryBulkMoveStatus === "error" && <p className="mt-2 text-xs font-semibold text-red-600">Some photos could not be moved and remain selected in their original portfolios.</p>}
                      </div>

                      <details className={`mt-3 rounded-md border p-3 ${isDark ? "border-white/15 bg-black/25" : "border-[#e2d7c5] bg-white"}`} open>
                        <summary className="cursor-pointer text-sm font-semibold">Bulk metadata: tags, caption, location, and date</summary>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Only completed fields are applied. Tags are added without removing existing tags; location and date replace those fields on every selected photo.
                        </p>
                        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                          <label className="grid gap-1 text-xs font-semibold">
                            <span className="flex items-center gap-2"><Tag className="size-3.5 text-[#99702d]" /> Tags to add</span>
                            <input
                              aria-label="Bulk tags"
                              className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => { setLibraryBulkTags(event.target.value); setLibraryBulkStatus("idle") }}
                              placeholder="landscape, favorite"
                              value={libraryBulkTags}
                            />
                          </label>
                          <label className="grid gap-1 text-xs font-semibold">
                            <span className="flex items-center gap-2"><StickyNote className="size-3.5 text-[#99702d]" /> Shared caption</span>
                            <input
                              aria-label="Bulk caption"
                              className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => { setLibraryBulkCaption(event.target.value); setLibraryBulkStatus("idle") }}
                              placeholder="Caption for selected photos"
                              value={libraryBulkCaption}
                            />
                          </label>
                          <label className="grid gap-1 text-xs font-semibold">
                            <span className="flex items-center gap-2"><MapPin className="size-3.5 text-[#99702d]" /> Location</span>
                            <input
                              aria-label="Bulk location"
                              className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => { setLibraryBulkLocation(event.target.value); setLibraryBulkStatus("idle") }}
                              placeholder="City, region, country"
                              value={libraryBulkLocation}
                            />
                          </label>
                          <label className="grid gap-1 text-xs font-semibold">
                            <span className="flex items-center gap-2"><Calendar className="size-3.5 text-[#99702d]" /> Date</span>
                            <input
                              aria-label="Bulk date"
                              className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => { setLibraryBulkDate(event.target.value); setLibraryBulkStatus("idle") }}
                              type="date"
                              value={libraryBulkDate}
                            />
                          </label>
                        </div>
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <label className="flex items-center gap-2 text-xs font-medium">
                            <input
                              checked={libraryBulkCaptionBlankOnly}
                              className="size-4 accent-[#d8a84f]"
                              onChange={(event) => setLibraryBulkCaptionBlankOnly(event.target.checked)}
                              type="checkbox"
                            />
                            Apply the shared caption only where the caption is blank
                          </label>
                          <div className="flex items-center gap-3">
                            {libraryBulkStatus === "applied" ? <span className="text-xs font-semibold text-emerald-700">Metadata applied.</span> : null}
                            <button
                              className="h-10 rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white disabled:opacity-45"
                              disabled={!libraryBulkTags.trim() && !libraryBulkCaption.trim() && !libraryBulkLocation.trim() && !libraryBulkDate}
                              onClick={applyMetadataToSelectedLibraryPhotos}
                              type="button"
                            >
                              Apply to {librarySelectedKeys.length.toLocaleString()} photos
                            </button>
                          </div>
                        </div>
                      </details>
                    </div>
                  )}
                </div>

                <div
                  className={`grid gap-5 ${libraryDetailsExpanded ? "xl:grid-cols-1" : "xl:gap-0 xl:[grid-template-columns:minmax(0,1fr)_14px_var(--library-details-width)]"}`}
                  ref={librarySplitRef}
                  style={{ "--library-details-width": `${libraryDetailsWidth}px` } as CSSProperties}
                >
                  <div className={`rounded-md border shadow-sm ${surfaceClass} ${libraryDetailsExpanded ? "xl:hidden" : ""}`}>
                    <div className="flex flex-col gap-3 border-b border-current/10 p-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className={`text-sm ${mutedTextClass}`}>
                        Showing {filteredLibraryItems.length.toLocaleString()} of {libraryItems.length.toLocaleString()} assets
                      </p>
                      <div className="flex gap-2">
                        <button
                          className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                          onClick={() => setLibrarySelectedKeys(filteredLibraryItems.map((item) => item.key))}
                          type="button"
                        >
                          Select shown
                        </button>
                        <button
                          className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                          onClick={() => {
                            setLibraryFilter("all")
                            setLibraryGalleryFilter("all")
                            setLibraryQuery("")
                          }}
                          type="button"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                    {filteredLibraryItems.length > 0 ? (
                      <div className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                        {filteredLibraryItems.map((item) => {
                          const { gallery, photo } = item
                          const isSelected = librarySelectedKeys.includes(item.key)
                          const isCover = photoMatchesCover(photo, gallery.cover, gallery.coverPhotoId)

                          return (
                            <article
                              className={`overflow-hidden rounded-md border ${
                                isSelected
                                  ? "border-[#d8a84f] ring-2 ring-[#d8a84f]/35"
                                  : isDark
                                    ? "border-white/10"
                                    : "border-[#ded8cc]"
                              } ${photo.hidden ? "opacity-70 grayscale" : ""}`}
                              key={item.key}
                            >
                              <button
                                className="relative block aspect-[4/3] w-full bg-black/5"
                                onClick={() => selectLibraryItemAfterClick(item)}
                                onDoubleClick={() => enlargeLibraryItem(item)}
                                title={isVideoAsset(photo) ? "Select video" : "Double-click to enlarge photo"}
                                type="button"
                              >
                                {isVideoAsset(photo) && !photo.thumbnailUrl ? (
                                  <span className="absolute inset-0 grid place-items-center bg-[#151915] text-white"><Play className="size-9 fill-current" /></span>
                                ) : (
                                  <Image alt={photo.title} className="object-contain" fill sizes="(min-width: 1536px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" src={getThumbnailUrl(photo)} />
                                )}
                                {isVideoAsset(photo) && <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[10px] font-semibold text-white"><Play className="size-3 fill-current" />Video</span>}
                                <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold text-white">
                                  {gallery.name}
                                </span>
                                {isCover && (
                                  <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-[#d8a84f] px-2 py-1 text-[10px] font-semibold text-[#171814]">
                                    <Star className="size-3 fill-current" />
                                    Cover
                                  </span>
                                )}
                                {photo.hidden && (
                                  <span className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-xs font-semibold text-white">
                                    Hidden
                                  </span>
                                )}
                              </button>
                              <div className="grid gap-2 p-3">
                                <div className="flex items-start gap-2">
                                  <input
                                    aria-label={`Select ${photo.title}`}
                                    checked={isSelected}
                                    className="mt-1 size-4 accent-[#d8a84f]"
                                    onChange={() => toggleLibrarySelection(item.key)}
                                    type="checkbox"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{photo.caption || photo.title}</p>
                                    <p className={`mt-0.5 truncate text-xs ${mutedTextClass}`}>{photo.fileName}</p>
                                  </div>
                                </div>
                                {(photo.tags ?? []).length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {(photo.tags ?? []).slice(0, 4).map((tag) => (
                                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${isDark ? "bg-white/10 text-white/70" : "bg-[#f2eee7] text-[#6b6257]"}`} key={tag}>
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </article>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="grid min-h-64 place-items-center p-8 text-center">
                        <div>
                          <SlidersHorizontal className={`mx-auto size-8 ${mutedTextClass}`} />
                          <p className="mt-3 text-sm font-semibold">No photos match this view.</p>
                          <p className={`mt-1 text-sm ${mutedTextClass}`}>Try a different search or filter.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {!libraryDetailsExpanded && (
                    <div
                      aria-controls="library-photo-details"
                      aria-label="Resize photo details panel"
                      aria-orientation="vertical"
                      aria-valuemax={760}
                      aria-valuemin={320}
                      aria-valuenow={Math.round(libraryDetailsWidth)}
                      className="group hidden cursor-col-resize items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#b08336] focus-visible:ring-offset-2 xl:flex"
                      onKeyDown={handleLibraryDetailsResizeKey}
                      onPointerDown={beginLibraryDetailsResize}
                      role="separator"
                      tabIndex={0}
                      title="Drag left or right to resize photo details"
                    >
                      <span className={`flex h-16 w-2.5 items-center justify-center rounded-full transition ${isDark ? "bg-white/10 text-white/60 group-hover:bg-white/20" : "bg-[#e5dfd4] text-[#756c61] group-hover:bg-[#d8d0c2]"}`}>
                        <GripVertical className="size-3.5" />
                      </span>
                    </div>
                  )}

                  <aside className={`rounded-md border p-4 shadow-sm xl:sticky xl:top-5 xl:flex xl:max-h-[calc(100dvh-6.5rem)] xl:flex-col xl:self-start xl:overflow-hidden ${surfaceClass}`} id="library-photo-details">
                    {activeLibraryItem ? (
                      <div className="flex min-h-0 flex-col xl:h-full xl:overflow-hidden">
                        <div className="library-details-scrollbar min-h-0 flex-1 space-y-4 xl:overflow-y-scroll xl:overscroll-contain xl:pr-1 xl:[scrollbar-gutter:stable]">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={`text-xs uppercase tracking-[0.18em] ${mutedTextClass}`}>Details</p>
                            <h2 className="mt-1 truncate text-lg font-semibold">{activeLibraryItem.photo.caption || activeLibraryItem.photo.title}</h2>
                            <p className={`mt-1 text-xs ${mutedTextClass}`}>{activeLibraryItem.gallery.name}</p>
                          </div>
                          <button
                            aria-label={libraryDetailsExpanded ? "Restore Library split view" : "Expand photo details to full width"}
                            className={`flex h-9 shrink-0 items-center gap-2 rounded-md border px-2.5 text-xs font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            onClick={() => setLibraryDetailsExpanded((current) => !current)}
                            title={libraryDetailsExpanded ? "Restore Library split view" : "Show photo details full width"}
                            type="button"
                          >
                            {libraryDetailsExpanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
                            <span className="hidden sm:inline">{libraryDetailsExpanded ? "Restore" : "Expand"}</span>
                          </button>
                        </div>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-current/10 bg-black/5">
                          {isVideoAsset(activeLibraryItem.photo) ? (
                            <video
                              aria-label={activeLibraryItem.photo.title}
                              className="size-full object-contain"
                              controls
                              playsInline
                              poster={activeLibraryItem.photo.thumbnailUrl ? getThumbnailUrl(activeLibraryItem.photo) : undefined}
                              preload="metadata"
                              src={getDisplayUrl(activeLibraryItem.photo)}
                            />
                          ) : (
                            <Image alt={activeLibraryItem.photo.title} className="object-contain" fill sizes="360px" src={getThumbnailUrl(activeLibraryItem.photo)} />
                          )}
                        </div>
                        <a
                          className={`flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                          download={activeLibraryItem.photo.fileName}
                          href={activeLibraryItem.photo.downloadUrl}
                        >
                          <Download className="size-4" />
                          Download original
                        </a>
                        <div className="grid gap-3">
                          <label className="grid gap-1 text-xs font-medium">
                            Caption
                            <input
                              className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { caption: event.target.value })}
                              placeholder="Display caption"
                              value={activeLibraryItem.photo.caption ?? ""}
                            />
                          </label>
                          <label className="grid gap-1 text-xs font-medium">
                            Tags
                            <input
                              className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) => {
                                const value = event.target.value
                                setLibraryTagDrafts((current) => ({ ...current, [activeLibraryItem.key]: value }))
                                updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { tags: parseTagInput(value) })
                              }}
                              placeholder="landscape, night, favorite"
                              value={libraryTagDrafts[activeLibraryItem.key] ?? (activeLibraryItem.photo.tags ?? []).join(", ")}
                            />
                          </label>
                          <button
                            className={`flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            disabled={(activeLibraryItem.gallery.photos ?? []).findIndex((photo) => photo.id === activeLibraryItem.photo.id) <= 0}
                            onClick={() => copyPreviousPhotoDetails(activeLibraryItem)}
                            title="Populate the editable details from the previous photo, then change anything that differs"
                            type="button"
                          >
                            <Copy className="size-4" />
                            Use previous photo details
                          </button>
                          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                            <label className="grid gap-1 text-xs font-medium">
                              Category
                              <input
                                className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { category: event.target.value })}
                                placeholder="Travel, landscape, portrait"
                                value={activeLibraryItem.photo.category ?? ""}
                              />
                            </label>
                            <label className="grid gap-1 text-xs font-medium">
                              Trip / collection
                              <input
                                className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { trip: event.target.value })}
                                placeholder="Myanmar 2024"
                                value={activeLibraryItem.photo.trip ?? ""}
                              />
                            </label>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                            <label className="grid gap-1 text-xs font-medium">
                              Location
                              <input
                                className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { location: event.target.value })}
                                placeholder="City, region, country"
                                value={activeLibraryItem.photo.location ?? ""}
                              />
                            </label>
                            <label className="grid gap-1 text-xs font-medium">
                              Date
                              <input
                                className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { capturedDate: event.target.value })}
                                type="date"
                                value={activeLibraryItem.photo.capturedDate ?? ""}
                              />
                            </label>
                          </div>
                          <details className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-white/5" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
                            <summary className="cursor-pointer text-sm font-semibold">Camera and notes</summary>
                            <div className="mt-3 grid gap-3">
                              <label className="grid gap-1 text-xs font-medium">
                                Camera
                                <input
                                  className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                  onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { camera: event.target.value })}
                                  placeholder="Camera body"
                                  value={activeLibraryItem.photo.camera ?? ""}
                                />
                              </label>
                              <label className="grid gap-1 text-xs font-medium">
                                Lens
                                <input
                                  className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                  onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { lens: event.target.value })}
                                  placeholder="Lens"
                                  value={activeLibraryItem.photo.lens ?? ""}
                                />
                              </label>
                              <label className="grid gap-1 text-xs font-medium">
                                Story behind the shot
                                <textarea
                                  className={`min-h-20 rounded-md border p-2 text-sm font-normal outline-none ${fieldClass}`}
                                  onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { story: event.target.value })}
                                  placeholder="What makes this image matter?"
                                  value={activeLibraryItem.photo.story ?? ""}
                                />
                              </label>
                              <label className="grid gap-1 text-xs font-medium">
                                Private notes
                                <textarea
                                  className={`min-h-20 rounded-md border p-2 text-sm font-normal outline-none ${fieldClass}`}
                                  onChange={(event) => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { notes: event.target.value })}
                                  placeholder="Editing, sequencing, or publishing notes"
                                  value={activeLibraryItem.photo.notes ?? ""}
                                />
                              </label>
                            </div>
                          </details>
                          <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-white/5" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
                            <p className="text-sm font-semibold">Move to another portfolio</p>
                            <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                              Moves this photo without duplicating its files or increasing storage. Galleries contain portfolios; photos move between portfolios.
                            </p>
                            <div className="mt-3 flex flex-col gap-2 sm:flex-row xl:flex-col">
                              <select
                                aria-label="Destination portfolio"
                                className={`h-9 min-w-0 flex-1 rounded-md border px-2 text-sm outline-none ${fieldClass}`}
                                onChange={(event) => {
                                  setPhotoMoveTargetId(event.target.value)
                                  setPhotoMoveStatus("idle")
                                }}
                                value={photoMoveTargetId}
                              >
                                <option value="">Choose destination portfolio</option>
                                {galleries
                                  .filter((gallery) => gallery.id !== activeLibraryItem.gallery.id)
                                  .map((gallery) => (
                                    <option key={gallery.id} value={gallery.id}>
                                      {gallery.galleryName ? `${gallery.galleryName} — ` : ""}{gallery.name}
                                    </option>
                                  ))}
                              </select>
                              <button
                                className="h-9 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={!photoMoveTargetId || photoMoveStatus === "moving"}
                                onClick={() => void movePhotoToPortfolio(
                                  activeLibraryItem.gallery.id,
                                  activeLibraryItem.photo.id,
                                  photoMoveTargetId,
                                )}
                                type="button"
                              >
                                {photoMoveStatus === "moving" ? "Moving…" : "Move photo"}
                              </button>
                            </div>
                            {photoMoveStatus === "error" && <p className="mt-2 text-xs text-red-600">The photo was not moved. Choose a destination and try again.</p>}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                              onClick={() => updateLibraryPhoto(activeLibraryItem.gallery.id, activeLibraryItem.photo.id, { hidden: !activeLibraryItem.photo.hidden })}
                              type="button"
                            >
                              {activeLibraryItem.photo.hidden ? "Unhide" : "Hide"}
                            </button>
                            <button
                              className={`h-9 rounded-md border px-3 text-sm font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                              onClick={() => {
                                setActiveGalleryId(activeLibraryItem.gallery.id)
                                setActivePanel("photos")
                                setPortfolioViewMode("grid")
                              }}
                              type="button"
                            >
                              Open portfolio
                            </button>
                            <button
                              className={`flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-60 ${isDark ? "border-red-400/35 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"}`}
                              disabled={libraryDeleteStatus === "deleting"}
                              onClick={() => void deleteLibraryPhotos([activeLibraryItem])}
                              title="Permanent and irreversible"
                              type="button"
                            >
                              {libraryDeleteStatus === "deleting" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                              Delete photo
                            </button>
                          </div>
                        </div>
                        </div>
                          <div className={`mt-3 shrink-0 border-t pt-4 ${isDark ? "border-white/10" : "border-[#ded8cc]"}`}>
                            <button
                              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                              disabled={libraryPhotoSaveStatus === "saving" || Boolean(readOnlyReason)}
                              onClick={() => void saveLibraryPhotoDetails(activeLibraryItem)}
                              type="button"
                            >
                              {libraryPhotoSaveStatus === "saving" ? <Loader2 className="size-4 animate-spin" /> : libraryPhotoSaveStatus === "saved" ? <Check className="size-4" /> : <Save className="size-4" />}
                              {libraryPhotoSaveStatus === "saving" ? "Saving…" : libraryPhotoSaveStatus === "saved" ? "Changes saved" : "Save changes"}
                            </button>
                            {libraryPhotoSaveStatus === "error" && (
                              <p className="mt-2 text-center text-xs font-medium text-red-600">The changes were not saved. Please try again.</p>
                            )}
                          </div>
                      </div>
                    ) : (
                      <div className="grid min-h-64 place-items-center text-center">
                        <div>
                          <Info className={`mx-auto size-8 ${mutedTextClass}`} />
                          <p className="mt-3 text-sm font-semibold">Select a photo</p>
                          <p className={`mt-1 text-sm ${mutedTextClass}`}>Details and organization fields appear here.</p>
                        </div>
                      </div>
                    )}
                  </aside>
                </div>
              </section>
            ) : activePanel === "photos" ? (
              <section className="space-y-5">
                <PhotoViewWorkspaceOverview
                  activeGalleryName={currentPortfolioGroupDisplayName}
                  galleryCount={portfolioGroupChoices.length || 1}
                  isDark={isDark}
                  onBrowseGalleries={() => {
                    setArePortfolioGroupsOpen(true)
                    setIsMobileNavigationOpen(true)
                  }}
                  onCreateGallery={openNewPortfolioGroup}
                  onCreatePortfolio={() => setShowNewGallery(true)}
                  onEditWebsite={() => openDashboardPanel("website")}
                  onManageWebsites={() => {
                    setSettingsTab("websites")
                    setActivePanel("settings")
                  }}
                  onOpenLibrary={() => openDashboardPanel("library")}
                  portfolioCount={currentPortfolioGroupCount}
                  websiteCount={websiteChoices.length || 1}
                  websiteName={loadedWebsiteName}
                />
                {onboardingCompletedSteps < onboardingSteps.length ? (
                  <section className={`overflow-hidden rounded-md border shadow-sm ${surfaceClass}`} aria-label="Getting started">
                    <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#d8a84f] text-[#171814]">
                            <Sparkles className="size-4" />
                          </span>
                          <div>
                            <h2 className="text-base font-semibold">Build your first portfolio</h2>
                            <p className={`mt-0.5 text-xs ${mutedTextClass}`}>
                              {onboardingCompletedSteps} of {onboardingSteps.length} steps complete
                            </p>
                          </div>
                        </div>
                        <div className={`mt-3 h-1.5 overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-[#eee8dc]"}`}>
                          <div
                            className="h-full rounded-full bg-[#d8a84f] transition-[width] duration-300"
                            style={{ width: `${onboardingPercent}%` }}
                          />
                        </div>
                      </div>
                      {nextOnboardingStep ? (
                        <button
                          className={`flex h-10 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold ${
                            isDark ? "bg-white text-[#171814]" : "bg-[#1f2a24] text-white"
                          }`}
                          onClick={() => runOnboardingAction(nextOnboardingStep.id)}
                          type="button"
                        >
                          {nextOnboardingStep.label}
                          <ChevronRight className="size-4" />
                        </button>
                      ) : null}
                    </div>

                    <div className={`border-t px-4 py-3 ${isDark ? "border-white/10" : "border-[#e8e1d5]"}`}>
                      <button
                        aria-expanded={onboardingExpanded}
                        className={`flex w-full items-center justify-between gap-3 text-left text-sm font-medium ${mutedTextClass}`}
                        onClick={() => setOnboardingExpanded((current) => !current)}
                        type="button"
                      >
                        <span>{nextOnboardingStep ? `Next: ${nextOnboardingStep.description}` : "Getting started complete"}</span>
                        <ChevronDown className={`size-4 shrink-0 transition ${onboardingExpanded ? "rotate-180" : ""}`} />
                      </button>

                      {onboardingExpanded ? (
                        <ol className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                          {onboardingSteps.map((step, index) => (
                            <li key={step.id}>
                              <button
                                className={`flex min-h-16 w-full items-start gap-3 rounded-md border p-3 text-left transition ${
                                  step.complete
                                    ? isDark
                                      ? "border-emerald-400/20 bg-emerald-400/5"
                                      : "border-emerald-200 bg-emerald-50/60"
                                    : isDark
                                      ? "border-white/10 hover:border-[#d8a84f]/60"
                                      : "border-[#e2dbcf] hover:border-[#d8a84f]"
                                }`}
                                onClick={() => runOnboardingAction(step.id)}
                                type="button"
                              >
                                <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                                  step.complete
                                    ? "border-emerald-600 bg-emerald-600 text-white"
                                    : isDark
                                      ? "border-white/25 text-white/70"
                                      : "border-[#bcb3a5] text-[#6b6257]"
                                }`}>
                                  {step.complete ? <Check className="size-3" /> : index + 1}
                                </span>
                                <span>
                                  <span className="block text-sm font-semibold">{step.label}</span>
                                  <span className={`mt-1 block text-xs leading-4 ${mutedTextClass}`}>{step.description}</span>
                                </span>
                              </button>
                            </li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                  </section>
                ) : null}

                <div className={`rounded-md border shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold">
                          {portfolioDashboardScope === "gallery" ? `Portfolios in ${currentPortfolioGroupDisplayName}` : "All portfolios"}
                        </h2>
                        {portfolioDashboardScope === "gallery" ? (
                          <button
                            className={`flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold ${
                              isDark
                                ? "border-white/15 text-white/75 hover:border-[#d8a84f]/60 hover:text-white"
                                : "border-[#d7d0c4] text-[#625b50] hover:border-[#b78932] hover:text-[#493614]"
                            }`}
                            data-testid="rename-current-gallery"
                            disabled={portfolioGroupRenameStatus === "saving"}
                            onClick={() => currentPortfolioGroup ? openPortfolioGroupRename(currentPortfolioGroup) : openDefaultGalleryRename()}
                            title="Rename the Gallery you are currently viewing"
                            type="button"
                          >
                            <Pencil className="size-3.5" />
                            Rename Gallery
                          </button>
                        ) : null}
                      </div>
                      <p className={`mt-1 text-sm ${mutedTextClass}`}>
                        {visibleDashboardPortfolios.length} portfolio{visibleDashboardPortfolios.length === 1 ? "" : "s"}, {visibleDashboardPhotoCount} photos
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className={`flex h-10 items-center rounded-md border p-1 ${isDark ? "border-white/15 bg-white/5" : "border-[#d7d0c4] bg-[#f5f1e9]"}`} aria-label="Portfolio dashboard scope">
                        <button
                          aria-pressed={portfolioDashboardScope === "gallery"}
                          className={`h-8 rounded px-3 text-xs font-semibold ${portfolioDashboardScope === "gallery" ? "bg-[#d8a84f] text-[#171814] shadow-sm" : mutedTextClass}`}
                          onClick={() => setPortfolioDashboardScope("gallery")}
                          type="button"
                        >
                          This Gallery
                        </button>
                        <button
                          aria-pressed={portfolioDashboardScope === "all"}
                          className={`h-8 rounded px-3 text-xs font-semibold ${portfolioDashboardScope === "all" ? "bg-[#d8a84f] text-[#171814] shadow-sm" : mutedTextClass}`}
                          onClick={() => setPortfolioDashboardScope("all")}
                          type="button"
                        >
                          All portfolios
                        </button>
                      </div>
                      <button
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-semibold ${
                          isDark
                            ? "border-white/15 bg-white text-[#171814] hover:bg-white/90"
                            : "border-[#1f2a24] bg-[#1f2a24] text-white hover:bg-[#2b3931]"
                        }`}
                        onClick={() => setShowNewGallery(true)}
                        type="button"
                      >
                        <ImagePlus className="size-4" />
                        Create portfolio
                      </button>
                      <label
                        className={`flex h-11 w-full min-w-0 items-center gap-3 rounded-md border px-3 text-sm font-medium sm:h-10 sm:w-auto ${
                          isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                        }`}
                      >
                        <span className="whitespace-nowrap text-xs">Covers</span>
                        <input
                          aria-label="Portfolio cover size"
                          className="min-w-0 flex-1 accent-[#d8a84f] sm:w-40 sm:flex-none"
                          max="460"
                          min="180"
                          onChange={(event) => setGalleryTileSize(Number(event.target.value))}
                          type="range"
                          value={galleryTileSize}
                        />
                        <span className="w-12 shrink-0 text-right text-xs">{galleryTileSize}px</span>
                      </label>
                    </div>
                  </div>

                  <div
                    className="grid gap-2 p-3"
                    style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${galleryTileSize}px, 1fr))` }}
                  >
                    {visibleDashboardPortfolios.map((gallery) => (
                      <button
                        className={`group relative block aspect-[16/10] overflow-hidden rounded-sm border text-left ${
                          gallery.id === activeGallery.id
                            ? "border-[#d8a84f] ring-2 ring-[#d8a84f]/55"
                            : isDark
                              ? "border-white/10"
                              : "border-white"
                        }`}
                        key={gallery.id}
                        onClick={() => openGallery(gallery.id)}
                        type="button"
                      >
                        {gallery.images > 0 ? (
                          <Image
                            alt={`${gallery.name} cover`}
                            className="object-cover transition duration-200 group-hover:scale-[1.02]"
                            fill
                            loading={gallery.id === activeGallery.id ? "eager" : "lazy"}
                            sizes={`(min-width: 1280px) ${galleryTileSize}px, 90vw`}
                            src={gallery.cover}
                          />
                        ) : (
                          <span className={`absolute inset-0 flex flex-col items-center justify-center gap-2 ${
                            isDark ? "bg-white/5 text-white/65" : "bg-[#f5f2ec] text-[#777064]"
                          }`}>
                            <ImagePlus className="size-7" />
                            <span className="text-xs font-medium">Empty portfolio</span>
                          </span>
                        )}
                        <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/55 px-2 py-2 text-sm font-semibold text-white">
                          <Folder className="size-4 shrink-0" />
                          <span className="min-w-0 truncate">{gallery.name}</span>
                        </span>
                      </button>
                    ))}
                    {visibleDashboardPortfolios.length === 0 ? (
                      <div className={`col-span-full rounded-md border border-dashed p-8 text-center ${isDark ? "border-white/15" : "border-[#d7d0c4]"}`}>
                        <Folder className={`mx-auto size-8 ${mutedTextClass}`} />
                        <h3 className="mt-3 text-base font-semibold">This Gallery is ready for its first portfolio</h3>
                        <p className={`mx-auto mt-1 max-w-md text-sm ${mutedTextClass}`}>Create a portfolio here, or choose All portfolios to view work organized in your other Galleries.</p>
                        <button className="mt-4 inline-flex h-9 items-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white" onClick={() => setShowNewGallery(true)} type="button">
                          <ImagePlus className="size-4" /> Create portfolio
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className={`scroll-mt-5 overflow-hidden rounded-md border shadow-sm ${surfaceClass}`} id="portfolio-view">
                  <div className="flex flex-col gap-3 border-b border-current/10 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold">{activeGallery.name}</h2>
                        <PrivacyBadge privacy={activeGallery.privacy} />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className={`text-sm ${mutedTextClass}`}>{activeGallery.description}</p>
                        <button
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold ${
                            isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white text-[#4f4a42]"
                          }`}
                          onClick={focusPortfolioDescription}
                          type="button"
                        >
                          <Pencil className="size-3" />
                          Edit description
                        </button>
                      </div>
                      {SUBSCRIBER_SHOWCASE_ENABLED ? (
                        <p className={`mt-2 max-w-3xl text-xs leading-5 ${mutedTextClass}`}>
                          Showcase is PhotoView.io&apos;s public discovery gallery. Submit only photos you want featured there; hidden photos are never displayed or shared publicly.
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <BlobUpload galleryId={activeGallery.id} mode="button" onUploaded={handleGalleryPhotoUploaded} />
                      <label
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                        }`}
                      >
                        <Images className="size-4" />
                        <input
                          aria-label="Portfolio photo size"
                          className="w-28 accent-[#d8a84f]"
                          max="150"
                          min="50"
                          onChange={(event) => setPortfolioPhotoScale(Number(event.target.value))}
                          type="range"
                          value={portfolioPhotoScale}
                        />
                        <span className="w-10 text-right text-xs">{portfolioPhotoScale}%</span>
                      </label>
                      {activeGallery.url && (
                        <a
                          className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                            isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                          }`}
                          href={activeGallery.url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <Globe2 className="size-4" />
                          Source
                        </a>
                      )}
                      <button
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                        }`}
                        onClick={() => setIsShowcaseOpen(true)}
                        type="button"
                      >
                        <Eye className="size-4" />
                        Showcase
                      </button>
                      <button
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                        }`}
                        disabled={!activePhoto}
                        onClick={setCurrentPhotoAsCover}
                        type="button"
                      >
                        <ImagePlus className="size-4" />
                        Set portfolio cover
                      </button>
                      {SUBSCRIBER_SHOWCASE_ENABLED ? (
                        <button
                          className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                            isActivePhotoSubmittedToShowcase
                              ? isDark
                                ? "border-[#d8a84f]/50 bg-[#d8a84f]/20 text-[#f7dd9a]"
                                : "border-[#d8a84f] bg-[#fff8e8] text-[#735223]"
                              : isDark
                                ? "border-white/15 bg-white/10 text-white"
                                : "border-[#d7d0c4] bg-white"
                          } disabled:cursor-not-allowed disabled:opacity-45`}
                          disabled={!activePhoto}
                          onClick={toggleCurrentPhotoShowcaseSubmission}
                          type="button"
                        >
                          <Sparkles className="size-4" />
                          {isActivePhotoSubmittedToShowcase ? "Remove from Showcase" : "Submit to Showcase"}
                        </button>
                      ) : null}
                      <button
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                        } disabled:cursor-not-allowed disabled:opacity-45`}
                        disabled={!activePhoto}
                        onClick={hideCurrentPhoto}
                        type="button"
                      >
                        <EyeOff className="size-4" />
                        Hide photo
                      </button>
                      <div className="group/portfolio-visibility-tip relative flex">
                        <button
                          aria-describedby="portfolio-visibility-tooltip"
                          aria-pressed={activeGallery.privacy !== "Public"}
                          className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                            isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                          } disabled:cursor-not-allowed disabled:opacity-45`}
                          disabled={activeGallery.privacy !== "Public" && activeGallery.privacy !== "Private link"}
                          onClick={toggleActivePortfolioVisibility}
                          type="button"
                        >
                          {activeGallery.privacy === "Public" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          {activeGallery.privacy === "Public" ? "Hide portfolio" : activeGallery.privacy === "Private link" ? "Show portfolio" : "Portfolio hidden"}
                        </button>
                        <span
                          className="pointer-events-none absolute left-1/2 top-[calc(100%+0.5rem)] z-[90] hidden w-max max-w-64 -translate-x-1/2 rounded-md bg-[#1f2a24] px-3 py-2 text-center text-[11px] font-semibold leading-4 text-white shadow-lg group-hover/portfolio-visibility-tip:block group-focus-within/portfolio-visibility-tip:block"
                          id="portfolio-visibility-tooltip"
                          role="tooltip"
                        >
                          {activeGallery.privacy === "Public"
                            ? "Hide this portfolio from your published gallery without deleting it."
                            : activeGallery.privacy === "Private link"
                              ? "Add this portfolio to your published gallery. You can hide it again later without deleting it."
                              : "This portfolio is already hidden by its protected access setting."}
                        </span>
                      </div>
                      <button
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-red-400/35 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"
                        } disabled:cursor-not-allowed disabled:opacity-45`}
                        disabled={!activePhoto}
                        onClick={deleteCurrentPhoto}
                        type="button"
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </button>
                      <button
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                          isDark ? "border-red-400/35 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"
                        }`}
                        disabled={portfolioDeleteStatus === "deleting"}
                        onClick={openPortfolioDeleteConfirmation}
                        title="Permanently delete this portfolio and every photo in it"
                        type="button"
                      >
                        {portfolioDeleteStatus === "deleting" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                        {portfolioDeleteStatus === "deleting" ? "Deleting portfolio…" : "Delete portfolio"}
                      </button>
                      <a
                        className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10 text-white" : "border-[#d7d0c4] bg-white"
                        }`}
                        aria-disabled={!publicGalleryUrl}
                        href={publicGalleryUrl || undefined}
                        onClick={(event) => {
                          if (!publicGalleryUrl) event.preventDefault()
                        }}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <Share2 className="size-4" />
                        Share
                      </a>
                      {(activeGallery.allowDownloads ?? true) && activeDownloadUrl && (
                        <a
                          className="flex h-10 items-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white"
                          download
                          href={activeDownloadUrl}
                          rel="noreferrer"
                        >
                          <Download className="size-4" />
                          Download
                        </a>
                      )}
                    </div>
                  </div>

                  <div className={`flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between ${
                    isDark ? "border-white/10 bg-white/5" : "border-[#ded8cc] bg-[#fbfaf7]"
                  }`}>
                    <div>
                      <p className="text-sm font-semibold">{activeGallery.name}</p>
                      <p className={`mt-1 text-xs ${mutedTextClass}`}>
                        {visiblePhotoCount.toLocaleString()} shown, {hiddenPhotos.length.toLocaleString()} hidden. Drag tiles to change presentation order.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 sm:items-end">
                      {renderConfiguredSocialButtons(publicGalleryUrl, activeGallery.name, "portfolio", "justify-end")}
                    </div>
                  </div>

                  <div className={`rounded-md border p-3 ${surfaceClass}`}>
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Sparkles className="size-4 text-[#99702d]" />
                          AI Portfolio Assistant
                        </div>
                        <p className={`mt-1 max-w-3xl text-xs leading-5 ${mutedTextClass}`}>
                          Get suggestions for cover choice, display order, duplicate review, captions, tags, and social sharing copy. Nothing changes until you approve it.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={portfolioPhotos.length === 0 || aiAssistantStatus === "asking"}
                          onClick={() => void requestAiPortfolioSuggestion("curate")}
                          type="button"
                        >
                          {aiAssistantStatus === "asking" ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                          Suggest portfolio polish
                        </button>
                        <button
                          className={`inline-flex h-9 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold ${
                            isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                          disabled={portfolioPhotos.length === 0 || aiAssistantStatus === "asking"}
                          onClick={() => void requestAiPortfolioSuggestion("social")}
                          type="button"
                        >
                          <Share2 className="size-4" />
                          Write sharing copy
                        </button>
                        <button
                          className={`inline-flex h-9 items-center justify-center rounded-md border px-3 text-sm font-semibold ${
                            isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                          }`}
                          onClick={() => setAiAssistantOpen((current) => !current)}
                          type="button"
                        >
                          {aiAssistantOpen ? "Hide assistant" : "Show assistant"}
                        </button>
                      </div>
                    </div>

                    <div className={`mt-3 rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <label className="grid min-w-0 flex-1 gap-1 text-sm font-semibold" htmlFor="portfolio-description">
                          Portfolio description
                          <textarea
                            className={`min-h-24 resize-y rounded-md border p-2 text-sm font-normal leading-6 outline-none ${fieldClass}`}
                            id="portfolio-description"
                            maxLength={700}
                            onBlur={(event) => persistActiveGalleryField({ description: event.currentTarget.value })}
                            onChange={(event) => {
                              updateActiveGallery({ description: event.target.value })
                              setAiDescriptionUndo(null)
                            }}
                            placeholder="Describe this portfolio in your own words."
                            ref={portfolioDescriptionRef}
                            value={activeGallery.description}
                          />
                          <span className={`text-xs font-normal leading-5 ${mutedTextClass}`}>
                            Edit this at any time. Changes save automatically when you leave the field.
                          </span>
                        </label>
                        {aiDescriptionUndo?.galleryId === activeGallery.id && (
                          <button
                            className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md border px-3 text-xs font-semibold ${
                              isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-[#fbfaf7]"
                            }`}
                            onClick={undoAiPortfolioIntro}
                            type="button"
                          >
                            <RotateCcw className="size-3.5" />
                            Undo AI description
                          </button>
                        )}
                      </div>
                      {aiAssistantNote && (
                        <p aria-live="polite" className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          {aiAssistantNote}
                        </p>
                      )}
                    </div>

                    {aiAssistantOpen && (
                      <div className={`mt-3 rounded-md border p-3 ${isDark ? "border-white/10 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"}`}>
                        {aiAssistantStatus === "error" && (
                          <p className={`rounded-md border px-3 py-2 text-sm ${isDark ? "border-red-400/30 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"}`}>
                            {aiAssistantNote}
                          </p>
                        )}
                        {aiAssistantStatus === "asking" && (
                          <p className={`flex items-center gap-2 text-sm ${mutedTextClass}`}>
                            <Loader2 className="size-4 animate-spin" />
                            Reviewing this portfolio without changing anything...
                          </p>
                        )}
                        {aiAssistantSuggestion ? (
                          <div className="grid gap-3 xl:grid-cols-[1.05fr_0.95fr]">
                            <div className="space-y-3">
                              <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <p className="text-sm font-semibold">Suggested cover</p>
                                    <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                                      {findPortfolioPhoto(aiAssistantSuggestion.coverPhotoId)?.title ?? "No visible cover suggestion yet."}
                                    </p>
                                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>{aiAssistantSuggestion.coverReason}</p>
                                  </div>
                                  <button
                                    className="h-9 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                    disabled={!findPortfolioPhoto(aiAssistantSuggestion.coverPhotoId) || Boolean(findPortfolioPhoto(aiAssistantSuggestion.coverPhotoId)?.hidden)}
                                    onClick={applyAiCoverSuggestion}
                                    type="button"
                                  >
                                    Apply cover
                                  </button>
                                </div>
                              </div>

                              <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <p className="text-sm font-semibold">Suggested display order</p>
                                    <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>{aiAssistantSuggestion.orderReason}</p>
                                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                                      {aiAssistantSuggestion.orderedPhotoIds.length.toLocaleString()} visible photos in suggested order. Hidden photos stay hidden and are not included.
                                    </p>
                                  </div>
                                  <button
                                    className="h-9 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                    disabled={aiAssistantSuggestion.orderedPhotoIds.length === 0}
                                    onClick={applyAiOrderSuggestion}
                                    type="button"
                                  >
                                    Apply order
                                  </button>
                                </div>
                              </div>

                              <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <p className="text-sm font-semibold">Portfolio intro</p>
                                    <p className={`mt-1 text-sm leading-6 ${mutedTextClass}`}>{aiAssistantSuggestion.intro}</p>
                                  </div>
                                  <button
                                    className="h-9 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white"
                                    onClick={applyAiPortfolioIntro}
                                    type="button"
                                  >
                                    Use this description
                                  </button>
                                </div>
                              </div>

                              <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <p className="text-sm font-semibold">Captions and tags</p>
                                    <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                                      {aiAssistantSuggestion.captionUpdates.length.toLocaleString()} caption/tag suggestions. Captions only fill blank caption fields; existing captions are left alone.
                                    </p>
                                  </div>
                                  <button
                                    className="h-9 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                    disabled={aiAssistantSuggestion.captionUpdates.length === 0}
                                    onClick={applyAiCaptionAndTagSuggestions}
                                    type="button"
                                  >
                                    Apply blanks + tags
                                  </button>
                                </div>
                              </div>

                              {aiAssistantSuggestion.duplicateGroups.length > 0 && (
                                <div className={`rounded-md border p-3 ${isDark ? "border-[#d8a84f]/30 bg-[#d8a84f]/10" : "border-[#ead29b] bg-[#fff8e8]"}`}>
                                  <p className="text-sm font-semibold">Possible duplicates to review</p>
                                  <div className="mt-2 space-y-2">
                                    {aiAssistantSuggestion.duplicateGroups.map((group) => (
                                      <p className={`text-xs leading-5 ${mutedTextClass}`} key={group.photoIds.join("-")}>
                                        {group.photoIds.map((photoId) => findPortfolioPhoto(photoId)?.title ?? photoId).join(", ")}: {group.reason}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold">Social Sharing Assistant</p>
                                  <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                                    Copy platform-ready text, then use your configured share buttons below. Instagram, TikTok, and YouTube still copy/open because they do not provide dependable public web-share posting.
                                  </p>
                                </div>
                                {aiAssistantMode && (
                                  <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${aiAssistantMode === "ai" ? "bg-[#e9f1dc] text-[#466026]" : "bg-[#fff8e8] text-[#735223]"}`}>
                                    {aiAssistantMode === "ai" ? "AI" : "Local"}
                                  </span>
                                )}
                              </div>
                              {aiAssistantNote && aiAssistantStatus !== "error" && (
                                <p className={`mt-2 rounded-md border px-3 py-2 text-xs leading-5 ${isDark ? "border-white/10 bg-white/5 text-white/60" : "border-[#ead29b] bg-[#fff8e8] text-[#735223]"}`}>
                                  {aiAssistantNote}
                                </p>
                              )}
                              <div className="mt-3 grid gap-2">
                                {([
                                  ["facebook", "Facebook"],
                                  ["instagram", "Instagram"],
                                  ["linkedin", "LinkedIn"],
                                  ["pinterest", "Pinterest"],
                                  ["x", "X"],
                                  ["email", "Email"],
                                ] as Array<[keyof AiPortfolioSuggestion["socialPosts"], string]>).map(([platform, label]) => (
                                  <div className={`rounded-md border p-2 ${isDark ? "border-white/10" : "border-[#e5ded2]"}`} key={platform}>
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-semibold">{label}</p>
                                      <button
                                        className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs font-semibold ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                                        onClick={() => copyAiSocialPost(platform)}
                                        type="button"
                                      >
                                        <Copy className="size-3.5" />
                                        Copy
                                      </button>
                                    </div>
                                    <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>{aiAssistantSuggestion.socialPosts[platform]}</p>
                                  </div>
                                ))}
                              </div>
                              {renderConfiguredSocialButtons(publicGalleryUrl, activeGallery.name, "AI-assisted portfolio share", "mt-3")}
                            </div>
                          </div>
                        ) : aiAssistantStatus !== "asking" ? (
                          <p className={`text-sm ${mutedTextClass}`}>
                            Run an assistant action to see suggestions here. The assistant uses only this portfolio&apos;s metadata, captions, and visibility settings.
                          </p>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <div className={`rounded-md border p-3 ${surfaceClass}`}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Info className="size-4 text-[#99702d]" />
                          Portfolio info pane
                        </div>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                          Add context for this portfolio. Hidden photos are kept in the portfolio for you, but they are not displayed or shared publicly.
                        </p>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                          When shown, visitors see the location, date, time, and notes on the public portfolio page beneath the photo viewer. When hidden, that entire visitor info panel is removed.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex rounded-md border border-current/10 p-1 text-sm font-medium">
                          <button
                            className={`flex h-9 items-center gap-2 rounded px-3 ${
                              portfolioViewMode === "grid" ? "bg-[#1f2a24] text-white" : mutedTextClass
                            }`}
                            onClick={() => setPortfolioViewMode("grid")}
                            type="button"
                          >
                            <Images className="size-4" />
                            Thumbnail grid
                          </button>
                          <button
                            className={`flex h-9 items-center gap-2 rounded px-3 ${
                              portfolioViewMode === "viewer" ? "bg-[#1f2a24] text-white" : mutedTextClass
                            }`}
                            onClick={() => setPortfolioViewMode("viewer")}
                            type="button"
                          >
                            <Eye className="size-4" />
                            Single image
                          </button>
                        </div>
                        <button
                          className={`flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                            isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                          }`}
                          onClick={() => updateActiveGallery({ infoPaneEnabled: !(activeGallery.infoPaneEnabled ?? false) })}
                          type="button"
                        >
                          {(activeGallery.infoPaneEnabled ?? false) ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          {(activeGallery.infoPaneEnabled ?? false) ? "Hide info" : "Show info"}
                        </button>
                      </div>
                    </div>
                    {(activeGallery.infoPaneEnabled ?? false) && (
                      <div className="mt-3 grid gap-3 lg:grid-cols-3">
                        <label className={`flex items-start gap-3 rounded-md border px-3 py-2 lg:col-span-3 ${fieldClass}`}>
                          <input
                            checked={activeGallery.infoPaneDefaultOpen ?? false}
                            className="mt-0.5 size-4 accent-[#99702d]"
                            onChange={(event) => updateActiveGallery({ infoPaneDefaultOpen: event.target.checked })}
                            type="checkbox"
                          />
                          <span>
                            <span className="block text-xs font-semibold">Open by default</span>
                            <span className={`mt-0.5 block text-xs font-normal leading-5 ${mutedTextClass}`}>
                              Start the Info panel open for visitors. They can still hide and reopen it.
                            </span>
                          </span>
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          <span className="flex items-center gap-2"><MapPin className="size-3.5 text-[#99702d]" /> Location</span>
                          <input
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onBlur={(event) => persistActiveGalleryField({ infoLocation: event.currentTarget.value })}
                            onChange={(event) => updateActiveGallery({ infoLocation: event.target.value })}
                            placeholder="City, region, country"
                            value={activeGallery.infoLocation ?? ""}
                          />
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          <span className="flex items-center gap-2"><Calendar className="size-3.5 text-[#99702d]" /> Date</span>
                          <input
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onBlur={(event) => persistActiveGalleryField({ infoDate: event.currentTarget.value })}
                            onChange={(event) => updateActiveGallery({ infoDate: event.target.value })}
                            type="date"
                            value={activeGallery.infoDate ?? ""}
                          />
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          <span className="flex items-center gap-2"><Clock className="size-3.5 text-[#99702d]" /> Time</span>
                          <input
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onBlur={(event) => persistActiveGalleryField({ infoTime: event.currentTarget.value })}
                            onChange={(event) => updateActiveGallery({ infoTime: event.target.value })}
                            type="time"
                            value={activeGallery.infoTime ?? ""}
                          />
                        </label>
                        <label className="grid gap-1 text-xs font-medium lg:col-span-3">
                          <span className="flex items-center gap-2"><StickyNote className="size-3.5 text-[#99702d]" /> Notes</span>
                          <textarea
                            className={`min-h-24 rounded-md border p-2 text-sm font-normal outline-none ${fieldClass}`}
                            onBlur={(event) => persistActiveGalleryField({ infoNotes: event.currentTarget.value })}
                            onChange={(event) => updateActiveGallery({ infoNotes: event.target.value })}
                            placeholder="Story, travel details, shooting notes, client context, or anything visitors should know."
                            value={activeGallery.infoNotes ?? ""}
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {portfolioViewMode === "grid" ? (
                    <div className={`rounded-md border p-3 ${surfaceClass}`}>
                      <div className={`mb-3 flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-xs ${
                        portfolioSaveStatus === "error"
                          ? "border-red-300 bg-red-50 text-red-700"
                          : isDark
                            ? "border-white/15 bg-white/5 text-white/70"
                            : "border-[#e5ded2] bg-[#fbfaf7] text-[#6f685e]"
                      }`}>
                        <Check className="size-3.5 shrink-0" />
                        <span>
                          {portfolioSaveStatus === "saving"
                            ? "Saving changes automatically…"
                            : portfolioSaveStatus === "error"
                              ? portfolioSaveError || "A change could not be saved. Please try it again."
                              : "No Save button is needed. Cover, visibility, order, and deletion changes save automatically."}
                        </span>
                        {portfolioSaveConflict && (
                          <button
                            className="ml-auto rounded border border-red-300 bg-white px-2 py-1 font-semibold text-red-700 hover:bg-red-50"
                            onClick={() => window.location.reload()}
                            type="button"
                          >
                            Refresh latest data
                          </button>
                        )}
                      </div>
                      {portfolioPhotos.length > 0 ? (
                        <div
                          className="grid gap-3"
                          data-photo-scale={portfolioPhotoScale}
                          style={{
                            gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${portfolioPhotoTileMinimum}px), 1fr))`,
                          }}
                        >
                          {portfolioPhotos.map((photo) => {
                            const isHidden = Boolean(photo.hidden)
                            const isCover = photoMatchesCover(photo, activeGallery.cover, activeGallery.coverPhotoId)
                            const isSubmittedToShowcase = showcaseSubmittedIds.includes(`${activeGallery.id}:${photo.id}`)
                            const photoShareUrl = secureShareUrls[`photo:${activeGallery.id}:${photo.id}`] ?? ""

                            return (
                              <div
                                className={`overflow-hidden rounded-md border ${
                                  isCover ? "border-red-600 ring-2 ring-red-600/45" : isDark ? "border-white/10" : "border-[#ded8cc]"
                                } ${
                                  draggedPhotoId === photo.id ? "opacity-45 ring-2 ring-[#d8a84f]/60" : isHidden ? "bg-black/5 opacity-70 grayscale" : isDark ? "bg-white/5" : "bg-white"
                                }`}
                                draggable
                                onDragEnd={() => {
                                  stopPhotoDragAutoScroll()
                                  setDraggedPhotoId(null)
                                }}
                                onDragOver={(event) => event.preventDefault()}
                                onDragStart={(event) => {
                                  event.dataTransfer.effectAllowed = "move"
                                  event.dataTransfer.setData("text/plain", photo.id)
                                  setDraggedPhotoId(photo.id)
                                }}
                                onDrop={(event) => {
                                  event.preventDefault()
                                  stopPhotoDragAutoScroll()
                                  const droppedPhotoId = event.dataTransfer.getData("text/plain") || draggedPhotoId
                                  if (droppedPhotoId) reorderPortfolioPhoto(droppedPhotoId, photo.id)
                                  setDraggedPhotoId(null)
                                }}
                                key={photo.id}
                              >
                                <button
                                  aria-label={`Open ${photo.title}`}
                                  className="relative block aspect-[3/2] w-full bg-black/5"
                                  disabled={isHidden}
                                  onClick={(event) => {
                                    if (event.detail === 0) openPhotoViewer(photo.id)
                                  }}
                                  onDoubleClick={() => openPhotoViewer(photo.id)}
                                  title="Double-click to enlarge photo"
                                  type="button"
                                >
                                  {isVideoAsset(photo) && !photo.thumbnailUrl ? (
                                    <span className="absolute inset-0 grid place-items-center bg-[#151915] text-white"><Play className="size-10 fill-current" /></span>
                                  ) : (
                                    <Image alt={photo.title} className="object-contain" fill sizes={`(min-width: 640px) ${portfolioPhotoTileMinimum}px, 100vw`} src={getThumbnailUrl(photo)} />
                                  )}
                                  {isVideoAsset(photo) && <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[10px] font-semibold text-white"><Play className="size-3 fill-current" />Video</span>}
                                  {isCover && (
                                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-red-600 px-2 py-1 text-[10px] font-semibold text-white shadow-sm">
                                      <Star className="size-3 fill-current" />
                                      Cover
                                    </span>
                                  )}
                                  {SUBSCRIBER_SHOWCASE_ENABLED && isSubmittedToShowcase && !isHidden && (
                                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-[#d8a84f] px-2 py-1 text-[10px] font-semibold text-[#171814] shadow-sm">
                                      <Star className="size-3 fill-current" />
                                      Showcase
                                    </span>
                                  )}
                                  {!isCover && !isHidden && (
                                    <span className="absolute left-2 top-2 rounded-full border border-white/30 bg-black/45 px-2 py-1 text-[10px] font-semibold text-white shadow-sm">
                                      Drag
                                    </span>
                                  )}
                                  {isHidden && (
                                    <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-semibold text-white">
                                      Hidden
                                    </span>
                                  )}
                                </button>
                                <div className="grid gap-2 border-t border-current/10 p-2">
                                  <span className={`min-w-0 truncate text-xs ${mutedTextClass}`}>{photo.caption || photo.title}</span>
                                  <div className="grid grid-cols-3 gap-2">
                                    <button
                                      className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                                        isCover
                                          ? "border-red-600 bg-red-50 text-red-700"
                                          : isDark
                                            ? "border-white/15 bg-white/10 text-white"
                                            : "border-[#d7d0c4] bg-white text-[#1e211d]"
                                      } disabled:cursor-not-allowed disabled:opacity-50`}
                                      disabled={isCover || isHidden || isVideoAsset(photo)}
                                      onClick={() => setPhotoAsCover(photo)}
                                      type="button"
                                    >
                                      {isCover ? "Current cover" : isVideoAsset(photo) ? "Video" : "Set cover"}
                                    </button>
                                    <button
                                      className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                                        isHidden
                                          ? "border-[#d8a84f] bg-[#fff8e8] text-[#6f4e17]"
                                          : isDark
                                            ? "border-white/15 bg-white/10 text-white"
                                            : "border-[#d7d0c4] bg-white text-[#1e211d]"
                                      }`}
                                      onClick={() => togglePortfolioPhotoVisibility(photo.id, isHidden)}
                                      type="button"
                                    >
                                      {isHidden ? "Unhide" : "Hide"}
                                    </button>
                                    <button
                                      aria-label={`Permanently delete ${photo.title}`}
                                      className={`flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold ${
                                        isDark ? "border-red-400/35 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"
                                      }`}
                                      onClick={() => deletePortfolioPhoto(photo)}
                                      title="Permanent and irreversible"
                                      type="button"
                                    >
                                      <Trash2 className="size-3.5" />
                                      Delete
                                    </button>
                                  </div>
                                  {!isHidden && renderConfiguredSocialButtons(photoShareUrl, photo.caption || photo.title, "photo")}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div className="grid min-h-72 place-items-center p-6">
                          <div className={`flex w-full max-w-md flex-col items-center rounded-md border border-dashed p-8 text-center ${
                            isDark ? "border-white/20 bg-white/5" : "border-[#cfc6b8] bg-[#faf8f4]"
                          }`}>
                            <span className="flex size-11 items-center justify-center rounded-md bg-[#1f2a24] text-white">
                              <ImagePlus className="size-5" />
                            </span>
                            <h3 className="mt-4 text-base font-semibold">Add the first photos or video</h3>
                            <p className={`mt-2 max-w-sm text-sm leading-6 ${mutedTextClass}`}>
                              Select photos, MP4, or MOV files. The first photo becomes the portfolio cover; videos receive playback controls and keep their original download.
                            </p>
                            <div className="mt-4">
                              <BlobUpload galleryId={activeGallery.id} mode="button" onUploaded={handleGalleryPhotoUploaded} />
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                  ) : (
                  <div className={softSurfaceClass}>
                    {activePhoto && (
                      <div className="flex items-center justify-end border-b border-current/10 p-3">
                        <button
                          className={`flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold ${
                            isDark ? "border-red-400/35 bg-red-500/10 text-red-100" : "border-red-200 bg-red-50 text-red-700"
                          }`}
                          onClick={() => deletePortfolioPhoto(activePhoto)}
                          title="Permanent and irreversible"
                          type="button"
                        >
                          <Trash2 className="size-4" />
                          Delete {activeAssetIsVideo ? "video" : "photo"} permanently
                        </button>
                      </div>
                    )}
                    <div
                      className="relative flex min-h-[56vh] touch-pan-y items-center justify-center border-b border-current/10 bg-black/[0.04] p-4 md:min-h-[64vh]"
                      onTouchEnd={(event) => handleViewerTouchEnd(event.changedTouches[0]?.clientX ?? 0)}
                      onTouchStart={(event) => setTouchStartX(event.changedTouches[0]?.clientX ?? null)}
                    >
                      {galleryItemCount > 1 && (
                        <button
                          aria-label="Previous photo"
                          className={`absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm ${
                            isDark ? "border-white/15 bg-black/55 text-white" : "border-[#d7d0c4] bg-white/90 text-[#1e211d]"
                          }`}
                          onClick={showPreviousPhoto}
                          type="button"
                        >
                          <ChevronLeft className="size-5" />
                        </button>
                      )}
                      <div className="relative h-[52vh] w-full max-w-6xl md:h-[60vh]">
                        {activeAssetIsVideo ? (
                          <video
                            aria-label={activePhoto?.title ?? `${activeGallery.name} video`}
                            className="size-full bg-black object-contain"
                            controls
                            playsInline
                            poster={activePhoto?.thumbnailUrl ? getThumbnailUrl(activePhoto) : undefined}
                            preload="metadata"
                            src={activeImageSource}
                          />
                        ) : (
                          <button
                            aria-label="Return to thumbnail grid"
                            className="relative size-full cursor-zoom-out"
                            onClick={() => setPortfolioViewMode("grid")}
                            title="Click once to return to thumbnails"
                            type="button"
                          >
                            <Image
                              alt=""
                              aria-hidden="true"
                              className="object-contain"
                              fill
                              priority
                              sizes="(min-width: 1280px) 72vw, 100vw"
                              style={activeImageStyle}
                              src={activeThumbnailSource}
                            />
                            <Image
                              alt={activePhoto?.title ?? `${activeGallery.name} cover`}
                              className={`object-contain transition-opacity duration-150 ${portfolioViewerFullLoaded ? "opacity-100" : "opacity-0"}`}
                              fill
                              onLoad={() => setPortfolioViewerFullLoaded(true)}
                              priority
                              sizes="(min-width: 1280px) 72vw, 100vw"
                              style={activeImageStyle}
                              src={activeImageSource}
                            />
                          </button>
                        )}
                        {isActiveImageCover && (
                          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-[#f4d47e] bg-[#d8a84f] px-3 py-1 text-xs font-semibold text-[#171814] shadow-lg">
                            <Star className="size-3.5 fill-current" />
                            Cover
                          </div>
                        )}
                        {SUBSCRIBER_SHOWCASE_ENABLED && isActivePhotoSubmittedToShowcase && (
                          <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-[#f4d47e] bg-[#d8a84f] px-3 py-1 text-xs font-semibold text-[#171814] shadow-lg">
                            <Star className="size-3.5 fill-current" />
                            Showcase
                          </div>
                        )}
                      </div>
                      {galleryItemCount > 1 && (
                        <button
                          aria-label="Next photo"
                          className={`absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm ${
                            isDark ? "border-white/15 bg-black/55 text-white" : "border-[#d7d0c4] bg-white/90 text-[#1e211d]"
                          }`}
                          onClick={showNextPhoto}
                          type="button"
                        >
                          <ChevronRight className="size-5" />
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-semibold">{activeGallery.client}</p>
                        <p className={`mt-1 text-sm ${mutedTextClass}`}>
                          {activePhotoIndex === -1
                            ? `Cover image, ${renderablePhotos.length.toLocaleString()} portfolio items`
                            : renderablePhotos.length > 0
                            ? `${activePhotoIndex + 1} of ${renderablePhotos.length.toLocaleString()} portfolio items`
                            : `${activePhotos.length.toLocaleString()} originals in portfolio storage`}
                          {hiddenPhotos.length > 0 ? `, ${hiddenPhotos.length.toLocaleString()} hidden` : ""}
                        </p>
                        {activePhoto && (
                          <div className="mt-3 grid gap-2 md:max-w-xl">
                            {SUBSCRIBER_SHOWCASE_ENABLED && showcaseSubmitStatus !== "idle" && (
                              <p className={`rounded-md px-3 py-2 text-xs font-medium ${
                                showcaseSubmitStatus === "submitted"
                                  ? isDark
                                    ? "bg-[#d8a84f]/20 text-[#f7dd9a]"
                                    : "bg-[#fff8e8] text-[#735223]"
                                  : isDark
                                    ? "bg-white/10 text-white/70"
                                    : "bg-[#f4f0e8] text-[#777064]"
                              }`}>
                                {showcaseSubmitStatus === "submitted"
                                  ? "Submitted to PhotoView.io Showcase. In this prototype it appears immediately on the Showcase page."
                                  : showcaseSubmitStatus === "removed"
                                    ? "Removed from PhotoView.io Showcase. It will no longer appear on the public Showcase page."
                                    : "This photo is already in Showcase."}
                              </p>
                            )}
                            <input
                              aria-describedby="portfolio-caption-guidance"
                              aria-label="Display caption"
                              className={`h-9 rounded-md border px-3 text-sm outline-none ${fieldClass}`}
                              maxLength={240}
                              onChange={(event) => updateCurrentPhotoCaption(event.target.value)}
                              onBlur={(event) => persistPhotoCaption(activeGallery.id, activePhoto.id, event.target.value)}
                              placeholder="Add a display caption"
                              value={activePhoto.caption ?? ""}
                            />
                            <p
                              className={`rounded-md border px-3 py-2 text-sm leading-6 ${
                                isDark ? "border-[#d8a84f]/40 bg-[#d8a84f]/10 text-[#f7dd9a]" : "border-[#e8d3a3] bg-[#fff8e8] text-[#735223]"
                              }`}
                              id="portfolio-caption-guidance"
                            >
                              <strong>To show captions:</strong> Open Settings &gt; Portfolio, select this portfolio, then find Photo display text and check Caption. If a caption is blank, no caption text is shown for that image.
                            </p>
                            <div className="flex gap-2">
                              <button
                                className={`h-8 rounded-md border px-3 text-xs font-medium ${
                                  isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                                } disabled:opacity-45`}
                                disabled={activePhotoIndex <= 0}
                                onClick={() => moveCurrentPhoto(-1)}
                                type="button"
                              >
                                Move left
                              </button>
                              <button
                                className={`h-8 rounded-md border px-3 text-xs font-medium ${
                                  isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                                } disabled:opacity-45`}
                                disabled={activePhotoIndex < 0 || activePhotoIndex >= renderablePhotos.length - 1}
                                onClick={() => moveCurrentPhoto(1)}
                                type="button"
                              >
                                Move right
                              </button>
                            </div>
                            {renderConfiguredSocialButtons(
                              secureShareUrls[`photo:${activeGallery.id}:${activePhoto.id}`] ?? "",
                              activePhoto.caption || activePhoto.title,
                              "photo",
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {renderablePhotos.length > 0 && (
                      <div className="border-t border-current/10 p-3">
                        <div className="flex gap-2 overflow-x-auto pb-2">
                          {renderablePhotos.map((photo, index) => (
                            <button
                              aria-label={`Show ${photo.title}`}
                              className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-md border ${
                                index === activePhotoIndex
                                  ? "border-[#d8a84f] ring-2 ring-[#d8a84f]/45"
                                  : isDark
                                    ? "border-white/10"
                                    : "border-[#e5ded2]"
                              }`}
                              key={photo.id}
                              onClick={() => setActivePhotoIndex(index)}
                              type="button"
                            >
                              {isVideoAsset(photo) && !photo.thumbnailUrl ? (
                                <span className="absolute inset-0 grid place-items-center bg-[#151915] text-white"><Play className="size-7 fill-current" /></span>
                              ) : (
                                <Image alt={photo.title} className="object-contain" fill sizes="112px" src={getThumbnailUrl(photo)} />
                              )}
                              {isVideoAsset(photo) && <span className="absolute bottom-1 left-1 rounded-full bg-black/70 p-1 text-white"><Play className="size-3 fill-current" /></span>}
                              {photoMatchesCover(photo, activeGallery.cover, activeGallery.coverPhotoId) && (
                                <span className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full border border-[#f4d47e] bg-[#d8a84f] text-[#171814] shadow-md">
                                  <Star className="size-3.5 fill-current" />
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="space-y-5">
                {settingsTab === "setup" && (
                  <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                    <div className="flex flex-col gap-3 border-b border-current/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">Social media accounts</h2>
                        <p className={`mt-1 text-sm leading-6 ${mutedTextClass}`}>
                          Add the social accounts you use to promote your work. These accounts become the social buttons in Sharing, so you can select a portfolio link and send it to the right platform from one place.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {renderSettingsSaveControl()}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                      <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <User className="size-4 text-[#99702d]" />
                          Social media accounts
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Enter an @handle, handle, or full public URL. PhotoView.io turns handles into the correct account link when you leave the field or save. Leave a platform blank to hide it.
                        </p>
                        <div className="mt-3 grid gap-3">
                          {socialAccountFields.map((platform) => (
                            <label className="grid gap-1 text-xs font-medium" key={platform.key}>
                              {platform.label}
                              <input
                                className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                                onChange={(event) =>
                                  setSiteSettings((current) => ({
                                    ...current,
                                    socialAccounts: {
                                      ...current.socialAccounts,
                                      [platform.key]: event.target.value,
                                    },
                                  }))
                                }
                                onBlur={(event) => {
                                  const normalizedValue = normalizeSocialAccountInput(platform.key, event.target.value)
                                  setSiteSettings((current) => ({
                                    ...current,
                                    socialAccounts: {
                                      ...current.socialAccounts,
                                      [platform.key]: normalizedValue,
                                    },
                                  }))
                                }}
                                placeholder={platform.placeholder}
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                type="text"
                                value={siteSettings.socialAccounts[platform.key]}
                              />
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Share2 className="size-4 text-[#99702d]" />
                          How these buttons work
                        </div>
                        <div className={`mt-3 grid gap-3 text-sm leading-6 ${mutedTextClass}`}>
                          <p>
                            In the Sharing tab, first choose the link target: all portfolios or one specific portfolio. The social buttons you enable here will appear under that generated link.
                          </p>
                          <p>
                            Facebook, LinkedIn, Pinterest, and X open their web share composer with the selected link. Instagram, TikTok, and YouTube do not offer reliable public web-share posting, so PhotoView.io copies the link and opens your configured account page.
                          </p>
                          <p>
                            This setup is for subscriber-owned accounts. Visitor-facing social buttons are still controlled separately by Visitor chrome and public sharing settings.
                          </p>
                          <p>
                            For a LinkedIn company page or any uncommon account address, paste the full public URL instead of a handle.
                          </p>
                        </div>
                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                          {socialAccountFields.map((platform) => {
                            const isConnected = Boolean(siteSettings.socialAccounts[platform.key].trim())

                            return (
                              <div className="flex items-center justify-between rounded-md border border-[#e5ded2] px-3 py-2 text-sm" key={platform.key}>
                                <span className="flex items-center gap-2">
                                  <span className="flex size-7 items-center justify-center rounded-full bg-[#fff8e8] text-[#735223]">
                                    <SocialIcon platform={platform.key} />
                                  </span>
                                  {platform.label}
                                </span>
                                <span className={`text-xs ${isConnected ? "text-[#466026]" : mutedTextClass}`}>
                                  {isConnected ? "Connected" : "Hidden"}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      <div className="rounded-md border border-[#e5ded2] p-3 xl:col-span-2">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex items-center gap-3 text-sm font-semibold">
                              <Upload className="size-4 text-[#99702d]" />
                              Lightroom Plugin
                            </div>
                            <p className={`mt-2 max-w-3xl text-xs leading-5 ${mutedTextClass}`}>
                              Use the Imports tab to enable the Lightroom Classic plugin, copy the API URL and API key, and follow the installation steps. Once configured, Lightroom can export selected photos directly into a PhotoView.io portfolio without uploading them manually.
                            </p>
                          </div>
                          <button
                            className="h-9 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                            onClick={() => setSettingsTab("imports")}
                            type="button"
                          >
                            Configure imports
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === "account" && (
                  <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                    <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">My Account</h2>
                        <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                          See the subscriber plan, storage, and next billing date for this PhotoView.io workspace. Billing changes open securely in Stripe.
                        </p>
                        <div className="mt-3 inline-flex flex-wrap items-center gap-x-2 rounded-md border border-[#d8caa8] bg-[#fffaf0] px-3 py-2 text-sm text-[#4d402c]">
                          <span className="font-semibold">Signed in as</span>
                          <span className="break-all">{subscriberEmail}</span>
                        </div>
                      </div>
                      <Link
                        className="flex h-10 items-center justify-center gap-2 rounded-md border border-[#d7d0c4] bg-white px-3 text-sm font-semibold text-[#1e211d]"
                        href="/account"
                      >
                        <User className="size-4" />
                        Open full account
                      </Link>
                    </div>

                    {accountSummaryStatus === "loading" && (
                      <div className="mt-4 grid gap-4 md:grid-cols-4">
                        {["Plan", "Status", "Billing", "Next billing"].map((label) => (
                          <div className="min-h-28 rounded-md border border-[#e5ded2] p-3" key={label}>
                            <p className={`text-xs uppercase tracking-[0.18em] ${mutedTextClass}`}>{label}</p>
                            <div className="mt-5 h-6 w-24 rounded bg-black/10" />
                            <div className="mt-3 h-3 w-32 rounded bg-black/10" />
                          </div>
                        ))}
                      </div>
                    )}

                    {accountSummaryStatus === "error" && (
                      <div className="mt-4 rounded-md border border-[#e5ded2] bg-[#fff8e8] p-4">
                        <p className="font-semibold text-[#735223]">Account details need a refresh.</p>
                        <p className={`mt-2 text-sm leading-6 ${mutedTextClass}`}>
                          Open the full account page to check the subscriber record, billing status, and Stripe connection.
                        </p>
                        <Link
                          className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white"
                          href="/account"
                        >
                          Open My Account
                        </Link>
                      </div>
                    )}

                    {accountSummary && (
                      <div className="mt-4 space-y-4">
                        <div className="grid gap-4 md:grid-cols-4">
                          <div className="rounded-md border border-[#e5ded2] p-3">
                            <p className={`text-xs uppercase tracking-[0.18em] ${mutedTextClass}`}>Current plan</p>
                            <p className="mt-3 text-2xl font-semibold">{accountSummary.planName}</p>
                            <p className={`mt-1 text-xs ${mutedTextClass}`}>
                              {accountSummary.billingCycle === "ANNUAL" ? "Annual billing" : "Monthly billing"}
                            </p>
                          </div>
                          <div className="rounded-md border border-[#e5ded2] p-3">
                            <p className={`text-xs uppercase tracking-[0.18em] ${mutedTextClass}`}>Status</p>
                            <p className="mt-3 text-2xl font-semibold">
                              {formatAccountStatus(accountSummary.status, accountSummary.cancelAtPeriodEnd)}
                            </p>
                            <p className={`mt-1 text-xs ${mutedTextClass}`}>{accountSummary.workspaceName}</p>
                          </div>
                          <div className="rounded-md border border-[#e5ded2] p-3">
                            <p className={`text-xs uppercase tracking-[0.18em] ${mutedTextClass}`}>Storage</p>
                            <p className="mt-3 text-2xl font-semibold">{formatBytes(accountSummary.storageLimitBytes)}</p>
                            <p className={`mt-1 text-xs ${mutedTextClass}`}>Plan allowance</p>
                          </div>
                          <div className="rounded-md border border-[#e5ded2] p-3">
                            <p className={`text-xs uppercase tracking-[0.18em] ${mutedTextClass}`}>Next billing date</p>
                            <p className="mt-3 text-2xl font-semibold">
                              {formatAccountDate(accountSummary.currentPeriodEnd ?? accountSummary.trialEndsAt)}
                            </p>
                            <p className={`mt-1 text-xs ${mutedTextClass}`}>
                              {accountSummary.trialEndsAt ? `Trial ends ${formatAccountDate(accountSummary.trialEndsAt)}` : "Stripe managed"}
                            </p>
                          </div>
                        </div>

                        <div className="max-w-2xl">
                          <AccountUsageMeter
                            label="Storage usage"
                            limit={accountSummary.storageLimitBytes}
                            mutedTextClass={mutedTextClass}
                            percent={accountSummary.storagePercent}
                            used={accountSummary.storageUsedBytes}
                          />
                        </div>

                        <div className="rounded-md border border-[#e5ded2] p-3">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-sm font-semibold">Billing controls</p>
                              <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                                These buttons open the secure Stripe customer portal. From there, subscribers can upgrade or downgrade, change the credit card, cancel, or view invoices.
                              </p>
                            </div>
                            {!accountSummary.stripeCustomerId && (
                              <span className="rounded-full bg-[#fff8e8] px-3 py-1 text-xs font-semibold text-[#735223]">
                                Stripe setup needed
                              </span>
                            )}
                          </div>
                          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                            <AccountPortalButton icon={<Sparkles className="size-4" />} primary>
                              Upgrade or downgrade
                            </AccountPortalButton>
                            <AccountPortalButton flow="payment_method_update" icon={<CreditCard className="size-4" />}>
                              Change card
                            </AccountPortalButton>
                            <AccountPortalButton icon={<ReceiptText className="size-4" />}>
                              View invoices
                            </AccountPortalButton>
                            <AccountPortalButton icon={<X className="size-4" />}>
                              Cancel subscription
                            </AccountPortalButton>
                          </div>
                        </div>

                        <div className="rounded-md border border-[#e5ded2] p-3">
                          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                              <p className="flex items-center gap-2 text-sm font-semibold">
                                <Gift className="size-4 text-[#99702d]" />
                                Your referral link
                              </p>
                              <p className={`mt-1 max-w-3xl text-xs leading-5 ${mutedTextClass}`}>
                                Share PhotoView.io with another photographer. When their trial becomes paid, this account receives one permanent 1 GB storage bonus. It is awarded once, not every year, and never adds free months.
                              </p>
                            </div>
                            <span className="w-fit rounded-full bg-[#fff8e8] px-3 py-1 text-xs font-semibold text-[#735223]">
                              {accountSummary.referral.convertedCount} converted
                            </span>
                          </div>
                          <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
                            <input
                              className={`h-10 min-w-0 rounded-md border px-3 text-sm outline-none ${fieldClass}`}
                              readOnly
                              value={accountSummary.referral.referralUrl}
                            />
                            <button
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white"
                              onClick={() => navigator.clipboard.writeText(accountSummary.referral.referralUrl)}
                              type="button"
                            >
                              <Copy className="size-4" />
                              Copy link
                            </button>
                          </div>
                          <div className={`mt-3 grid gap-2 text-xs leading-5 ${mutedTextClass} sm:grid-cols-3`}>
                            <p><span className="font-semibold text-current">Pending:</span> {accountSummary.referral.pendingCount}</p>
                            <p><span className="font-semibold text-current">Capacity earned:</span> {formatBytes(accountSummary.referral.earnedStorageBytes)}</p>
                            <p><span className="font-semibold text-current">Reward:</span> 1 GB once per paid referral; no free months</p>
                          </div>
                          <p className={`mt-3 text-xs leading-5 ${mutedTextClass}`}>{accountSummary.referral.rewardDescription}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {settingsTab === "websites" && (
                  <WebsiteManagementPanel
                    fieldClass={fieldClass}
                    mutedTextClass={mutedTextClass}
                    surfaceClass={surfaceClass}
                  />
                )}

                {settingsTab === "design" && (
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">Site settings</h2>
                      <p className={`mt-1 text-xs ${mutedTextClass}`}>Design the public portfolio experience, preview it with the active gallery, then save.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {renderSettingsSaveControl()}
                    </div>
                  </div>

                  <div className={`mt-4 rounded-md border p-4 ${isDark ? "border-white/10 bg-white/[0.04]" : "border-[#e5ded2] bg-[#fbfaf7]"}`}>
                    <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
                      <div className="flex items-start gap-3">
                        <ImagePlus className="mt-0.5 size-4 shrink-0 text-[#99702d]" />
                        <div>
                          <h3 className="text-sm font-semibold">Home page Hero</h3>
                          <p className={`mt-2 max-w-sm text-xs leading-5 ${mutedTextClass}`}>
                            Controls the first impression on the public website. Use rotating portfolio covers, one static photograph, or the Hero video selected in My Website. Dimming affects the displayed media without changing the original file.
                          </p>
                          <button
                            className="mt-3 h-8 rounded-md border border-[#d7d0c4] bg-white px-3 text-xs font-semibold text-[#1e211d]"
                            onClick={() => {
                              setActivePanel("website")
                              showWebsiteControl("home:hero", "media")
                            }}
                            type="button"
                          >
                            Open Hero controls
                          </button>
                        </div>
                      </div>

                      <div className="grid min-w-0 gap-4 lg:grid-cols-[220px_minmax(260px,1fr)_240px] lg:items-start">
                        <label className="grid gap-1 text-xs font-medium">
                          Display mode
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) => {
                              const nextMode = event.target.value as "rotate" | "static"
                              const staticSource = siteSettings.homeCoverImage || websiteHeroImageSource
                              setSiteSettings((current) => ({ ...current, homeCoverMode: nextMode }))
                              setWebsiteSettings((current) => nextMode === "rotate"
                                ? { ...current, heroImageMode: "featured" }
                                : { ...current, heroImageMode: "upload", heroImageUrl: staticSource })
                            }}
                            value={isWebsiteHeroVideo ? "video" : siteSettings.homeCoverMode}
                          >
                            {isWebsiteHeroVideo && <option value="video">Hero video</option>}
                            <option value="rotate">Rotate cover images</option>
                            <option value="static">Static image</option>
                          </select>
                        </label>

                        <div className="min-w-0">
                          {isWebsiteHeroVideo ? (
                            <div className={`rounded-md border px-3 py-2 text-xs leading-5 ${isDark ? "border-white/10 bg-black/15" : "border-[#e5ded2] bg-white"} ${mutedTextClass}`}>
                              <p className="font-semibold text-current">A video is currently your website Hero.</p>
                              <p className="mt-1">It plays silently in a loop. The dim control on this page overlays the video as well as photographs, keeping Hero text readable.</p>
                            </div>
                          ) : siteSettings.homeCoverMode === "static" ? (
                            <div>
                              <p className={`mb-2 text-xs leading-5 ${mutedTextClass}`}>Choose the single image visitors see on the home page.</p>
                              <div className="flex gap-2 overflow-x-auto pb-1">
                                {homeCoverOptions.slice(0, 10).map((cover, index) => (
                                  <button
                                    aria-label={`Use home page image ${index + 1}`}
                                    className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-md border ${
                                      siteSettings.homeCoverImage === cover ? "border-[#b08336] ring-2 ring-[#ead29b]" : "border-[#ded8cc]"
                                    }`}
                                    key={cover}
                                    onClick={() =>
                                      {
                                        setSiteSettings((current) => ({
                                          ...current,
                                          homeCoverImage: cover,
                                          homeCoverMode: "static",
                                        }))
                                        setWebsiteSettings((current) => ({
                                          ...current,
                                          heroImageMode: "upload",
                                          heroImageUrl: cover,
                                        }))
                                      }
                                    }
                                    type="button"
                                  >
                                    <Image alt={`Home page image option ${index + 1}`} className="object-cover" fill sizes="96px" src={cover} />
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className={`rounded-md border px-3 py-2 text-xs leading-5 ${isDark ? "border-white/10 bg-black/15" : "border-[#e5ded2] bg-white"} ${mutedTextClass}`}>
                              Rotates through portfolio cover images every 2 seconds. Use this when the home page should feel like a live showcase of the subscriber&apos;s work.
                            </p>
                          )}
                        </div>

                        <div className={`grid gap-2 rounded-md border p-3 ${isDark ? "border-white/10 bg-black/15" : "border-[#e5ded2] bg-white"}`}>
                          <label className="flex items-center justify-between gap-3 text-xs font-medium">
                            <span>Dim Hero media</span>
                            <input
                              checked={websiteSettings.heroOverlayStrength > 0}
                              className="size-4 accent-[#d8a84f]"
                              onChange={(event) => {
                                const enabled = event.target.checked
                                setSiteSettings((current) => ({ ...current, homeCoverDimEnabled: enabled }))
                                setWebsiteSettings((current) => ({
                                  ...current,
                                  heroOverlayStrength: enabled ? Math.max(15, siteSettings.homeCoverDimPercent) : 0,
                                }))
                              }}
                              type="checkbox"
                            />
                          </label>
                          <p className={`text-[11px] leading-4 ${mutedTextClass}`}>Adds a soft overlay to either a Hero photograph or Hero video so text stays readable.</p>
                          {websiteSettings.heroOverlayStrength > 0 && (
                            <div className="flex h-9 items-center gap-3">
                              <input
                                aria-label="Home page Hero media dim amount"
                                className="min-w-0 flex-1 accent-[#d8a84f]"
                                max="90"
                                min="0"
                                onChange={(event) => {
                                  const nextPercent = Number(event.target.value)
                                  setSiteSettings((current) => ({ ...current, homeCoverDimPercent: nextPercent }))
                                  setWebsiteSettings((current) => ({ ...current, heroOverlayStrength: nextPercent }))
                                }}
                                type="range"
                                value={websiteSettings.heroOverlayStrength}
                              />
                              <span className={`w-10 text-right text-xs font-normal ${mutedTextClass}`}>{websiteSettings.heroOverlayStrength}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
                    <div className="rounded-md border border-[#e5ded2] p-3 lg:flex lg:min-h-0 lg:flex-col">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 text-sm font-semibold">
                            <Images className="size-4 text-[#99702d]" />
                            Gallery templates
                          </div>
                          <span className={`text-xs ${mutedTextClass}`}>{activeTemplatePreview.label}</span>
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Templates are starting points for how portfolios feel: cinematic, editorial, compact, event-focused, and more. Hover previews the layout on the right; clicking applies the preset and updates the controls below.
                        </p>
                      <div
                        className="mt-3 grid h-[470px] min-h-[320px] max-h-[60vh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:h-0 lg:min-h-[470px] lg:max-h-none lg:flex-1 lg:grid-cols-1 xl:grid-cols-2"
                        data-testid="gallery-template-scroll-region"
                      >
                        {(Object.entries(siteTemplatePresets) as Array<[SiteSettings["siteTemplate"], typeof siteTemplatePresets[SiteSettings["siteTemplate"]]]>).map(([templateKey, template]) => (
                          <button
                            className={`rounded-md border p-3 text-left transition ${
                              siteSettings.siteTemplate === templateKey
                                ? "border-[#b08336] bg-[#fff8e8] ring-2 ring-[#ead29b]"
                                : isDark
                                  ? "border-white/15 bg-white/5 hover:bg-white/10"
                                  : "border-[#e5ded2] bg-white hover:bg-[#fbf8f2]"
                            }`}
                            key={templateKey}
                            onBlur={() => setPreviewTemplate(null)}
                            onFocus={() => setPreviewTemplate(templateKey)}
                            onMouseEnter={() => setPreviewTemplate(templateKey)}
                            onMouseLeave={() => setPreviewTemplate(null)}
                            onClick={() =>
                              setSiteSettings((current) => ({
                                ...current,
                                galleryDensity: template.galleryDensity,
                                pageWidth: template.pageWidth,
                                publicBackground: template.publicBackground,
                                showBreadcrumbs: template.showBreadcrumbs,
                                showGalleryImageCounts: template.showGalleryImageCounts,
                                showGalleryLabels: template.showGalleryLabels,
                                showSiteMenu: template.showSiteMenu,
                                siteAccentColor: template.accent,
                                siteTemplate: templateKey,
                                tileShape: template.tileShape,
                              }))
                            }
                            type="button"
                          >
                            <span className="flex items-start justify-between gap-3">
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">{template.label}</span>
                                <span className={`mt-1 block text-xs leading-5 ${siteSettings.siteTemplate === templateKey ? "text-[#735223]" : mutedTextClass}`}>
                                  {template.useCase}
                                </span>
                              </span>
                              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                siteSettings.siteTemplate === templateKey ? "bg-[#d8a84f] text-[#171814]" : "bg-black/5 text-[#777064]"
                              }`}>
                                {siteSettings.siteTemplate === templateKey ? "Selected" : "View"}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-md border border-[#e5ded2] bg-[#fbfaf7] p-3">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">Live gallery preview</p>
                          <label className={`mt-1 flex items-center gap-2 text-xs ${mutedTextClass}`}>
                            <span className="shrink-0">Preview portfolio</span>
                            <select
                              aria-label="Portfolio shown in live gallery preview"
                              className={`h-8 min-w-0 max-w-64 rounded-md border px-2 text-xs font-medium outline-none ${fieldClass}`}
                              onChange={(event) => setActiveGalleryId(event.target.value)}
                              value={activeGallery.id}
                            >
                              {galleries.map((gallery) => (
                                <option key={gallery.id} value={gallery.id}>{gallery.name}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <span className="rounded-full bg-[#1f2a24] px-3 py-1 text-xs font-medium text-white">
                          {previewTemplate ? "Hover preview" : "Selected template"}
                        </span>
                      </div>
                      <TemplateGalleryPreview
                        gallery={activeGallery}
                        photos={renderablePhotos}
                        template={activeTemplatePreview}
                        templateKey={activeTemplatePreviewKey}
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-3">
                    <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Settings2 className="size-4 text-[#99702d]" />
                          Design scope
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Choose where these design changes are intended to apply. In this prototype the settings are site-level, but the scope prepares the dashboard for per-homepage or per-gallery customization later.
                        </p>
                      <label className="mt-3 grid gap-1 text-xs font-medium">
                        Apply changes to
                        <select
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) =>
                            setSiteSettings((current) => ({
                              ...current,
                              designScope: event.target.value as SiteSettings["designScope"],
                            }))
                          }
                          value={siteSettings.designScope}
                        >
                          <option value="entire-site">Entire site</option>
                          <option value="homepage">Homepage experience</option>
                          <option value="all-galleries">All portfolio galleries</option>
                        </select>
                      </label>
                    </div>

                    <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Sun className="size-4 text-[#99702d]" />
                          Theme and background
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          The background controls the public viewing canvas. Black feels cinematic, white feels editorial, and the accent color is used for selected states, highlights, and calls to action.
                        </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                        <label className="grid gap-1 text-xs font-medium">
                          Public background
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) =>
                              setSiteSettings((current) => ({
                                ...current,
                                publicBackground: event.target.value as SiteSettings["publicBackground"],
                              }))
                            }
                            value={siteSettings.publicBackground}
                          >
                            <option value="black">Pure black</option>
                            <option value="soft-black">Soft black</option>
                            <option value="white">White gallery</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          Accent color
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) =>
                              setSiteSettings((current) => ({
                                ...current,
                                siteAccentColor: event.target.value as SiteSettings["siteAccentColor"],
                              }))
                            }
                            value={siteSettings.siteAccentColor}
                          >
                            <option value="gold">Gallery gold</option>
                            <option value="emerald">Launch green</option>
                            <option value="blue">Cool blue</option>
                            <option value="white">Minimal white</option>
                          </select>
                        </label>
                      </div>
                    </div>

                    <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Folder className="size-4 text-[#99702d]" />
                          Portfolio layout
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Density changes how many portfolio covers fit on screen. Width controls whether the grid feels full-bleed or contained. Corners tune the visual style without changing the images.
                        </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                        <label className="grid gap-1 text-xs font-medium">
                          Density
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) =>
                              setSiteSettings((current) => ({
                                ...current,
                                galleryDensity: event.target.value as SiteSettings["galleryDensity"],
                              }))
                            }
                            value={siteSettings.galleryDensity}
                          >
                            <option value="immersive">Immersive covers</option>
                            <option value="balanced">Balanced grid</option>
                            <option value="compact">Compact browsing</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          Width
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) =>
                              setSiteSettings((current) => ({
                                ...current,
                                pageWidth: event.target.value as SiteSettings["pageWidth"],
                              }))
                            }
                            value={siteSettings.pageWidth}
                          >
                            <option value="full">Edge-to-edge</option>
                            <option value="wide">Wide contained</option>
                            <option value="contained">Editorial contained</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          Corners
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) =>
                              setSiteSettings((current) => ({
                                ...current,
                                tileShape: event.target.value as SiteSettings["tileShape"],
                              }))
                            }
                            value={siteSettings.tileShape}
                          >
                            <option value="square">Sharp</option>
                            <option value="soft">Soft</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                    <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Images className="size-4 text-[#99702d]" />
                          Page content
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          These switches show or hide product-page sections. Turn off sections that do not matter for the current site so the page stays focused and easy to scan.
                        </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {[
                          ["productPreview", "Product preview blocks"],
                          ["mobileShowcase", "Mobile showcase section"],
                          ["comparison", "Platform comparison"],
                          ["lightroomWorkflow", "Lightroom workflow"],
                          ["roadmap", "Roadmap / backend section"],
                        ].map(([key, label]) => (
                          <label className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-[#e5ded2] px-3 py-2 text-sm font-medium" key={key}>
                            <span>{label}</span>
                            <input
                              checked={siteSettings.homeContentBlocks[key as keyof SiteSettings["homeContentBlocks"]]}
                              className="size-4 accent-[#d8a84f]"
                              onChange={(event) =>
                                setSiteSettings((current) => ({
                                  ...current,
                                  homeContentBlocks: {
                                    ...current.homeContentBlocks,
                                    [key]: event.target.checked,
                                  },
                                }))
                              }
                              type="checkbox"
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Globe2 className="size-4 text-[#99702d]" />
                          Visitor access
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          These are global visitor permissions. Downloads and copy links affect public controls; HDR prefers higher-quality display assets when available, with longer load times.
                        </p>
                      <div className="mt-3 grid gap-2">
                        {[
                          ["allowVisitorDownloads", "Allow downloads", Download],
                          ["allowVisitorCopy", "Allow copy links", Copy],
                          ["preferHdrDisplay", "Prefer HDR display", Eye],
                        ].map(([key, label, Icon]) => {
                          const SettingIcon = Icon as typeof Eye
                          return (
                            <label className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-[#e5ded2] px-3 py-2 text-sm font-medium" key={key as string}>
                              <span className="flex items-center gap-3">
                                <SettingIcon className="size-4 text-[#99702d]" />
                                {label as string}
                              </span>
                              <input
                                checked={Boolean(siteSettings[key as keyof SiteSettings])}
                                className="size-4 accent-[#d8a84f]"
                                onChange={(event) =>
                                  setSiteSettings((current) => ({
                                    ...current,
                                    [key as string]: event.target.checked,
                                  }))
                                }
                                type="checkbox"
                              />
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-md border border-[#e5ded2] p-3">
                      <div className="flex items-center gap-3 text-sm font-semibold">
                        <Eye className="size-4 text-[#99702d]" />
                        Visitor chrome
                      </div>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        Chrome means the extra interface around the photos: menus, breadcrumbs, labels, and image counts. Fewer controls creates a cleaner showcase; more controls improves navigation.
                      </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                      {[
                        ["showSiteMenu", "Site menu"],
                        ["showSocialLinks", "Social sharing"],
                        ["showBreadcrumbs", "Breadcrumb"],
                        ["showGalleryLabels", "Gallery labels"],
                        ["showGalleryImageCounts", "Image counts"],
                      ].map(([key, label]) => (
                        <label className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-[#e5ded2] px-3 py-2 text-sm font-medium" key={key}>
                          <span>{label}</span>
                          <input
                            checked={Boolean(siteSettings[key as keyof SiteSettings])}
                            className="size-4 accent-[#d8a84f]"
                            onChange={(event) =>
                              setSiteSettings((current) => ({
                                ...current,
                                [key]: event.target.checked,
                              }))
                            }
                            type="checkbox"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                )}
  
              {settingsTab === "imports" && (
              <div
                aria-labelledby={`import-tab-${importWorkspaceTab}`}
                className="space-y-5"
                id={`import-panel-${importWorkspaceTab}`}
                role="tabpanel"
              >
                {importWorkspaceTab === "lightroom" && (
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">Lightroom Classic to PhotoView.io</h2>
                      <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        Select finished photographs in Lightroom Classic, then use either one-time Export or the PhotoView Publish Service. A Publish Service keeps its PhotoView identity so revised photographs replace the same item and removals are synchronized. Each rendered image can be up to 50 MB.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {renderSettingsSaveControl()}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 2xl:grid-cols-[minmax(340px,0.95fr)_minmax(420px,1.05fr)]">
                    <div className="space-y-3">
                      <div className={`rounded-md border p-3 text-sm leading-6 ${isDark ? "border-white/15 bg-white/5" : "border-[#d8a84f]/40 bg-[#fff8e8] text-[#735223]"}`}>
                        <strong>No Adobe developer account is required.</strong> You do not need a Lightroom client ID, an Adobe client ID, or a separate Adobe private key. PhotoView.io provides the API URL below and generates the one private import key used by the plugin.
                      </div>

                      <label className="flex items-start justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm">
                        <span>
                          <span className="font-semibold">Enable Lightroom imports</span>
                          <span className={`mt-1 block text-xs leading-5 ${mutedTextClass}`}>
                            Turn this on after generating the private subscriber key below and adding it to the Lightroom plugin.
                          </span>
                        </span>
                        <input
                          checked={siteSettings.lightroomImport.enabled}
                          className="mt-1 size-4 accent-[#d8a84f]"
                          onChange={(event) => updateLightroomImport({ enabled: event.target.checked })}
                          type="checkbox"
                        />
                      </label>

                      <label className="grid gap-2 text-sm font-medium">
                        1. PhotoView.io API URL
                        <div className="flex gap-2">
                          <input
                            className={`h-10 min-w-0 flex-1 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => {
                              setLightroomCopyStatus("idle")
                              updateLightroomImport({ apiBaseUrl: event.target.value })
                            }}
                            placeholder={siteOrigin || "https://your-domain.com"}
                            type="url"
                            value={siteSettings.lightroomImport.apiBaseUrl}
                          />
                          <button
                            className="flex h-10 items-center gap-2 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                            onClick={() => void copyLightroomValue(lightroomApiBaseUrl, "url")}
                            type="button"
                          >
                            {lightroomCopyStatus === "url-copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
                            {lightroomCopyStatus === "url-copied" ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <span className={`text-xs font-normal ${mutedTextClass}`}>
                          PhotoView.io fills this in for you. Click Copy, then paste it into the plugin’s <strong>API URL</strong> field in Lightroom Classic.
                        </span>
                      </label>

                      <label className="grid gap-2 text-sm font-medium">
                        2. PhotoView.io private import key
                        <div className="flex gap-2">
                          <input
                            className={`h-10 min-w-0 flex-1 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => {
                              setLightroomCopyStatus("idle")
                              setLightroomKeyStatus("idle")
                              setLightroomKeyMessage("")
                              updateLightroomImport({ apiKey: event.target.value })
                            }}
                            placeholder="pvp_imp..."
                            type="password"
                            value={siteSettings.lightroomImport.apiKey}
                          />
                          <button
                            className="h-10 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium disabled:cursor-wait disabled:opacity-60"
                            disabled={lightroomKeyStatus === "generating"}
                            onClick={() => void generateLightroomApiKey()}
                            type="button"
                          >
                            {lightroomKeyStatus === "generating"
                              ? "Generating…"
                              : lightroomKeyStatus === "generated"
                                ? "Generated"
                                : "Generate key"}
                          </button>
                          <button
                            className="flex h-10 items-center gap-2 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                            disabled={!siteSettings.lightroomImport.apiKey}
                            onClick={() => void copyLightroomValue(siteSettings.lightroomImport.apiKey, "key")}
                            type="button"
                          >
                            {lightroomCopyStatus === "key-copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
                            {lightroomCopyStatus === "key-copied" ? "Copied" : "Copy"}
                          </button>
                        </div>
                        {lightroomKeyMessage ? (
                          <span
                            aria-live="polite"
                            className={`text-xs font-medium ${
                              lightroomKeyStatus === "error" ? "text-red-700" : "text-emerald-700"
                            }`}
                          >
                            {lightroomKeyMessage}
                          </span>
                        ) : null}
                        <span aria-live="polite" className="sr-only">
                          {lightroomCopyStatus === "url-copied"
                            ? "PhotoView.io API URL copied successfully."
                            : lightroomCopyStatus === "key-copied"
                              ? "Private import key copied successfully."
                              : lightroomCopyStatus === "error"
                                ? "Copy failed. Select the value and copy it manually."
                                : ""}
                        </span>
                        <span className={`text-xs font-normal ${mutedTextClass}`}>
                          Click Generate key, then Copy it before leaving this page. Paste the value into the plugin’s <strong>API Key</strong> field. “API key” and “private key” mean this same subscriber-specific key; it expires after 90 days, is shown only for this setup session, and should never be shared publicly. Generating another key immediately replaces the prior one.
                        </span>
                      </label>

                      <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-1 min-[1700px]:grid-cols-2">
                        <label className="grid gap-2 text-sm font-medium">
                          Default new portfolio name
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateLightroomImport({ defaultGalleryName: event.target.value })}
                            placeholder="Lightroom Portfolio"
                            value={siteSettings.lightroomImport.defaultGalleryName}
                          />
                        </label>
                        <label className="grid gap-2 text-sm font-medium">
                          Default client
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateLightroomImport({ defaultClientName: event.target.value })}
                            placeholder="Optional"
                            value={siteSettings.lightroomImport.defaultClientName}
                          />
                        </label>
                      </div>

                      <label className="flex items-center gap-3 rounded-md border border-[#e5ded2] p-3 text-sm">
                        <input
                          checked={siteSettings.lightroomImport.makePublicDefault}
                          className="size-4 accent-[#d8a84f]"
                          onChange={(event) => updateLightroomImport({ makePublicDefault: event.target.checked })}
                          type="checkbox"
                        />
                        Make Lightroom-created portfolios public by default
                      </label>
                    </div>

                    <div className="min-w-0 rounded-md border border-[#e5ded2] p-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <Code2 className="size-4 text-[#99702d]" />
                            Beginner’s Lightroom guide
                          </div>
                          <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                            Complete setup once. Use Export for one-time transfers or a Publish Service for replacements and removals that stay synchronized.
                          </p>
                        </div>
                        <a
                          className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white"
                          download
                          href={LIGHTROOM_PLUGIN_DOWNLOAD_PATH}
                          title={`Download PhotoView.io plugin ${LATEST_LIGHTROOM_PLUGIN_VERSION} for Lightroom Classic`}
                        >
                          <Download className="size-4" />
                          Download plugin
                        </a>
                      </div>
                      <p className={`mt-3 text-xs leading-5 ${mutedTextClass}`}>
                        Current release: <strong className="text-current">v{LATEST_LIGHTROOM_PLUGIN_VERSION}</strong>. Install it over the existing <code>PhotoViewIo.lrplugin</code> folder to update. Lightroom retains the saved API URL, private import key, destination, and export settings because the plug-in identity does not change.
                      </p>

                      <div className="mt-4 grid gap-2 sm:grid-cols-3" aria-label="Lightroom credential checklist">
                        <div className="rounded-md border border-[#e5ded2] bg-current/[0.025] p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#99702d]">API URL</p>
                          <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>Already supplied by PhotoView.io. Copy it from the left side of this page.</p>
                        </div>
                        <div className="rounded-md border border-[#e5ded2] bg-current/[0.025] p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#99702d]">Private import key</p>
                          <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>Created when you click Generate key. This is the plugin’s API Key.</p>
                        </div>
                        <div className="rounded-md border border-[#e5ded2] bg-current/[0.025] p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#99702d]">Client ID</p>
                          <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}><strong className="text-current">Not required.</strong> The plugin does not connect through Adobe’s cloud API.</p>
                        </div>
                      </div>

                      <div aria-label="Lightroom import workflow" className="mt-4 grid gap-2 sm:grid-cols-4">
                        {[
                          [Images, "1", "Select photos", "In Lightroom Library"],
                          [Folder, "2", "Choose destination", "New or existing portfolio"],
                          [Upload, "3", "Publish", "Plugin sends the files"],
                          [Check, "4", "Keep it current", "Republish or remove in Lightroom"],
                        ].map(([Icon, number, title, detail], index) => {
                          const WorkflowIcon = Icon as typeof Images
                          return (
                            <div className="relative rounded-md border border-[#e5ded2] bg-current/[0.025] p-3" key={title as string}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="grid size-8 place-items-center rounded-full bg-[#fff1c9] text-[#7a571f]">
                                  <WorkflowIcon className="size-4" />
                                </span>
                                <span className={`text-xs font-semibold ${mutedTextClass}`}>{number as string}</span>
                              </div>
                              <p className="mt-3 text-sm font-semibold">{title as string}</p>
                              <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>{detail as string}</p>
                              {index < 3 && <ChevronRight aria-hidden="true" className="absolute -right-2.5 top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-white text-[#b08336] sm:block" />}
                            </div>
                          )
                        })}
                      </div>

                      <div className={`mt-4 rounded-md border p-3 text-xs leading-5 ${isDark ? "border-white/15 bg-white/5" : "border-[#d8a84f]/40 bg-[#fff8e8] text-[#735223]"}`}>
                        <strong>What is an endpoint?</strong> It is simply the secure web address where the plugin delivers your photographs. You do not need to type or understand the technical address. Paste the <strong>API URL</strong> shown on the left into Lightroom; the plugin automatically uses the correct receiving address: <span className="break-all font-mono">{lightroomImportEndpoint}</span>.
                      </div>

                      <ol className={`mt-4 grid gap-3 text-sm leading-6 ${mutedTextClass}`}>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">1. Download and unzip the plugin.</span> Click <strong>Download plugin</strong> above. Open the downloaded ZIP file once; it creates <code>PhotoViewIo.lrplugin</code>. On macOS this plug-in bundle looks like a single file or plug-in icon even though Lightroom treats it as a folder. Move that item somewhere permanent, such as your Pictures folder, before installing it. You do not need to open it or find <code>Info.lua</code> yourself.
                        </li>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">2. Add it to Lightroom Classic.</span> Open <code>File &gt; Plug-in Manager</code>, click <code>Add</code>, select the <code>PhotoViewIo.lrplugin</code> item itself, and click <strong>Add Plug-in</strong>. Do not double-click it in Finder. Confirm that Lightroom reports <strong>Installed and running</strong>.
                        </li>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">3. Connect your account once.</span> On the left, click <strong>Generate key</strong>, turn on Lightroom imports, and save. For a one-time transfer, open <code>File &gt; Export</code> and choose <code>PhotoView.io</code>. For synchronization, add <strong>PhotoView.io</strong> under Lightroom’s <strong>Publish Services</strong>. In either place, paste the API URL and private import key from this page. No client ID or Adobe developer credentials are used.
                        </li>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">4. Select the photographs.</span> In Lightroom’s Library module, highlight the edited photos you want to send. You may select individual photographs or all photographs in a collection, then open <code>File &gt; Export</code>.
                        </li>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">5. Choose the PhotoView.io destination.</span> Choose <strong>Create a new portfolio</strong> and enter its name, or choose <strong>Add to an existing portfolio</strong>, click <strong>Refresh portfolios</strong>, and select the destination from the list. This choice is made inside Lightroom.
                        </li>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">6. Export or Publish.</span> Lightroom renders the selected photographs and securely transfers each original rendered file—up to 50 MB—directly to PhotoView storage. PhotoView does not resize or crop the import. Titles, captions, capture dates, and original file names travel with the images when available.
                        </li>
                        <li className="rounded-md bg-current/5 p-3">
                          <span className="font-semibold text-current">7. Keep a Publish Service synchronized.</span> After changing an edited photograph, mark it to republish; PhotoView replaces the existing item without moving it. Remove a photograph from the published collection to remove it from PhotoView. A one-time Export still adds new items at the end of the destination portfolio.
                        </li>
                      </ol>

                      <div className={`mt-4 rounded-md border p-3 text-xs leading-5 ${isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"}`}>
                        <strong>Before every export:</strong> confirm that the correct photographs and destination portfolio are selected. Imported files count toward this account’s storage allowance. The private key expires after 90 days; when Lightroom says it is invalid or expired, generate and paste a fresh key here.
                      </div>
                    </div>
                  </div>
                </div>
                )}

                {importWorkspaceTab === "bridge" && (
                  <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                    <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">Adobe Bridge to PhotoView.io</h2>
                        <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                          Publish selected finished photographs from Adobe Bridge directly into a new or existing PhotoView.io portfolio. Originals stay in place, nothing is synchronized, and each selected image can be up to 50 MB.
                        </p>
                      </div>
                      <a
                        className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white"
                        download
                        href={ADOBE_BRIDGE_EXTENSION_DOWNLOAD_PATH}
                        title={`Download PhotoView.io extension ${LATEST_ADOBE_BRIDGE_EXTENSION_VERSION} for Adobe Bridge`}
                      >
                        <Download className="size-4" />
                        Download extension
                      </a>
                    </div>

                    <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(320px,0.85fr)_minmax(440px,1.15fr)]">
                      <div className="space-y-4">
                        <div className={`rounded-md border p-3 text-sm leading-6 ${isDark ? "border-white/15 bg-white/5" : "border-[#d8a84f]/40 bg-[#fff8e8] text-[#735223]"}`}>
                          <strong>No Adobe developer account is required.</strong> The extension uses PhotoView.io’s private import key and Adobe Bridge’s supported startup-script system. It does not connect to an Adobe cloud account.
                        </div>
                        <label className="grid gap-2 text-sm font-medium">
                          1. PhotoView.io API URL
                          <div className="flex gap-2">
                            <input className={`h-10 min-w-0 flex-1 rounded-md border px-3 font-normal outline-none ${fieldClass}`} readOnly value={lightroomApiBaseUrl} />
                            <button className="flex h-10 items-center gap-2 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium" onClick={() => void copyLightroomValue(lightroomApiBaseUrl, "url")} type="button">
                              {lightroomCopyStatus === "url-copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
                              {lightroomCopyStatus === "url-copied" ? "Copied" : "Copy"}
                            </button>
                          </div>
                        </label>
                        <label className="grid gap-2 text-sm font-medium">
                          2. Private import key
                          <div className="flex gap-2">
                            <input className={`h-10 min-w-0 flex-1 rounded-md border px-3 font-normal outline-none ${fieldClass}`} readOnly type="password" value={siteSettings.lightroomImport.apiKey} />
                            <button className="h-10 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium disabled:cursor-wait disabled:opacity-60" disabled={lightroomKeyStatus === "generating"} onClick={() => void generateLightroomApiKey()} type="button">
                              {lightroomKeyStatus === "generating" ? "Generating…" : lightroomKeyStatus === "generated" ? "Generated" : "Generate key"}
                            </button>
                            <button className="flex h-10 items-center gap-2 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium disabled:opacity-50" disabled={!siteSettings.lightroomImport.apiKey} onClick={() => void copyLightroomValue(siteSettings.lightroomImport.apiKey, "key")} type="button">
                              {lightroomCopyStatus === "key-copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
                              {lightroomCopyStatus === "key-copied" ? "Copied" : "Copy"}
                            </button>
                          </div>
                          {lightroomKeyMessage ? <span className={`text-xs ${lightroomKeyStatus === "error" ? "text-red-700" : "text-emerald-700"}`}>{lightroomKeyMessage}</span> : null}
                          <span className={`text-xs font-normal leading-5 ${mutedTextClass}`}>The same subscriber-specific key can be used by Lightroom, Adobe Bridge, and Smart Folders. It expires after 90 days and should never be shared.</span>
                        </label>
                      </div>

                      <div className="rounded-md border border-[#e5ded2] p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold"><Code2 className="size-4 text-[#99702d]" />Install and publish</div>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>Current extension: v{LATEST_ADOBE_BRIDGE_EXTENSION_VERSION}. Adobe Bridge uses a small local ExtendScript startup file.</p>
                        <ol className={`mt-4 space-y-3 text-sm leading-6 ${mutedTextClass}`}>
                          <li><strong className="text-current">1. Download and unzip.</strong> Keep <code>PhotoViewIoBridge.jsx</code> and the included README together while installing.</li>
                          <li><strong className="text-current">2. Install the startup script.</strong> Quit Bridge and copy the JSX file into your Bridge version’s <code>Startup Scripts</code> folder. The README gives the exact macOS and Windows locations. Reopen Bridge and approve the script.</li>
                          <li><strong className="text-current">3. Select finished photographs.</strong> Bridge can publish JPEG, PNG, WebP, HEIC, HEIF, and TIFF files up to 50 MB each.</li>
                          <li><strong className="text-current">4. Open the publish command.</strong> Choose <code>Tools &gt; PhotoView.io &gt; Publish selected photos…</code>.</li>
                          <li><strong className="text-current">5. Connect and publish.</strong> Paste the API URL and private key, choose a new or existing portfolio, then select <strong>Publish</strong>. The extension remembers the connection on that computer.</li>
                        </ol>
                        <div className={`mt-4 rounded-md border p-3 text-xs leading-5 ${isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#faf8f3]"}`}>
                          The extension copies only the selected files. It never deletes, moves, edits, or continuously synchronizes the originals in Bridge.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {importWorkspaceTab === "phone" && (
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">Import from phone</h2>
                      <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        Create a new portfolio directly from a mobile photo library. Choose photos, MP4, or MOV video, review 50 items at a time, import only what you select, then choose a still cover, hide weaker items, caption, and order the portfolio.
                      </p>
                    </div>
                    <div className={`rounded-md border px-3 py-2 text-xs leading-5 ${isDark ? "border-white/15 bg-white/5 text-white/70" : "border-[#ead29b] bg-[#fff8e8] text-[#735223]"}`}>
                      Phone privacy note: PhotoView.io can only show thumbnails after the user chooses files from the device picker.
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                    <div className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-medium">
                          Portfolio name
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => setMobileImportName(event.target.value)}
                            placeholder="Costa Rica highlights"
                            value={mobileImportName}
                          />
                        </label>
                        <label className="grid gap-2 text-sm font-medium">
                          Client
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => setMobileImportClient(event.target.value)}
                            placeholder="Optional"
                            value={mobileImportClient}
                          />
                        </label>
                      </div>

                      <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-3 rounded-md border border-dashed border-[#cfc6b8] px-4 py-5 text-center">
                        <Smartphone className="size-6 text-[#99702d]" />
                        <span className="text-sm font-semibold">Choose photos or video from mobile device</span>
                        <span className={`max-w-md text-xs leading-5 ${mutedTextClass}`}>
                          Select as many as you want from the phone library. The review grid loads them in pages of 50 so large selections stay manageable.
                        </span>
                        <input
                          accept="image/*,video/mp4,video/quicktime,.mp4,.mov"
                          className="sr-only"
                          multiple
                          onChange={(event) => {
                            handleMobileImportFiles(event.target.files)
                            event.currentTarget.value = ""
                          }}
                          type="file"
                        />
                      </label>

                      <div className="grid gap-2 sm:grid-cols-3">
                        <button
                          className={`h-9 rounded-md border px-3 text-sm font-medium ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                          disabled={mobileImportPreviews.length === 0 || mobileImportStatus === "uploading"}
                          onClick={() => setMobileImportPreviews((current) => current.map((preview) => ({ ...preview, selected: true })))}
                          type="button"
                        >
                          Select all
                        </button>
                        <button
                          className={`h-9 rounded-md border px-3 text-sm font-medium ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                          disabled={mobileImportPreviews.length === 0 || mobileImportStatus === "uploading"}
                          onClick={() => setMobileImportPreviews((current) => current.map((preview) => ({ ...preview, selected: false })))}
                          type="button"
                        >
                          Clear all
                        </button>
                        <button
                          className="h-9 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"
                          disabled={!mobileImportName.trim() || mobileImportSelectedCount === 0 || mobileImportStatus === "uploading"}
                          onClick={() => void startMobileImport()}
                          type="button"
                        >
                          {mobileImportStatus === "uploading" ? "Importing..." : "Create portfolio"}
                        </button>
                      </div>

                      <p className={`text-xs leading-5 ${mutedTextClass}`}>
                        Selected: {mobileImportSelectedCount.toLocaleString()} of {mobileImportPreviews.length.toLocaleString()} assets. Hidden items remain stored but will not display or share.
                      </p>
                      {mobileImportStatus === "uploading" && (
                        <div className={`rounded-md border p-3 text-xs leading-5 ${isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"}`}>
                          Uploaded {mobileImportProgress.completed.toLocaleString()} of {mobileImportProgress.total.toLocaleString()}
                          {mobileImportProgress.failed > 0 ? `, ${mobileImportProgress.failed.toLocaleString()} failed` : ""}.
                        </div>
                      )}
                      {mobileImportStatus === "done" && (
                        <p className="rounded-md border border-[#d6e8b8] bg-[#f1f7e8] p-3 text-xs font-medium leading-5 text-[#466026]">
                          Phone portfolio created. Choose the cover, hide any images you do not want public, and drag the tiles into the presentation order you want.
                        </p>
                      )}
                      {mobileImportStatus === "error" && (
                        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-xs font-medium leading-5 text-red-700">
                          Phone import could not finish. Make sure you are logged in, storage is configured, and the selected files are supported by this import method.
                        </p>
                      )}
                    </div>

                    <div className="rounded-md border border-[#e5ded2] p-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold">Mobile review thumbnails</p>
                          <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                            Page {Math.min(mobileImportPage + 1, mobileImportPageCount)} of {mobileImportPageCount}, 50 thumbnails per page.
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            className={`h-8 rounded-md border px-3 text-xs font-medium ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            disabled={mobileImportPage === 0}
                            onClick={() => setMobileImportPage((current) => Math.max(0, current - 1))}
                            type="button"
                          >
                            Previous
                          </button>
                          <button
                            className={`h-8 rounded-md border px-3 text-xs font-medium ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            disabled={mobileImportPage >= mobileImportPageCount - 1}
                            onClick={() => setMobileImportPage((current) => Math.min(mobileImportPageCount - 1, current + 1))}
                            type="button"
                          >
                            Next
                          </button>
                        </div>
                      </div>

                      {mobileImportVisiblePreviews.length > 0 ? (
                        <div className="mt-3 grid max-h-[31rem] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6">
                          {mobileImportVisiblePreviews.map((preview) => (
                            <button
                              className={`group overflow-hidden rounded-md border text-left ${
                                preview.selected
                                  ? "border-[#d8a84f] ring-2 ring-[#d8a84f]/35"
                                  : isDark
                                    ? "border-white/10 opacity-55"
                                    : "border-[#ded8cc] opacity-55"
                              }`}
                              key={preview.id}
                              onClick={() => toggleMobileImportSelection(preview.id)}
                              type="button"
                            >
                              <span className="relative block aspect-square bg-black/5">
                                {preview.isVideo ? (
                                  <video aria-label={preview.file.name} className="h-full w-full object-cover" muted playsInline preload="metadata" src={preview.url} />
                                ) : (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img alt={preview.file.name} className="h-full w-full object-cover" src={preview.url} />
                                )}
                                {preview.isVideo && <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[10px] font-semibold text-white"><Play className="size-3 fill-current" />Video</span>}
                                <span className={`absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                                  preview.selected ? "bg-[#d8a84f] text-[#171814]" : "bg-black/50 text-white"
                                }`}>
                                  {preview.selected ? "On" : ""}
                                </span>
                              </span>
                              <span className={`block truncate px-2 py-1.5 text-[11px] ${mutedTextClass}`}>
                                {preview.file.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className={`mt-3 flex min-h-56 items-center justify-center rounded-md border border-dashed text-center text-sm ${isDark ? "border-white/15 text-white/50" : "border-[#ded8cc] text-[#777064]"}`}>
                          Choose photos or video from a phone or tablet to review them here.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                )}

                {importWorkspaceTab === "smart-folders" && (
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">Smart Folders</h2>
                      <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        Turn ordinary folders on your computer into automatic PhotoView.io delivery lanes. Each folder feeds its own portfolio, so finished exports from Topaz Photo, Topaz Gigapixel, Capture One, Photoshop, and similar apps can update different embeds on different websites.
                      </p>
                    </div>
                    {renderSettingsSaveControl()}
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
                    <div className="space-y-3">
                      <label className="flex items-start justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm">
                        <span>
                          <span className="font-semibold">Enable Smart Folder imports</span>
                          <span className={`mt-1 block text-xs leading-5 ${mutedTextClass}`}>
                            Shows the folder-watch workflow as available for this subscriber. It uses the same API URL and API key as the Lightroom importer.
                          </span>
                        </span>
                        <input
                          checked={siteSettings.desktopUploader.enabled}
                          className="mt-1 size-4 accent-[#d8a84f]"
                          onChange={(event) => updateDesktopUploader({ enabled: event.target.checked })}
                          type="checkbox"
                        />
                      </label>

                      <div
                        aria-label="Saved Smart Folder routes"
                        className={`flex gap-2 overflow-x-auto rounded-md border p-2 ${isDark ? "border-white/15 bg-white/[0.04]" : "border-[#e5ded2] bg-[#fbfaf7]"}`}
                        role="tablist"
                      >
                        {siteSettings.desktopUploader.profiles.map((profile) => {
                          const selected = profile.id === activeSmartFolderProfile.id

                          return (
                            <button
                              aria-selected={selected}
                              className={`h-9 shrink-0 rounded-md border px-3 text-sm font-medium ${
                                selected
                                  ? "border-[#b98732] bg-[#fff4d9] text-[#6d4d18]"
                                  : isDark
                                    ? "border-white/15 bg-white/5 text-white/75"
                                    : "border-[#d7d0c4] bg-white text-[#554f46]"
                              }`}
                              key={profile.id}
                              onClick={() => setActiveSmartFolderProfileId(profile.id)}
                              role="tab"
                              title={`Configure ${profile.name}: this local folder feeds one PhotoView portfolio and every live embed that uses it`}
                              type="button"
                            >
                              {profile.name.trim() || "Untitled folder"}
                            </button>
                          )
                        })}
                        <button
                          className={`flex h-9 shrink-0 items-center gap-1 rounded-md border border-dashed px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${isDark ? "border-white/25 text-white/80" : "border-[#b98732] bg-white text-[#76541c]"}`}
                          disabled={siteSettings.desktopUploader.profiles.length >= 12}
                          onClick={addSmartFolderProfile}
                          title="Add another independent publishing lane from a finished-export folder to a PhotoView portfolio"
                          type="button"
                        >
                          <Plus className="size-4" />
                          New folder
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                        <label className="grid gap-2 text-sm font-medium">
                          Route name
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            maxLength={60}
                            onChange={(event) => updateActiveSmartFolderProfile({ name: event.target.value })}
                            placeholder="Wildlife website"
                            value={activeSmartFolderProfile.name}
                          />
                        </label>
                        <button
                          className="mt-auto flex h-10 items-center justify-center gap-2 rounded-md border border-[#e8b9b9] px-3 text-sm font-medium text-[#b42318] disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={siteSettings.desktopUploader.profiles.length <= 1}
                          onClick={deleteActiveSmartFolderProfile}
                          title="Delete this folder route; uploaded photographs remain in PhotoView"
                          type="button"
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </button>
                      </div>

                      <label className="grid gap-2 text-sm font-medium">
                        Watch folder
                        <input
                          className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveSmartFolderProfile({ watchFolder: event.target.value })}
                          placeholder="~/Pictures/PhotoView-Exports"
                          title="Choose the local folder where Topaz or another desktop app saves finished presentation files"
                          value={activeSmartFolderProfile.watchFolder}
                        />
                        <span className={`text-xs font-normal ${mutedTextClass}`}>
                          Export finished images into this folder. Use a different local path for every route so each export reaches the intended portfolio.
                        </span>
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-2 text-sm font-medium">
                          Portfolio name
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateActiveSmartFolderProfile({ galleryName: event.target.value })}
                            placeholder="Desktop Uploads"
                            title="This PhotoView portfolio becomes the central source for every live embed that includes it"
                            value={activeSmartFolderProfile.galleryName}
                          />
                        </label>
                        <label className="grid gap-2 text-sm font-medium">
                          Client
                          <input
                            className={`h-10 rounded-md border px-3 font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateActiveSmartFolderProfile({ clientName: event.target.value })}
                            placeholder="Optional"
                            value={activeSmartFolderProfile.clientName}
                          />
                        </label>
                      </div>

                      <label className="flex items-center gap-3 rounded-md border border-[#e5ded2] p-3 text-sm">
                        <input
                          checked={activeSmartFolderProfile.recursive}
                          className="size-4 accent-[#d8a84f]"
                          onChange={(event) => updateActiveSmartFolderProfile({ recursive: event.target.checked })}
                          type="checkbox"
                        />
                        Include nested folders inside the watch folder
                      </label>
                      <p className={`text-xs leading-5 ${mutedTextClass}`}>
                        Add up to 12 routes. The single watcher command includes every saved route and sends each folder to its matching PhotoView portfolio.
                      </p>
                    </div>

                    <div className="rounded-md border border-[#e5ded2] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <Folder className="size-4 text-[#99702d]" />
                            Run command
                          </div>
                          <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                            Run this one command on the computer where your photo apps export files. Leave it running and it will watch every saved folder route.
                          </p>
                        </div>
                        <button
                          className="flex h-9 items-center gap-2 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                          onClick={() => navigator.clipboard?.writeText(desktopUploaderCommand)}
                          title="Copy one watcher command for all saved Smart Folder routes"
                          type="button"
                        >
                          <Copy className="size-4" />
                          Copy
                        </button>
                      </div>

                      <pre className="mt-4 overflow-x-auto rounded-md bg-black p-3 text-xs leading-5 text-white">
                        <code>{desktopUploaderCommand}</code>
                      </pre>

                      <div className={`mt-4 grid gap-3 text-sm leading-6 ${mutedTextClass}`}>
                        <p>
                          Topaz Photo or Topaz Gigapixel: set each finished-image export destination to the matching watch folder.
                        </p>
                        <p>
                          Capture One: create a process recipe that exports JPEG or TIFF files to the matching watch folder.
                        </p>
                        <p>
                          Photoshop, Affinity, Photo Mechanic, DxO, ON1, Luminar, Pixelmator, RawTherapee, and darktable: set the final output destination to one of the saved watch folders.
                        </p>
                      </div>

                      <div className="mt-4 rounded-md border border-[#d8a84f]/40 bg-[#fff8e8] p-3 text-xs leading-5 text-[#735223]">
                        This uploader supports JPEG, PNG, WebP, HEIC, HEIF, and TIFF. Each destination portfolio can power its own saved embed on any outside website.
                      </div>
                    </div>
                  </div>
                </div>
                )}

                {importWorkspaceTab === "smugmug" && (
                  <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                    <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Cloud className="size-5 text-[#b08336]" />
                          <h2 className="text-lg font-semibold">SmugMug Import</h2>
                        </div>
                        <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                          Move a downloaded SmugMug gallery into a new private PhotoView portfolio. This ZIP method needs no SmugMug connection, developer key, or synchronization.
                        </p>
                      </div>
                      {smugMugConnection?.connected && (
                        <div className="flex flex-wrap gap-2">
                          <a
                            className="flex h-9 items-center rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                            href="/api/import/smugmug/connect"
                          >
                            Reconnect
                          </a>
                          <button
                            className="h-9 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700"
                            disabled={smugMugStatus === "importing"}
                            onClick={() => void disconnectSmugMug()}
                            type="button"
                          >
                            Disconnect
                          </button>
                        </div>
                      )}
                    </div>

                    <SmugMugZipImport
                      existingPortfolioIds={galleries.map((gallery) => gallery.id)}
                      fallbackCover={activeGallery.cover}
                      onImported={refreshPortfolioGalleriesAfterImport}
                    />

                    <div className="mt-6 border-t border-current/10 pt-5">
                      <p className="text-sm font-semibold">Optional direct SmugMug connection</p>
                      <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                        When PhotoView&apos;s SmugMug connection is enabled, you can authorize your account and select galleries without downloading ZIP files. The ZIP importer above remains available either way.
                      </p>
                    </div>

                    {smugMugStatus === "loading" || (!smugMugConnection && smugMugStatus === "idle") ? (
                      <div className={`mt-4 flex min-h-56 items-center justify-center rounded-md border border-dashed text-sm ${mutedTextClass}`} role="status">
                        Loading your SmugMug connection…
                      </div>
                    ) : !smugMugConnection?.configured ? (
                      <div className="mt-4 rounded-md border border-[#d8a84f]/45 bg-[#fff8e8] p-4 text-sm leading-6 text-[#735223]">
                        <p className="font-semibold">Direct connection is not enabled yet.</p>
                        <p className="mt-1">Use the ZIP importer above now. Subscribers are never asked to create or paste SmugMug developer credentials.</p>
                      </div>
                    ) : !smugMugConnection.connected ? (
                      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.7fr)]">
                        <div className="rounded-md border border-[#e5ded2] p-5">
                          <h3 className="text-base font-semibold">Connect once, then choose what to bring over</h3>
                          <p className={`mt-2 text-sm leading-6 ${mutedTextClass}`}>
                            SmugMug will open its secure authorization page. Sign in there and approve PhotoView.io. Your password stays with SmugMug; PhotoView.io receives permission to read the galleries and photographs you select for migration.
                          </p>
                          <a
                            className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-5 text-sm font-semibold text-white"
                            href="/api/import/smugmug/connect"
                          >
                            <Cloud className="size-4" />
                            Connect SmugMug
                          </a>
                        </div>
                        <div className="rounded-md border border-[#e5ded2] bg-current/[0.025] p-5">
                          <p className="text-sm font-semibold">What happens next</p>
                          <ol className={`mt-3 grid gap-2 text-sm leading-6 ${mutedTextClass}`}>
                            <li><strong className="text-current">1.</strong> Your SmugMug gallery list appears here.</li>
                            <li><strong className="text-current">2.</strong> Select one or several galleries.</li>
                            <li><strong className="text-current">3.</strong> PhotoView.io imports them as private portfolios.</li>
                            <li><strong className="text-current">4.</strong> Review covers and visibility before publishing.</li>
                          </ol>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 space-y-4">
                        <div className="flex flex-col gap-3 rounded-md border border-[#d6e8b8] bg-[#f1f7e8] p-4 text-sm text-[#466026] sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-semibold">Connected to {smugMugConnection.connection?.name || "SmugMug"}</p>
                            <p className="mt-1 text-xs leading-5">Choose the galleries below. Existing matches resume safely, and photographs already imported from SmugMug are skipped.</p>
                          </div>
                          <button
                            className="h-9 shrink-0 rounded-md border border-[#b9d493] bg-white px-3 text-sm font-medium"
                            disabled={smugMugStatus === "importing"}
                            onClick={() => void loadSmugMugConnection()}
                            type="button"
                          >
                            Refresh galleries
                          </button>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold">Your SmugMug galleries</p>
                            <p className={`mt-1 text-xs ${mutedTextClass}`}>{smugMugConnection.albums.length.toLocaleString()} available; {selectedSmugMugAlbums.length.toLocaleString()} selected.</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              className="h-9 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                              disabled={smugMugStatus === "importing" || smugMugConnection.albums.length === 0}
                              onClick={() => setSelectedSmugMugAlbums(smugMugConnection.albums.map((album) => album.uri))}
                              type="button"
                            >
                              Select all
                            </button>
                            <button
                              className="h-9 rounded-md border border-[#d7d0c4] px-3 text-sm font-medium"
                              disabled={smugMugStatus === "importing" || selectedSmugMugAlbums.length === 0}
                              onClick={() => setSelectedSmugMugAlbums([])}
                              type="button"
                            >
                              Clear
                            </button>
                          </div>
                        </div>

                        {smugMugConnection.albums.length > 0 ? (
                          <div className="grid max-h-[32rem] gap-3 overflow-y-auto pr-1 md:grid-cols-2 2xl:grid-cols-3">
                            {smugMugConnection.albums.map((album) => {
                              const isSelected = selectedSmugMugAlbums.includes(album.uri)
                              return (
                                <label
                                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition ${isSelected ? "border-[#d8a84f] bg-[#fff8e8]" : "border-[#e5ded2]"}`}
                                  key={album.uri}
                                >
                                  <input
                                    checked={isSelected}
                                    className="mt-1 size-4 accent-[#d8a84f]"
                                    disabled={smugMugStatus === "importing"}
                                    onChange={(event) => setSelectedSmugMugAlbums((current) => event.target.checked ? [...current, album.uri] : current.filter((uri) => uri !== album.uri))}
                                    type="checkbox"
                                  />
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold" title={album.name}>{album.name}</span>
                                    <span className={`mt-1 block text-xs leading-5 ${mutedTextClass}`}>
                                      {album.imageCount.toLocaleString()} {album.imageCount === 1 ? "photo" : "photos"} · {album.privacy || "SmugMug access"}
                                    </span>
                                  </span>
                                </label>
                              )
                            })}
                          </div>
                        ) : (
                          <div className={`rounded-md border border-dashed p-8 text-center text-sm ${mutedTextClass}`}>
                            No SmugMug galleries were returned for this account. Check the account in SmugMug, then click Refresh galleries.
                          </div>
                        )}

                        <button
                          className="h-11 w-full rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"
                          disabled={selectedSmugMugAlbums.length === 0 || smugMugStatus === "importing"}
                          onClick={() => void importSelectedSmugMugAlbums()}
                          type="button"
                        >
                          {smugMugStatus === "importing" ? "Importing selected galleries…" : `Import ${selectedSmugMugAlbums.length || "selected"} ${selectedSmugMugAlbums.length === 1 ? "gallery" : "galleries"}`}
                        </button>
                      </div>
                    )}

                    {smugMugProgress && (
                      <p className={`mt-4 rounded-md border p-3 text-sm leading-6 ${smugMugStatus === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#e5ded2] bg-[#fbfaf7] text-[#625d54]"}`} role="status">
                        {smugMugProgress}
                      </p>
                    )}

                    <div className={`mt-4 grid gap-3 rounded-md border border-[#e5ded2] p-4 text-sm leading-6 ${mutedTextClass} md:grid-cols-3`}>
                      <p><strong className="block text-current">Organization preserved</strong>Each SmugMug gallery becomes its own PhotoView.io portfolio with its name and available captions.</p>
                      <p><strong className="block text-current">Private by default</strong>Nothing becomes public until you review the imported portfolio and choose its access settings.</p>
                      <p><strong className="block text-current">Safe to resume</strong>If an import is interrupted, run it again. PhotoView.io skips SmugMug photographs it already received.</p>
                    </div>
                  </div>
                )}

                {importWorkspaceTab === "photo-upload" && (
                  <div className="space-y-5">
                    <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                      <div className="flex items-center gap-2">
                        <Upload className="size-5 text-[#b08336]" />
                        <h2 className="text-lg font-semibold">Photo &amp; Video Upload</h2>
                      </div>
                      <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        Upload photographs, MP4, or MOV video directly from this device into <strong className="text-current">{activeGallery.name}</strong>. Use this for a one-time batch when you do not need Lightroom, a phone-specific review workflow, or an automatic Smart Folder.
                      </p>
                      <div className={`mt-4 grid gap-3 rounded-md border border-[#e5ded2] p-4 text-sm leading-6 ${mutedTextClass} md:grid-cols-3`}>
                        <p><strong className="block text-current">1. Confirm the destination</strong>The active portfolio is shown above. Switch portfolios from the left menu before choosing files if needed.</p>
                        <p><strong className="block text-current">2. Choose assets</strong>Select supported photographs, MP4, or MOV files and keep this page open. MOV is prepared as MP4 for browser playback while the original remains downloadable.</p>
                        <p><strong className="block text-current">3. Curate afterward</strong>Choose a still-image cover, hide or reorder items, add captions, and choose sharing access. Portfolio videos use controls and do not autoplay.</p>
                      </div>
                    </div>
                    <BlobUpload galleryId={activeGallery.id} onUploaded={handleGalleryPhotoUploaded} />
                  </div>
                )}
              </div>
              )}

              {(settingsTab === "sharing" || settingsTab === "gallery") && (
              <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                <h2 className="text-lg font-semibold">{settingsTab === "sharing" ? "Sharing and previews" : "Portfolio controls"}</h2>
                <p className={`mt-2 text-sm leading-6 ${mutedTextClass}`}>
                  {settingsTab === "sharing"
                    ? "Create links for the full portfolio or individual portfolios, prepare embeds for an existing website, and tune how links appear when shared."
                    : "Set who can see this portfolio, what they can do with it, which image represents it, and how protected public images should appear."}
                </p>
                <div className="mt-4 grid gap-3">
                  {settingsTab === "gallery" && (
                  <>
                  <PortfolioSettingsSection title="Portfolio name" description="Rename the portfolio you are editing.">
<label className="grid gap-2 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                    Portfolio name
                    <input
                      className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                      defaultValue={activeGallery.name}
                      key={activeGallery.id}
                      onBlur={(event) => {
                        const nextName = event.currentTarget.value.trim()
                        if (!nextName) {
                          event.currentTarget.value = activeGallery.name
                          setPortfolioSaveError("Enter a portfolio name.")
                          setPortfolioSaveStatus("error")
                          return
                        }
                        if (nextName === activeGallery.name) return
                        setPortfolioSaveError("")
                        persistActiveGalleryField({ name: nextName })
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") event.currentTarget.blur()
                      }}
                      type="text"
                    />
                    <span className={`text-xs font-normal leading-5 ${mutedTextClass}`}>
                      Rename this portfolio here. The new name saves when you leave the field.
                    </span>
                  </label>
                  </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Gallery password protection" description="Protect every portfolio in this gallery with a shared password.">
<div className="rounded-md border border-[#d8a84f]/45 bg-[#d8a84f]/5 p-3">
                    <div className="flex items-start gap-3">
                      <Lock className="mt-0.5 size-4 shrink-0 text-[#99702d]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">
                          Gallery protection: {settingsPortfolioGroup?.name ?? activeGallery.galleryName ?? "My Gallery"}
                        </p>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                          This gate protects every Portfolio assigned to this Gallery. Visitors enter the Gallery password before any separate Portfolio password.
                        </p>
                      </div>
                    </div>
                    {settingsPortfolioGroup ? (
                      <div className="mt-3 grid gap-3">
                        <label className="flex items-start justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                          <span>
                            <span className="block">Require a Gallery password</span>
                            <span className={`mt-1 block text-xs font-normal leading-5 ${mutedTextClass}`}>
                              {settingsPortfolioGroup.passwordProtected
                                ? "A saved password is active. Leave the replacement field blank to keep it."
                                : "Turn this on and enter a password of at least 8 characters."}
                            </span>
                          </span>
                          <input
                            aria-label="Require a Gallery password"
                            checked={galleryProtectionEnabled}
                            className="mt-0.5 size-4 accent-[#d8a84f]"
                            onChange={(event) => {
                              setGalleryProtectionEnabled(event.target.checked)
                              if (!event.target.checked) setGalleryProtectionTwoFactor(false)
                              setGalleryProtectionStatus("idle")
                              setGalleryProtectionError("")
                            }}
                            type="checkbox"
                          />
                        </label>
                        {galleryProtectionEnabled && (
                          <>
                            <label className="grid gap-1 text-xs font-medium">
                              {settingsPortfolioGroup.passwordProtected ? "Replace Gallery password (optional)" : "Gallery password"}
                              <input
                                autoComplete="new-password"
                                className={`h-10 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                minLength={8}
                                onChange={(event) => {
                                  setGalleryProtectionPassword(event.target.value)
                                  setGalleryProtectionStatus("idle")
                                  setGalleryProtectionError("")
                                }}
                                placeholder={settingsPortfolioGroup.passwordProtected ? "Leave blank to keep current password" : "At least 8 characters"}
                                type="password"
                                value={galleryProtectionPassword}
                              />
                            </label>
                            <label className="flex items-start justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                              <span>
                                <span className="block">Require email two-factor verification</span>
                                <span className={`mt-1 block text-xs font-normal leading-5 ${mutedTextClass}`}>
                                  After the password, PhotoView.io emails the visitor a six-digit code that expires in 10 minutes.
                                </span>
                              </span>
                              <input
                                aria-label="Require Gallery email two-factor verification"
                                checked={galleryProtectionTwoFactor}
                                className="mt-0.5 size-4 accent-[#d8a84f]"
                                onChange={(event) => {
                                  setGalleryProtectionTwoFactor(event.target.checked)
                                  setGalleryProtectionStatus("idle")
                                }}
                                type="checkbox"
                              />
                            </label>
                          </>
                        )}
                        {galleryProtectionError && (
                          <p className="text-xs text-red-700" role="alert">{galleryProtectionError}</p>
                        )}
                        <button
                          className="h-10 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
                          disabled={galleryProtectionStatus === "saving"}
                          onClick={() => void saveGalleryProtection()}
                          type="button"
                        >
                          {galleryProtectionStatus === "saving"
                            ? "Saving Gallery protection…"
                            : galleryProtectionStatus === "saved"
                              ? "Gallery protection saved"
                              : "Save Gallery protection"}
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 rounded-md border border-[#e5ded2] p-3 text-xs leading-5">
                        Create this named Gallery from the left menu before adding protection.
                      </p>
                    )}
                  </div>
                  </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Shared gallery appearance" description="Set default captions, labels, and opening views for portfolios in this gallery.">
<div className="rounded-md border border-[#d8a84f]/45 bg-[#d8a84f]/5 p-3">
                    <div className="flex items-start gap-3">
                      <SlidersHorizontal className="mt-0.5 size-4 shrink-0 text-[#99702d]" />
                      <div>
                        <p className="text-sm font-semibold">Gallery presentation defaults: {settingsPortfolioGroup?.name ?? "My Gallery"}</p>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                          These responsive settings work across every Portfolio viewer. Website templates may intentionally hide text on cover cards, but these defaults never change a template, crop, cover, photo order, privacy setting, or website layout.
                        </p>
                      </div>
                    </div>
                    {settingsPortfolioGroup ? (
                      <div className="mt-3 grid gap-3">
                        <fieldset className="grid gap-2 rounded-md border border-[#e5ded2] p-3 text-xs font-medium">
                          <legend className="px-1">Photo display text</legend>
                          <div className="grid gap-2 sm:grid-cols-3">
                            {([['title', 'Title'], ['caption', 'Caption'], ['file-name', 'File name']] as const).map(([field, label]) => (
                              <label className={`flex items-center gap-2 rounded-md border px-2 py-2 font-normal ${fieldClass}`} key={field}>
                                <input
                                  checked={galleryPresentationDraft.photoLabelFields.includes(field)}
                                  className="size-4 accent-[#d8a84f]"
                                  onChange={(event) => setGalleryPresentationDraft((current) => ({
                                    ...current,
                                    photoLabelFields: event.target.checked
                                      ? (["title", "caption", "file-name"] as const).filter((candidate) => [...current.photoLabelFields, field].includes(candidate))
                                      : current.photoLabelFields.filter((candidate) => candidate !== field),
                                  }))}
                                  type="checkbox"
                                />
                                {label}
                              </label>
                            ))}
                          </div>
                        </fieldset>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="grid gap-1 text-xs font-medium">Opening view
                            <select className={`h-9 rounded-md border px-2 text-sm font-normal ${fieldClass}`} onChange={(event) => setGalleryPresentationDraft((current) => ({ ...current, portfolioOpenMode: event.target.value as GalleryPresentationDefaults["portfolioOpenMode"] }))} value={galleryPresentationDraft.portfolioOpenMode}>
                              <option value="viewer">Large image viewer</option>
                              <option value="thumbnail-grid">Thumbnail grid</option>
                            </select>
                          </label>
                          <label className="grid gap-1 text-xs font-medium">Thumbnail size
                            <select className={`h-9 rounded-md border px-2 text-sm font-normal ${fieldClass}`} onChange={(event) => setGalleryPresentationDraft((current) => ({ ...current, viewerThumbnailSize: event.target.value as GalleryPresentationDefaults["viewerThumbnailSize"] }))} value={galleryPresentationDraft.viewerThumbnailSize}>
                              <option value="small">Small</option>
                              <option value="medium">Medium</option>
                              <option value="large">Large</option>
                            </select>
                          </label>
                          <label className="grid gap-1 text-xs font-medium">Caption alignment
                            <select className={`h-9 rounded-md border px-2 text-sm font-normal ${fieldClass}`} onChange={(event) => setGalleryPresentationDraft((current) => ({ ...current, captionAlignment: event.target.value as GalleryPresentationDefaults["captionAlignment"] }))} value={galleryPresentationDraft.captionAlignment}>
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </label>
                          <label className="grid gap-1 text-xs font-medium">Caption size
                            <select className={`h-9 rounded-md border px-2 text-sm font-normal ${fieldClass}`} onChange={(event) => setGalleryPresentationDraft((current) => ({ ...current, captionSize: event.target.value as GalleryPresentationDefaults["captionSize"] }))} value={galleryPresentationDraft.captionSize}>
                              <option value="small">Small</option>
                              <option value="medium">Medium</option>
                              <option value="large">Large</option>
                            </select>
                          </label>
                        </div>
                        <label className="flex items-start gap-3 rounded-md border border-[#e5ded2] p-3 text-xs leading-5">
                          <input checked={galleryPresentationApplyExisting} className="mt-0.5 size-4 accent-[#d8a84f]" onChange={(event) => setGalleryPresentationApplyExisting(event.target.checked)} type="checkbox" />
                          <span><strong className="block text-sm">Also change existing Portfolios in this Gallery</strong>Without this option, customized existing Portfolios keep their current presentation. New and already-inherited Portfolios use the saved defaults.</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button className="h-10 rounded-md bg-[#1f2a24] px-3 text-sm font-semibold text-white disabled:opacity-60" disabled={galleryPresentationStatus === "saving" || galleryPresentationStatus === "undoing"} onClick={() => void saveGalleryPresentationDefaults()} type="button">
                            {galleryPresentationStatus === "saving" ? "Saving defaults…" : galleryPresentationApplyExisting ? "Save and apply to existing" : "Save Gallery defaults"}
                          </button>
                          {settingsPortfolioGroup.canUndoPresentationApply ? (
                            <button className="flex h-10 items-center gap-2 rounded-md border border-[#b78a3a] px-3 text-sm font-semibold text-[#7b571b] disabled:opacity-60" disabled={galleryPresentationStatus === "saving" || galleryPresentationStatus === "undoing"} onClick={() => void undoGalleryPresentationApply()} type="button">
                              <RotateCcw className="size-4" />{galleryPresentationStatus === "undoing" ? "Restoring…" : "Undo last Gallery-wide update"}
                            </button>
                          ) : null}
                        </div>
                        {galleryPresentationMessage ? <p className={`text-xs leading-5 ${galleryPresentationStatus === "error" ? "text-red-700" : "text-[#3e6847]"}`} role={galleryPresentationStatus === "error" ? "alert" : "status"}>{galleryPresentationMessage}</p> : null}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs leading-5">Create this Gallery before saving presentation defaults.</p>
                    )}
                  </div>
                  </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Access and visibility" description="Choose the gallery, who can open this portfolio, and whether it appears publicly.">
<label className="grid gap-2 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                    <span className="flex items-center gap-3">
                      <Folder className="size-4 text-[#99702d]" />
                      Gallery assignment
                    </span>
                    <select
                      className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                      onChange={(event) => updateActiveGallery({ galleryName: event.target.value })}
                      value={activeGallery.galleryName ?? ""}
                    >
                      <option value="">My Gallery (default)</option>
                      {portfolioGalleryNames.map((name) => <option key={name} value={name}>{name}</option>)}
                    </select>
                    <p className={`text-xs leading-5 font-normal ${mutedTextClass}`}>
                      Photos live in this portfolio; portfolios assigned to the same named gallery are grouped together. Create galleries from the Galleries button in the left menu. Changes save automatically.
                    </p>
                  </label>
                  <label className="grid gap-2 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                    <span className="flex items-center gap-3">
                      {activeGallery.privacy === "Public" ? (
                        <Globe2 className="size-4 text-[#99702d]" />
                      ) : (
                        <Lock className="size-4 text-[#99702d]" />
                      )}
                      Access
                    </span>
                      <select
                      className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                      onChange={(event) => updateActiveGallery({ privacy: event.target.value as Gallery["privacy"] })}
                      value={activeGallery.privacy}
                    >
                      <option>Private link</option>
                      <option>Password</option>
                      {activeGallery.privacy === "Client portal" && <option disabled>Client portal</option>}
                        <option>Public</option>
                      </select>
                      <p className={`text-xs leading-5 font-normal ${mutedTextClass}`}>
                        Private link keeps the portfolio unlisted but shareable by URL. Password adds a simple gate. Public makes the portfolio discoverable from the public grid.
                      </p>
                    </label>

                  <label className="grid gap-2 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                    <span className="flex items-center gap-3">
                      <Globe2 className="size-4 text-[#99702d]" />
                      Public portfolio grid visibility
                    </span>
                      <span className="flex items-start justify-between gap-4 rounded-md bg-current/5 p-3">
                        <span className={`text-xs leading-5 font-normal ${mutedTextClass}`}>
                          Turn this on when this portfolio should appear in the public gallery grid. Turn it off when the portfolio should only be accessible by direct link or password.
                        </span>
                        <input
                          checked={activeGallery.privacy === "Public"}
                          className="mt-0.5 size-4 accent-[#d8a84f]"
                          onChange={(event) =>
                            updateActiveGallery({ privacy: event.target.checked ? "Public" : "Private link" })
                          }
                          type="checkbox"
                        />
                      </span>
                      <p className={`text-xs leading-5 font-normal ${mutedTextClass}`}>
                        Current state: {activeGallery.privacy === "Public" ? "shown in the public grid" : "unlisted from the public grid"}.
                      </p>
                    </label>

                  {activeGallery.privacy !== "Public" && (
                    <button
                      className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white"
                      onClick={() => updateActiveGallery({ privacy: "Public" })}
                      type="button"
                    >
                      <Globe2 className="size-4" />
                      Make public
                    </button>
                  )}

                  {activeGallery.privacy === "Password" && (
                    <>
                      <label className="grid gap-2 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                        <span className="flex items-center gap-3">
                          <Lock className="size-4 text-[#99702d]" />
                          Portfolio password
                        </span>
                        <input
                          autoComplete="new-password"
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ password: event.target.value })}
                          placeholder="Set or replace Portfolio password"
                          type="password"
                          value={activeGallery.password ?? ""}
                        />
                        <span className={`text-xs font-normal leading-5 ${mutedTextClass}`}>
                          Leave this blank to keep an existing saved password. Passwords are stored only as salted hashes.
                        </span>
                      </label>
                      <label className="flex items-start justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                        <span>
                          <span className="block">Require email two-factor verification</span>
                          <span className={`mt-1 block text-xs font-normal leading-5 ${mutedTextClass}`}>
                            After the Portfolio password, email the visitor a six-digit code that expires in 10 minutes.
                          </span>
                        </span>
                        <input
                          aria-label="Require Portfolio email two-factor verification"
                          checked={activeGallery.twoFactorEnabled ?? false}
                          className="mt-0.5 size-4 accent-[#d8a84f]"
                          onChange={(event) => updateActiveGallery({ twoFactorEnabled: event.target.checked })}
                          type="checkbox"
                        />
                      </label>
                    </>
                  )}

                    </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Share on social media" description="Share this portfolio through your connected social accounts.">
                  <div className="rounded-md border border-[#e5ded2] p-3">
                    <div className="flex items-center gap-3 text-sm font-medium">
                      <Share2 className="size-4 text-[#99702d]" />
                      Social access shortcuts
                    </div>
                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                      These shortcuts use the subscriber social accounts from Social Settings and share the active portfolio link. Use the Sharing tab when you want to switch between all portfolios and a specific portfolio.
                    </p>
                    {configuredSocialAccounts.length > 0 ? (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {configuredSocialAccounts.map((platform) =>
                          platform.shareStyle === "direct" ? (
                            <a
                              className={`flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium ${
                                isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                              }`}
                                href={getDirectSocialShareUrl(platform.key, publicGalleryUrl, activeGallery.name)}
                                key={platform.key}
                                onClick={() => recordShareEvent(platform.key, publicGalleryUrl, activeGallery.id)}
                                rel="noreferrer"
                                target="_blank"
                            >
                              <span className="flex size-5 items-center justify-center rounded-full bg-[#fff8e8] text-[11px] font-bold text-[#735223]">
                                <SocialIcon platform={platform.key} />
                              </span>
                              {platform.label}
                            </a>
                          ) : (
                            <button
                              className={`flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium ${
                                isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                              }`}
                              key={platform.key}
                              onClick={() => {
                                navigator.clipboard?.writeText(`${activeGallery.name}\n${publicGalleryUrl}`)
                                recordShareEvent(platform.key, publicGalleryUrl, activeGallery.id)
                                window.open(siteSettings.socialAccounts[platform.key], "_blank", "noreferrer")
                              }}
                              type="button"
                            >
                              <span className="flex size-5 items-center justify-center rounded-full bg-[#fff8e8] text-[11px] font-bold text-[#735223]">
                                <SocialIcon platform={platform.key} />
                              </span>
                              {platform.label}
                            </button>
                          ),
                        )}
                      </div>
                    ) : (
                      <button
                        className={`mt-3 h-10 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                        }`}
                        onClick={() => setSettingsTab("setup")}
                        type="button"
                      >
                        Add social accounts in Social Settings
                      </button>
                    )}
                  </div>
                  </PortfolioSettingsSection>
                  </>
                  )}

                  {settingsTab === "sharing" && (
                  <>
                  <div className="rounded-md border border-[#e5ded2] p-3">
                    <div className="flex items-center gap-3 text-sm font-medium">
                      <Share2 className="size-4 text-[#99702d]" />
                      Share links
                    </div>
                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                      Choose the full public portfolio grid or one specific portfolio. PhotoView.io creates an opaque, unguessable link that maps only to the selected target; portfolio names and account paths are not exposed in the URL.
                    </p>
                    <div className="mt-3 grid gap-3">
                      <label className="grid gap-1 text-xs font-medium">
                        Share target
                        <select
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => {
                            setShareTargetId(event.target.value)
                            setShareLinkCopyStatus("idle")
                          }}
                          value={shareTargetId}
                        >
                          <option value="all">All portfolios</option>
                          {shareableGalleries.map((gallery) => (
                            <option key={gallery.id} value={gallery.id}>{gallery.name}</option>
                          ))}
                        </select>
                      </label>
                      <div className="flex gap-2">
                        <input
                          aria-label="Generated share link"
                          className={`h-9 min-w-0 flex-1 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          readOnly
                          value={shareTargetUrl || (secureShareLinkStatus === "error" ? "Secure link unavailable — please try again" : "Preparing secure link…")}
                        />
                        <button
                          aria-label={shareLinkCopyStatus === "copied" ? "Share link copied" : "Copy share link"}
                          className={`flex h-9 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition ${
                            shareLinkCopyStatus === "copied"
                              ? isDark
                                ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                                : "border-[#8fb79f] bg-[#eef8f1] text-[#22623b]"
                              : shareLinkCopyStatus === "error"
                                ? "border-[#d92d20] bg-[#fff1f0] text-[#b42318]"
                                : isDark
                                  ? "border-white/15 bg-white/10"
                                  : "border-[#d7d0c4] bg-white"
                          }`}
                          disabled={!shareTargetUrl}
                          onClick={async () => {
                            try {
                              if (!navigator.clipboard) throw new Error("Clipboard access is unavailable")
                              await navigator.clipboard.writeText(shareTargetUrl)
                              setShareLinkCopyStatus("copied")
                              recordShareEvent("copy")
                            } catch {
                              setShareLinkCopyStatus("error")
                            }
                          }}
                          type="button"
                        >
                          {shareLinkCopyStatus === "copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
                          {shareLinkCopyStatus === "copied" ? <span>Copied</span> : null}
                        </button>
                        <span aria-live="polite" className="sr-only" role="status">
                          {shareLinkCopyStatus === "copied"
                            ? "Share link copied to clipboard."
                            : shareLinkCopyStatus === "error"
                              ? "The share link could not be copied. Select the link and copy it manually."
                              : ""}
                        </span>
                      </div>
                    </div>
                    <div className={`mt-3 rounded-md border px-3 py-2 text-xs leading-5 ${
                      isDark ? "border-white/15 bg-white/5 text-white/70" : "border-[#ead29b] bg-[#fff8e8] text-[#735223]"
                    }`}>
                      Click the social platform you want to use after adding it in Social Settings. To add or change platforms, open Social Settings and enter the account handles or URLs you want PhotoView.io to use.
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {socialAccountFields.map((platform) => {
                        const accountIsConfigured = Boolean(siteSettings.socialAccounts[platform.key].trim())
                        const isConfigured = accountIsConfigured && Boolean(shareTargetUrl)
                        const iconContent = (
                          <>
                            <span
                              className={`flex size-9 items-center justify-center rounded-full border bg-white transition ${
                                isConfigured ? "border-current shadow-sm" : "border-[#ded8cc] opacity-35 grayscale"
                              }`}
                              style={{ color: platform.brandColor }}
                            >
                              <SocialIcon platform={platform.key} />
                            </span>
                            <span className="sr-only">{isConfigured ? `Share on ${platform.label}` : `${platform.label} not configured`}</span>
                          </>
                        )

                        if (!isConfigured) {
                          return (
                            <span
                              aria-disabled="true"
                              className="inline-flex size-10 items-center justify-center"
                              key={platform.key}
                              title={accountIsConfigured ? "Preparing secure link…" : `${platform.label} is not configured yet`}
                            >
                              {iconContent}
                            </span>
                          )
                        }

                        if (platform.shareStyle === "direct") {
                          return (
                            <a
                              aria-label={`Share on ${platform.label}`}
                              className="inline-flex size-10 items-center justify-center"
                              href={getDirectSocialShareUrl(platform.key)}
                              key={platform.key}
                              onClick={() => recordShareEvent(platform.key)}
                              rel="noreferrer"
                              target="_blank"
                              title={`Share on ${platform.label}`}
                            >
                              {iconContent}
                            </a>
                          )
                        }

                        return (
                          <button
                            aria-label={`Share on ${platform.label}`}
                            className="inline-flex size-10 items-center justify-center"
                            key={platform.key}
                            onClick={() => {
                              navigator.clipboard?.writeText(`${shareTargetTitle}\n${shareTargetUrl}`)
                              recordShareEvent(platform.key)
                              window.open(siteSettings.socialAccounts[platform.key], "_blank", "noreferrer")
                            }}
                            title={`Share on ${platform.label}`}
                            type="button"
                          >
                            {iconContent}
                          </button>
                        )
                      })}
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <a
                        aria-disabled={!shareTargetUrl}
                        className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white"
                        href={shareTargetUrl ? emailInviteUrl : undefined}
                        onClick={(event) => {
                          if (!shareTargetUrl) {
                            event.preventDefault()
                            return
                          }
                          recordShareEvent("email")
                        }}
                      >
                        <Mail className="size-4" />
                        Email invite
                      </a>
                      <a
                        aria-disabled={!shareTargetUrl}
                        className={`flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                        }`}
                        href={shareTargetUrl ? qrCodeUrl : undefined}
                        onClick={(event) => {
                          if (!shareTargetUrl) {
                            event.preventDefault()
                            return
                          }
                          recordShareEvent("qr")
                        }}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <QrCode className="size-4" />
                        QR code
                      </a>
                      {configuredSocialAccounts.map((platform) => {
                        const buttonClass = `flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium ${
                          isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"
                        }`

                        if (platform.shareStyle === "direct") {
                          return (
                            <a
                              className={buttonClass}
                              href={getDirectSocialShareUrl(platform.key)}
                              key={platform.key}
                              onClick={() => recordShareEvent(platform.key)}
                              rel="noreferrer"
                              target="_blank"
                            >
                              <span className="flex size-5 items-center justify-center rounded-full bg-white" style={{ color: platform.brandColor }}>
                                <SocialIcon platform={platform.key} />
                              </span>
                              {platform.label}
                            </a>
                          )
                        }

                        return (
                          <button
                            className={buttonClass}
                            key={platform.key}
                            onClick={() => {
                              navigator.clipboard?.writeText(`${shareTargetTitle}\n${shareTargetUrl}`)
                              recordShareEvent(platform.key)
                              window.open(siteSettings.socialAccounts[platform.key], "_blank", "noreferrer")
                            }}
                            type="button"
                          >
                            <span className="flex size-5 items-center justify-center rounded-full bg-white" style={{ color: platform.brandColor }}>
                              <SocialIcon platform={platform.key} />
                            </span>
                            {platform.label}
                          </button>
                        )
                      })}
                    </div>
                    <div className={`mt-3 rounded-md border p-3 ${isDark ? "border-white/15 bg-white/[0.04]" : "border-[#e5ded2] bg-[#fbfaf7]"}`}>
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <QrCode className="size-4 text-[#99702d]" />
                        How to use this QR code
                      </div>
                      <ol className={`mt-2 list-decimal space-y-1 pl-5 text-xs leading-5 ${mutedTextClass}`}>
                        <li>Choose the portfolio link you want to share above. The QR code always opens that exact selected destination.</li>
                        <li>Click <span className="font-semibold">QR code</span> to open the image, then save it and place it on a business card, exhibit sign, postcard, brochure, or another screen.</li>
                        <li>Visitors point their phone camera at the code and tap the prompt to open your portfolio—no web address to type.</li>
                      </ol>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        Intended outcome: move people from an in-person or printed presentation directly to the work you selected. Test the finished code with your phone before printing it. Anyone who can scan it receives the same access as the link; password and privacy requirements still apply.
                      </p>
                    </div>
                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                      Only platforms configured in Social Settings appear here. Instagram, TikTok, and YouTube copy the selected link, then open your configured account page because they do not offer reliable public web-share posting.
                    </p>
                  </div>

                  <div className="rounded-md border border-[#e5ded2] p-3">
                    <div className="flex items-center gap-3 text-sm font-semibold">
                      <Code2 className="size-4 text-[#99702d]" />
                      Portfolio embed permission
                    </div>
                    <label className="mt-3 flex items-center justify-between gap-4 text-sm font-medium">
                      <span>
                        Include <span className="font-semibold">{activeGallery.name}</span> in website embeds
                      </span>
                      <input
                        aria-label={`Include ${activeGallery.name} in website embeds`}
                        checked={activeGallery.privacy === "Public" && (activeGallery.embedEnabled ?? true)}
                        className="size-4 accent-[#d8a84f]"
                        disabled={activeGallery.privacy !== "Public"}
                        onChange={(event) => updateActiveGallery({ embedEnabled: event.target.checked })}
                        type="checkbox"
                      />
                    </label>
                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                      {activeGallery.name} is the portfolio currently selected in Portfolio settings. Turn this off to exclude it from every generated embed. For security, only Public portfolios can be embedded; Private link, Password, and client-portal portfolios require their protected viewing flow.
                    </p>

                    <div className="mt-4 grid gap-3 border-t border-[#e5ded2] pt-4">
                      <div>
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Code2 className="size-4 text-[#99702d]" />
                          Create an embed
                        </div>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                          Choose anything from individual photographs to the complete collection of embeddable portfolios. PhotoView.io will generate the correct code for that selection.
                        </p>
                      </div>
                      <div
                        aria-label="Saved embed profiles"
                        className={`flex gap-2 overflow-x-auto rounded-md border p-2 ${isDark ? "border-white/15 bg-white/[0.04]" : "border-[#e5ded2] bg-[#fbfaf7]"}`}
                        role="tablist"
                      >
                        {siteSettings.embedProfiles.map((profile) => {
                          const selected = profile.id === activeEmbedProfile.id

                          return (
                            <button
                              aria-selected={selected}
                              className={`h-9 shrink-0 rounded-md border px-3 text-sm font-medium ${
                                selected
                                  ? "border-[#b98732] bg-[#fff4d9] text-[#6d4d18]"
                                  : isDark
                                    ? "border-white/15 bg-white/5 text-white/75"
                                    : "border-[#d7d0c4] bg-white text-[#554f46]"
                              }`}
                              key={profile.id}
                              onClick={() => {
                                setActiveEmbedProfileId(profile.id)
                                setEmbedCopyStatus("idle")
                              }}
                              role="tab"
                              title={`Open the saved ${profile.name.trim() || "untitled"} embed selection; its live code can be reused across matching websites`}
                              type="button"
                            >
                              {profile.name.trim() || "Untitled embed"}
                            </button>
                          )
                        })}
                        <button
                          className={`flex h-9 shrink-0 items-center gap-1 rounded-md border border-dashed px-3 text-sm font-medium ${isDark ? "border-white/25 text-white/80" : "border-[#b98732] bg-white text-[#76541c]"}`}
                          onClick={addEmbedProfile}
                          title="Create another independent embed setup for a consumer page, Shopify page, brand site, or partner placement"
                          type="button"
                        >
                          <Plus className="size-4" />
                          New embed
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                        <label className="grid gap-1 text-xs font-medium">
                          Embed name
                          <input
                            className={`h-10 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            maxLength={60}
                            onChange={(event) => updateActiveEmbedProfile({ name: event.target.value })}
                            placeholder="Where will this embed appear?"
                            value={activeEmbedProfile.name}
                          />
                        </label>
                        <button
                          className="mt-auto flex h-10 items-center justify-center gap-2 rounded-md border border-[#e8b9b9] px-3 text-sm font-medium text-[#b42318] disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={siteSettings.embedProfiles.length <= 1}
                          onClick={deleteActiveEmbedProfile}
                          title="Delete this saved setup tab; code already pasted on an outside website keeps working"
                          type="button"
                        >
                          <Trash2 className="size-4" />
                          Delete embed
                        </button>
                      </div>
                      <p className={`text-xs leading-5 ${mutedTextClass}`}>
                        Each tab remembers its own selection and code. Create one for every page or placement where you want a different PhotoView profile to appear, then save Settings.
                      </p>
                      <label className="grid gap-1 text-xs font-medium">
                        What would you like to embed?
                        <select
                          className={`h-10 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => {
                            const scope = event.target.value as EmbedScope
                            updateActiveEmbedProfile({
                              galleryIds: scope === "multiple" && activeEmbedProfile.galleryIds.length === 0
                                ? embeddableGalleries.map((gallery) => gallery.id)
                                : activeEmbedProfile.galleryIds,
                              scope,
                              singleGalleryId: scope === "one" && !activeEmbedProfile.singleGalleryId
                                ? embeddableGalleries[0]?.id ?? ""
                                : activeEmbedProfile.singleGalleryId,
                            })
                          }}
                          title="Choose the live PhotoView selection that this saved website placement should display"
                          value={embedScope}
                        >
                          <option value="all">Entire portfolio collection</option>
                          <option value="one">One portfolio</option>
                          <option value="multiple">A selection of portfolios</option>
                          <option value="images">A selection of photographs</option>
                        </select>
                      </label>

                      {embedScope === "one" && (
                        <label className="grid gap-1 text-xs font-medium">
                          Portfolio
                          <select
                            className={`h-10 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) => {
                              updateActiveEmbedProfile({ singleGalleryId: event.target.value })
                            }}
                            value={selectedEmbedGallery?.id ?? ""}
                          >
                            {embeddableGalleries.map((gallery) => (
                              <option key={gallery.id} value={gallery.id}>{gallery.name}</option>
                            ))}
                          </select>
                        </label>
                      )}

                      {embedScope === "multiple" && (
                        <fieldset className="grid gap-2">
                          <legend className="text-xs font-medium">Choose portfolios</legend>
                          <div className={`max-h-48 overflow-y-auto rounded-md border p-2 ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
                            {embeddableGalleries.map((gallery) => (
                              <label className="flex items-center gap-2 px-1 py-1.5 text-sm" key={gallery.id}>
                                <input
                                  checked={selectedEmbedGalleryIds.includes(gallery.id)}
                                  className="size-4 accent-[#d8a84f]"
                                  onChange={(event) => {
                                    updateActiveEmbedProfile({
                                      galleryIds: event.target.checked
                                        ? Array.from(new Set([...activeEmbedProfile.galleryIds, gallery.id]))
                                        : activeEmbedProfile.galleryIds.filter((galleryId) => galleryId !== gallery.id),
                                    })
                                  }}
                                  type="checkbox"
                                />
                                {gallery.name}
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}

                      {embedScope === "images" && (
                        <fieldset className="grid gap-2">
                          <legend className="text-xs font-medium">Choose photographs (up to 50)</legend>
                          <div className={`max-h-64 overflow-y-auto rounded-md border p-2 ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
                            {embedPhotoOptions.map(({ gallery, key, photo }) => (
                              <label className="flex items-center gap-2 px-1 py-1.5 text-sm" key={key}>
                                <input
                                  checked={validEmbedPhotoKeys.includes(key)}
                                  className="size-4 accent-[#d8a84f]"
                                  disabled={!validEmbedPhotoKeys.includes(key) && validEmbedPhotoKeys.length >= 50}
                                  onChange={(event) => {
                                    updateActiveEmbedProfile({
                                      photoKeys: event.target.checked
                                        ? Array.from(new Set([...activeEmbedProfile.photoKeys, key])).slice(0, 50)
                                        : activeEmbedProfile.photoKeys.filter((photoKey) => photoKey !== key),
                                    })
                                  }}
                                  type="checkbox"
                                />
                                <span className="min-w-0">
                                  <span className="block truncate">{photo.caption || photo.title || "Untitled photograph"}</span>
                                  <span className={`block truncate text-xs ${mutedTextClass}`}>{gallery.name}</span>
                                </span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}

                      {!embedSelectionValid && (
                        <p className="rounded-md border border-[#d8a84f]/40 bg-[#d8a84f]/10 px-3 py-2 text-xs text-[#8a6427]">
                          Choose at least one available {embedScope === "images" ? "photograph" : "portfolio"} to create the embed code.
                        </p>
                      )}

                      <div className={`rounded-md border px-3 py-2 text-xs leading-5 ${isDark ? "border-white/15 bg-white/5 text-white/70" : "border-[#e5ded2] bg-[#fbfaf7] text-[#777064]"}`}>
                        The embed stays hosted by PhotoView.io. Reuse the same iframe across websites that should match, or create separate profiles for different selections. Showing, hiding, or reordering work here updates every placement using the affected live embed; hidden photographs are never included.
                      </div>
                      <textarea
                        className={`min-h-24 rounded-md border p-2 font-mono text-xs font-normal outline-none ${fieldClass}`}
                        readOnly
                        value={embedSelectionValid ? embedCode : ""}
                      />
                      <button
                        className="h-9 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                        disabled={!embedSelectionValid}
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(embedCode)
                            setEmbedCopyStatus("copied")
                          } catch {
                            setEmbedCopyStatus("error")
                          }
                        }}
                        title="Copy the live iframe for an external site, Shopify Custom Liquid section, or other HTML placement"
                        type="button"
                      >
                        {embedCopyStatus === "copied" ? "Embed code copied" : embedCopyStatus === "error" ? "Copy failed — select the code above" : "Copy embed code"}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-md border border-[#e5ded2] p-3">
                    <div className="flex items-center gap-3 text-sm font-medium">
                      <Globe2 className="size-4 text-[#99702d]" />
                      Search and social preview
                    </div>
                    <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                      These fields control how the active portfolio page appears when its link is shared on social platforms, messaging apps, or indexed by search engines.
                    </p>
                    <div className="mt-3 grid gap-3">
                      <label className="grid gap-1 text-xs font-medium">
                        SEO title
                        <input
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ seoTitle: event.target.value })}
                          placeholder={activeGallery.name}
                          value={activeGallery.seoTitle ?? ""}
                        />
                      </label>
                      <label className="grid gap-1 text-xs font-medium">
                        SEO description
                        <textarea
                          className={`min-h-20 rounded-md border p-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ seoDescription: event.target.value })}
                          placeholder={activeGallery.description}
                          value={activeGallery.seoDescription ?? ""}
                        />
                      </label>
                      <label className="grid gap-1 text-xs font-medium">
                        Social preview image URL
                        <input
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ socialImageUrl: event.target.value })}
                          placeholder={activeGallery.cover}
                          value={activeGallery.socialImageUrl ?? ""}
                        />
                      </label>
                      <div className={`rounded-md border p-3 ${isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"}`}>
                        <p className={`text-[11px] uppercase tracking-[0.16em] ${mutedTextClass}`}>Preview card</p>
                        <p className="mt-2 text-sm font-semibold">{activeGallery.seoTitle || activeGallery.name}</p>
                        <p className={`mt-1 line-clamp-2 text-xs leading-5 ${mutedTextClass}`}>
                          {activeGallery.seoDescription || activeGallery.description}
                        </p>
                        <p className={`mt-2 truncate text-xs ${mutedTextClass}`}>{publicGalleryUrl}</p>
                      </div>
                    </div>
                  </div>
                  </>
                  )}

                  {settingsTab === "gallery" && (
                  <>
                  <PortfolioSettingsSection title="Right-Click Capture/Downloads" description="Allow or restrict visitor photo downloads.">
                  <label className="flex items-center justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                    <span className="flex items-center gap-3">
                      <Download className="size-4 text-[#99702d]" />
                      Allow right-click capture and downloads
                    </span>
                    <input
                      checked={activeGallery.allowDownloads ?? true}
                      className="size-4 accent-[#d8a84f]"
                      onChange={(event) => updateActiveGallery({ allowDownloads: event.target.checked })}
                      type="checkbox"
                    />
                    </label>
                    <p className={`-mt-1 rounded-md border border-[#e5ded2] px-3 py-2 text-xs leading-5 ${mutedTextClass}`}>
                      Allow or prevent visitors from right-clicking images and using photo download controls. Turning this off hides download actions and blocks the image right-click menu. It cannot prevent screenshots or all copying. Website-wide download and right-click restrictions still apply. Your originals and your own downloads stay available.
                    </p>

                    </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Visitor favorites" description="Personal bookmarks for visitors — not sent to the photographer.">
                  <label className="flex items-center justify-between gap-4 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                    <span className="flex items-center gap-3">
                      <Star className="size-4 text-[#99702d]" />
                      Let visitors bookmark photos for themselves
                    </span>
                    <input
                      checked={activeGallery.allowFavorites ?? true}
                      className="size-4 accent-[#d8a84f]"
                      onChange={(event) => updateActiveGallery({ allowFavorites: event.target.checked })}
                      type="checkbox"
                    />
                    </label>
                    <p className={`-mt-1 rounded-md border border-[#e5ded2] px-3 py-2 text-xs leading-5 ${mutedTextClass}`}>
                      Visitor favorites are personal bookmarks saved only in that visitor’s browser. They are not sent to you, the photographer, and do not appear in client proofing results. This setting applies only to the selected portfolio and can be used with or without client proofing. To receive selections and comments, enable Client proofing and selections below.
                    </p>

                    </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Client proofing and selections" description="Clients share photo selections and comments with you, the photographer." id="client-photo-selections">
                  <div className="scroll-mt-24 rounded-md border border-[#e5ded2] p-3">
                      <label className="flex items-center justify-between gap-3 text-sm font-semibold">Enable client proofing and selections<input aria-label="Enable client photo selections" checked={activeGallery.clientSelectionsEnabled === true} className="size-4" onChange={event => updateActiveGallery({ clientSelectionsEnabled: event.target.checked })} type="checkbox" /></label>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>Client proofing saves each client’s Yes/No photo selections for you, the photographer, to review here. Turn on private comments below to receive their comments too. Unlike visitor favorites, these choices and comments are shared with you. Untouched photos stay Not reviewed. This applies only to the selected portfolio; existing passwords and sharing restrictions still apply. Save portfolio changes before sharing.</p>
                      <label className="mt-3 flex items-center justify-between gap-3 text-sm">Allow private comments sent to you with each photo<input aria-label="Allow private client notes" checked={activeGallery.clientSelectionNotesEnabled === true} className="size-4" disabled={!activeGallery.clientSelectionsEnabled} onChange={event => updateActiveGallery({ clientSelectionNotesEnabled: event.target.checked })} type="checkbox" /></label>
                      <ClientSelectionResults galleryId={activeGallery.id} key={activeGallery.id} />
                    </div>

                    </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Photo appearance and captions" description="Choose shared gallery defaults or customize how this portfolio displays photos and text.">
                  <div className="rounded-md border border-[#e5ded2] p-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold">Use gallery defaults or customize this portfolio</p>
                          <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                            {activeGallery.galleryPresentationMode === "inherit"
                              ? `Using the ${settingsPortfolioGroup?.name ?? "Gallery"} defaults. Future Gallery default changes stay in sync.`
                              : "Customized for this Portfolio. Gallery default changes will not overwrite it unless you explicitly apply them."}
                          </p>
                        </div>
                        <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${activeGallery.galleryPresentationMode === "inherit" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                          {activeGallery.galleryPresentationMode === "inherit" ? "Gallery defaults" : "Portfolio custom"}
                        </span>
                      </div>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>Use gallery defaults replaces this portfolio’s photo labels, opening view, thumbnail size, and caption alignment and size with its gallery defaults, and follows future changes. Editing the controls below customizes only this portfolio. Restore previous settings brings back the saved appearance from before the last reset; it does not change photos, privacy, or the website template.</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button className="flex h-9 items-center gap-2 rounded-md border border-[#d7d0c4] px-3 text-xs font-semibold disabled:opacity-55" disabled={!settingsPortfolioGroup || galleryPresentationStatus === "saving" || galleryPresentationStatus === "undoing"} onClick={() => void changePortfolioPresentation("reset-portfolio")} type="button">
                          <SlidersHorizontal className="size-3.5" />Use gallery defaults
                        </button>
                        {activeGallery.canRevertPresentation ? (
                          <button className="flex h-9 items-center gap-2 rounded-md border border-[#b78a3a] px-3 text-xs font-semibold text-[#7b571b] disabled:opacity-55" disabled={!settingsPortfolioGroup || galleryPresentationStatus === "saving" || galleryPresentationStatus === "undoing"} onClick={() => void changePortfolioPresentation("restore-portfolio")} type="button">
                            <RotateCcw className="size-3.5" />Restore this Portfolio&apos;s previous settings
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <fieldset className="grid gap-3 rounded-md border border-[#e5ded2] p-3 text-sm font-medium">
                      <span className="flex items-center gap-3">
                        {(activeGallery.photoLabelFields ?? (
                          (activeGallery.photoLabelMode ?? (activeGallery.showFileNames === false ? "none" : "file-name")) === "none"
                            ? []
                            : [activeGallery.photoLabelMode ?? "file-name"]
                        )).length === 0 ? (
                          <EyeOff className="size-4 text-[#99702d]" />
                        ) : (
                          <Eye className="size-4 text-[#99702d]" />
                        )}
                        Photo display text
                      </span>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {([
                          ["title", "Title"],
                          ["caption", "Caption"],
                          ["file-name", "File name"],
                        ] as const).map(([field, label]) => {
                          const selectedFields: PhotoLabelField[] = activeGallery.photoLabelFields ?? (
                            (activeGallery.photoLabelMode ?? (activeGallery.showFileNames === false ? "none" : "file-name")) === "none"
                              ? []
                              : [(activeGallery.photoLabelMode ?? "file-name") as PhotoLabelField]
                          )
                          return (
                            <label className={`flex items-center gap-2 rounded-md border px-3 py-2 font-normal ${fieldClass}`} key={field}>
                              <input
                                checked={selectedFields.includes(field)}
                                className="size-4 accent-[#d8a84f]"
                                onChange={(event) => {
                                  const nextSelectedFields = event.target.checked
                                    ? [...selectedFields, field]
                                    : selectedFields.filter((selectedField) => selectedField !== field)
                                  const photoLabelFields = (["title", "caption", "file-name"] as const)
                                    .filter((candidate) => nextSelectedFields.includes(candidate))
                                  const photoLabelMode = photoLabelFields[0] ?? "none"
                                  updateActiveGallery({
                                    photoLabelFields,
                                    photoLabelMode,
                                    showFileNames: photoLabelFields.length > 0,
                                  })
                                }}
                                type="checkbox"
                              />
                              {label}
                            </label>
                          )
                        })}
                      </div>
                      <button
                        className="w-fit text-xs font-medium text-[#99702d] hover:underline"
                        onClick={() => {
                          updateActiveGallery({
                            photoLabelFields: [],
                            photoLabelMode: "none",
                            showFileNames: false,
                          })
                        }}
                        type="button"
                      >
                        Show no photo text
                      </button>
                    </fieldset>
                    <p className={`-mt-1 rounded-md border border-[#e5ded2] px-3 py-2 text-xs leading-5 ${mutedTextClass}`}>
                      Choose one or more details to show under each displayed photo. Selected values appear together in the order shown; clear all choices to remove the text row.
                    </p>

                    <div className="grid gap-3 rounded-md border border-[#e5ded2] p-3">
                      <div>
                        <p className="text-sm font-semibold">Portfolio opening view</p>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>Open this portfolio in the large viewer or as a responsive thumbnail grid. Visitors can still open any grid image in the full viewer.</p>
                      </div>
                      <label className="grid gap-1 text-xs font-medium">
                        Initial layout
                        <select
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ portfolioOpenMode: event.target.value as Gallery["portfolioOpenMode"] })}
                          value={activeGallery.portfolioOpenMode ?? "viewer"}
                        >
                          <option value="viewer">Large image viewer</option>
                          <option value="thumbnail-grid">Thumbnail grid</option>
                        </select>
                      </label>
                      <label className="grid gap-1 text-xs font-medium">
                        Thumbnail size
                        <select
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ viewerThumbnailSize: event.target.value as Gallery["viewerThumbnailSize"] })}
                          value={activeGallery.viewerThumbnailSize ?? "medium"}
                        >
                          <option value="small">Small · more per row</option>
                          <option value="medium">Medium</option>
                          <option value="large">Large · fewer per row</option>
                        </select>
                      </label>
                      <label className="grid gap-1 text-xs font-medium">
                        Viewer label
                        <select
                          className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                          onChange={(event) => updateActiveGallery({ portfolioLabelMode: event.target.value as Gallery["portfolioLabelMode"] })}
                          value={activeGallery.portfolioLabelMode ?? "client"}
                        >
                          <option value="client">Client/category name</option>
                          <option value="category">Custom category title</option>
                          <option value="hidden">Hide label</option>
                        </select>
                      </label>
                      {(activeGallery.portfolioLabelMode ?? "client") === "category" ? (
                        <label className="grid gap-1 text-xs font-medium">
                          Category title
                          <input
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateActiveGallery({ portfolioLabelText: event.target.value })}
                            placeholder={activeGallery.name}
                            value={activeGallery.portfolioLabelText ?? ""}
                          />
                        </label>
                      ) : null}
                    </div>

                    <div className="grid gap-3 rounded-md border border-[#e5ded2] p-3">
                      <div>
                        <p className="text-sm font-semibold">Caption presentation</p>
                        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>Choose a responsive caption alignment and one of three safe sizes for desktop and mobile.</p>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-1 text-xs font-medium">
                          Alignment
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateActiveGallery({ captionAlignment: event.target.value as Gallery["captionAlignment"] })}
                            value={activeGallery.captionAlignment ?? "left"}
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-xs font-medium">
                          Size
                          <select
                            className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                            onChange={(event) => updateActiveGallery({ captionSize: event.target.value as Gallery["captionSize"] })}
                            value={activeGallery.captionSize ?? "medium"}
                          >
                            <option value="small">Small</option>
                            <option value="medium">Medium</option>
                            <option value="large">Large</option>
                          </select>
                        </label>
                      </div>
                    </div>

                  </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Watermark" description="Create a text watermark or upload your own logo; choose size, color, and placement.">
                  <div className="rounded-md border border-[#e5ded2] p-3">
                      <label className="flex items-center justify-between gap-4 text-sm font-medium">
                      <span className="flex items-center gap-3">
                        <Star className="size-4 text-[#99702d]" />
                        Watermark public view
                      </span>
                      <input
                        checked={activeGallery.watermarkEnabled ?? false}
                        className="size-4 accent-[#d8a84f]"
                        onChange={(event) => updateActiveGallery({ watermarkEnabled: event.target.checked })}
                        type="checkbox"
                        />
                      </label>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        Choose what your watermark says, its font, text color, size, opacity, and placement—or upload your own watermark image. Use text, your image, or both. This affects public viewing only; stored originals stay unchanged.
                      </p>

                    {activeGallery.watermarkEnabled && (
                      <div className="mt-3 grid gap-3">
                        <div className="grid gap-2 rounded-md border border-[#e5ded2] bg-black/[0.02] p-3">
                          <div>
                            <p className="text-xs font-semibold">Custom watermark image</p>
                            <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>
                              Upload a transparent PNG for the cleanest result. JPG and WebP images are also accepted.
                            </p>
                          </div>
                          <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#bda66f] bg-white px-3 text-sm font-semibold hover:border-[#99702d]">
                            <Upload className="size-4" />
                            {watermarkUploadStatus === "uploading"
                              ? "Uploading custom watermark..."
                              : activeGallery.watermarkImageUrl
                                ? "Replace custom watermark"
                                : "Upload custom watermark"}
                            <input
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              disabled={watermarkUploadStatus === "uploading"}
                              onChange={(event) => {
                                const file = event.target.files?.[0]
                                if (file) void uploadWatermarkImage(file)
                                event.currentTarget.value = ""
                              }}
                              type="file"
                            />
                          </label>
                          {activeGallery.watermarkImageUrl && (
                            <div className="relative h-20 overflow-hidden rounded-md border border-[#ded8cc] bg-black/5">
                              <SafeImage
                                alt="Custom watermark preview"
                                className="object-contain p-2"
                                fill
                                sizes="160px"
                                src={activeGallery.watermarkImageUrl}
                              />
                            </div>
                          )}
                          {watermarkUploadStatus === "uploaded" && (
                            <p className="text-xs font-medium text-[#426348]">Custom watermark uploaded and selected.</p>
                          )}
                          {watermarkUploadStatus === "error" && (
                            <p className="text-xs leading-5 text-[#a13f2f]">{watermarkUploadError}</p>
                          )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="grid gap-1 text-xs font-medium">
                            Type
                            <select
                              className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                              onChange={(event) =>
                                updateActiveGallery({ watermarkMode: event.target.value as Gallery["watermarkMode"] })
                              }
                              value={activeGallery.watermarkMode ?? "text"}
                            >
                              <option value="text">Text</option>
                              <option value="image">Uploaded logo</option>
                              <option value="both">Text + logo</option>
                            </select>
                          </label>

                          {(activeGallery.watermarkMode ?? "text") !== "image" ? (
                            <label className="grid gap-1 text-xs font-medium">
                              Text font
                              <select
                                className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                                onChange={(event) => updateActiveGallery({ watermarkFont: normalizeWatermarkFont(event.target.value) })}
                                value={normalizeWatermarkFont(activeGallery.watermarkFont)}
                              >
                                {WATERMARK_FONT_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                              </select>
                            </label>
                          ) : null}
                        </div>

                        {(activeGallery.watermarkMode ?? "text") !== "image" ? (
                          <label className="grid gap-1 text-xs font-medium">
                            Watermark text
                            <input
                              className={`h-9 rounded-md border px-2 text-sm font-normal outline-none ${fieldClass}`}
                              maxLength={120}
                              onChange={(event) => updateActiveGallery({ watermarkText: event.target.value })}
                              placeholder={activeGallery.client}
                              value={activeGallery.watermarkText ?? activeGallery.client}
                            />
                          </label>
                        ) : null}

                        <label className="grid gap-1 text-xs font-medium">Watermark text color<input aria-label="Watermark text color" type="color" className="h-10 w-20 cursor-pointer rounded border border-current/20" value={normalizeWatermarkColor(activeGallery.watermarkColor)} onChange={event => updateActiveGallery({ watermarkColor: event.target.value })} /><span className="font-normal opacity-70">Changes text only. Uploaded logos keep their original colors.</span></label>

                        <WatermarkSettingsPreview
                          color={normalizeWatermarkColor(activeGallery.watermarkColor)}
                          coverImage={activeGallery.cover}
                          font={normalizeWatermarkFont(activeGallery.watermarkFont)}
                          imageUrl={activeGallery.watermarkImageUrl}
                          mode={activeGallery.watermarkMode ?? "text"}
                          opacity={activeGallery.watermarkOpacity ?? 55}
                          position={normalizeWatermarkPosition(activeGallery.watermarkPosition)}
                          size={activeGallery.watermarkSize ?? 140}
                          text={activeGallery.watermarkText ?? activeGallery.client}
                        />

                        <fieldset className="grid gap-2">
                          <legend className="text-xs font-medium">Placement</legend>
                          <p className={`text-[0.68rem] leading-4 ${mutedTextClass}`}>
                            Choose a corner or center. The watermark stays inside each photograph&apos;s visible edges.
                          </p>
                          <div className="grid aspect-[16/7] grid-cols-3 grid-rows-3 gap-1 rounded-md border border-[#ded8cc] bg-black/[0.03] p-2">
                            {WATERMARK_POSITION_OPTIONS.map((option) => {
                              const isSelected = normalizeWatermarkPosition(activeGallery.watermarkPosition) === option.value
                              return (
                                <button
                                  aria-label={`Place watermark ${option.label.toLowerCase()}`}
                                  aria-pressed={isSelected}
                                  className={`flex min-h-8 items-center justify-center rounded border text-[0.65rem] font-semibold transition ${
                                    isSelected
                                      ? "border-[#99702d] bg-[#fff4d8] text-[#5f4315] shadow-sm"
                                      : "border-[#d8d0c3] bg-white text-[#6c6459] hover:border-[#bda66f]"
                                  }`}
                                  key={option.value}
                                  onClick={() => updateActiveGallery({ watermarkPosition: option.value })}
                                  style={{ gridColumn: option.column, gridRow: option.row }}
                                  title={option.label}
                                  type="button"
                                >
                                  {option.label}
                                </button>
                              )
                            })}
                          </div>
                        </fieldset>

                        <label className="grid gap-1 text-xs font-medium">
                          <span className="flex items-center justify-between gap-3">
                            <span>Opacity</span>
                            <span className={`font-normal ${mutedTextClass}`}>{activeGallery.watermarkOpacity ?? 55}%</span>
                          </span>
                          <input
                            aria-label="Watermark opacity"
                            className="accent-[#d8a84f]"
                            max="100"
                            min="10"
                            onChange={(event) => updateActiveGallery({ watermarkOpacity: Number(event.target.value) })}
                            type="range"
                            value={activeGallery.watermarkOpacity ?? 55}
                          />
                        </label>

                        <div className="grid gap-2">
                          <label className="grid gap-1 text-xs font-medium">
                            <span className="flex items-center justify-between gap-3">
                              <span>Size</span>
                              <span className={`font-normal ${mutedTextClass}`}>{activeGallery.watermarkSize ?? 140}px</span>
                            </span>
                            <input
                              aria-label="Watermark size"
                              className="accent-[#d8a84f]"
                              max="320"
                              min="40"
                              onChange={(event) => updateActiveGallery({ watermarkSize: Number(event.target.value) })}
                              type="range"
                              value={activeGallery.watermarkSize ?? 140}
                            />
                          </label>
                          <div className="grid grid-cols-4 gap-1" aria-label="Watermark size presets">
                            {[
                              [80, "Small"],
                              [140, "Medium"],
                              [220, "Large"],
                              [300, "XL"],
                            ].map(([size, label]) => (
                              <button
                                aria-pressed={(activeGallery.watermarkSize ?? 140) === size}
                                className={`rounded border px-2 py-1.5 text-[0.68rem] font-semibold ${
                                  (activeGallery.watermarkSize ?? 140) === size
                                    ? "border-[#99702d] bg-[#fff4d8] text-[#5f4315]"
                                    : "border-[#d8d0c3] bg-white text-[#6c6459] hover:border-[#bda66f]"
                                }`}
                                key={size}
                                onClick={() => updateActiveGallery({ watermarkSize: Number(size) })}
                                type="button"
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  </PortfolioSettingsSection>
                  <PortfolioSettingsSection title="Visible photos and videos" description="Choose which items visitors can see without removing stored originals.">
                  <div className="rounded-md border border-[#e5ded2] p-3">
                    <div className="flex items-center justify-between gap-3 text-sm font-medium">
                      <span className="flex items-center gap-3">
                        <Eye className="size-4 text-[#99702d]" />
                        Items shown when this portfolio is opened
                      </span>
                      <span className={`text-xs font-normal ${mutedTextClass}`}>
                        {visiblePhotoCount} shown / {portfolioPhotos.length} total
                      </span>
                      </div>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        These controls affect only the selected portfolio. Use Show to decide which stored photos and videos visitors see. Portfolio covers remain still images; videos display with a poster and player controls.
                      </p>
                    {portfolioPhotos.length > 0 ? (
                      <div className="mt-3 grid max-h-[34rem] grid-cols-2 gap-2 overflow-y-auto pr-1 md:grid-cols-3">
                        {portfolioPhotos.map((photo) => {
                          const photoCover = getPhotoCover(photo)
                          const isCover = normalizeAssetUrl(photoCover) === normalizeAssetUrl(activeGallery.cover)
                          const isShown = !photo.hidden

                          return (
                            <div
                              className={`overflow-hidden rounded-md border ${
                                isCover ? "border-[#b08336] ring-2 ring-[#ead29b]" : "border-[#ded8cc]"
                              } ${isShown ? "" : "opacity-60"}`}
                              key={photo.id}
                            >
                              <div className="relative aspect-[3/2] w-full bg-black/5">
                                {isVideoAsset(photo) && !photo.thumbnailUrl ? (
                                  <span className="absolute inset-0 grid place-items-center bg-[#151915] text-white"><Play className="size-8 fill-current" /></span>
                                ) : (
                                  <Image alt={photo.title} className="object-contain" fill sizes="160px" src={getThumbnailUrl(photo)} />
                                )}
                                {isVideoAsset(photo) && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/70 px-2 py-1 text-[10px] font-semibold text-white">Video</span>}
                                {isCover && (
                                  <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-[#d8a84f] px-2 py-1 text-[10px] font-semibold text-[#171814]">
                                    <Star className="size-3 fill-current" />
                                    Cover
                                  </span>
                                )}
                                {!isShown && (
                                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs font-semibold text-white">
                                    Hidden
                                  </span>
                                )}
                              </div>
                              <div className="border-t border-[#ded8cc]">
                                <label className="flex h-9 items-center justify-center gap-1.5 text-xs font-medium">
                                  <input
                                    checked={isShown}
                                    className="size-3.5 accent-[#d8a84f]"
                                    onChange={(event) => togglePortfolioPhotoVisibility(photo.id, event.target.checked)}
                                    type="checkbox"
                                  />
                                  Show
                                </label>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className={`mt-2 text-sm ${mutedTextClass}`}>No photos or videos have been added to this portfolio yet.</p>
                    )}
                  </div>

                  </PortfolioSettingsSection>
                  </>
                  )}
                </div>
              </div>
              )}

                {settingsTab === "scheduler" && (
                  <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                    <SocialScheduler
                      activeGalleryId={activeGallery.id}
                      galleries={schedulerGalleries}
                      isDark={isDark}
                      key={activeGallery.id}
                      networks={schedulerNetworks}
                      onGalleryChange={(galleryId) => {
                        setActiveGalleryId(galleryId)
                        setShareTargetId(galleryId)
                      }}
                      onSave={saveSocialSchedule}
                    />
                  </div>
                )}

                {settingsTab === "mobile" && (
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">Mobile companion</h2>
                      <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        Send a phone-friendly portfolio link to clients, friends, or yourself. The link opens the portfolio experience with mobile viewing in mind, and the recipient can add it to their phone home screen like an app icon.
                      </p>
                    </div>
                    <a
                      aria-disabled={selectedMobileGalleryIds.length === 0}
                      className={`flex h-10 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-4 text-sm font-medium text-white ${selectedMobileGalleryIds.length === 0 ? "pointer-events-none opacity-50" : ""}`}
                      href={selectedMobileGalleryIds.length > 0 ? mobileCompanionEmailUrl : undefined}
                    >
                      <Mail className="size-4" />
                      Email mobile link
                    </a>
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                    <div className="grid gap-4">
                      <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Share2 className="size-4 text-[#99702d]" />
                          Mobile companion link
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          This is the URL to send. If you include only selected portfolios below, the link carries that selection. Use it in email, text messages, QR codes, or as a private shortcut for showing work on a phone.
                        </p>
                        <div className="mt-3 flex gap-2">
                          <input
                            aria-label="Mobile companion link"
                            className={`h-10 min-w-0 flex-1 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`}
                            readOnly
                            value={mobileCompanionUrl}
                          />
                          <button
                            aria-label={mobileLinkCopyStatus === "copied" ? "Mobile companion link copied" : "Copy mobile companion link"}
                            className={`flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            disabled={selectedMobileGalleryIds.length === 0}
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(mobileCompanionUrl)
                                setMobileLinkCopyStatus("copied")
                                window.setTimeout(() => setMobileLinkCopyStatus("idle"), 1800)
                              } catch {
                                setMobileLinkCopyStatus("error")
                              }
                            }}
                            type="button"
                          >
                            {mobileLinkCopyStatus === "copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
                            {mobileLinkCopyStatus === "copied" ? "Copied" : mobileLinkCopyStatus === "error" ? "Try again" : "Copy"}
                          </button>
                        </div>
                      </div>

                      <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <Folder className="size-4 text-[#99702d]" />
                          Included portfolios
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Choose which public portfolios appear from this mobile companion link. This does not delete galleries or change the main public site; it only narrows what this specific mobile link is meant to show.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            className="h-9 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white"
                            disabled={mobileEligibleGalleries.length === 0}
                            onClick={() => setMobileIncludedGalleryIds(mobileEligibleGalleries.map((gallery) => gallery.id))}
                            type="button"
                          >
                            Include all
                          </button>
                          <button
                            className={`h-9 rounded-md border px-3 text-sm font-medium ${isDark ? "border-white/15 bg-white/10" : "border-[#d7d0c4] bg-white"}`}
                            disabled={activeGallery.privacy !== "Public"}
                            onClick={() => setMobileIncludedGalleryIds([activeGallery.id])}
                            type="button"
                          >
                            Active only
                          </button>
                        </div>
                        <div className="mt-3 grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                          {mobileEligibleGalleries.map((gallery) => (
                            <label className="flex min-h-11 items-center justify-between gap-3 rounded-md border border-[#e5ded2] px-3 py-2 text-sm font-medium" key={gallery.id}>
                              <span className="min-w-0 truncate">{gallery.name}</span>
                              <input
                                checked={selectedMobileGalleryIds.includes(gallery.id)}
                                className="size-4 shrink-0 accent-[#d8a84f]"
                                onChange={() => toggleMobileGallery(gallery.id)}
                                type="checkbox"
                              />
                            </label>
                          ))}
                          {mobileEligibleGalleries.length === 0 && (
                            <p className={`sm:col-span-2 text-xs leading-5 ${mutedTextClass}`}>
                              Publish at least one portfolio before creating a mobile companion link. Private, password, and client-portal portfolios keep using their protected share links.
                            </p>
                          )}
                        </div>
                        {mobileExcludedGalleries.length > 0 && (
                          <div className={`mt-3 rounded-md border border-[#e5ded2] px-3 py-2 text-xs leading-5 ${mutedTextClass}`}>
                            <p className="font-semibold">Not available for this public link</p>
                            <p>
                              {mobileExcludedGalleries.map((gallery) => gallery.name).join(", ")} {mobileExcludedGalleries.length === 1 ? "is" : "are"} not Public. Change portfolio privacy to Public to include {mobileExcludedGalleries.length === 1 ? "it" : "them"}, or use each portfolio&apos;s protected share link.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4">
                      <div className="rounded-md border border-[#e5ded2] p-3">
                        <div className="flex items-center gap-3 text-sm font-semibold">
                          <ImagePlus className="size-4 text-[#99702d]" />
                          Add to phone home screen
                        </div>
                        <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                          Send the link, then ask the recipient to open it on their phone. On iPhone, use Safari, tap Share, choose Add to Home Screen, then Add. On Android, open in Chrome, tap the menu, then Add to Home screen or Install app.
                        </p>
                        <ol className={`mt-3 grid gap-2 text-xs leading-5 ${mutedTextClass}`}>
                          <li>1. Open the mobile companion link on the phone.</li>
                          <li>2. Add it to the home screen from Safari or Chrome.</li>
                          <li>3. Launch it from the new icon for a cleaner viewing experience.</li>
                        </ol>
                      </div>

                      <div className="rounded-md bg-[#f4f4f5] p-4">
                        <div className="mx-auto h-64 w-36 rounded-[1.8rem] border-4 border-[#1f2a24] bg-[#1f2a24] p-2 shadow-sm">
                          <div
                            className="h-full rounded-[1.25rem] bg-cover bg-center"
                            style={{ backgroundImage: mobilePreviewGallery ? `url(${mobilePreviewGallery.cover})` : undefined }}
                          />
                        </div>
                        <p className="mt-3 text-center text-xs font-medium text-[#5f6368]">
                          {selectedMobileGalleryIds.length} portfolio{selectedMobileGalleryIds.length === 1 ? "" : "s"} included
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                )}

                {settingsTab === "archive" && <ArchiveStoragePanel isDark={isDark} />}

                {settingsTab === "storage" && (
                <div className={`rounded-md border p-4 shadow-sm ${surfaceClass}`}>
                  <div className="flex flex-col gap-3 border-b border-current/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">Storage and metering</h2>
                      <p className={`mt-2 max-w-3xl text-sm leading-6 ${mutedTextClass}`}>
                        This tab shows the storage used by uploaded originals plus generated display and thumbnail files when byte data is available.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#fff8e8] px-3 py-1 text-xs font-semibold text-[#735223]">
                      {formatBytes(storageBytes)}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 lg:grid-cols-3">
                    <div className="rounded-md border border-[#e5ded2] p-3">
                      <div className="flex items-center gap-3 text-sm font-semibold">
                        <Cloud className="size-4 text-[#99702d]" />
                        Current usage
                      </div>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        Shows total known bytes across the local portfolio data. Imported public SmugMug images may not always report exact file size until they are copied into managed storage.
                      </p>
                      <div className="mt-4 h-2 rounded-full bg-black/10">
                        <div className="h-full rounded-full bg-[#d8a84f]" style={{ width: `${storagePercent}%` }} />
                      </div>
                      <p className={`mt-2 text-xs ${mutedTextClass}`}>
                        {storageLimitBytes > 0
                          ? `${storagePercent}% of your ${formatBytes(storageLimitBytes)} plan allowance`
                          : "Plan allowance unavailable"}
                      </p>
                    </div>
                    <div className="rounded-md border border-[#e5ded2] p-3">
                      <div className="flex items-center gap-3 text-sm font-semibold">
                        <Images className="size-4 text-[#99702d]" />
                        What counts
                      </div>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        Photo and video originals, playback/display versions, and thumbnails or posters all count because every file uses storage. Hidden items still count because they remain recoverable.
                      </p>
                      <p className="mt-4 text-2xl font-semibold">{storagePhotoCount}</p>
                      <p className={`text-xs ${mutedTextClass}`}>portfolio assets tracked</p>
                    </div>
                    <div className="rounded-md border border-[#e5ded2] p-3">
                      <div className="flex items-center gap-3 text-sm font-semibold">
                        <BarChart3 className="size-4 text-[#99702d]" />
                        Subscriber controls
                      </div>
                      <p className={`mt-2 text-xs leading-5 ${mutedTextClass}`}>
                        Storage is metered per subscriber, and PhotoView.io warns near plan capacity so subscribers can upgrade or free space before new uploads pause.
                      </p>
                    </div>
                  </div>
                </div>
                )}
                </section>
            )}
          </div>
        </section>
      </div>

      <ToursWalkthrough
        context={activePanel === "settings" ? "settings" : activePanel === "website" ? "website" : "dashboard"}
        hideTrigger
        onNavigate={navigateWebsiteWalkthrough}
        openRequest={tourOpenRequest}
        startGoal={tourStartGoal}
      />

      {welcomeTourOpen && (
        <div
          aria-describedby="welcome-tour-description"
          aria-labelledby="welcome-tour-title"
          aria-modal="true"
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
        >
          <div className="max-h-[calc(100vh-2rem)] w-full max-w-5xl overflow-y-auto rounded-md border border-[#d8a84f] bg-white text-[#1e211d] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#e5ded2] bg-[#fffaf0] px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b6d22]">Welcome to PhotoView.io</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight" id="welcome-tour-title">See how PhotoView turns your finished work into a complete photography website.</h2>
              </div>
              <button
                aria-label="Close welcome video"
                className="grid size-10 shrink-0 place-items-center rounded-md border border-[#d7d0c4] bg-white text-[#4f4a42]"
                onClick={deferWelcomeVideo}
                title="Remind me next time I log in"
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="px-5 py-5 sm:px-6">
              <p className="text-sm leading-6 text-[#6f685d]" id="welcome-tour-description">
                Before you begin, watch this short introduction to PhotoView’s library, portfolios, galleries, website templates, navigation, and multiple-website tools.
              </p>
              <video
                className="mt-4 aspect-video w-full rounded-md bg-[#0f1a14] shadow-sm"
                controls
                playsInline
                preload="metadata"
                ref={welcomeVideoRef}
                src="/videos/photoview-welcome-full-application-tour.mp4"
              >
                Your browser does not support the PhotoView welcome video.
              </video>
              {welcomeTourError ? <p className="mt-3 text-sm font-medium text-red-700" role="alert">{welcomeTourError}</p> : null}
              <div className={`mt-5 grid gap-2 ${welcomeTourPending ? "sm:grid-cols-2" : ""}`}>
                <button
                  className="flex h-11 items-center justify-center gap-2 rounded-md bg-[#1f2a24] px-4 text-sm font-semibold text-white disabled:opacity-55"
                  onClick={deferWelcomeVideo}
                  type="button"
                >
                  Continue to PhotoView
                </button>
                {welcomeTourPending ? (
                  <button
                    className="flex h-11 items-center justify-center gap-2 rounded-md border border-[#d7d0c4] bg-white px-4 text-sm font-semibold text-[#4f4a42] disabled:opacity-55"
                    disabled={welcomeTourStatus === "saving"}
                    onClick={() => void dismissWelcomeVideo()}
                    type="button"
                  >
                    {welcomeTourStatus === "saving" ? <Loader2 className="size-4 animate-spin" /> : null}
                    Dismiss future reminders
                  </button>
                ) : null}
              </div>
              {welcomeTourPending ? <p className="mt-3 text-center text-xs leading-5 text-[#8a8175]">Choose Continue to see this again after your next login, or dismiss future reminders. The Welcome Video button keeps it available anytime.</p> : null}
            </div>
          </div>
        </div>
      )}

      {libraryPreviewItem && (
        <div
          aria-label={`Enlarged view of ${libraryPreviewItem.photo.title}`}
          aria-modal="true"
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setLibraryPreviewKey(null)}
          role="dialog"
        >
          <button
            aria-label="Return to Library thumbnails"
            className="absolute right-5 top-5 z-10 flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-sm"
            onClick={() => setLibraryPreviewKey(null)}
            title="Return to thumbnails"
            type="button"
          >
            <X className="size-5" />
          </button>
          {previewableLibraryItems.length > 1 && (
            <>
              <button
                aria-label="Previous Library photo"
                className="absolute left-4 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white shadow-lg"
                onClick={(event) => {
                  event.stopPropagation()
                  showAdjacentLibraryPreview(-1)
                }}
                type="button"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                aria-label="Next Library photo"
                className="absolute right-4 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white shadow-lg"
                onClick={(event) => {
                  event.stopPropagation()
                  showAdjacentLibraryPreview(1)
                }}
                type="button"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
          <button
            aria-label="Return enlarged Library photo to thumbnail size"
            className="relative h-[calc(100dvh-2rem)] w-full cursor-zoom-out"
            onClick={() => setLibraryPreviewKey(null)}
            title="Click once to return to thumbnails"
            type="button"
          >
            <Image
              alt=""
              aria-hidden="true"
              className="object-contain"
              fill
              priority
              sizes="100vw"
              src={getThumbnailUrl(libraryPreviewItem.photo)}
            />
            <Image
              alt={libraryPreviewItem.photo.title}
              className={`object-contain transition-opacity duration-150 ${libraryPreviewFullLoaded ? "opacity-100" : "opacity-0"}`}
              fill
              onLoad={() => setLibraryPreviewFullLoaded(true)}
              priority
              sizes="100vw"
              src={getDisplayUrl(libraryPreviewItem.photo) ?? getThumbnailUrl(libraryPreviewItem.photo)}
            />
          </button>
        </div>
      )}

      {isShowcaseOpen && (
        <div
          className="fixed inset-0 z-[60] flex touch-pan-y items-center justify-center bg-black"
          onTouchEnd={(event) => handleViewerTouchEnd(event.changedTouches[0]?.clientX ?? 0)}
          onTouchStart={(event) => setTouchStartX(event.changedTouches[0]?.clientX ?? null)}
        >
          <label className="absolute left-1/2 top-5 z-10 flex h-10 -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-black/55 px-4 text-sm font-medium text-white shadow-sm">
            <Sun className="size-4" />
            <input
              aria-label="Showcase image brightness"
              className="w-44 accent-[#d8a84f]"
              max="150"
              min="50"
              onChange={(event) => setImageBrightness(Number(event.target.value))}
              onInput={(event) => updateImageBrightness(event.currentTarget.value)}
              type="range"
              value={imageBrightness}
            />
            <span className="w-10 text-right text-xs">{imageBrightness}%</span>
          </label>
          {galleryItemCount > 1 && (
            <button
              aria-label="Previous showcase photo"
              className="absolute left-5 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-sm"
              onClick={showPreviousPhoto}
              type="button"
            >
              <ChevronLeft className="size-6" />
            </button>
          )}
          <button
            aria-label="Close lightbox"
            className="absolute right-5 top-5 z-10 flex size-11 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white shadow-sm"
            onClick={() => setIsShowcaseOpen(false)}
            type="button"
          >
            <X className="size-5" />
          </button>
          <div className="relative h-[100dvh] w-screen">
            {activeAssetIsVideo ? (
              <video aria-label={activePhoto?.title ?? `${activeGallery.name} video`} className="size-full object-contain" controls playsInline poster={activePhoto?.thumbnailUrl ? getThumbnailUrl(activePhoto) : undefined} preload="metadata" src={activeImageSource} />
            ) : (
              <Image alt={activePhoto?.title ?? `${activeGallery.name} showcase`} className="object-contain" fill priority sizes="100vw" style={activeImageStyle} src={activeImageSource} />
            )}
          </div>
          {galleryItemCount > 1 && (
            <button
              aria-label="Next showcase photo"
              className="absolute right-5 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-sm"
              onClick={showNextPhoto}
              type="button"
            >
              <ChevronRight className="size-6" />
            </button>
          )}
        </div>
      )}

      {showNewPortfolioGroup && (
        <div aria-labelledby="new-gallery-title" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" role="dialog">
          <form className="w-full max-w-lg rounded-md bg-white p-5 text-[#1e211d] shadow-xl" onSubmit={addPortfolioGroup}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold" id="new-gallery-title">{isNamingDefaultGallery ? "Rename My Gallery" : "New gallery"}</h2>
                <p className="mt-1 text-sm text-[#777064]">
                  {isNamingDefaultGallery
                    ? "Give your first gallery a name that is meaningful to you."
                    : "Create a new empty gallery and give it a clear name."}
                </p>
              </div>
              <button
                aria-label="Close new gallery"
                className="rounded-md border border-[#d7d0c4] p-2"
                onClick={() => {
                  setShowNewPortfolioGroup(false)
                  setIsNamingDefaultGallery(false)
                }}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>
            <label className="mt-5 grid gap-2 text-sm font-medium">
              Gallery name
              <input
                autoFocus
                className="h-10 rounded-md border border-[#d7d0c4] px-3 font-normal outline-none focus:border-[#b08336]"
                maxLength={80}
                name="name"
                placeholder="Travel, Client work, Fine art…"
                required
              />
            </label>
            {!isNamingDefaultGallery && (
              <p className="mt-2 text-xs leading-5 text-[#777064]">You can add or move individual portfolios later from Settings → Portfolio.</p>
            )}
            {portfolioGroupCreateStatus === "error" && <p className="mt-3 text-sm text-red-700">{portfolioGroupCreateError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 text-sm font-medium"
                onClick={() => {
                  setShowNewPortfolioGroup(false)
                  setIsNamingDefaultGallery(false)
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className="h-10 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white disabled:opacity-55"
                disabled={portfolioGroupCreateStatus === "saving"}
                type="submit"
              >
                {portfolioGroupCreateStatus === "saving" ? "Saving…" : isNamingDefaultGallery ? "Rename gallery" : "Create gallery"}
              </button>
            </div>
          </form>
        </div>
      )}

      {portfolioGroupRenameTarget && (
        <div aria-labelledby="rename-gallery-title" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" role="dialog">
          <form className="w-full max-w-lg rounded-md bg-white p-5 text-[#1e211d] shadow-xl" onSubmit={renamePortfolioGroup}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold" id="rename-gallery-title">Rename gallery</h2>
                <p className="mt-1 text-sm leading-6 text-[#777064]">
                  Choose a new name for this gallery.
                </p>
              </div>
              <button
                aria-label="Close rename gallery"
                className="rounded-md border border-[#d7d0c4] p-2 disabled:opacity-55"
                disabled={portfolioGroupRenameStatus === "saving"}
                onClick={closePortfolioGroupRename}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>
            <label className="mt-5 grid gap-2 text-sm font-medium" htmlFor="rename-gallery-name">
              Gallery name
              <input
                aria-describedby={portfolioGroupRenameError ? "rename-gallery-error" : undefined}
                aria-invalid={Boolean(portfolioGroupRenameError)}
                autoFocus
                className="h-10 rounded-md border border-[#d7d0c4] px-3 font-normal outline-none focus:border-[#b08336]"
                id="rename-gallery-name"
                maxLength={80}
                onChange={(event) => {
                  setPortfolioGroupRenameName(event.target.value)
                  if (portfolioGroupRenameError) setPortfolioGroupRenameError("")
                }}
                required
                value={portfolioGroupRenameName}
              />
            </label>
            {portfolioGroupRenameError && (
              <p className="mt-3 text-sm font-medium text-red-700" id="rename-gallery-error" role="alert">
                {portfolioGroupRenameError}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 text-sm font-medium disabled:opacity-55"
                disabled={portfolioGroupRenameStatus === "saving"}
                onClick={closePortfolioGroupRename}
                type="button"
              >
                Cancel
              </button>
              <button
                className="h-10 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white disabled:opacity-55"
                disabled={portfolioGroupRenameStatus === "saving" || !portfolioGroupRenameName.trim()}
                type="submit"
              >
                {portfolioGroupRenameStatus === "saving" ? "Saving…" : "Rename gallery"}
              </button>
            </div>
          </form>
        </div>
      )}

      {portfolioDeleteTarget && (
        <div aria-labelledby="delete-portfolio-title" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" role="dialog">
          <form className="w-full max-w-lg rounded-md bg-white p-5 text-[#1e211d] shadow-xl" onSubmit={deleteConfirmedPortfolio}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold" id="delete-portfolio-title">Delete portfolio permanently?</h2>
                <p className="mt-1 text-sm leading-6 text-[#777064]">
                  This will permanently delete “{portfolioDeleteTarget.name}” and all of its photos, including originals, display images, and thumbnails. This cannot be undone.
                </p>
                {galleries.length === 1 && (
                  <p className="mt-2 rounded-md bg-amber-50 p-3 text-sm leading-5 text-amber-950">
                    This is your only portfolio. After it is deleted, PhotoView.io will create a new empty portfolio so you can start fresh.
                  </p>
                )}
              </div>
              <button
                aria-label="Close delete portfolio confirmation"
                className="rounded-md border border-[#d7d0c4] p-2 disabled:opacity-55"
                disabled={portfolioDeleteStatus === "deleting"}
                onClick={closePortfolioDeleteConfirmation}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>
            <label className="mt-5 grid gap-2 text-sm font-medium" htmlFor="delete-portfolio-confirmation">
              Type DELETE to confirm
              <input
                autoComplete="off"
                autoFocus
                className="h-10 rounded-md border border-red-200 px-3 font-normal outline-none focus:border-red-600"
                id="delete-portfolio-confirmation"
                onChange={(event) => setPortfolioDeleteConfirmation(event.target.value)}
                placeholder="DELETE"
                value={portfolioDeleteConfirmation}
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 text-sm font-medium disabled:opacity-55"
                disabled={portfolioDeleteStatus === "deleting"}
                onClick={closePortfolioDeleteConfirmation}
                type="button"
              >
                Cancel
              </button>
              <button
                className="flex h-10 items-center gap-2 rounded-md bg-red-700 px-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                disabled={portfolioDeleteConfirmation !== "DELETE" || portfolioDeleteStatus === "deleting"}
                type="submit"
              >
                {portfolioDeleteStatus === "deleting" && <Loader2 className="size-4 animate-spin" />}
                {portfolioDeleteStatus === "deleting" ? "Deleting portfolio…" : "Delete portfolio"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showNewGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <form className="w-full max-w-xl rounded-md bg-white p-5 text-[#1f2a24] shadow-xl" onSubmit={addGallery}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">New portfolio</h2>
                <p className="mt-1 text-sm text-[#777064]">Create a portfolio inside a gallery, then add and arrange its photos.</p>
              </div>
              <button
                aria-label="Close new portfolio"
                className="rounded-md border border-[#d7d0c4] p-2"
                onClick={() => setShowNewGallery(false)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4">
              <label className="grid gap-2 text-sm font-medium">
                Portfolio name
                <input
                  className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 font-normal text-[#1f2a24] outline-none focus:border-[#b08336]"
                  name="name"
                  placeholder="Norway winter collection"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Gallery
                <select
                  className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 font-normal text-[#1f2a24] outline-none focus:border-[#b08336]"
                  defaultValue={selectedPortfolioGroupName && portfolioGalleryNames.includes(selectedPortfolioGroupName) ? selectedPortfolioGroupName : ""}
                  name="galleryName"
                >
                  <option value="">My Gallery (default)</option>
                  {portfolioGalleryNames.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
                <span className="text-xs font-normal leading-5 text-[#777064]">Choose the named gallery that should contain this portfolio. Create another gallery from the Galleries button in the left menu.</span>
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Optional label
                <input
                  className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 font-normal text-[#1f2a24] outline-none focus:border-[#b08336]"
                  name="client"
                  placeholder="Travel, family, fine art, portfolio series"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Status
                <select className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 font-normal text-[#1f2a24] outline-none focus:border-[#b08336]" name="status">
                  <option>Draft</option>
                  <option>Proofing</option>
                  <option>For sale</option>
                  <option>Delivered</option>
                </select>
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                className="h-10 rounded-md border border-[#d7d0c4] bg-white px-3 text-sm font-medium"
                onClick={() => setShowNewGallery(false)}
                type="button"
              >
                Cancel
              </button>
              <button className="h-10 rounded-md bg-[#1f2a24] px-3 text-sm font-medium text-white" type="submit">
                Add portfolio
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
