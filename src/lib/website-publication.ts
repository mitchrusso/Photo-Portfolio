import { z } from "zod"

import { getPrismaClient } from "@/lib/db"
import { getCustomDomainLookupCandidates, normalizeCustomDomain } from "@/lib/custom-domain"
import { getPublicWorkspacePortfolioGalleries } from "@/lib/portfolio-persistence"
import { createSecureShareToken, secureSharePath } from "@/lib/secure-share-links"
import { normalizePublicSiteSubdomain } from "@/lib/site-domain"
import { stripPrivateWebsiteSettings } from "@/lib/website-settings-security"

export const WEBSITE_DRAFT_SLUG = "photoviewpro-website-draft"
export const WEBSITE_PUBLISHED_SLUG = "photoviewpro-website-published"

export const websiteSettingsPayloadSchema = z.object({
  settings: z.record(z.string(), z.unknown()),
})

type PublishedTripEntry = {
  galleryId?: unknown
  id?: unknown
  linkUrl?: unknown
}

function tripGallerySlugFromUrl(value: unknown, workspaceSlug: string) {
  if (typeof value !== "string" || !value.trim()) return ""

  try {
    const url = new URL(value, "https://photoview.io")
    const segments = url.pathname.split("/").filter(Boolean).map((segment) => decodeURIComponent(segment))
    if (segments[0] !== "g") return ""
    if (segments.length === 3 && segments[1] === workspaceSlug) return segments[2]
    if (segments.length === 2) return segments[1]
    return ""
  } catch {
    return ""
  }
}

async function addPublishedTripSecureShareUrls(
  settings: Record<string, unknown>,
  workspace: { id: string; slug: string },
) {
  const enabledPages = settings.enabledPages && typeof settings.enabledPages === "object"
    ? settings.enabledPages as Record<string, unknown>
    : {}
  const visiblePages = settings.visiblePages && typeof settings.visiblePages === "object"
    ? settings.visiblePages as Record<string, unknown>
    : {}
  if (enabledPages.blog !== true && visiblePages.blog !== true) return settings

  const tripEntries = Array.isArray(settings.tripEntries)
    ? settings.tripEntries.filter((entry): entry is PublishedTripEntry => Boolean(entry && typeof entry === "object"))
    : []
  if (tripEntries.length === 0) return settings

  const galleryIds = tripEntries
    .map((entry) => typeof entry.galleryId === "string" ? entry.galleryId.trim() : "")
    .filter(Boolean)
  const gallerySlugs = tripEntries
    .map((entry) => tripGallerySlugFromUrl(entry.linkUrl, workspace.slug))
    .filter(Boolean)
  if (galleryIds.length === 0 && gallerySlugs.length === 0) return settings

  const privateTripGalleries = await getPrismaClient().gallery.findMany({
    select: { id: true, slug: true },
    where: {
      OR: [
        ...(galleryIds.length > 0 ? [{ id: { in: galleryIds } }] : []),
        ...(gallerySlugs.length > 0 ? [{ slug: { in: gallerySlugs } }] : []),
      ],
      privacy: { in: ["UNLISTED", "PASSWORD"] },
      status: { not: "ARCHIVED" },
      workspaceId: workspace.id,
    },
  })
  if (privateTripGalleries.length === 0) return settings

  const byId = new Map(privateTripGalleries.map((gallery) => [gallery.id, gallery]))
  const bySlug = new Map(privateTripGalleries.map((gallery) => [gallery.slug, gallery]))
  const tripSecureShareUrls = Object.fromEntries(tripEntries.flatMap((entry) => {
    if (typeof entry.id !== "string" || !entry.id.trim()) return []
    const galleryId = typeof entry.galleryId === "string" ? entry.galleryId.trim() : ""
    const gallerySlug = tripGallerySlugFromUrl(entry.linkUrl, workspace.slug)
    const gallery = byId.get(galleryId) ?? bySlug.get(gallerySlug)
    if (!gallery) return []

    return [[entry.id, secureSharePath(createSecureShareToken({
      gallerySlug: gallery.slug,
      type: "gallery",
      workspaceSlug: workspace.slug,
    }))]]
  }))

  return Object.keys(tripSecureShareUrls).length > 0
    ? { ...settings, tripSecureShareUrls }
    : settings
}

