import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { getClientSelectionResults } from "@/lib/client-selection-results"
export async function GET(_request: Request, { params }: { params: Promise<{ galleryId: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Sign in to review client selections." }, { status: 401 })
  const { galleryId } = await params
  const results = await getClientSelectionResults(session.user.workspaceId, galleryId)
  if (!results) return NextResponse.json({ error: "Portfolio not found." }, { status: 404 })
  return NextResponse.json(results, { headers: { "Cache-Control": "private, no-store" } })
}
