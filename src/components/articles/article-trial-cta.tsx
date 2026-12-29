import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function ArticleTrialReassurance() {
  return <p className="mt-2 max-w-sm text-xs leading-5 text-[#5f594f]">No charge until day 14. Cancel your trial in one click from your account.</p>
}

export function ArticleTrialCta() {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-4">
      <div>
        <Link className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 py-3 text-sm font-semibold text-white hover:bg-[#26382d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d2b22]" href="/register">
          Start your free trial
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <ArticleTrialReassurance />
      </div>
      <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-[#1d2b22] underline underline-offset-4" href="/">
        Explore PhotoView
      </Link>
    </div>
  )
}