function publishedWebsitePreventsImageRightClick(body: string | null | undefined) {
  if (!body) return false

  try {
    const settings = JSON.parse(body) as Record<string, unknown>
    return settings.preventImageRightClick === true
  } catch {
    return false
  }
}

function publishedWebsiteHidesPhotoNavigationButtons(body: string | null | undefined) {
  if (!body) return false

  try {
    const settings = JSON.parse(body) as Record<string, unknown>
    return settings.hidePhotoNavigationButtons === true
  } catch {
    return false
  }
}

function publishedWebsiteHidesPhotoFileNames(body: string | null | undefined) {
  if (!body) return false

  try {
    const settings = JSON.parse(body) as Record<string, unknown>
    return settings.hideWebsitePhotoFileNames === true
  } catch {
    return false
  }
}

async function getPublishedWebsiteSetting(
  workspaceSlug: string,
  read: (body: string | null | undefined) => boolean,
) {
  const prisma = getPrismaClient()
  const website = await prisma.website.findFirst({
    orderBy: [
      { isPrimary: "desc" },
      { updatedAt: "desc" },
    ],
    select: { publishedBody: true },
    where: {
      deletedAt: null,
      publishedBody: { not: null },
      status: "ACTIVE",
      workspace: { slug: workspaceSlug },
    },
  })

  if (website?.publishedBody) return read(website.publishedBody)

  const legacyPublication = await prisma.contentPost.findFirst({
    orderBy: { publishedAt: "desc" },
    select: { body: true },
    where: {
      slug: WEBSITE_PUBLISHED_SLUG,
      status: "PUBLISHED",
      workspace: { slug: workspaceSlug },
    },
  })

  return read(legacyPublication?.body)
}

export function getPublishedWebsitePhotoNavigationPreference(workspaceSlug: string) {
  return getPublishedWebsiteSetting(workspaceSlug, publishedWebsiteHidesPhotoNavigationButtons)
}

export function getPublishedWebsitePhotoFileNamePreference(workspaceSlug: string) {
  return getPublishedWebsiteSetting(workspaceSlug, publishedWebsiteHidesPhotoFileNames)
}

export async function getPublishedWebsiteImageProtection(workspaceSlug: string) {
  return getPublishedWebsiteSetting(workspaceSlug, publishedWebsitePreventsImageRightClick)
}

export async function getPublishedWebsite(workspaceSlug: string) {
  const publicSiteSlug = normalizePublicSiteSubdomain(workspaceSlug)
  if (!publicSiteSlug) return null

  const prisma = getPrismaClient()
  const website = await prisma.website.findFirst({
    select: {
      publishedAt: true,
      publishedBody: true,
      subdomain: true,
      workspace: { select: { id: true, slug: true } },
    },
    where: {
      deletedAt: null,
      publishedBody: { not: null },
      status: "ACTIVE",
      subdomain: publicSiteSlug,
    },
  })
  if (website?.publishedBody) {
    try {
      const storedSettings = {
        ...stripPrivateWebsiteSettings(JSON.parse(website.publishedBody) as Record<string, unknown>),
        subdomain: website.subdomain,
      }
      const settings = await addPublishedTripSecureShareUrls(storedSettings, website.workspace)
      const galleries = await getPublicWorkspacePortfolioGalleries(
        website.workspace.slug,
        undefined,
        { includeProtectedGroups: true, includeVisiblePhotos: true },
      ) ?? []
      return { galleries, publishedAt: website.publishedAt, settings }
    } catch {
      return null
    }
  }

  const published = await prisma.contentPost.findFirst({
    select: {
      body: true,
      publishedAt: true,
      workspaceId: true,
      workspace: { select: { id: true, slug: true } },
    },
    where: {
      slug: WEBSITE_PUBLISHED_SLUG,
      status: "PUBLISHED",
      workspace: {
        OR: [
          { websiteSubdomain: publicSiteSlug },
          {
            slug: publicSiteSlug,
            websiteSubdomain: null,
          },
        ],
      },
    },
  })

  if (!published?.body) return null

  try {
    const settings = await addPublishedTripSecureShareUrls(
      stripPrivateWebsiteSettings(JSON.parse(published.body) as Record<string, unknown>),
      published.workspace,
    )
    const galleries = await getPublicWorkspacePortfolioGalleries(
      published.workspace.slug,
      undefined,
      { includeProtectedGroups: true, includeVisiblePhotos: true },
    ) ?? []

    return {
      galleries,
      publishedAt: published.publishedAt,
      settings,
    }
  } catch {
    return null
  }
}

