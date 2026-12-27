import { notFound } from "next/navigation"

import { ArchivePreviewClient } from "./preview-client"

export const metadata = {
  robots: { follow: false, index: false },
  title: "PhotoView Archive preview",
}

export default function ArchivePreviewPage() {
  const isPrivatePreview = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview"
  if (!isPrivatePreview) notFound()

  return <ArchivePreviewClient />
}
