"use client"

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Grid3X3,
  Lock,
  Maximize2,
  Menu,
  Rows3,
  X,
} from "lucide-react"
import { getWebsiteMediaTint } from "@/lib/website-media-tint"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, type CSSProperties } from "react"
import {
  InspiredPortfolioExperience,
  type InspiredPortfolioTemplate,
} from "@/components/site/inspired-portfolio-experience"
import type { WebsiteFooterSize, WebsiteHomeBlockOrderKey } from "@/lib/website-builder-rules"
import {
  DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE,
  DEFAULT_WEBSITE_ROOM_FRAME_STYLE,
  DEFAULT_WEBSITE_ROOM_SCENE,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH,
  getWebsiteRoomArtworkGeometry,
  getWebsiteRoomFramePresentation,
  WEBSITE_ROOM_SCENES,
  type WebsiteRoomArtworkSize,
  type WebsiteRoomFrameStyle,
  type WebsiteRoomScene,
  type WebsiteSignatureRailSide,
  type WebsiteSignatureRailTheme,
  type WebsiteSignatureRailWidth,
} from "@/lib/website-room-scene"

export type StoryPortfolioTemplate =
  | "editorial-story"
  | "cinematic-chapters"
  | "museum-index"
  | "editorial-rail"
  | "gallery-room"
  | "masonry-journal"
  | "dark-filmstrip"
  | "coral-panorama"
  | "scroll-stack"
  | InspiredPortfolioTemplate

export type StoryPortfolioPhoto = {
  displayLabel?: string
  height: number | null
  id: string
  source: string
  title: string
  width: number | null
}

export type StoryPortfolioItem = {
  cover: string
  href: string
  id: string
  imageCount: number
  name: string
  photos: StoryPortfolioPhoto[]
  summary?: string
}

export type StoryPortfolioNavItem = {
  href: string
  key: string
  label: string
}

