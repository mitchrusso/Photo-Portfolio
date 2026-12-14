import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { priorityArticleGuides } from "@/data/priority-article-guides"

type PriorityArticleGuideLinksProps = {
  description?: string
  heading?: string
  topic?: string
}

export function PriorityArticleGuideLinks({
  description = "Start with the practical question you are trying to solve, then compare the controls, workflow, and presentation choices that matter.",
  heading = "Popular guides for publishing and sharing photography",
  topic,
}: PriorityArticleGuideLinksProps) {
  const guides = topic
    ? priorityArticleGuides.filter((guide) => guide.topic === topic)
    : priorityArticleGuides

  if (guides.length === 0) return null

  return (
    <section aria-labelledby={`priority-guides-${topic || "all"}`} className="border-b border-[#ded8cc] bg-[#eef7f3] px-6 py-12 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <h2 className="text-3xl font-semibold leading-tight" id={`priority-guides-${topic || "all"}`}>{heading}</h2>
          <p className="max-w-3xl text-base leading-7 text-[#5f594f]">{description}</p>
        </div>
        <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {guides.map((guide) => (
            <Link
              className="group flex min-h-44 flex-col rounded-md border border-[#d7e2dc] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#bca36f] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9c6f1d]"
              href={guide.href}
              key={guide.href}
            >
              <h3 className="text-lg font-semibold leading-7 group-hover:text-[#76500b]">{guide.label}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-[#5f594f]">{guide.description}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#1d2b22]">
                Read the guide
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
