import type { WebsiteControlTarget } from "@/lib/website-walkthroughs"

export type PendingWebsiteCustomBlockControl = {
  control: WebsiteControlTarget
  customBlockId: string
}

export function revealWebsiteCustomBlockControl(
  root: ParentNode,
  pendingControl: PendingWebsiteCustomBlockControl,
) {
  const controls = [...root.querySelectorAll<HTMLDetailsElement>("[data-website-custom-block]")]
    .find((candidate) => candidate.dataset.websiteCustomBlock === pendingControl.customBlockId)

  if (!controls) return false

  controls.open = true
  controls.scrollIntoView({ behavior: "smooth", block: "center" })

  const exactSelector = pendingControl.control === "body"
    ? '[data-website-custom-block-field="body"]'
    : pendingControl.control === "headline"
      ? '[data-website-custom-block-field="headline"]'
      : "input, textarea, select, button"
  const focusTarget = controls.querySelector<HTMLElement>(exactSelector)
    ?? controls.querySelector<HTMLElement>("input, textarea, select, button")

  focusTarget?.focus({ preventScroll: true })
  controls.animate?.(
    [
      { boxShadow: "0 0 0 0 rgba(216, 168, 79, 0)" },
      { boxShadow: "0 0 0 4px rgba(216, 168, 79, 0.55)" },
      { boxShadow: "0 0 0 0 rgba(216, 168, 79, 0)" },
    ],
    { duration: 1100, easing: "ease-out" },
  )

  return true
}
