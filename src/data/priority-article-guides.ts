export const priorityArticleGuides = [
  {
    description: "Compare access controls and choose the right protected-gallery setup for clients or private work.",
    href: "/articles/best-password-protected-photo-galleries",
    label: "Compare password-protected photo galleries",
    topic: "sharing-privacy",
  },
  {
    description: "Choose a private sharing workflow that keeps the viewing experience simple for the people you invite.",
    href: "/articles/best-private-photo-sharing",
    label: "Choose a private photo-sharing workflow",
    topic: "sharing-privacy",
  },
  {
    description: "Review secure hosting choices for finished photographs, client work, and controlled delivery.",
    href: "/articles/best-secure-photo-hosting",
    label: "Find secure photo hosting for client work",
    topic: "sharing-privacy",
  },
  {
    description: "Plan a practical storage approach for a growing collection without confusing storage with presentation.",
    href: "/articles/high-volume-photo-storage",
    label: "Plan storage for a large photo library",
    topic: "portfolio-websites",
  },
  {
    description: "See how still photographs and video can work together in one focused, responsive portfolio.",
    href: "/articles/photo-and-video-portfolio",
    label: "Build a photo-and-video portfolio",
    topic: "portfolio-websites",
  },
] as const

export type PriorityArticleGuide = (typeof priorityArticleGuides)[number]
