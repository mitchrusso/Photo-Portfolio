import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/auth"
import { ARCHIVE_DESKTOP_MAC_RELEASES, ARCHIVE_DESKTOP_RELEASE_VERSION, isArchiveDesktopMacPlatform } from "@/lib/archive-desktop-release"
import { createR2ObjectReference, getPhotoDeliveryUrl, getPhotoObjectMetadata } from "@/lib/photo-storage"

export const dynamic = "force-dynamic"

const DOWNLOADABLE_SUBSCRIPTION_STATUSES = new Set(["ACTIVE", "TRIALING"])

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Sign in to download PhotoView Archive." }, { status: 401 })
  }
  if (!DOWNLOADABLE_SUBSCRIPTION_STATUSES.has(session.user.subscriptionStatus)) {
    return NextResponse.json({ error: "An active PhotoView subscription or trial is required." }, { status: 403 })
  }

  const platform = request.nextUrl.searchParams.get("platform") ?? ""
  if (!isArchiveDesktopMacPlatform(platform)) {
    return NextResponse.json({ error: "That desktop build is not available." }, { status: 404 })
  }

  const release = ARCHIVE_DESKTOP_MAC_RELEASES[platform]
  const bucket = process.env.CLOUDFLARE_R2_BUCKET?.trim()
  if (!bucket) {
    return NextResponse.json({ error: "Desktop downloads are temporarily unavailable." }, { status: 503 })
  }

  const reference = createR2ObjectReference(bucket, release.objectPath)
  try {
    const metadata = await getPhotoObjectMetadata(reference)
    if (metadata.contentLength !== release.sizeBytes || metadata.checksumSha256Base64 !== release.sha256Base64) {
      throw new Error("Release artifact integrity did not match the approved manifest.")
    }
    const url = await getPhotoDeliveryUrl(reference, {
      download: true,
      expiresIn: 15 * 60,
      fileName: release.fileName,
    })
    const response = NextResponse.redirect(url, { status: 307 })
    response.headers.set("Cache-Control", "private, no-store")
    response.headers.set("X-PhotoView-Release-SHA256", release.sha256)
    response.headers.set("X-PhotoView-Release-Version", ARCHIVE_DESKTOP_RELEASE_VERSION)
    return response
  } catch {
    return NextResponse.json({ error: "The approved desktop build could not be verified. Please try again shortly." }, { status: 503 })
  }
}
