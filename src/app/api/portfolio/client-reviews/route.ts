import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { isSameOriginRequest } from "@/lib/request-origin"
import { acknowledgeClientReview, clientReviewResultsPath, getClientReviewNotifications } from "@/lib/client-review-completion"
export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Sign in to view reviews." }, { status: 401 })
  const reviews = await getClientReviewNotifications(session.user.workspaceId)
  return NextResponse.json({ reviews: reviews.map(r => ({ id: r.id, name: r.clientName, portfolio: r.gallery.name, completedAt: r.completedAt, href: clientReviewResultsPath(r.gallery.slug) })) }, { headers: { "Cache-Control": "private, no-store" } })
}
export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 })
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Sign in to view reviews." }, { status: 401 })
  const body = await request.json().catch(() => null)
  if (typeof body?.id !== "string" || body.id.length > 100) return NextResponse.json({ error: "Invalid review." }, { status: 400 })
  await acknowledgeClientReview(session.user.workspaceId, body.id)
  return NextResponse.json({ ok: true })
}
