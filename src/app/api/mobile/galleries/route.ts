import { NextResponse } from "next/server"
import { authorizeMobileAppRequest } from "@/lib/mobile-app-auth"
import { mobileGalleryResponse } from "@/lib/mobile-gallery-api"
import { getMobileSharedPortfolioGalleries } from "@/lib/portfolio-persistence"
import { getWorkspacePortfolioGroups } from "@/lib/portfolio-groups"

export async function GET(request: Request) {
  const authorization = await authorizeMobileAppRequest(request)
  if (!authorization) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { subscriber } = authorization
  const portfolioGroups = await getWorkspacePortfolioGroups(subscriber.workspaceId)
  const galleries = await getMobileSharedPortfolioGalleries(
    subscriber.workspaceId,
    subscriber.workspaceSlug,
    portfolioGroups,
  )
  const galleryPayloads = galleries.map(({ gallery, shareToken }) => mobileGalleryResponse({ gallery, request, shareToken }))
  return NextResponse.json({
    galleries: galleryPayloads,
    generatedAt: new Date().toISOString(),
    portfolioGroups: portfolioGroups
      .map((group) => ({
        id: group.id,
        name: group.name,
        portfolioIds: galleries
          .filter(({ gallery }) => gallery.portfolioGroupId === group.id)
          .map(({ gallery }) => gallery.id),
      }))
      .filter((group) => group.portfolioIds.length > 0),
    workspace: {
      name: subscriber.workspaceName,
      slug: subscriber.workspaceSlug,
    },
  }, { headers: { "Cache-Control": "private, no-store" } })
}
