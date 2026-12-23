import { NextResponse } from "next/server"

import { mobileDemoGalleryPayload } from "@/lib/mobile-demo-gallery"

export async function GET(request: Request) {
  return NextResponse.json(mobileDemoGalleryPayload(request), {
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  })
}
