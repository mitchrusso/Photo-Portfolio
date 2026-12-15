import "server-only"

import { getPrismaClient } from "@/lib/db"
import { shouldShowTestimonialCarousel } from "@/lib/testimonials"

export type PublicTestimonial = {
  body: string
  firstName: string
  id: string
  lastInitial: string
}

export async function getFeaturedPublicTestimonials(): Promise<PublicTestimonial[]> {
  if (!process.env.DATABASE_URL) return []

  const testimonials = await getPrismaClient().testimonial.findMany({
    orderBy: [{ displayOrder: "asc" }, { approvedAt: "desc" }],
    select: { body: true, firstName: true, id: true, lastInitial: true },
    take: 12,
    where: { isFeatured: true, permissionGranted: true, status: "APPROVED" },
  })

  return shouldShowTestimonialCarousel(testimonials.length) ? testimonials : []
}
