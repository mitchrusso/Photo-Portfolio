import { migratedGalleries } from "../data/migrated-galleries.ts"
import type { PortfolioGallery } from "./gallery-utils.ts"
import { mobileDemoGalleryResponse } from "./mobile-gallery-api.ts"

export const MOBILE_DEMO_GALLERY_IDS = ["sloss-furnaces", "maine-and-ma", "tupper-lake"] as const

export function mobileDemoGalleryPayload(request: Request) {
  const galleries = MOBILE_DEMO_GALLERY_IDS.flatMap((id) => {
    const gallery = migratedGalleries.find((candidate) => candidate.id === id)
    return gallery ? [gallery as PortfolioGallery] : []
  })

  const galleryPayloads = galleries.map((gallery) => mobileDemoGalleryResponse({ gallery, request }))

  return {
    galleries: galleryPayloads,
    generatedAt: new Date().toISOString(),
    portfolioGroups: [{
      id: "demo",
      name: "PhotoView Demo",
      portfolioIds: galleryPayloads.map((gallery) => gallery.id),
    }],
    workspace: {
      name: "PhotoView Demo",
      slug: "demo",
    },
  }
}
