import { notFound } from "next/navigation"
import { HelpQa } from "./qa"
export default function HelpQaPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <HelpQa />
}
