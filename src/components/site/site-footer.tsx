import Image from "next/image"
import Link from "next/link"
import { FounderLinkedInLink } from "@/components/site/founder-social-link"
import { SUBSCRIBER_SHOWCASE_ENABLED } from "@/lib/release-flags"

const legalLinks = [
  ["Website Templates", "/photography-website-templates"],
  ["Example Portfolio", "/portfolio"],
  ["Portfolio Examples", "/articles/photography-portfolio-examples"],
  ["Solutions", "/solutions"],
  ...(SUBSCRIBER_SHOWCASE_ENABLED ? [["Photographer Showcase", "/showcase"] as const] : []),
  ["Help Center", "/tutorials"],
  ["Articles & Tutorials", "/articles"],
  ["Portfolio Comparison", "/portfolio-comparison"],
  ["Pricing", "/pricing"],
  ["About PhotoView", "/about"],
  ["Contact", "/contact"],
  ["AI Training Policy", "/ai-training-policy"],
  ["Mitch Russo", "/authors/mitch-russo"],
  ["Editorial Standards", "/editorial-standards"],
  ["Terms", "/terms"],
  ["License", "/license"],
  ["Privacy", "/privacy"],
  ["Privacy Requests", "/privacy#privacy-requests"],
  ["Privacy Choices", "/privacy-choices"],
  ["Accessibility", "/accessibility"],
  ["Copyright & DMCA", "/copyright"],
] as const

export function SiteFooter() {
  return (
    <footer className="border-t border-[#d9ddd8] bg-[#f1f7f4] px-6 py-8 text-[#5f594f] md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <Link aria-label="PhotoView.io home" className="inline-block" href="/">
            <Image
              alt="PhotoView.io"
              className="h-auto w-[172px]"
              height={153}
              src="/brand/photoview-logo-horizontal-transparent-small.webp"
              width={700}
            />
          </Link>
          <p className="mt-2 text-sm">Copyright © 2026 PhotoView.io. All rights reserved.</p>
          <div className="mt-1 flex items-center gap-2 text-sm">
            <p>Founded by <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/about">Mitch Russo</Link>.</p>
            <FounderLinkedInLink className="size-11 bg-white/70" />
          </div>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-4 text-sm">
          {legalLinks.map(([label, href]) => (
            <Link className="hover:text-[#1f211e]" href={href} key={href}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
