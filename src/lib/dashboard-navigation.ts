import type { ActivePanel } from "@/components/portfolio/portfolio-dashboard-model"

export type DashboardNavigationControl = "library" | "website-primary" | "website-chooser"

export function getDashboardPanelNavigationTarget(control: DashboardNavigationControl): ActivePanel | null {
  if (control === "library") return "library"
  if (control === "website-primary") return "website"
  return null
}
