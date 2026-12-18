import { headers } from "next/headers"
import { notFound } from "next/navigation"
import Link from "next/link"
import { House } from "lucide-react"
import { PublicPortfolioGrid } from "@/components/portfolio/public-portfolio-grid"
import {
  getPublicWorkspacePortfolioGalleries,
  getPublicWorkspacePortfolioProfile,
} from "@/lib/portfolio-persistence"
import { getPublicWebsiteHomeHref } from "@/lib/public-site-navigation"
import { getPublishedWebsite } from "@/lib/website-publication"

type WorkspacePortfolioPageProps = {
  params: Promise<{ workspaceSlug: string }>
  searchParams: Promise<{ gallery?: string | string[] }>
}

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: WorkspacePortfolioPageProps) {
  const { workspaceSlug } = await params
  return {
    title: `Photography portfolios | PhotoView.io`,
    description: `Photography portfolios published from ${workspaceSlug} on PhotoView.io.`,
  }
}

export default async function WorkspacePortfolioPage({ params, searchParams }: WorkspacePortfolioPageProps) {
  const { workspaceSlug } = await params
  const requestedGallery = (await searchParams).gallery
  const initialGalleryName = Array.isArray(requestedGallery) ? requestedGallery[0] : requestedGallery
  const [galleries, profile] = await Promise.all([
    getPublicWorkspacePortfolioGalleries(
      workspaceSlug,
      undefined,
      { includeProtectedGroups: true },
    ),
    getPublicWorkspacePortfolioProfile(workspaceSlug),
  ])
  if (!galleries || !profile) notFound()

  const publishedWebsite = await getPublishedWebsite(profile.websiteSubdomain ?? profile.workspaceSlug)
  const websiteHomeHref = publishedWebsite
    ? getPublicWebsiteHomeHref(
        (await headers()).get("host"),
        profile.workspaceSlug,
        profile.websiteSubdomain,
      )
    : null

  return (
    <main className="min-h-screen bg-black px-4 py-8 text-white sm:px-6 lg:px-10">
      <header className="mx-auto flex max-w-[1600px] flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d8a84f]">PhotoView.io</p>
          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">Photography portfolios</h1>
        </div>
        {websiteHomeHref ? (
          <Link
            className="flex h-11 w-fit items-center justify-center gap-2 rounded-md border border-white/20 px-4 text-sm font-semibold text-white transition hover:border-white/60"
            href={websiteHomeHref}
          >
            <House className="size-4" />
            Home
          </Link>
        ) : null}
      </header>
      {galleries.length > 0 ? (
        <PublicPortfolioGrid
          allowLocalOverrides={false}
          galleries={galleries}
          initialGalleryName={initialGalleryName}
          visibilityMode="shareable"
        />
      ) : (
        <p className="mx-auto mt-12 max-w-[1600px] text-sm text-white/55">No portfolios are published yet.</p>
      )}
    </main>
  )
}
