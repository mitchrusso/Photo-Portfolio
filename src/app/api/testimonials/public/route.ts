import { NextResponse } from "next/server"
import { getFeaturedPublicTestimonials } from "@/lib/public-testimonials"

export const dynamic = "force-dynamic"

export async function GET() {
  const testimonials = await getFeaturedPublicTestimonials()

  return NextResponse.json(
    { testimonials },
    { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } },
  )
}