export async function getPublishedWebsiteByCustomDomain(domain: string) {
  const prisma = getPrismaClient()
  const normalizedDomain = normalizeCustomDomain(domain)
  if (!normalizedDomain) return null

  const candidates = getCustomDomainLookupCandidates(normalizedDomain)
  const websites = await prisma.website.findMany({
    select: {
      customDomain: true,
      publishedAt: true,
      publishedBody: true,
      subdomain: true,
      workspace: { select: { id: true, slug: true } },
    },
    where: {
      customDomain: { in: candidates },
      customDomainVerifiedAt: { not: null },
      deletedAt: null,
      publishedBody: { not: null },
      status: "ACTIVE",
    },
  })
  const website = websites.find((candidate) => candidate.customDomain === normalizedDomain) ?? websites[0]
  if (website?.publishedBody) {
    try {
      const storedSettings = {
        ...stripPrivateWebsiteSettings(JSON.parse(website.publishedBody) as Record<string, unknown>),
        subdomain: website.subdomain,
      }
      const settings = await addPublishedTripSecureShareUrls(storedSettings, website.workspace)
      const galleries = await getPublicWorkspacePortfolioGalleries(
        website.workspace.slug,
        undefined,
        { includeProtectedGroups: true, includeVisiblePhotos: true },
      ) ?? []
      return {
        canonicalDomain: website.customDomain ?? normalizedDomain,
        galleries,
        publishedAt: website.publishedAt,
        settings,
      }
    } catch {
      return null
    }
  }

  const publications = await prisma.contentPost.findMany({
    select: {
      body: true,
      publishedAt: true,
      workspaceId: true,
      workspace: { select: { customDomain: true, id: true, slug: true } },
    },
    where: {
      slug: WEBSITE_PUBLISHED_SLUG,
      status: "PUBLISHED",
      workspace: {
        customDomain: { in: candidates },
        customDomainVerifiedAt: { not: null },
      },
    },
  })
  const published = publications.find(
    (publication) => publication.workspace.customDomain === normalizedDomain,
  ) ?? publications[0]

  if (!published?.body) return null

  try {
    const settings = await addPublishedTripSecureShareUrls(
      stripPrivateWebsiteSettings(JSON.parse(published.body) as Record<string, unknown>),
      published.workspace,
    )
    const galleries = await getPublicWorkspacePortfolioGalleries(
      published.workspace.slug,
      undefined,
      { includeProtectedGroups: true, includeVisiblePhotos: true },
    ) ?? []

    return {
      canonicalDomain: published.workspace.customDomain ?? normalizedDomain,
      galleries,
      publishedAt: published.publishedAt,
      settings,
    }
  } catch {
    return null
  }
}

export async function isPublishedCustomDomain(domain: string) {
  const normalizedDomain = normalizeCustomDomain(domain)
  if (!normalizedDomain) return false

  const candidates = getCustomDomainLookupCandidates(normalizedDomain)
  const prisma = getPrismaClient()
  const website = await prisma.website.findFirst({
    select: { id: true },
    where: {
      customDomain: { in: candidates },
      customDomainVerifiedAt: { not: null },
      deletedAt: null,
      publishedBody: { not: null },
      status: "ACTIVE",
    },
  })
  if (website) return true

  const legacyPublication = await prisma.contentPost.findFirst({
    select: { id: true },
    where: {
      slug: WEBSITE_PUBLISHED_SLUG,
      status: "PUBLISHED",
      workspace: {
        customDomain: { in: candidates },
        customDomainVerifiedAt: { not: null },
      },
    },
  })

  return Boolean(legacyPublication)
}
