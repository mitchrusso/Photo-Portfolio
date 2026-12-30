import { cookies, headers } from "next/headers"
import { notFound } from "next/navigation"
import { PublicGalleryView } from "@/components/portfolio/public-gallery-view"
import {
  galleryAccessCookieName,
  portfolioGroupAccessCookieName,
  verifyGalleryAccessToken,
  verifyPortfolioGroupAccessToken,
} from "@/lib/gallery-access"
import { publicPortfolioPath, resolvePublicGallerySegments } from "@/lib/gallery-utils"
import { getPublicPortfolioGallery } from "@/lib/portfolio-persistence"
import { getPublicWebsiteHomeHref } from "@/lib/public-site-navigation"
import {
  getPublishedWebsite,
  getPublishedWebsiteImageProtection,
  getPublishedWebsitePhotoFileNamePreference,
  getPublishedWebsitePhotoNavigationPreference,
} from "@/lib/website-publication"

type PublicGalleryPageProps = {
  params: Promise<{
    galleryPath: string[]
  }>
  searchParams: Promise<{
    returnTo?: string
  }>
}

export const dynamic = "force-dynamic"

async function findGallery(params: PublicGalleryPageProps["params"]) {
  const { galleryPath } = await params
  const route = resolvePublicGallerySegments(galleryPath)
  if (!route) return null

  return getPublicPortfolioGallery(route.gallerySlug, route.workspaceSlug, { includeProtectedGroup: true })
}

export async function generateMetadata({ params }: PublicGalleryPageProps) {
  const gallery = await findGallery(params)

  if (!gallery) {
    return {
      title: "Gallery not found | PhotoView.io",
    }
  }

  const title = gallery.seoTitle || `${gallery.name} | PhotoView.io`
  const passwordProtected = gallery.privacy === "Password" || Boolean(gallery.parentGalleryProtection)
  const description = passwordProtected
    ? "A protected photography Portfolio shared through PhotoView.io."
    : gallery.seoDescription || gallery.description
  const socialImage = passwordProtected ? undefined : gallery.socialImageUrl || gallery.cover

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: socialImage ? [socialImage] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: socialImage ? [socialImage] : [],
    },
  }
}

function safeMobileReturnPath(value: string | undefined) {
  if (!value?.startsWith("/mobile/") || value.includes("\\") || value.includes("//")) return null
  return value
}

export default async function PublicGalleryPage({ params, searchParams }: PublicGalleryPageProps) {
  const gallery = await findGallery(params)
  if (!gallery) notFound()
  const mobileReturnPath = safeMobileReturnPath((await searchParams).returnTo)
  const [preventImageRightClick, hidePhotoNavigationButtons, hidePhotoFileNames, publishedWebsite] = gallery.workspaceSlug
    ? await Promise.all([
        getPublishedWebsiteImageProtection(gallery.workspaceSlug),
        getPublishedWebsitePhotoNavigationPreference(gallery.workspaceSlug),
        getPublishedWebsitePhotoFileNamePreference(gallery.workspaceSlug),
        gallery.websiteSubdomain ? getPublishedWebsite(gallery.websiteSubdomain) : Promise.resolve(null),
      ])
    : [false, false, false, null]
  const requestHeaders = await headers()
  const websiteHomeHref = gallery.workspaceSlug && publishedWebsite
    ? getPublicWebsiteHomeHref(requestHeaders.get("host"), gallery.workspaceSlug, gallery.websiteSubdomain)
    : undefined
  const cookieStore = await cookies()
  const parentProtection = gallery.parentGalleryProtection
  const galleryUnlocked = !parentProtection || verifyPortfolioGroupAccessToken(
    cookieStore.get(portfolioGroupAccessCookieName(parentProtection.id))?.value,
    parentProtection.id,
  )
  const portfolioUnlocked = gallery.privacy !== "Password" || Boolean(
    gallery.accessId &&
    verifyGalleryAccessToken(
      cookieStore.get(galleryAccessCookieName(gallery.accessId))?.value,
      gallery.accessId,
    ),
  )
  const protectedGallery = galleryUnlocked && portfolioUnlocked
    ? gallery
    : { ...gallery, cover: "", photos: [], socialImageUrl: undefined, watermarkImageUrl: undefined }

  return (
    <PublicGalleryView
      gallery={protectedGallery}
      galleryGridHref={mobileReturnPath ?? publicPortfolioPath(gallery.workspaceSlug, gallery.galleryName)}
      galleryGridLabel={mobileReturnPath ? "All portfolios" : "Gallery grid"}
      hidePhotoNavigationButtons={hidePhotoNavigationButtons}
      hidePhotoFileNames={hidePhotoFileNames}
      initialAccess={{ galleryUnlocked, portfolioUnlocked }}
      mobileCompanion={Boolean(mobileReturnPath)}
      preventImageRightClick={preventImageRightClick}
      websiteHomeHref={websiteHomeHref}
    />
  )
}
