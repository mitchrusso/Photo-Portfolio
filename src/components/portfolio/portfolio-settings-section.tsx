"use client"

import { useEffect, useRef, type ReactNode } from "react"

export function PortfolioSettingsSection({ title, description, id, children }: {
  title: string; description: string; id?: string; children: ReactNode
}) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const reveal = () => {
      if (id && window.location.hash === `#${id}` && ref.current) {
        ref.current.open = true
        ref.current.scrollIntoView({ block: "start" })
      }
    }
    reveal()
    window.addEventListener("hashchange", reveal)
    return () => window.removeEventListener("hashchange", reveal)
  }, [id])
  return (
    <details ref={ref} id={id} className="group min-w-0 scroll-mt-24 rounded-lg border border-current/15">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600">
        <span className="min-w-0"><span className="block text-sm font-semibold">{title}</span><span className="mt-1 block text-xs font-normal opacity-70">{description}</span></span>
        <span aria-hidden="true" className="shrink-0 text-lg group-open:rotate-180">⌄</span>
      </summary>
      <div className="grid min-w-0 gap-3 border-t border-current/10 p-3 sm:p-4">{children}</div>
    </details>
  )
}
