import { Linkedin } from "lucide-react"

export const founderLinkedInUrl = "https://www.linkedin.com/in/mitch-russo"

export function FounderLinkedInLink({ className = "" }: { className?: string }) {
  return (
    <a
      aria-label="Mitch Russo on LinkedIn"
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-[#b9b0a1] text-[#1f211e] transition-colors hover:border-[#8e816f] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#76500b] ${className}`}
      href={founderLinkedInUrl}
      rel="noreferrer"
      target="_blank"
      title="Mitch Russo on LinkedIn"
    >
      <Linkedin aria-hidden="true" className="size-5" />
    </a>
  )
}
