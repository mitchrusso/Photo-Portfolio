"use client"

import Image from "next/image"
import { ChevronDown, Quote } from "lucide-react"
import { useEffect, useState } from "react"
import type { PublicTestimonial } from "@/lib/public-testimonials"

type TestimonialCarouselProps = {
  description?: string
  eyebrow?: string
  heading?: string
  initialTestimonials?: PublicTestimonial[]
  limit?: number
  presentation?: "section" | "inline"
  startIndex?: number
}

export function TestimonialCarousel({
  description = "Open a photographer's note to read the complete review.",
  eyebrow = "From the PhotoView community",
  heading = "Built for what comes after the edit.",
  initialTestimonials = [],
  limit = 2,
  presentation = "section",
  startIndex = 0,
}: TestimonialCarouselProps) {
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>(initialTestimonials)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (initialTestimonials.length > 0) return

    const controller = new AbortController()
    fetch("/api/testimonials/public", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : { testimonials: [] })
      .then((payload: { testimonials?: PublicTestimonial[] }) => setTestimonials(payload.testimonials ?? []))
      .catch(() => undefined)
    return () => controller.abort()
  }, [initialTestimonials.length])

  const visibleTestimonials = testimonials.slice(startIndex, startIndex + limit)

  if (visibleTestimonials.length === 0) return null

  function toggleExpanded(id: string) {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const reviewRows = (
    <div className={`min-w-0 max-w-full ${presentation === "inline" ? "space-y-2" : "mt-4 space-y-1.5"}`}>
      {visibleTestimonials.map((testimonial) => {
            const isExpanded = expandedIds.has(testimonial.id)
            const panelId = `testimonial-panel-${testimonial.id}`
            return (
              <article className="min-w-0 max-w-full overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-[0_6px_16px_rgba(80,65,45,0.05)]" key={testimonial.id}>
                <button
                  aria-controls={panelId}
                  aria-expanded={isExpanded}
                  className="flex min-h-12 min-w-0 w-full max-w-full items-center gap-2.5 overflow-hidden px-3 py-1.5 text-left hover:bg-[#fffdf8]"
                  onClick={() => toggleExpanded(testimonial.id)}
                  type="button"
                >
                  <Image
                    alt={`${testimonial.firstName} ${testimonial.lastInitial}.`}
                    className="size-8 shrink-0 rounded-full border border-[#ded8cc] object-cover"
                    height={32}
                    src={`/api/testimonials/${testimonial.id}/headshot`}
                    unoptimized
                    width={32}
                  />
                  <div className="min-w-0 flex-1 sm:max-w-[11rem] sm:flex-none">
                    <p className="truncate text-sm font-semibold text-[#1f211e]">{testimonial.firstName} {testimonial.lastInitial}.</p>
                    <p className="truncate text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#9c6f1d]">PhotoView photographer</p>
                  </div>
                  <p className="hidden min-w-0 flex-1 truncate text-xs text-[#6f685d] sm:block">“{testimonial.body.replace(/\s+/g, " ")}”</p>
                  <span className="ml-auto shrink-0 text-xs font-semibold text-[#72501b]">{isExpanded ? "Close" : "Read review"}</span>
                  <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-[#72501b] transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                </button>
                {isExpanded ? (
                  <div className="border-t border-[#eee7dc] px-4 py-4" id={panelId}>
                    <Quote aria-hidden="true" className="size-5 text-[#d8a84f]" />
                    <blockquote className="mt-2 whitespace-pre-line text-sm leading-6 text-[#413d37]">“{testimonial.body}”</blockquote>
                  </div>
                ) : null}
              </article>
            )
          })}
    </div>
  )

  if (presentation === "inline") {
    return <div aria-label="PhotoView subscriber testimonial" className="min-w-0 max-w-full">{reviewRows}</div>
  }

  return (
    <section aria-label="PhotoView subscriber testimonials" className="border-b border-[#d7e2dc] bg-[#fffaf2] px-6 py-5 md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="md:flex md:items-center md:justify-between md:gap-8">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#9c6f1d]">{eyebrow}</p>
            <h2 className="mt-1 text-lg font-semibold md:text-xl">{heading}</h2>
          </div>
          <p className="mt-1 text-xs leading-5 text-[#6f685d] md:mt-0 md:max-w-md md:text-right">{description}</p>
        </div>
        {reviewRows}
      </div>
    </section>
  )
}
