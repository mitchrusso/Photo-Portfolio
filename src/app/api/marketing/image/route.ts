import { NextRequest } from "next/server"
import sharp from "sharp"

import {
  isApprovedMarketingImageUrl,
  isApprovedMarketingImageWidth,
} from "@/lib/marketing-article-images"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const MAX_SOURCE_BYTES = 15 * 1024 * 1024
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
const DEFAULT_OUTPUT_WIDTH = 1600

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("src") || ""
  if (!isApprovedMarketingImageUrl(source)) {
    return Response.json({ error: "Unsupported marketing image source." }, { status: 400 })
  }

  const requestedWidth = request.nextUrl.searchParams.get("w")
  const outputWidth = requestedWidth ? Number(requestedWidth) : DEFAULT_OUTPUT_WIDTH
  if (!Number.isInteger(outputWidth) || !isApprovedMarketingImageWidth(outputWidth)) {
    return Response.json({ error: "Unsupported marketing image width." }, { status: 400 })
  }

  const response = await fetch(source, {
    headers: { Accept: "image/avif,image/webp,image/png,image/jpeg" },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)

  if (!response?.ok) {
    return Response.json({ error: "Marketing image could not be loaded." }, { status: 502 })
  }

  const contentType = response.headers.get("content-type")?.split(";")[0].toLowerCase() || ""
  const contentLength = Number(response.headers.get("content-length") || 0)
  if (!ALLOWED_TYPES.has(contentType) || contentLength > MAX_SOURCE_BYTES) {
    return Response.json({ error: "Marketing image response was not accepted." }, { status: 415 })
  }

  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_SOURCE_BYTES) {
    return Response.json({ error: "Marketing image response was outside the size limit." }, { status: 413 })
  }

  const output = await sharp(bytes, { limitInputPixels: 80_000_000 })
    .rotate()
    .resize({
      fit: "inside",
      height: Math.round(outputWidth * 1.5),
      width: outputWidth,
      withoutEnlargement: true,
    })
    .webp({ effort: 4, quality: outputWidth <= 960 ? 76 : 80 })
    .toBuffer()

  return new Response(new Uint8Array(output), {
    headers: {
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "X-PhotoView-Image-Width": String(outputWidth),
    },
  })
}
