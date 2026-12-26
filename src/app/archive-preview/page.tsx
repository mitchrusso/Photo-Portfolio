import { notFound } from "next/navigation"

import { ArchivePreviewClient } from "./preview-client"

export const metadata = {
  robots: { follow: false, index: false },
  title: "PhotoView Archive preview",
}

export default function ArchivePreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound()

  return <ArchivePreviewClient />
}
