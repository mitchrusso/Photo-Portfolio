import { migratedGalleries } from "../data/migrated-galleries.ts"
import type { PortfolioGallery } from "./gallery-utils.ts"
import { mobileDemoGalleryResponse } from "./mobile-gallery-api.ts"

export const MOBILE_DEMO_GALLERY_IDS = ["sloss-furnaces", "maine-and-ma", "tupper-lake"] as const

export function mobileDemoGalleryPayload(request: Request) {
  const galleries = MOBILE_DEMO_GALLERY_IDS.flatMap((id) => {
    const gallery = migratedGalleries.find((candidate) => candidate.id === id)
    return gallery ? [gallery as PortfolioGallery] : []
  })

  return {
    galleries: galleries.map((gallery) => mobileDemoGalleryResponse({ gallery, request })),
    generatedAt: new Date().toISOString(),
    workspace: {
      name: "PhotoView Demo",
      slug: "demo",
    },
  }
}
