import { notFound } from "next/navigation"
import { PublicPortfolioGrid } from "@/components/portfolio/public-portfolio-grid"
import {
  getPublicWorkspacePortfolioGalleries,
  getPublicWorkspacePortfolioProfile,
} from "@/lib/portfolio-persistence"

type MobilePortfolioPageProps = {
  params: Promise<{
    workspaceSlug: string
  }>
  searchParams: Promise<{
    galleries?: string | string[]
  }>
}

export const dynamic = "force-dynamic"

function selectedGallerySlugs(value: string | string[] | undefined) {
  if (value === undefined) return undefined
  const joined = Array.isArray(value) ? value.join(",") : value
  return Array.from(new Set(joined.split(",").map((slug) => slug.trim()).filter(Boolean))).slice(0, 100)
}

export default async function MobilePortfolioPage({ params, searchParams }: MobilePortfolioPageProps) {
  const [{ workspaceSlug }, query] = await Promise.all([params, searchParams])
  const selectedSlugs = selectedGallerySlugs(query.galleries)
  const [galleries, profile] = await Promise.all([
    getPublicWorkspacePortfolioGalleries(workspaceSlug, selectedSlugs),
    getPublicWorkspacePortfolioProfile(workspaceSlug),
  ])
  if (galleries === null || profile === null) notFound()
  const returnHref = `/mobile/${encodeURIComponent(workspaceSlug)}${query.galleries === undefined ? "" : `?galleries=${encodeURIComponent(Array.isArray(query.galleries) ? query.galleries.join(",") : query.galleries)}`}`

  return (
    <main className="min-h-screen bg-black px-3 pb-8 text-white sm:px-5">
      <header className="sticky top-0 z-20 mx-auto max-w-5xl border-b border-white/10 bg-black/95 py-4 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d8a84f]">PhotoView.io</p>
        <h1 className="mt-2 break-words text-2xl font-semibold">{profile.displayName}</h1>
        <p className="mt-2 text-sm text-white/70">Tap a portfolio to open its first photograph full screen. Swipe or use the arrows to browse. Tap the top-left arrow to return to your portfolios.</p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">{galleries.length} public portfolio{galleries.length === 1 ? "" : "s"}</p>
      </header>

      <section className="mx-auto max-w-5xl">
        {galleries.length > 0 ? (
          <PublicPortfolioGrid
            allowLocalOverrides={false}
            galleries={galleries}
            returnHref={returnHref}
            visibilityMode="shareable"
          />
        ) : (
          <div className="mt-8 rounded-md border border-white/10 p-6 text-sm text-white/65">
            No portfolios were included in this mobile companion link.
          </div>
        )}
      </section>
    </main>
  )
}
