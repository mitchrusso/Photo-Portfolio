import { NextResponse } from "next/server"
import { authorizeMobileAppRequest } from "@/lib/mobile-app-auth"
import { mobileGalleryResponse } from "@/lib/mobile-gallery-api"
import { getMobileSharedPortfolioGalleries } from "@/lib/portfolio-persistence"

export async function GET(request: Request) {
  const authorization = await authorizeMobileAppRequest(request)
  if (!authorization) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { subscriber } = authorization
  const galleries = await getMobileSharedPortfolioGalleries(subscriber.workspaceId, subscriber.workspaceSlug)
  return NextResponse.json({
    galleries: galleries.map(({ gallery, shareToken }) => mobileGalleryResponse({ gallery, request, shareToken })),
    generatedAt: new Date().toISOString(),
    workspace: {
      name: subscriber.workspaceName,
      slug: subscriber.workspaceSlug,
    },
  }, { headers: { "Cache-Control": "private, no-store" } })
}