function StoryPageLinks({
  className = "",
  navItems,
  onNavigate,
}: {
  className?: string
  navItems: StoryPortfolioNavItem[]
  onNavigate: (key: string, href: string) => void
}) {
  if (navItems.length === 0) return null

  return (
    <nav aria-label="Website pages" className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] uppercase tracking-[0.16em] ${className}`}>
      {navItems.map((item) => (
        <button key={`${item.key}:${item.href}`} onClick={() => onNavigate(item.key, item.href)} type="button">
          {item.label}
        </button>
      ))}
    </nav>
  )
}

type StoryPortfolioExperienceProps = {
  accentColor: string
  backgroundColor: string
  compact?: boolean
  editing?: boolean
  featuredBody?: string
  featuredHeadline: string
  featuredHeadlineAlignment: "left" | "center" | "right"
  featuredHeadlineStyle: CSSProperties
  footerSize: WebsiteFooterSize
  heroButtonHref: string
  heroButtonLabel: string
  heroContentVerticalAlignment: "top" | "middle" | "bottom"
  heroEyebrow: string
  heroHeadline: string
  heroHeadlineScrollSlowdown: number
  heroHeadlineScrollDuration: number
  heroHeadlineStyle: CSSProperties
  heroImageFit: "contain" | "cover"
  heroImagePosition: "left" | "center" | "right"
  heroLayout: "overlay" | "split" | "stacked"
  heroMediaSource: string
  heroOverlayStrength: number
  heroSubhead: string
  heroVideoUrl: string
  filmStripHeadline: string
  filmStripPhotos: StoryPortfolioPhoto[]
  homeBlockOrder: WebsiteHomeBlockOrderKey[]
  introBody: string
  introHeadline: string
  introHeadlineAlignment: "left" | "center" | "right"
  introHeadlineStyle: CSSProperties
  navItems: StoryPortfolioNavItem[]
  onNavigate: (key: string, href: string) => void
  showHero: boolean
  showFilmStrip: boolean
  showFilmStripHeadline: boolean
  showFeaturedHeadline: boolean
  showFeaturedBody: boolean
  showFeaturedPortfolio: boolean
  showHeroBody: boolean
  showHeroButton: boolean
  showHeroEyebrow: boolean
  showHeroHeadline: boolean
  showIntro: boolean
  showIntroBody: boolean
  showIntroHeadline: boolean
  showPortfolioGrid: boolean
  showPortfolioGridHeadline: boolean
  roomArtworkSize?: WebsiteRoomArtworkSize
  roomFrameStyle?: WebsiteRoomFrameStyle
  roomScene?: WebsiteRoomScene
  signatureRailSide?: WebsiteSignatureRailSide
  signatureRailTheme?: WebsiteSignatureRailTheme
  signatureRailWidth?: WebsiteSignatureRailWidth
  siteName: string
  portfolioGridHeadline: string
  portfolioGridHeadlineAlignment: "left" | "center" | "right"
  portfolioGridHeadlineStyle: CSSProperties
  stories: StoryPortfolioItem[]
  template: StoryPortfolioTemplate
  textColor: string
  textAlign: "left" | "center" | "right"
}

function ScrollStackExperience({
  accentColor,
  compact = false,
  editing = false,
  featuredHeadline,
  featuredBody,
  featuredHeadlineAlignment,
  featuredHeadlineStyle,
  footerSize,
  filmStripHeadline,
  filmStripPhotos,
  homeBlockOrder,
  heroButtonHref,
  heroButtonLabel,
  heroContentVerticalAlignment,
  heroEyebrow,
  heroHeadline,
  heroHeadlineStyle,
  heroImageFit,
  heroImagePosition,
  heroMediaSource,
  heroOverlayStrength,
  heroSubhead,
  heroVideoUrl,
  introBody,
  introHeadline,
  introHeadlineAlignment,
  introHeadlineStyle,
  navItems,
  onNavigate,
  showFilmStrip,
  showFeaturedBody,
  showFilmStripHeadline,
  showFeaturedHeadline,
  showFeaturedPortfolio,
  showHero,
  showHeroBody,
  showHeroButton,
  showHeroEyebrow,
  showHeroHeadline,
  showIntro,
  showIntroBody,
  showIntroHeadline,
  showPortfolioGrid,
  showPortfolioGridHeadline,
  siteName,
  portfolioGridHeadline,
  portfolioGridHeadlineAlignment,
  portfolioGridHeadlineStyle,
  stories,
  textAlign,
}: StoryPortfolioExperienceProps) {
  const featuredStories = stories.slice(0, 3)
  const archiveStories = stories.length > 3 ? stories.slice(3) : stories
  const marqueeLimit = Math.max(3, filmStripPhotos.length || 12)
  const marqueeItems = (stories.length > 1
    ? archiveStories.map((story) => ({
        href: story.href,
        id: story.id,
        source: story.cover,
        title: story.name,
      }))
    : (filmStripPhotos.length > 0
        ? filmStripPhotos
        : stories.flatMap((story) => story.photos.length > 0
          ? story.photos
          : [{ height: null, id: `${story.id}:cover`, source: story.cover, title: story.name, width: null }]))
      .map((photo) => ({ href: "", id: photo.id, source: photo.source, title: photo.title })))
    .slice(0, marqueeLimit)
  const heroSource = heroMediaSource || featuredStories[0]?.cover || marqueeItems[0]?.source || ""
  const heroVerticalClass = heroContentVerticalAlignment === "top"
    ? "justify-start"
    : heroContentVerticalAlignment === "bottom"
      ? "justify-end"
      : "justify-center"
  const heroHorizontalClass = textAlign === "center"
    ? "items-center"
    : textAlign === "right"
      ? "items-end"
      : "items-start"
  const blockOrder = (blockKey: WebsiteHomeBlockOrderKey) => {
    const index = homeBlockOrder.indexOf(blockKey)
    return index === -1 ? 99 : index
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#eef0e7] text-[#11140f]" data-scroll-stack-experience data-story-template="scroll-stack">
      {showHero ? (
        <section className={`relative isolate overflow-hidden bg-[#0c110e] text-white ${compact ? "min-h-[560px]" : "min-h-screen"}`} style={{ order: blockOrder("hero") }}>
          {heroSource || heroVideoUrl ? (
            <div className="absolute inset-0">
              <StoryHeroMedia
                alt={heroHeadline || siteName}
                editing={editing}
                imageFit={heroImageFit}
                imagePosition={heroImagePosition}
                overlayStrength={Math.max(heroOverlayStrength, 48)}
                source={heroSource}
                videoUrl={heroVideoUrl}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#0c110e]/80" />
            </div>
          ) : null}
          <header className={`relative z-10 mx-auto flex w-full max-w-[1440px] justify-between gap-5 ${compact ? "flex-col items-start px-5 py-5" : "items-center px-7 py-7 md:px-12"}`}>
            <button
              className={`${compact ? "max-w-full" : "max-w-[55%]"} min-w-0 whitespace-normal break-words text-left text-sm font-semibold uppercase tracking-[0.2em] [overflow-wrap:anywhere]`}
              onClick={() => onNavigate("home", "#home")}
              type="button"
            >
              {siteName}
            </button>
            <nav aria-label="Website pages" className={`flex flex-wrap items-center ${compact ? "justify-start" : "justify-end"} gap-x-4 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em] md:gap-x-7`}>
              {navItems.map((item) => (
                <button
                  className="transition-opacity hover:opacity-60"
                  key={`${item.key}:${item.href}`}
                  onClick={() => onNavigate(item.key, item.href)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </header>
          <div
            className={`relative z-10 mx-auto flex w-full max-w-[1440px] flex-col ${heroHorizontalClass} ${heroVerticalClass} ${compact ? "min-h-[475px] px-6 py-12" : "min-h-[calc(100vh-92px)] px-8 py-20"}`}
            style={{ textAlign }}
          >
            {showHeroEyebrow && heroEyebrow ? (
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em]" style={{ color: accentColor }}>
                {heroEyebrow}
              </p>
            ) : null}
            {showHeroHeadline ? (
              <h1
                className={`max-w-6xl font-semibold leading-[0.92] tracking-[-0.055em] text-balance ${compact ? "text-5xl" : "text-6xl sm:text-7xl lg:text-[7.6rem]"}`}
                style={heroHeadlineStyle}
              >
                {heroHeadline || siteName}
              </h1>
            ) : null}
            {showHeroBody && heroSubhead ? (
              <p className={`mt-7 max-w-2xl whitespace-pre-wrap leading-relaxed text-white/72 ${compact ? "text-sm" : "text-lg md:text-xl"}`}>
                {heroSubhead}
              </p>
            ) : null}
            {showHeroButton && heroButtonLabel ? (
              <a
                className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold backdrop-blur-sm transition hover:bg-white hover:text-black"
                href={heroButtonHref}
                onClick={(event) => {
                  if (editing) event.preventDefault()
                }}
              >
                {heroButtonLabel}
                <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      {showIntro ? (
        <section
          className={`${compact ? "px-4 py-16" : "px-5 py-24 md:px-8 md:py-32"}`}
          data-scroll-stack-intro
          style={{ order: blockOrder("textBlock") }}
        >
          <div className="mx-auto max-w-5xl" style={{ textAlign: introHeadlineAlignment }}>
            {showIntroHeadline && introHeadline ? (
              <h2 className={`font-semibold leading-[0.94] tracking-[-0.055em] text-balance ${compact ? "text-4xl" : "text-4xl sm:text-6xl md:text-8xl"}`} style={introHeadlineStyle}>
                {introHeadline}
              </h2>
            ) : null}
            {showIntroBody && introBody ? (
              <p className={`mt-7 max-w-2xl whitespace-pre-wrap leading-relaxed opacity-65 ${introHeadlineAlignment === "center" ? "mx-auto" : introHeadlineAlignment === "right" ? "ml-auto" : ""} ${compact ? "text-sm" : "text-lg"}`}>
                {introBody}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {showFeaturedPortfolio ? (
        <section
          className={`${compact ? "px-4 py-16" : "px-5 py-24 md:px-8 md:py-28"}`}
          data-scroll-stack-featured-work
          id="portfolios"
          style={{ order: blockOrder("featuredPortfolio") }}
        >
          <div className="mx-auto max-w-[1320px]">
            {showFeaturedHeadline && featuredHeadline ? (
              <h2
                className={`mb-12 font-semibold leading-[0.96] tracking-[-0.045em] text-balance ${compact ? "text-4xl" : "text-4xl sm:text-6xl"}`}
                style={{ ...featuredHeadlineStyle, textAlign: featuredHeadlineAlignment }}
              >
                {featuredHeadline}
              </h2>
            ) : null}
            {showFeaturedBody && featuredBody ? (
              <p className={`mb-12 max-w-3xl leading-7 opacity-65 ${compact ? "text-sm" : "text-lg"}`} style={{ textAlign: featuredHeadlineAlignment }}>
                {featuredBody}
              </p>
            ) : null}
            <div className={compact ? "space-y-7" : "relative space-y-7 md:space-y-[12vh] md:pb-[10vh]"}>
            {featuredStories.map((story, index) => (
              <article
                className={`group mx-auto max-w-[1120px] overflow-hidden rounded-[28px] border border-black/10 bg-[#fbfcf7] shadow-[0_25px_80px_rgba(30,35,24,0.13)] ${compact || heroImageFit === "contain" ? "" : "md:sticky"}`}
                data-scroll-stack-card
                key={story.id}
                style={compact || heroImageFit === "contain" ? undefined : {
                  top: `${48 + index * 24}px`,
                  zIndex: index + 20,
                }}
              >
                <div
                  className={`flex items-center justify-between gap-5 border-b border-black/10 ${compact ? "px-5 py-4" : "px-6 py-5 sm:px-8 sm:py-6"}`}
                  data-scroll-stack-card-header
                >
                  <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                    <span className="inline-flex shrink-0 rounded-full bg-[#11140f] px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-white">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-45">Portfolio</p>
                      <h3 className={`mt-1 truncate font-semibold leading-tight tracking-[-0.03em] ${compact ? "text-xl" : "text-2xl sm:text-3xl"}`}>
                        {story.name}
                      </h3>
                      {story.summary ? <p className="mt-1 line-clamp-1 text-xs opacity-55 sm:text-sm">{story.summary}</p> : null}
                    </div>
                  </div>
                  <a
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-xs font-semibold transition hover:border-black hover:bg-[#11140f] hover:text-white"
                    href={story.href}
                    onClick={(event) => {
                      if (editing) event.preventDefault()
                    }}
                  >
                    <span className={compact ? "sr-only sm:not-sr-only" : ""}>View portfolio</span>
                    <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
                <div className={`relative overflow-hidden bg-transparent ${heroImageFit === "contain" ? "" : compact ? "aspect-[4/3]" : "aspect-[16/9]"}`} data-scroll-stack-card-media>
                  {heroImageFit === "contain" ? (
                    <Image
                      alt={story.name}
                      className="block h-auto w-full"
                      height={story.photos.find(photo => photo.source === story.cover)?.height || 900}
                      width={story.photos.find(photo => photo.source === story.cover)?.width || 1200}
                      sizes={compact ? "100vw" : "(max-width: 767px) 100vw, 1120px"}
                      src={story.cover}
                      unoptimized
                    />
                  ) : (
                    <Image
                      alt={story.name}
                      className="object-cover transition duration-700 group-hover:scale-[1.025]"
                      fill
                      sizes={compact ? "100vw" : "(max-width: 767px) 100vw, 1120px"}
                      src={story.cover}
                      style={{ objectPosition: "center" }}
                      unoptimized
                    />
                  )}
                </div>
              </article>
            ))}
            </div>
          </div>
        </section>
      ) : null}

      {showPortfolioGrid && marqueeItems.length > 0 ? (
        <section className={`${compact ? "pb-16 pt-8" : "pb-28 pt-16"}`} data-scroll-stack-portfolio-grid id={showFeaturedPortfolio ? undefined : "portfolios"} style={{ order: blockOrder("portfolioGrid") }}>
          {showPortfolioGridHeadline ? (
            <div className="mx-auto mb-8 max-w-[1320px] px-5 md:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-50">More from the archive</p>
              {portfolioGridHeadline ? (
              <h2
                className={`mt-3 font-semibold leading-none tracking-[-0.045em] ${compact ? "text-4xl" : "text-4xl sm:text-6xl md:text-7xl"}`}
                style={{ ...portfolioGridHeadlineStyle, textAlign: portfolioGridHeadlineAlignment }}
              >
                {portfolioGridHeadline}
              </h2>
              ) : null}
            </div>
          ) : null}
          <div className="overflow-hidden" data-scroll-stack-filmstrip>
            <div className="photoview-scroll-stack-marquee flex w-max gap-4 px-2">
              {[0, 1].map((copy) => (
                <div aria-hidden={copy === 1} className="flex shrink-0 gap-4" key={copy}>
                  {marqueeItems.map((item, index) => (
                    <a
                      aria-hidden={copy === 1}
                      className={`group relative shrink-0 overflow-hidden rounded-[20px] bg-[#ccd0c5] ${compact ? "h-48 w-72" : "h-48 w-72 md:h-80 md:w-[30rem]"}`}
                      href={item.href || undefined}
                      key={`${copy}:${item.id}:${index}`}
                      onClick={(event) => {
                        if (editing || !item.href || copy === 1) event.preventDefault()
                      }}
                      tabIndex={copy === 1 ? -1 : undefined}
                    >
                      <Image
                        alt={copy === 0 ? `${item.title} portfolio cover` : ""}
                        className="object-cover transition duration-500 group-hover:scale-[1.025]"
                        fill
                        sizes={compact ? "288px" : "(max-width: 767px) 288px, 480px"}
                        src={item.source}
                        unoptimized
                      />
                      {item.href ? (
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 pb-4 pt-12 text-sm font-semibold text-white">
                          {item.title}
                        </span>
                      ) : null}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {showFilmStrip && filmStripPhotos.length > 0 ? (
        <section
          className={`${compact ? "px-4 py-14" : "px-5 py-20 md:px-8"}`}
          data-scroll-stack-photo-filmstrip
          style={{ order: blockOrder("filmStrip") }}
        >
          <div className="mx-auto max-w-[1320px]">
            {showFilmStripHeadline ? (
              <h2 className={`mb-7 font-semibold leading-none tracking-[-0.035em] ${compact ? "text-3xl" : "text-4xl sm:text-5xl"}`}>
                {filmStripHeadline || "Photo film strip"}
              </h2>
            ) : null}
            <div className="flex gap-4 overflow-x-auto pb-3">
              {filmStripPhotos.map((photo) => (
                <div
                  className={`relative shrink-0 overflow-hidden rounded-[18px] bg-[#ccd0c5] ${compact ? "h-44 w-64" : "h-64 w-96"}`}
                  key={photo.id}
                >
                  <Image alt={photo.title} className="object-cover" fill sizes={compact ? "256px" : "384px"} src={photo.source} unoptimized />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div
        className={`border-t border-black/10 px-5 md:px-8 ${footerSize === "compact" ? "py-4" : footerSize === "spacious" ? "py-12" : "py-8"}`}
        data-template-navigation-bar
        style={{ order: 1000 }}
      >
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-5 text-xs font-semibold uppercase tracking-[0.16em]">
          <span className="min-w-0 max-w-full whitespace-normal break-words [overflow-wrap:anywhere]">{siteName}</span>
          <nav aria-label="Website pages" className="flex flex-wrap justify-end gap-x-5 gap-y-2">
            {navItems.map((item) => (
              <button key={`${item.key}:${item.href}`} onClick={() => onNavigate(item.key, item.href)} type="button">{item.label}</button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}

function formatStoryIndex(index: number) {
  return String(index + 1).padStart(2, "0")
}

function StoryImage({
  alt,
  className = "",
  priority = false,
  source,
}: {
  alt: string
  className?: string
  priority?: boolean
  source: string
}) {
  return (
    <Image
      alt={alt}
      className={`object-contain ${className}`}
      fill
      priority={priority}
      sizes="100vw"
      src={source}
      unoptimized
    />
  )
}

function FullFrameStoryImage({
  photo,
  sizes,
}: {
  photo: StoryPortfolioPhoto
  sizes: string
}) {
  return (
    <Image
      alt={photo.title}
      className="h-auto max-h-full w-auto max-w-full object-contain"
      height={photo.height || 900}
      sizes={sizes}
      src={photo.source}
      unoptimized
      width={photo.width || 1200}
    />
  )
}

function GalleryRoomExperience({
  accentColor,
  activeImage,
  activeLabel,
  activePhotos,
  compact,
  navItems,
  onNavigate,
  onChoosePhoto,
  onNext,
  onPrevious,
  photoIndex,
  roomArtworkSize,
  roomFrameStyle,
  roomScene,
  showFilmStrip,
  showHero,
  siteName,
  storyIndex,
  stories,
  onChooseStory,
}: {
  accentColor: string
  activeImage?: StoryPortfolioPhoto
  activeLabel: string
  activePhotos: StoryPortfolioPhoto[]
  compact: boolean
  navItems: StoryPortfolioNavItem[]
  onChoosePhoto: (index: number) => void
  onChooseStory: (index: number) => void
  onNavigate: (key: string, href: string) => void
  onNext: () => void
  onPrevious: () => void
  photoIndex: number
  roomArtworkSize: WebsiteRoomArtworkSize
  roomFrameStyle: WebsiteRoomFrameStyle
  roomScene: WebsiteRoomScene
  showFilmStrip: boolean
  showHero: boolean
  siteName: string
  stories: StoryPortfolioItem[]
  storyIndex: number
}) {
  const [roomViewOverride, setRoomViewOverride] = useState<boolean | null>(null)
  const [loadedArtwork, setLoadedArtwork] = useState<{ source: string; width: number; height: number } | null>(null)
  const showRoom = roomViewOverride ?? !compact
  const scene = WEBSITE_ROOM_SCENES.find((candidate) => candidate.id === roomScene) ?? WEBSITE_ROOM_SCENES[0]
  const dimensions = loadedArtwork?.source === activeImage?.source ? loadedArtwork : activeImage
  const geometry = dimensions ? getWebsiteRoomArtworkGeometry(dimensions, scene, roomArtworkSize) : null
  const framePresentation = getWebsiteRoomFramePresentation(roomFrameStyle, compact)

  return (
    <div className={`${compact ? "" : "md:grid md:grid-cols-[210px_minmax(0,1fr)]"} min-h-svh bg-[#11140f] text-white`} data-gallery-room-experience>
      <aside className={`${compact ? "border-b border-white/15 px-4 py-4" : "flex min-h-svh min-w-0 flex-col border-r border-white/15 bg-[#0e130f]/95 px-6 py-8"}`}>
        <button className="min-w-0 max-w-full text-left" onClick={() => onChooseStory(storyIndex)} type="button">
          <span className="block whitespace-normal break-words font-serif text-xl leading-tight [overflow-wrap:anywhere]">{siteName}</span>
          <span className="mt-2 block text-[9px] uppercase tracking-[0.28em]" style={{ color: accentColor }}>Gallery room</span>
        </button>
        <nav aria-label="Portfolio categories" className={`${compact ? "mt-4 flex gap-4 overflow-x-auto" : "mt-16 max-h-[48vh] space-y-3 overflow-y-auto pr-2"} text-[10px] uppercase tracking-[0.14em]`}>
          {stories.map((story, index) => (
            <button
              className={`${compact ? "shrink-0 whitespace-nowrap" : "block w-full break-words text-left"} ${index === storyIndex ? "text-white" : "text-white/50 hover:text-white"}`}
              key={story.id}
              onClick={() => onChooseStory(index)}
              type="button"
            >
              {story.name}
            </button>
          ))}
        </nav>
        {!compact ? (
          <nav aria-label="Website pages" className="mt-auto space-y-2 border-t border-white/15 pt-5 text-[9px] uppercase tracking-[0.14em] text-white/60">
            {navItems.map((item) => (
              <button className="block hover:text-white" key={`${item.key}:${item.href}`} onClick={() => onNavigate(item.key, item.href)} type="button">{item.label}</button>
            ))}
          </nav>
        ) : null}
      </aside>
      <main className="flex min-h-0 min-w-0 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 px-4 py-3 md:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{activeLabel || "Selected work"}</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-white/45">Illustrative room preview</p>
          </div>
          {showHero && activeImage ? <div className="flex rounded-full border border-white/20 bg-black/25 p-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
            <button aria-pressed={showRoom} className={`rounded-full px-3 py-2 ${showRoom ? "bg-white text-black" : "text-white/65"}`} onClick={() => setRoomViewOverride(true)} type="button">Room</button>
            <button aria-pressed={!showRoom} className={`rounded-full px-3 py-2 ${!showRoom ? "bg-white text-black" : "text-white/65"}`} onClick={() => setRoomViewOverride(false)} type="button">Artwork</button>
          </div> : null}
        </div>
        {showHero ? <div className="flex min-h-0 flex-1 items-center justify-center bg-[#080a08] p-3 md:p-6">
          {!activeImage ? (
            <p className="text-sm text-white/55">Choose a portfolio with at least one photograph.</p>
          ) : showRoom ? (
            <div className="relative aspect-[3/2] w-full max-w-[1500px] overflow-hidden bg-[#d5cec2] shadow-2xl" data-gallery-room-scene={scene.id}>
              <Image alt={`${scene.label} room setting`} className="object-cover" fill priority sizes={compact ? "100vw" : "calc(100vw - 210px)"} src={scene.imageUrl} />
              {geometry ? (
                <button
                  aria-label={`View ${activeImage.title} without the room setting`}
                  className="absolute overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.42)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  onClick={() => setRoomViewOverride(false)}
                  style={{
                    aspectRatio: geometry.aspectRatio,
                    height: `${geometry.height}%`,
                    left: `${scene.artCenterX}%`,
                    top: `${scene.artCenterY}%`,
                    transform: "translate(-50%, -50%)",
                    width: `${geometry.width}%`,
                  }}
                  type="button"
                >
                  <span className="relative block size-full overflow-hidden bg-[#f5f2ea]">
                    <Image alt={activeImage.title} className="object-contain" fill sizes="35vw" src={activeImage.source} unoptimized
                      onLoad={(event) => {
                        const { naturalWidth: width, naturalHeight: height } = event.currentTarget
                        if (width > 0 && height > 0) setLoadedArtwork((previous) =>
                          previous?.source === activeImage.source && previous.width === width && previous.height === height
                            ? previous : { source: activeImage.source, width, height })
                      }}
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0" data-room-frame={roomFrameStyle} style={framePresentation} />
                  </span>
                </button>
              ) : null}
            </div>
          ) : (
            <div className="flex min-h-[55svh] w-full items-center justify-center">
              <FullFrameStoryImage photo={activeImage} sizes={compact ? "100vw" : "calc(100vw - 260px)"} />
            </div>
          )}
        </div> : null}
        {showHero && activePhotos.length > 0 ? <div className="flex items-center justify-between gap-4 border-t border-white/12 px-4 py-3 md:px-6">
          <button aria-label="Previous artwork" className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 disabled:opacity-30" disabled={activePhotos.length < 2} onClick={onPrevious} type="button"><ArrowLeft className="size-4" /></button>
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/65">Artwork {formatStoryIndex(photoIndex)} / {formatStoryIndex(Math.max(activePhotos.length - 1, 0))}</p>
            <p className="mt-1 text-[9px] text-white/42">Room preview is illustrative and not exact print scale.</p>
          </div>
          <button aria-label="Next artwork" className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 disabled:opacity-30" disabled={activePhotos.length < 2} onClick={onNext} type="button"><ArrowRight className="size-4" /></button>
        </div> : null}
        {showFilmStrip && activePhotos.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto border-t border-white/12 bg-[#0b0d0b] px-4 py-3 md:px-6" aria-label="Artwork film strip">
            {activePhotos.map((photo, index) => (
              <button
                aria-label={`Show ${photo.title}`}
                aria-pressed={index === photoIndex}
                className={`relative h-16 min-w-24 shrink-0 overflow-hidden border-2 bg-black ${index === photoIndex ? "border-white" : "border-transparent opacity-65 hover:opacity-100"}`}
                key={`${photo.id}:${index}`}
                onClick={() => onChoosePhoto(index)}
                type="button"
              >
                <Image alt="" className="object-contain" fill sizes="96px" src={photo.source} unoptimized />
              </button>
            ))}
          </div>
        ) : null}
        {compact ? <StoryPageLinks className="border-t border-white/12 px-4 py-4 text-white/60" navItems={navItems} onNavigate={onNavigate} /> : null}
      </main>
    </div>
  )
}

export function DarkFilmstripActivePhoto({
  compact,
  imageFit = "contain",
  imagePosition = "center",
  photo,
}: {
  compact: boolean
  imageFit?: "contain" | "cover"
  imagePosition?: "left" | "center" | "right"
  photo: StoryPortfolioPhoto
}) {
  const displayLabel = photo.displayLabel?.trim()

  return (
    <figure className={`flex min-h-0 min-w-0 flex-col overflow-hidden bg-transparent ${compact ? "h-[60svh]" : ""}`}>
      <div className="relative min-h-0 w-full flex-1">
        <Image
          alt={photo.title}
          className={imageFit === "cover" ? "object-cover" : "object-contain"}
          fill
          sizes={compact ? "100vw" : "calc(100vw - 320px)"}
          src={photo.source}
          style={{ objectPosition: `${imagePosition} center` }}
          unoptimized
        />
      </div>
      {displayLabel ? (
        <figcaption className="max-h-[40%] w-full shrink-0 overflow-y-auto break-words border-t border-white/10 px-4 py-3 text-center text-xs leading-5 text-white/72">
          {displayLabel}
        </figcaption>
      ) : null}
    </figure>
  )
}

function StoryHeroMedia({
  alt,
  editing,
  imageFit,
  imagePosition,
  overlayStrength,
  source,
  videoUrl,
}: {
  alt: string
  editing: boolean
  imageFit: "contain" | "cover"
  imagePosition: "left" | "center" | "right"
  overlayStrength: number
  source: string
  videoUrl: string
}) {
  const [failedVideoUrl, setFailedVideoUrl] = useState("")
  const objectPosition = imagePosition === "left" ? "left center" : imagePosition === "right" ? "right center" : "center"
  const showVideo = Boolean(videoUrl) && !editing && failedVideoUrl !== videoUrl

  return (
    <>
      {showVideo ? (
        <video
          aria-label={alt}
          autoPlay
          className={`absolute inset-0 size-full ${imageFit === "contain" ? "object-contain" : "object-cover"}`}
          loop
          muted
          onError={() => setFailedVideoUrl(videoUrl)}
          playsInline
          src={videoUrl}
          style={{ objectPosition, filter: getWebsiteMediaTint(overlayStrength) }}
        />
      ) : source ? (
        <Image
          alt={alt}
          className={imageFit === "contain" ? "object-contain" : "object-cover"}
          fill
          priority
          sizes="100vw"
          src={source}
          style={{ objectPosition, filter: getWebsiteMediaTint(overlayStrength) }}
          unoptimized
        />
      ) : null}
      {editing && videoUrl ? (
        <div className="absolute inset-0 grid place-items-center bg-black/35 p-5 text-center text-white">
          <span className="rounded-md border border-white/25 bg-black/65 px-4 py-3 text-xs font-semibold shadow-lg">
            Hero video paused while editing<br />Use Preview to play it
          </span>
        </div>
      ) : null}
    </>
  )
}

function StoryHero({
  activeStoryName,
  accentColor,
  compact,
  editing,
  eyebrow,
  headline,
  headlineStyle,
  imageFit,
  imagePosition,
  layout,
  mediaSource,
  overlayStrength,
  showBody,
  showButton,
  showEyebrow,
  showHeadline,
  subhead,
  template,
  textAlign,
  videoUrl,
  buttonHref,
  buttonLabel,
  verticalAlignment,
}: {
  activeStoryName: string
  accentColor: string
  compact: boolean
  editing: boolean
  eyebrow: string
  headline: string
  headlineStyle: CSSProperties
  imageFit: "contain" | "cover"
  imagePosition: "left" | "center" | "right"
  layout: "overlay" | "split" | "stacked"
  mediaSource: string
  overlayStrength: number
  showBody: boolean
  showButton: boolean
  showEyebrow: boolean
  showHeadline: boolean
  subhead: string
  template: StoryPortfolioTemplate
  textAlign: "left" | "center" | "right"
  videoUrl: string
  buttonHref: string
  buttonLabel: string
  verticalAlignment: "top" | "middle" | "bottom"
}) {
  const isOverlay = layout === "overlay"
  const isStacked = layout === "stacked"
  const isCinematic = template === "cinematic-chapters"
  const verticalClass = verticalAlignment === "top"
    ? "justify-start"
    : verticalAlignment === "bottom"
      ? "justify-end"
      : "justify-center"
  const horizontalClass = textAlign === "center"
    ? "items-center"
    : textAlign === "right"
      ? "items-end"
      : "items-start"
  const textPanel = (
    <div
      className={`relative z-10 min-w-0 flex flex-col ${horizontalClass} ${verticalClass} ${isOverlay ? "max-w-4xl text-white" : ""} ${
        compact ? "p-5" : isOverlay ? "p-7 md:p-10" : "p-7 md:p-12"
      } ${isStacked ? "order-2" : ""}`}
      style={{ containerType: "inline-size", textAlign, textShadow: isOverlay ? "0 1px 3px #000, 0 2px 12px #0009" : undefined }}
    >
      {showEyebrow && eyebrow.trim() ? (
        <p
          className={`text-xs font-semibold uppercase tracking-[0.24em] ${isOverlay ? "text-white/75" : ""}`}
          style={isOverlay ? undefined : { color: accentColor }}
        >
          {eyebrow}
        </p>
      ) : null}
      {showHeadline && headline ? (
        <h1
          className={`mt-4 min-w-0 max-w-full [overflow-wrap:anywhere] font-serif font-normal leading-[0.9] ${isCinematic ? "uppercase" : ""}`}
          style={headlineStyle}
        >
          {headline}
        </h1>
      ) : null}
      {showBody && subhead ? (
        <p className={`mt-5 max-w-2xl whitespace-pre-wrap text-base leading-7 ${isOverlay ? "text-white/82" : "opacity-65"}`}>{subhead}</p>
      ) : null}
      {showButton && buttonLabel ? (
        <a
          className={`mt-6 inline-flex border px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] ${
            isOverlay ? "border-white/55 bg-black/20 text-white backdrop-blur-sm" : "border-current/25"
          }`}
          href={buttonHref}
        >
          {buttonLabel}
        </a>
      ) : null}
    </div>
  )

  return (
    <section
      className={`relative overflow-hidden ${
        isOverlay
          ? compact ? "min-h-[58svh]" : "min-h-[70svh]"
          : isStacked
            ? "flex flex-col"
            : compact ? "grid grid-cols-1" : "grid min-h-[70svh] md:grid-cols-[0.58fr_1.42fr] md:items-stretch"
      } ${isCinematic ? "border border-white/12 bg-[#080808]" : "border-b border-current/15"}`}
      data-story-hero-layout={layout}
    >
      {isOverlay ? (
        <>
          <div className="absolute inset-0">
            <StoryHeroMedia
              alt={headline || activeStoryName}
              editing={editing}
              imageFit={imageFit}
              imagePosition={imagePosition}
              overlayStrength={overlayStrength}
              source={mediaSource}
              videoUrl={videoUrl}
            />
          </div>
          <div
            className={`absolute inset-0 flex flex-col ${horizontalClass} ${verticalClass} ${compact ? "px-4" : "px-8"}`}
            data-story-hero-copy
          >
            {textPanel}
          </div>
        </>
      ) : (
        <>
          {textPanel}
          <div className={`relative min-h-[360px] ${isStacked ? compact ? "order-1 aspect-[4/3] w-full" : "order-1 aspect-[16/8] w-full" : ""}`}>
            <StoryHeroMedia
              alt={headline || activeStoryName}
              editing={editing}
              imageFit={imageFit}
              imagePosition={imagePosition}
              overlayStrength={0}
              source={mediaSource}
              videoUrl={videoUrl}
            />
          </div>
        </>
      )}
    </section>
  )
}

export function StoryPortfolioExperience({
  accentColor,
  backgroundColor,
  compact: compactOverride,
  editing = false,
  featuredHeadline,
  featuredBody,
  featuredHeadlineAlignment,
  featuredHeadlineStyle,
  footerSize,
  heroButtonHref,
  heroButtonLabel,
  heroContentVerticalAlignment,
  heroEyebrow,
  heroHeadline,
  heroHeadlineScrollSlowdown,
  heroHeadlineScrollDuration,
  heroHeadlineStyle,
  heroImageFit,
  heroImagePosition,
  heroLayout,
  heroMediaSource,
  heroOverlayStrength,
  heroSubhead,
  heroVideoUrl,
  filmStripHeadline,
  filmStripPhotos,
  homeBlockOrder,
  introBody,
  introHeadline,
  introHeadlineAlignment,
  introHeadlineStyle,
  navItems,
  onNavigate,
  showHero,
  showFilmStrip,
  showFilmStripHeadline,
  showFeaturedHeadline,
  showFeaturedBody,
  showFeaturedPortfolio,
  showHeroBody,
  showHeroButton,
  showHeroEyebrow,
  showHeroHeadline,
  showIntro,
  showIntroBody,
  showIntroHeadline,
  showPortfolioGrid,
  showPortfolioGridHeadline,
  roomArtworkSize = DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE,
  roomFrameStyle = DEFAULT_WEBSITE_ROOM_FRAME_STYLE,
  roomScene = DEFAULT_WEBSITE_ROOM_SCENE,
  signatureRailSide = DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE,
  signatureRailTheme = DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME,
  signatureRailWidth = DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH,
  siteName,
  portfolioGridHeadline,
  portfolioGridHeadlineAlignment,
  portfolioGridHeadlineStyle,
  stories,
  template,
  textColor,
  textAlign,
}: StoryPortfolioExperienceProps) {
  const [viewportCompact, setViewportCompact] = useState(false)
  const [activeStoryIndex, setActiveStoryIndex] = useState(0)
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [filmStripSelectionActive, setFilmStripSelectionActive] = useState(false)
  const [coralMenu, setCoralMenu] = useState<"info" | "portfolio" | null>(null)
  const [coralPhotoIndex, setCoralPhotoIndex] = useState(0)
  const [coralViewMode, setCoralViewMode] = useState<"sheet" | "viewer">("sheet")
  const [isIndexOpen, setIsIndexOpen] = useState(false)
  const [viewMode, setViewMode] = useState<"single" | "grid">("single")
  const compact = compactOverride ?? viewportCompact
  const isEditorial = template === "editorial-story"
  const isCinematic = template === "cinematic-chapters"
  const isEditorialRail = template === "editorial-rail"
  const isGalleryRoom = template === "gallery-room"
  const isMasonryJournal = template === "masonry-journal"
  const isDarkFilmstrip = template === "dark-filmstrip"
  const isCoralPanorama = template === "coral-panorama"
  const signatureWorkVisible = isMasonryJournal || isCoralPanorama
    ? showPortfolioGrid
    : isEditorialRail || isGalleryRoom || isDarkFilmstrip
      ? showHero || showFilmStrip
      : showHero || showFeaturedPortfolio
  const experienceStories = signatureWorkVisible ? stories : []
  const storyCount = experienceStories.length
  const normalizedStoryIndex = storyCount > 0 ? activeStoryIndex % storyCount : 0
  const activeStory = experienceStories[normalizedStoryIndex]
  const activePhotos = activeStory?.photos.length ? activeStory.photos : activeStory
    ? [{ height: null, id: `${activeStory.id}:cover`, source: activeStory.cover, title: activeStory.name, width: null }]
    : []
  const normalizedPhotoIndex = activePhotos.length > 0 ? activePhotoIndex % activePhotos.length : 0
  const activeImage = activePhotos[normalizedPhotoIndex]
  const galleryRoomPhotos = isGalleryRoom && showFilmStrip && filmStripPhotos.length > 0
    ? filmStripPhotos
    : activePhotos
  const galleryRoomPhotoIndex = galleryRoomPhotos.length > 0 ? activePhotoIndex % galleryRoomPhotos.length : 0
  const galleryRoomActiveImage = galleryRoomPhotos[galleryRoomPhotoIndex]
  const activeHeroSource = heroMediaSource || activeImage?.source || activeStory?.cover || ""
  const allStoryPhotos = experienceStories.flatMap((story) => story.photos.map((photo) => ({ photo, story })))
  const visibleFilmStripPhotos = filmStripPhotos.length > 0 ? filmStripPhotos : activePhotos
  const darkFilmstripPhotos = filmStripSelectionActive && visibleFilmStripPhotos.length > 0
    ? visibleFilmStripPhotos
    : activePhotos
  const normalizedDarkFilmstripPhotoIndex = darkFilmstripPhotos.length > 0
    ? activePhotoIndex % darkFilmstripPhotos.length
    : 0
  const darkFilmstripActiveImage = darkFilmstripPhotos[normalizedDarkFilmstripPhotoIndex]
  const coralPhotos = !showPortfolioGrid && isCoralPanorama
    ? []
    : allStoryPhotos.length > 0
    ? allStoryPhotos.map(({ photo }) => photo)
    : visibleFilmStripPhotos
  const normalizedCoralPhotoIndex = coralPhotos.length > 0 ? coralPhotoIndex % coralPhotos.length : 0
  const coralPhotoRows = [0, 1].map((row) =>
    coralPhotos
      .map((photo, index) => ({ index, photo }))
      .filter(({ index }) => index % 2 === row),
  )
  const coralContactNavItem = navItems.find((item) => item.key === "contact")

  useEffect(() => {
    if (compactOverride !== undefined) return

    const mediaQuery = window.matchMedia("(max-width: 767px)")
    const syncCompactLayout = () => setViewportCompact(mediaQuery.matches)
    syncCompactLayout()
    mediaQuery.addEventListener("change", syncCompactLayout)
    return () => mediaQuery.removeEventListener("change", syncCompactLayout)
  }, [compactOverride])

  useEffect(() => {
    if (editing || isIndexOpen || template === "scroll-stack" || isMasonryJournal) return

    function handlePhotoNavigationKeydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const isPrevious = event.key === "ArrowLeft"
      const isNext = event.key === "ArrowRight"
      if (!isPrevious && !isNext) return

      const target = event.target as HTMLElement | null
      const isEditingText = target?.tagName === "INPUT"
        || target?.tagName === "TEXTAREA"
        || target?.tagName === "SELECT"
        || target?.tagName === "VIDEO"
        || target?.tagName === "AUDIO"
        || target?.isContentEditable
      if (isEditingText) return

      const direction = isPrevious ? -1 : 1
      if (isCoralPanorama) {
        const photoCount = coralPhotos.length
        if (photoCount < 2) return
        event.preventDefault()
        setCoralViewMode("viewer")
        setCoralPhotoIndex((current) => (current + direction + photoCount) % photoCount)
        return
      }

      if (isDarkFilmstrip) {
        const photoCount = darkFilmstripPhotos.length
        if (viewMode !== "single" || photoCount < 2) return
        event.preventDefault()
        setActivePhotoIndex((current) => (current + direction + photoCount) % photoCount)
        return
      }

      if (isGalleryRoom) {
        const photoCount = galleryRoomPhotos.length
        if (photoCount < 2) return
        event.preventDefault()
        setActivePhotoIndex((current) => (current + direction + photoCount) % photoCount)
        return
      }

      if (viewMode !== "single" || storyCount < 2) return
      event.preventDefault()
      setActiveStoryIndex((current) => (current + direction + storyCount) % storyCount)
      setActivePhotoIndex(0)
    }

    window.addEventListener("keydown", handlePhotoNavigationKeydown)
    return () => window.removeEventListener("keydown", handlePhotoNavigationKeydown)
  }, [coralPhotos.length, darkFilmstripPhotos.length, editing, galleryRoomPhotos.length, isCoralPanorama, isDarkFilmstrip, isGalleryRoom, isIndexOpen, isMasonryJournal, storyCount, template, viewMode])

  if (template === "scroll-stack") {
    return (
      <ScrollStackExperience
        accentColor={accentColor}
        backgroundColor={backgroundColor}
        compact={compact}
        editing={editing}
        featuredHeadline={featuredHeadline}
        featuredBody={featuredBody}
        featuredHeadlineAlignment={featuredHeadlineAlignment}
        featuredHeadlineStyle={featuredHeadlineStyle}
        footerSize={footerSize}
        filmStripHeadline={filmStripHeadline}
        filmStripPhotos={filmStripPhotos}
        homeBlockOrder={homeBlockOrder}
        heroButtonHref={heroButtonHref}
        heroButtonLabel={heroButtonLabel}
        heroContentVerticalAlignment={heroContentVerticalAlignment}
        heroEyebrow={heroEyebrow}
        heroHeadline={heroHeadline}
        heroHeadlineScrollSlowdown={heroHeadlineScrollSlowdown}
        heroHeadlineScrollDuration={heroHeadlineScrollDuration}
        heroHeadlineStyle={heroHeadlineStyle}
        heroImageFit={heroImageFit}
        heroImagePosition={heroImagePosition}
        heroLayout={heroLayout}
        heroMediaSource={heroMediaSource}
        heroOverlayStrength={heroOverlayStrength}
        heroSubhead={heroSubhead}
        heroVideoUrl={heroVideoUrl}
        introBody={introBody}
        introHeadline={introHeadline}
        introHeadlineAlignment={introHeadlineAlignment}
        introHeadlineStyle={introHeadlineStyle}
        navItems={navItems}
        onNavigate={onNavigate}
        showFilmStrip={showFilmStrip}
        showFilmStripHeadline={showFilmStripHeadline}
        showFeaturedHeadline={showFeaturedHeadline}
        showFeaturedBody={showFeaturedBody}
        showFeaturedPortfolio={showFeaturedPortfolio}
        showHero={showHero}
        showHeroBody={showHeroBody}
        showHeroButton={showHeroButton}
        showHeroEyebrow={showHeroEyebrow}
        showHeroHeadline={showHeroHeadline}
        showIntro={showIntro}
        showIntroBody={showIntroBody}
        showIntroHeadline={showIntroHeadline}
        showPortfolioGrid={showPortfolioGrid}
        showPortfolioGridHeadline={showPortfolioGridHeadline}
        siteName={siteName}
        portfolioGridHeadline={portfolioGridHeadline}
        portfolioGridHeadlineAlignment={portfolioGridHeadlineAlignment}
        portfolioGridHeadlineStyle={portfolioGridHeadlineStyle}
        stories={stories}
        template={template}
        textAlign={textAlign}
        textColor={textColor}
      />
    )
  }

  if (
    template === "acclaim-portfolio"
    || template === "atelier-split"
    || template === "commercial-casebook"
    || template === "kinetic-headline"
    || template === "object-stage"
    || template === "quiet-sequence"
    || template === "specimen-wall"
    || template === "studio-split"
    || template === "swiss-sequence"
    || template === "triptych-stage"
  ) {
    return (
      <InspiredPortfolioExperience
        accentColor={accentColor}
        compact={compact}
        editing={editing}
        heroContentVerticalAlignment={heroContentVerticalAlignment}
        heroEyebrow={heroEyebrow}
        heroHeadline={heroHeadline}
        heroHeadlineScrollSlowdown={heroHeadlineScrollSlowdown}
        heroHeadlineScrollDuration={heroHeadlineScrollDuration}
        heroHeadlineStyle={heroHeadlineStyle}
        heroMediaSource={activeHeroSource}
        heroSubhead={heroSubhead}
        introBody={introBody}
        navItems={navItems}
        onNavigate={onNavigate}
        showFeaturedPortfolio={showFeaturedPortfolio}
        showHero={showHero}
        showHeroBody={showHero && showHeroBody}
        showHeroEyebrow={showHero && showHeroEyebrow}
        showHeroHeadline={showHero && showHeroHeadline}
        siteName={siteName}
        stories={stories}
        template={template}
        textAlign={textAlign}
      />
    )
  }

  const moveStory = (direction: -1 | 1) => {
    if (storyCount < 2) return
    setActivePhotoIndex(0)
    setActiveStoryIndex((current) => (current + direction + storyCount) % storyCount)
  }

  const chooseStory = (index: number) => {
    setActiveStoryIndex(index)
    setActivePhotoIndex(0)
    setFilmStripSelectionActive(false)
    setIsIndexOpen(false)
    setViewMode("single")
  }

  if (isGalleryRoom) {
    return (
      <GalleryRoomExperience
        accentColor={accentColor}
        activeImage={galleryRoomActiveImage}
        activeLabel={showFilmStrip && filmStripPhotos.length > 0 ? filmStripHeadline : activeStory?.name || ""}
        activePhotos={galleryRoomPhotos}
        compact={compact}
        navItems={navItems}
        onChoosePhoto={setActivePhotoIndex}
        onChooseStory={chooseStory}
        onNavigate={onNavigate}
        onNext={() => setActivePhotoIndex((current) => galleryRoomPhotos.length > 0 ? (current + 1) % galleryRoomPhotos.length : 0)}
        onPrevious={() => setActivePhotoIndex((current) => galleryRoomPhotos.length > 0 ? (current - 1 + galleryRoomPhotos.length) % galleryRoomPhotos.length : 0)}
        photoIndex={galleryRoomPhotoIndex}
        roomArtworkSize={roomArtworkSize}
        roomFrameStyle={roomFrameStyle}
        roomScene={roomScene}
        showFilmStrip={showFilmStrip}
        showHero={showHero}
        siteName={siteName}
        stories={experienceStories}
        storyIndex={normalizedStoryIndex}
      />
    )
  }

  const menuButton = (
    <button
      aria-expanded={isIndexOpen}
      aria-label={isIndexOpen ? "Close story index" : "Open story index"}
      className="inline-flex size-11 items-center justify-center rounded-full border border-current/30 bg-black/20 text-current shadow-sm backdrop-blur-md transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2"
      onClick={() => setIsIndexOpen((current) => !current)}
      type="button"
    >
      {isIndexOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
    </button>
  )

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      data-story-template={template}
      style={{ backgroundColor, color: textColor }}
    >
      {isIndexOpen ? (
        <div
          className="fixed inset-0 z-[70] overflow-y-auto px-6 py-7 backdrop-blur-xl md:px-12 md:py-10"
          style={{ backgroundColor: `${backgroundColor}ee`, color: textColor }}
        >
          <div className="mx-auto max-w-[1320px]">
            <div className="flex items-center justify-between gap-5 border-b border-current/15 pb-5">
              <p className="min-w-0 max-w-[70%] whitespace-normal break-words text-sm font-semibold uppercase tracking-[0.22em] [overflow-wrap:anywhere]">{siteName}</p>
              {menuButton}
            </div>
            <div className="grid gap-12 py-10 lg:grid-cols-[1.55fr_0.75fr] lg:py-16">
              <section aria-labelledby="story-index-heading">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-55">Selected stories</p>
                <h2 className="sr-only" id="story-index-heading">Story index</h2>
                <ol className="mt-6 border-t border-current/15">
                  {experienceStories.map((story, index) => (
                    <li className="border-b border-current/15" key={story.id}>
                      <button
                        className="group flex w-full items-baseline gap-5 py-4 text-left md:py-5"
                        onClick={() => chooseStory(index)}
                        type="button"
                      >
                        <span className="text-xs tabular-nums opacity-45">{formatStoryIndex(index)}</span>
                        <span className="font-serif text-2xl leading-tight transition group-hover:translate-x-1 md:text-4xl">
                          {story.name}
                        </span>
                        <span className="ml-auto text-xs opacity-45">{story.imageCount} images</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
              <nav aria-label="Website pages" className="lg:border-l lg:border-current/15 lg:pl-10">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-55">Website</p>
                <ul className="mt-6 space-y-3">
                  {navItems.map((item) => (
                    <li key={`${item.key}:${item.href}`}>
                      <button
                        className="text-left text-lg opacity-75 transition hover:opacity-100"
                        onClick={() => {
                          setIsIndexOpen(false)
                          onNavigate(item.key, item.href)
                        }}
                        type="button"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      ) : null}

      {isEditorialRail ? (
        <div
          className={`min-h-screen ${signatureRailTheme === "dark" ? "bg-[#111] text-[#f5f3ed]" : "bg-[#f6f5f1] text-[#202224]"} ${compact ? "" : "md:grid"}`}
          style={compact ? undefined : {
            gridTemplateColumns: signatureRailSide === "left"
              ? `${signatureRailWidth === "narrow" ? 190 : signatureRailWidth === "wide" ? 320 : 248}px minmax(0, 1fr)`
              : `minmax(0, 1fr) ${signatureRailWidth === "narrow" ? 190 : signatureRailWidth === "wide" ? 320 : 248}px`,
          }}
        >
          <aside
            className={`${compact ? "border-b px-5 py-4" : `flex min-h-screen min-w-0 flex-col px-8 py-10 ${signatureRailSide === "right" ? "border-l" : "border-r"}`} ${signatureRailTheme === "dark" ? "border-white/15 bg-[#121514] text-[#f5f3ed]" : "border-black/10 bg-[#f6f5f1] text-[#202224]"}`}
            style={compact ? undefined : { gridColumn: signatureRailSide === "left" ? 1 : 2, gridRow: 1 }}
          >
            <button className="min-w-0 max-w-full text-left" onClick={() => setIsIndexOpen(true)} type="button">
              <span className="block max-w-full whitespace-normal break-words text-base font-semibold uppercase tracking-[0.18em] [overflow-wrap:anywhere] xl:text-xl xl:tracking-[0.3em]">{siteName}</span>
              <span className="mt-2 block text-[10px] uppercase tracking-[0.28em]" style={{ color: accentColor }}>Photography</span>
            </button>
            <nav aria-label="Portfolio categories" className={`${compact ? "mt-4 flex gap-4 overflow-x-auto" : "mt-20 max-h-[58vh] space-y-3 overflow-y-auto pr-2"} text-[11px] font-semibold uppercase tracking-[0.12em]`}>
              {experienceStories.map((story, index) => (
                <button
                  className={`${compact ? "block shrink-0 whitespace-nowrap" : "block w-full min-w-0 whitespace-normal break-words [overflow-wrap:anywhere]"} text-left transition ${index === normalizedStoryIndex ? "opacity-100" : "opacity-55 hover:opacity-100"}`}
                  key={story.id}
                  onClick={() => chooseStory(index)}
                  type="button"
                >
                  {story.name}
                </button>
              ))}
            </nav>
            {compact ? <StoryPageLinks className="mt-4 border-t border-current/15 pt-4" navItems={navItems} onNavigate={onNavigate} /> : (
              <div className={`mt-auto space-y-2 border-t pt-6 text-[10px] uppercase tracking-[0.14em] opacity-60 ${signatureRailTheme === "dark" ? "border-white/15" : "border-black/10"}`}>
                {navItems.map((item) => (
                  <button className="block" key={item.key} onClick={() => onNavigate(item.key, item.href)} type="button">{item.label}</button>
                ))}
              </div>
            )}
          </aside>
          <main className={`${compact ? "p-4" : "flex min-h-screen flex-col px-10 py-9"}`} style={compact ? undefined : { gridColumn: signatureRailSide === "left" ? 2 : 1, gridRow: 1 }}>
            {showHero && activeImage ? (
              <div className={`flex min-h-0 flex-1 items-center justify-center ${signatureRailTheme === "dark" ? "bg-[#111]" : "bg-transparent"}`}>
                <FullFrameStoryImage photo={activeImage} sizes={compact ? "100vw" : "calc(100vw - 330px)"} />
              </div>
            ) : null}
            <div className="flex items-center justify-center gap-9 py-5 text-[11px] uppercase tracking-[0.18em]">
              <button aria-label="Previous portfolio" disabled={storyCount < 2} onClick={() => moveStory(-1)} type="button"><ArrowLeft className="size-4" /></button>
              <span>{formatStoryIndex(normalizedStoryIndex)} / {formatStoryIndex(Math.max(storyCount - 1, 0))}</span>
              <button aria-label="Next portfolio" disabled={storyCount < 2} onClick={() => moveStory(1)} type="button"><ArrowRight className="size-4" /></button>
            </div>
            {showFilmStrip ? (
              <div className={`flex gap-2 overflow-x-auto border-t pt-3 ${signatureRailTheme === "dark" ? "border-white/15" : "border-black/10"}`}>
                {visibleFilmStripPhotos.map((photo, index) => (
                  <button className="flex h-16 min-w-20 shrink-0 items-center justify-center bg-transparent" key={`${photo.id}:${index}`} onClick={() => setActivePhotoIndex(index % Math.max(activePhotos.length, 1))} type="button">
                    <FullFrameStoryImage photo={photo} sizes="112px" />
                  </button>
                ))}
              </div>
            ) : null}
          </main>
        </div>
      ) : null}

      {isMasonryJournal ? (
        <div className={`min-h-screen bg-[#f4f1eb] text-[#171717] ${compact ? "" : "md:grid md:grid-cols-[190px_1fr]"}`}>
          <aside className={`${compact ? "flex items-center justify-between px-5 py-4" : "sticky top-0 flex h-screen min-w-0 flex-col bg-[#151515] px-6 py-9 text-white"} `}>
            <div>
              <p className="max-w-full whitespace-normal break-words text-2xl font-light uppercase tracking-[0.2em] [overflow-wrap:anywhere]">{siteName}</p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.3em] opacity-55">Visual stories</p>
            </div>
            {compact ? menuButton : (
              <>
                <nav aria-label="Portfolio categories" className="mt-20 max-h-[58vh] space-y-4 overflow-y-auto pr-2 text-[10px] uppercase tracking-[0.12em]">
                  {experienceStories.map((story, index) => (
                    <button className={`block text-left ${index === normalizedStoryIndex ? "opacity-100" : "opacity-58"}`} key={story.id} onClick={() => chooseStory(index)} type="button">{story.name}</button>
                  ))}
                </nav>
                <div className="mt-auto space-y-3 border-t border-white/16 pt-6 text-[9px] uppercase tracking-[0.14em] opacity-60">
                  {navItems.map((item) => (
                    <button className="block" key={item.key} onClick={() => onNavigate(item.key, item.href)} type="button">{item.label}</button>
                  ))}
                </div>
              </>
            )}
          </aside>
          <main className={compact ? "p-2" : "p-3"}>
            <header className="flex flex-wrap items-center justify-between gap-4 px-1 pb-3 text-[10px] uppercase tracking-[0.16em]">
              <span>Journal</span>
              <button className="inline-flex items-center gap-2 opacity-65" onClick={() => setIsIndexOpen(true)} type="button">
                All projects <Grid3X3 className="size-3.5" />
              </button>
            </header>
            <div className={`${compact ? "columns-2" : "columns-2 lg:columns-4"} gap-2`}>
              {allStoryPhotos.map(({ photo, story }, index) => (
                <a className="group relative mb-2 block break-inside-avoid overflow-hidden bg-black/5" href={story.href} key={`${story.id}:${photo.id}:${index}`}>
                  <Image
                    alt={photo.title}
                    className="h-auto w-full object-contain"
                    height={photo.height || 900}
                    sizes={compact ? "50vw" : "25vw"}
                    src={photo.source}
                    unoptimized
                    width={photo.width || 1200}
                  />
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-black/72 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-white transition-transform group-hover:translate-y-0">{story.name}</span>
                </a>
              ))}
            </div>
          </main>
        </div>
      ) : null}

      {isDarkFilmstrip ? (
        <div className={`flex min-h-svh min-w-0 flex-col bg-[#101010] text-[#f4f1eb] ${!compact && viewMode === "single" ? "h-svh" : ""}`}>
          <header className={`flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-5 border-b border-white/10 ${compact ? "px-4 py-4" : "px-8 py-5"}`}>
            <button className="min-w-0 max-w-full break-words text-left text-sm font-semibold uppercase tracking-[0.32em]" onClick={() => setIsIndexOpen(true)} type="button">{siteName}</button>
            <StoryPageLinks className={compact ? "order-3 w-full border-t border-white/10 pt-4 text-white/70" : "text-white/70"} navItems={navItems} onNavigate={onNavigate} />
            <nav aria-label="Primary" className={`${compact ? "hidden" : "flex"} min-w-0 max-w-full flex-wrap items-center gap-x-7 gap-y-3 text-[10px] uppercase tracking-[0.18em] text-white/70`}>
              {experienceStories.map((story, index) => (
                <button className="min-w-0 max-w-full break-words" key={story.id} onClick={() => chooseStory(index)} type="button">{story.name}</button>
              ))}
              <button className="inline-flex items-center gap-2" onClick={() => setIsIndexOpen(true)} type="button">Client galleries <Lock className="size-3" /></button>
            </nav>
          </header>
          <main className={`flex min-h-0 min-w-0 flex-1 flex-col ${compact ? "px-4 py-5" : "px-8 py-7"}`} id="portfolios">
            <div className={compact ? "flex flex-col gap-5" : `grid min-h-0 min-w-0 grid-cols-[210px_minmax(0,1fr)] gap-8 ${viewMode === "single" ? "flex-1" : "h-[60svh] shrink-0"}`}>
              <aside
                className={`min-h-0 min-w-0 break-words ${compact ? "order-2" : `flex flex-col overflow-y-auto ${heroContentVerticalAlignment === "top" ? "justify-start" : heroContentVerticalAlignment === "bottom" ? "justify-end-safe" : "justify-center-safe"}`} ${
                  textAlign === "center" ? "items-center" : textAlign === "right" ? "items-end" : "items-start"
                }`}
                style={{ textAlign, containerType: "inline-size" }}
              >
                {showHeroEyebrow && heroEyebrow.trim() ? <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">{heroEyebrow}</p> : null}
                {showHeroHeadline ? (
                  <h1 className="mt-4 min-w-0 max-w-full [overflow-wrap:anywhere] font-serif text-4xl font-normal leading-tight" style={{ ...heroHeadlineStyle, fontSize: "clamp(1rem, calc(12cqw * var(--website-hero-headline-scale, 1)), 4.5rem)" }}>
                    {heroHeadline || activeStory?.name}
                  </h1>
                ) : null}
                <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-white/45">{formatStoryIndex(normalizedStoryIndex)} / {formatStoryIndex(Math.max(storyCount - 1, 0))}</p>
                {showHeroBody ? <p className="mt-7 whitespace-pre-wrap text-sm leading-6 text-white/68">{heroSubhead || introBody}</p> : null}
                {showHeroButton ? <a className="mt-8 w-fit border-b border-white/55 pb-2 text-[10px] uppercase tracking-[0.16em]" href={heroButtonHref}>{heroButtonLabel || "View project"}</a> : null}
              </aside>
              {showHero && darkFilmstripActiveImage ? (
                <DarkFilmstripActivePhoto compact={compact} imageFit={heroImageFit} imagePosition={heroImagePosition} photo={darkFilmstripActiveImage} />
              ) : null}
            </div>
            <div className="flex shrink-0 items-center justify-center gap-8 py-5 text-[10px] uppercase tracking-[0.18em] text-white/70">
              <button aria-label="Previous image" onClick={() => setActivePhotoIndex((current) => (current - 1 + Math.max(darkFilmstripPhotos.length, 1)) % Math.max(darkFilmstripPhotos.length, 1))} type="button"><ArrowLeft className="size-5" /></button>
              <span>{formatStoryIndex(normalizedDarkFilmstripPhotoIndex)} / {formatStoryIndex(Math.max(darkFilmstripPhotos.length - 1, 0))}</span>
              <button aria-label="Open contact sheet" onClick={() => setViewMode("grid")} type="button"><Grid3X3 className="size-4" /></button>
              <button aria-label="Next image" onClick={() => setActivePhotoIndex((current) => (current + 1) % Math.max(darkFilmstripPhotos.length, 1))} type="button"><ArrowRight className="size-5" /></button>
            </div>
            {viewMode === "grid" ? (
              <div className={`${compact ? "columns-2" : "columns-3 lg:columns-4"} mb-5 gap-2 border-y border-white/10 py-3`}>
                {darkFilmstripPhotos.map((photo, index) => (
                  <button
                    className="mb-2 block w-full break-inside-avoid bg-[#151515]"
                    key={`${photo.id}:${index}`}
                    onClick={() => {
                      setActivePhotoIndex(index)
                      setViewMode("single")
                    }}
                    type="button"
                  >
                    <Image
                      alt={photo.title}
                      className="h-auto w-full object-contain"
                      height={photo.height || 900}
                      sizes={compact ? "50vw" : "25vw"}
                      src={photo.source}
                      unoptimized
                      width={photo.width || 1200}
                    />
                  </button>
                ))}
              </div>
            ) : null}
            {showFilmStrip ? (
              <div className="flex min-w-0 shrink-0 gap-2 overflow-x-auto pb-2">
                {visibleFilmStripPhotos.map((photo, index) => (
                  <button
                    aria-label={`Show ${photo.title}`}
                    className={`flex h-24 min-w-28 shrink-0 items-center justify-center border bg-transparent ${photo.id === darkFilmstripActiveImage?.id ? "border-white" : "border-white/10"}`}
                    key={`${photo.id}:${index}`}
                    onClick={() => {
                      setFilmStripSelectionActive(true)
                      setActivePhotoIndex(index)
                    }}
                    type="button"
                  >
                    <FullFrameStoryImage photo={photo} sizes="160px" />
                  </button>
                ))}
              </div>
            ) : null}
          </main>
        </div>
      ) : null}

      {isCoralPanorama ? (
        <div className="flex min-h-screen flex-col bg-white text-[#eb5b43]">
          <header className={`${compact ? "px-4 py-5" : "px-7 py-7 md:min-h-[210px] md:px-9"} relative z-30 shrink-0 bg-white`}>
            <div className={`${compact ? "flex flex-col gap-5" : "grid items-center gap-6 md:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,0.75fr)]"}`}>
              <button
                className={`${
                  compact
                    ? "text-5xl"
                    : siteName.length > 20
                      ? "text-[clamp(2.75rem,4vw,4.25rem)]"
                      : "text-[clamp(4.5rem,8vw,9.25rem)]"
                } min-w-0 max-w-full whitespace-normal break-words text-left font-light leading-[0.82] tracking-[-0.065em] [overflow-wrap:anywhere]`}
                onClick={() => {
                  setCoralMenu(null)
                  setCoralViewMode("sheet")
                }}
                type="button"
              >
                {siteName}
              </button>
              <nav aria-label="Primary" className="relative flex items-center gap-6 text-xs font-medium">
                <button
                  aria-expanded={coralMenu === "portfolio"}
                  className="inline-flex items-center gap-1"
                  onClick={() => setCoralMenu((current) => current === "portfolio" ? null : "portfolio")}
                  type="button"
                >
                  Portfolios <ChevronDown aria-hidden="true" className="size-3" />
                </button>
                <button
                  onClick={() => {
                    setCoralMenu(null)
                    setCoralViewMode("sheet")
                  }}
                  type="button"
                >
                  All work
                </button>
                <button
                  aria-expanded={coralMenu === "info"}
                  className="inline-flex items-center gap-1"
                  onClick={() => setCoralMenu((current) => current === "info" ? null : "info")}
                  type="button"
                >
                  Info <ChevronDown aria-hidden="true" className="size-3" />
                </button>
                {coralMenu ? (
                  <div className="absolute left-0 top-full z-40 mt-3 max-h-[70vh] min-w-48 overflow-y-auto bg-white py-2 shadow-[0_12px_24px_rgba(0,0,0,0.06)]">
                    {coralMenu === "portfolio"
                      ? experienceStories.map((story, index) => (
                          <button
                            className="block w-full px-3 py-2 text-left text-sm hover:bg-[#fff4f0]"
                            key={story.id}
                            onClick={() => {
                              chooseStory(index)
                              setCoralMenu(null)
                              setCoralViewMode("sheet")
                            }}
                            type="button"
                          >
                            {story.name}
                          </button>
                        ))
                      : navItems.map((item) => (
                          <button
                            className="block w-full px-3 py-2 text-left text-sm hover:bg-[#fff4f0]"
                            key={`${item.key}:${item.href}`}
                            onClick={() => {
                              setCoralMenu(null)
                              onNavigate(item.key, item.href)
                            }}
                            type="button"
                          >
                            {item.label}
                          </button>
                        ))}
                  </div>
                ) : null}
              </nav>
              <div className={`${compact ? "hidden" : "hidden md:flex"} justify-end text-xs`}>
                {coralContactNavItem ? (
                  <button
                    onClick={() => onNavigate(coralContactNavItem.key, coralContactNavItem.href)}
                    type="button"
                  >
                    Contact
                  </button>
                ) : (
                  <button onClick={() => setIsIndexOpen(true)} type="button">Portfolio index</button>
                )}
              </div>
            </div>
          </header>
          <main className={`${compact ? "h-[58svh] min-h-[390px]" : "h-[calc(100svh-270px)] min-h-[470px]"} relative min-w-0 flex-1 overflow-hidden bg-transparent`}>
            {coralViewMode === "sheet" ? (
              <div className="absolute inset-0 overflow-x-auto overscroll-x-contain" data-coral-contact-sheet>
                <div className="grid h-full min-w-max grid-rows-2 gap-2 p-0.5">
                  {coralPhotoRows.map((row, rowIndex) => (
                    <div className="flex min-h-0 gap-2" key={rowIndex}>
                      {row.map(({ index, photo }) => {
                        const aspectRatio = photo.width && photo.height ? photo.width / photo.height : 4 / 3
                        const tileWidth = Math.round(Math.max(190, Math.min(560, (compact ? 210 : 315) * aspectRatio)))

                        return (
                          <button
                            aria-label={`Open ${photo.title}`}
                            className="relative h-full shrink-0 overflow-hidden bg-transparent"
                            key={`${photo.id}:${index}`}
                            onClick={() => {
                              setCoralPhotoIndex(index)
                              setCoralViewMode("viewer")
                            }}
                            style={{ width: tileWidth }}
                            type="button"
                          >
                            <StoryImage alt={photo.title} className="transition duration-500 hover:scale-[1.015]" source={photo.source} />
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className={`${compact ? "grid grid-rows-2" : "grid md:grid-cols-2"} absolute inset-0 gap-1 bg-white`} data-coral-two-up-viewer>
                {[0, 1].map((offset) => {
                  const photo = coralPhotos[(normalizedCoralPhotoIndex + offset) % Math.max(coralPhotos.length, 1)]
                  if (!photo) return <div className="bg-[#f6f6f4]" key={offset} />

                  return (
                    <button
                      aria-label={`Show ${photo.title} in the contact sheet`}
                      className="relative min-h-0 overflow-hidden bg-transparent"
                      key={`${photo.id}:${offset}`}
                      onClick={() => setCoralViewMode("sheet")}
                      type="button"
                    >
                      <StoryImage alt={photo.title} source={photo.source} />
                    </button>
                  )
                })}
              </div>
            )}
          </main>
          <div className={`${compact ? "px-4" : "px-5"} ${footerSize === "compact" ? "min-h-12" : footerSize === "spacious" ? "min-h-16" : "min-h-14"} flex shrink-0 flex-wrap items-center justify-between gap-5 bg-white py-2`} data-template-navigation-bar>
            <div className="flex items-center gap-5">
              <button
                aria-label="Open contact sheet"
                className={coralViewMode === "sheet" ? "opacity-100" : "opacity-45"}
                onClick={() => setCoralViewMode("sheet")}
                type="button"
              >
                <Grid3X3 className="size-4" />
              </button>
              <button
                aria-label="Open two-image viewer"
                className={coralViewMode === "viewer" ? "opacity-100" : "opacity-45"}
                disabled={coralPhotos.length === 0}
                onClick={() => setCoralViewMode("viewer")}
                type="button"
              >
                <Maximize2 className="size-4" />
              </button>
              <button
                aria-label="Previous photograph"
                disabled={coralPhotos.length === 0}
                onClick={() => {
                  setCoralViewMode("viewer")
                  setCoralPhotoIndex((current) => (current - 1 + Math.max(coralPhotos.length, 1)) % Math.max(coralPhotos.length, 1))
                }}
                type="button"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                aria-label="Next photograph"
                disabled={coralPhotos.length === 0}
                onClick={() => {
                  setCoralViewMode("viewer")
                  setCoralPhotoIndex((current) => (current + 1) % Math.max(coralPhotos.length, 1))
                }}
                type="button"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
            <nav aria-label="Website links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] uppercase tracking-[0.12em]">
              {navItems.map((item) => (
                <button key={`${item.key}:${item.href}`} onClick={() => onNavigate(item.key, item.href)} type="button">{item.label}</button>
              ))}
            </nav>
          </div>
        </div>
      ) : null}

      {isEditorial ? (
        <>
          <div className="relative">
            <div className={`${heroLayout === "overlay" && showHero ? "absolute inset-x-0 top-0 text-white" : "relative text-current"} z-20 flex items-start justify-between ${compact ? "p-4" : "p-5 md:p-8"}`}>
              <p className={`max-w-[55%] truncate font-semibold uppercase tracking-[0.24em] ${compact ? "text-xs" : "text-sm md:text-base"}`}>{siteName}</p>
              <div className="shrink-0">{isIndexOpen ? null : menuButton}</div>
              <p className="text-xs uppercase tracking-[0.2em] opacity-75">
                {formatStoryIndex(normalizedStoryIndex)} / {formatStoryIndex(Math.max(storyCount - 1, 0))}
              </p>
            </div>
            <StoryPageLinks className={`${heroLayout === "overlay" && showHero ? "absolute inset-x-0 top-16 text-white/80 [text-shadow:0_1px_3px_#000,0_2px_8px_#000]" : "relative pb-5 text-current"} z-20 px-4 ${compact ? "justify-center" : "justify-end md:px-8"}`} navItems={navItems} onNavigate={onNavigate} />
            {showHero ? (
              <>
                <StoryHero
                  activeStoryName={activeStory?.name ?? introHeadline}
                  accentColor={accentColor}
                  buttonHref={heroButtonHref}
                  buttonLabel={heroButtonLabel}
                  compact={compact}
                  editing={editing}
                  eyebrow={heroEyebrow}
                  headline={heroHeadline}
                  headlineStyle={heroHeadlineStyle}
                  imageFit={heroImageFit}
                  imagePosition={heroImagePosition}
                  layout={heroLayout}
                  mediaSource={activeHeroSource}
                  overlayStrength={heroOverlayStrength}
                  showBody={showHeroBody}
                  showButton={showHeroButton}
                  showEyebrow={showHeroEyebrow}
                  showHeadline={showHeroHeadline}
                  subhead={heroSubhead}
                  template={template}
                  textAlign={textAlign}
                  verticalAlignment={heroContentVerticalAlignment}
                  videoUrl={heroVideoUrl}
                />
                <button
                  aria-label="Previous story"
                  className={`${heroLayout === "overlay" ? "absolute left-4 top-1/2 -translate-y-1/2 md:left-8" : "relative m-3"} z-20 inline-flex size-12 items-center justify-center rounded-full border border-white/65 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/45 disabled:opacity-35`}
                  disabled={storyCount < 2}
                  onClick={() => moveStory(-1)}
                  type="button"
                >
                  <ArrowLeft aria-hidden="true" className="size-5" />
                </button>
                <button
                  aria-label="Next story"
                  className={`${heroLayout === "overlay" ? "absolute right-4 top-1/2 -translate-y-1/2 md:right-8" : "relative m-3"} z-20 inline-flex size-12 items-center justify-center rounded-full border border-white/65 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/45 disabled:opacity-35`}
                  disabled={storyCount < 2}
                  onClick={() => moveStory(1)}
                  type="button"
                >
                  <ArrowRight aria-hidden="true" className="size-5" />
                </button>
                <a
                  aria-label="Continue to story"
                  className={`${heroLayout === "overlay" ? "absolute bottom-5 left-1/2 -translate-x-1/2" : "relative m-3"} z-20 inline-flex size-11 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white backdrop-blur-sm`}
                  href="#story-content"
                >
                  <ArrowDown aria-hidden="true" className="size-5" />
                </a>
              </>
            ) : null}
          </div>
          {showIntro || showFeaturedPortfolio ? <section className={compact ? "px-5 py-8" : "px-6 py-10 md:px-10 md:py-14"} id="story-content">
            <div className="mx-auto max-w-[1320px]">
              {showFeaturedPortfolio ? <div className={`flex gap-7 border-b border-current/15 pb-9 ${compact ? "flex-col" : "flex-col md:flex-row md:items-start md:justify-between"}`} id="portfolios">
                <div>
                  <h1 className={`mt-3 max-w-5xl font-serif font-normal leading-[0.92] ${compact ? "text-5xl" : "text-5xl md:text-8xl"}`}>
                    {activeStory?.name}
                  </h1>
                </div>
                <div className="flex shrink-0 gap-4 pt-2 text-xs font-semibold uppercase tracking-[0.2em]">
                  <button className={viewMode === "grid" ? "opacity-100" : "opacity-45"} onClick={() => setViewMode("grid")} type="button">
                    Grid
                  </button>
                  <button className={viewMode === "single" ? "opacity-100" : "opacity-45"} onClick={() => setViewMode("single")} type="button">
                    Story
                  </button>
                </div>
              </div> : null}
              {showIntro ? <div className="py-8" style={{ textAlign: introHeadlineAlignment }}>
                {showIntroHeadline && introHeadline ? <h2 className="font-serif text-3xl md:text-5xl" style={introHeadlineStyle}>{introHeadline}</h2> : null}
                {showIntroBody && introBody ? <p className="mt-5 max-w-3xl whitespace-pre-wrap text-base leading-7 opacity-70 md:text-lg md:leading-8">{introBody}</p> : null}
              </div> : null}
              {showFeaturedPortfolio && viewMode === "grid" ? (
                <div className={`grid gap-3 pb-8 ${compact ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
                  {activePhotos.map((photo) => (
                    <Link className="group relative aspect-[4/3] overflow-hidden bg-black" href={activeStory?.href ?? "#"} key={photo.id}>
                      <StoryImage alt={photo.title} className="transition duration-500 group-hover:scale-[1.025]" source={photo.source} />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </section> : null}
        </>
      ) : null}

      {isCinematic ? (
        <div className={`min-h-screen bg-[#080808] text-[#f3f0e9] ${compact ? "p-3" : "p-3 md:p-7"}`}>
          <header className="flex flex-wrap items-center justify-between gap-4 px-2 pb-5">
            <p className={`max-w-[38%] truncate font-semibold uppercase tracking-[0.34em] ${compact ? "text-[10px]" : "text-sm"}`}>{siteName}</p>
            <div className="shrink-0">{isIndexOpen ? null : menuButton}</div>
            <div className="flex items-center gap-2">
              <span className="mr-2 text-xs tabular-nums opacity-70">
                {formatStoryIndex(normalizedStoryIndex)} / {formatStoryIndex(Math.max(storyCount - 1, 0))}
              </span>
              <button aria-label="Previous chapter" className="inline-flex size-11 items-center justify-center border border-white/20" disabled={storyCount < 2} onClick={() => moveStory(-1)} type="button">
                <ArrowLeft aria-hidden="true" className="size-5" />
              </button>
              <button aria-label="Next chapter" className="inline-flex size-11 items-center justify-center border border-white/20" disabled={storyCount < 2} onClick={() => moveStory(1)} type="button">
                <ArrowRight aria-hidden="true" className="size-5" />
              </button>
            </div>
            <StoryPageLinks className="order-3 w-full border-t border-white/12 pt-4 text-white/70" navItems={navItems} onNavigate={onNavigate} />
          </header>
          {showHero ? (
            <StoryHero
              activeStoryName={activeStory?.name ?? introHeadline}
              accentColor={accentColor}
              buttonHref={heroButtonHref}
              buttonLabel={heroButtonLabel}
              compact={compact}
              editing={editing}
              eyebrow={heroEyebrow}
              headline={heroHeadline}
              headlineStyle={heroHeadlineStyle}
              imageFit={heroImageFit}
              imagePosition={heroImagePosition}
              layout={heroLayout}
              mediaSource={activeHeroSource}
              overlayStrength={heroOverlayStrength}
              showBody={showHeroBody}
              showButton={showHeroButton}
              showEyebrow={showHeroEyebrow}
              showHeadline={showHeroHeadline}
              subhead={heroSubhead}
              template={template}
              textAlign={textAlign}
              verticalAlignment={heroContentVerticalAlignment}
              videoUrl={heroVideoUrl}
            />
          ) : null}
          {showFeaturedPortfolio ? <section id="portfolios"><div className="flex items-center gap-5 border-x border-b border-white/12 px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em]">
            <button className={`inline-flex items-center gap-2 ${viewMode === "single" ? "text-[#b88945]" : "text-white/55"}`} onClick={() => setViewMode("single")} type="button">
              <Rows3 aria-hidden="true" className="size-4" />
              Frame
            </button>
            <button className={`inline-flex items-center gap-2 ${viewMode === "grid" ? "text-[#b88945]" : "text-white/55"}`} onClick={() => setViewMode("grid")} type="button">
              <Grid3X3 aria-hidden="true" className="size-4" />
              Contact sheet
            </button>
          </div>
          {viewMode === "grid" ? (
            <div className="grid gap-2 border-x border-b border-white/12 p-3 sm:grid-cols-2 lg:grid-cols-4">
              {activePhotos.map((photo) => (
                <Link className="group relative aspect-[4/3] overflow-hidden bg-black" href={activeStory?.href ?? "#"} key={photo.id}>
                  <StoryImage alt={photo.title} className="transition duration-500 group-hover:scale-[1.025]" source={photo.source} />
                </Link>
              ))}
            </div>
          ) : (
            <div className={`grid gap-px border-x border-b border-white/12 bg-white/12 ${compact ? "" : "md:grid-cols-3"}`}>
              {experienceStories.map((story, index) => (
                <button className="grid grid-cols-[92px_1fr] gap-4 bg-[#0d0d0d] p-4 text-left" key={story.id} onClick={() => chooseStory(index)} type="button">
                  <span className="relative aspect-[4/3] overflow-hidden bg-black">
                    <StoryImage alt="" source={story.cover} />
                  </span>
                  <span>
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-white/45">Chapter {formatStoryIndex(index)}</span>
                    <span className="mt-2 block text-sm uppercase tracking-[0.12em]">{story.name}</span>
                  </span>
                </button>
              ))}
            </div>
          )}</section> : null}
        </div>
      ) : null}

      {!isEditorial && !isCinematic && !isEditorialRail && !isMasonryJournal && !isDarkFilmstrip && !isCoralPanorama ? (
        <>
          <header className={`flex flex-wrap items-center justify-between gap-4 border-b border-current/15 px-5 py-4 ${compact ? "" : "md:px-8"}`}>
            <p className={`max-w-[42%] truncate font-semibold uppercase tracking-[0.28em] ${compact ? "text-[10px]" : "text-sm"}`}>{siteName}</p>
            <div className="shrink-0">{isIndexOpen ? null : menuButton}</div>
            <nav aria-label="Primary" className={`${compact ? "order-3 w-full" : "max-w-[62%]"} flex flex-wrap justify-end gap-x-5 gap-y-2 text-xs uppercase tracking-[0.18em] opacity-65`}>
              {navItems.map((item) => (
                <button key={`${item.key}:${item.href}`} onClick={() => onNavigate(item.key, item.href)} type="button">{item.label}</button>
              ))}
            </nav>
          </header>
          {showHero ? (
            <StoryHero
              activeStoryName={activeStory?.name ?? introHeadline}
              accentColor={accentColor}
              buttonHref={heroButtonHref}
              buttonLabel={heroButtonLabel}
              compact={compact}
              editing={editing}
              eyebrow={heroEyebrow}
              headline={heroHeadline}
              headlineStyle={heroHeadlineStyle}
              imageFit={heroImageFit}
              imagePosition={heroImagePosition}
              layout={heroLayout}
              mediaSource={activeHeroSource}
              overlayStrength={heroOverlayStrength}
              showBody={showHeroBody}
              showButton={showHeroButton}
              showEyebrow={showHeroEyebrow}
              showHeadline={showHeroHeadline}
              subhead={heroSubhead}
              template={template}
              textAlign={textAlign}
              verticalAlignment={heroContentVerticalAlignment}
              videoUrl={heroVideoUrl}
            />
          ) : null}
          {showFeaturedPortfolio ? <><section className={compact ? "px-5 py-6" : "px-7 py-8 md:px-12"}>
            <div className={`flex gap-6 ${compact ? "flex-col" : "items-center justify-between"}`}>
              <div className="flex items-center gap-5">
                <button aria-label="Previous story" className="inline-flex size-11 items-center justify-center rounded-full border border-current/25" disabled={storyCount < 2} onClick={() => moveStory(-1)} type="button">
                  <ArrowLeft aria-hidden="true" className="size-5" />
                </button>
                <span className="font-serif text-3xl tabular-nums">
                  <span style={{ color: accentColor }}>{formatStoryIndex(normalizedStoryIndex)}</span>
                  <span className="opacity-30">—</span>
                  {formatStoryIndex(Math.max(storyCount - 1, 0))}
                </span>
                <button aria-label="Next story" className="inline-flex size-11 items-center justify-center rounded-full border border-current/25" disabled={storyCount < 2} onClick={() => moveStory(1)} type="button">
                  <ArrowRight aria-hidden="true" className="size-5" />
                </button>
              </div>
              <div className="flex gap-5 text-xs font-semibold uppercase tracking-[0.18em]">
                <button className={viewMode === "grid" ? "opacity-100" : "opacity-42"} onClick={() => setViewMode("grid")} type="button">Grid</button>
                <button className={viewMode === "single" ? "opacity-100" : "opacity-42"} onClick={() => setViewMode("single")} type="button">Single</button>
              </div>
            </div>
            {viewMode === "grid" ? (
              <div className="mt-7 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activePhotos.slice(0, 6).map((photo) => (
                  <Link className="group relative aspect-[4/3] overflow-hidden bg-black" href={activeStory?.href ?? "#"} key={photo.id}>
                    <StoryImage alt={photo.title} className="transition duration-500 group-hover:scale-[1.02]" source={photo.source} />
                  </Link>
                ))}
              </div>
            ) : null}
          </section>
          <nav aria-label="Project index" className="grid border-t border-current/15 sm:grid-cols-2 lg:grid-cols-4" id="portfolios">
            {experienceStories.map((story, index) => (
              <button
                className="border-b border-current/15 px-6 py-6 text-left text-xs font-semibold uppercase tracking-[0.2em] sm:border-r"
                key={story.id}
                onClick={() => chooseStory(index)}
                style={index === normalizedStoryIndex ? { color: accentColor } : undefined}
                type="button"
              >
                {story.name}
              </button>
            ))}
          </nav></> : null}
        </>
      ) : null}
    </div>
  )
}
