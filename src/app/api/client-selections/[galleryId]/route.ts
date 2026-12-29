import { createHash, randomUUID } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { getPrismaClient } from "@/lib/db"
import { clientSelectionInput, selectionAccessAllowed } from "@/lib/client-selection-policy"
import { galleryAccessCookieName, portfolioGroupAccessCookieName, verifyGalleryAccessToken, verifyPortfolioGroupAccessToken } from "@/lib/gallery-access"
import { getPortfolioGroupProtection } from "@/lib/portfolio-group-protection"
import { parseSecureShareToken, secureShareTargetAllows } from "@/lib/secure-share-links"
import { isSameOriginRequest } from "@/lib/request-origin"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"
import { getSubscriptionWriteBlock } from "@/lib/subscription-api"

import { completeClientReview, lockClientReview } from "@/lib/client-review-completion"

type Context = { params: Promise<{ galleryId: string }> }
const record = (v: unknown) => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {}
const cookieName = (id: string) => `pv_review_${id}`
function reviewer(request: NextRequest, id: string) {
  try {
    const value = JSON.parse(request.cookies.get(cookieName(id))?.value || "null")
    if (!value || !/^[a-f0-9-]{36}$/.test(value.id) || typeof value.name !== "string" || !value.name.trim() || value.name.length > 80) return null
    return { key: createHash("sha256").update(value.id).digest("hex"), name: value.name as string }
  } catch { return null }
}
async function context(request: NextRequest, id: string, photoId?: string) {
  const gallery = await getPrismaClient().gallery.findUnique({ where: { id }, include: { workspace: { select: { slug: true, accessDisabledAt: true } }, photos: { select: { id: true, metadata: true, isHidden: true, kind: true } } } })
  if (!gallery || gallery.workspace.accessDisabledAt) return null
  const settings = record(gallery.settings)
  const parent = await getPortfolioGroupProtection(gallery.workspaceId, gallery.settings)
  const target = parseSecureShareToken(request.nextUrl.searchParams.get("share") || "")
  const allowed = (ref?: string, hidden = false) => selectionAccessAllowed({
    enabled: settings.clientSelectionsEnabled === true, archived: gallery.status === "ARCHIVED", hidden,
    privacy: gallery.privacy,
    parentUnlocked: !parent || verifyPortfolioGroupAccessToken(request.cookies.get(portfolioGroupAccessCookieName(parent.id))?.value, parent.id),
    portfolioUnlocked: verifyGalleryAccessToken(request.cookies.get(galleryAccessCookieName(id))?.value, id),
    shareAllowed: secureShareTargetAllows(target, { gallerySlug: gallery.slug, workspaceSlug: gallery.workspace.slug, ...(ref ? { photoId: ref } : {}) }),
  })
  // Photo-scoped share links must never expose the rest of a portfolio's review.
  const photos = gallery.photos.filter(p => p.kind === "IMAGE" && allowed(String(record(p.metadata).externalId || p.id), p.isHidden))
  if (!photos.length) return null
  const photo = photoId ? photos.find(p => p.id === photoId || record(p.metadata).externalId === photoId) : undefined
  if (photoId && !photo) return null
  return { gallery, photos, photo, notesEnabled: settings.clientSelectionNotesEnabled === true }
}
function reply(body: unknown, status = 200) { return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } }) }
export async function GET(request: NextRequest, { params }: Context) {
  const { galleryId } = await params
  const ctx = await context(request, galleryId)
  if (!ctx) return reply({ error: "Client selection is unavailable or this link needs to be unlocked." }, 403)
  const block = await getSubscriptionWriteBlock(ctx.gallery.workspaceId)
  if (block) return block
  const who = reviewer(request, galleryId)
  const selections = who ? await getPrismaClient().proofSelection.findMany({ where: { galleryId, reviewerKey: who.key, photoId: { in: ctx.photos.map(p => p.id) } } }) : []
  const completed = who ? await getPrismaClient().proofReview.findUnique({ where: { galleryId_reviewerKey: { galleryId, reviewerKey: who.key } } }) : null
  return reply({ completedAt: completed?.completedAt.toISOString() || null, completionAllowed: ctx.photos.length === ctx.gallery.photos.filter(p => !p.isHidden && p.kind === "IMAGE").length, name: who?.name || null, notesEnabled: ctx.notesEnabled, selections: selections.map(s => ({ photoId: String(record(ctx.photos.find(p => p.id === s.photoId)?.metadata).externalId || s.photoId), decision: s.decision, comment: ctx.notesEnabled ? s.comment || "" : "", version: s.updatedAt.toISOString() })) })
}
export async function POST(request: NextRequest, { params }: Context) {
  if (!isSameOriginRequest(request)) return reply({ error: "Open the review on PhotoView and try again." }, 403)
  const { galleryId } = await params
  const limit = await checkRequestRateLimit(`client-selection:${galleryId}:${requestClientKey(request)}`, 120, 60_000)
  if (!limit.allowed) return reply({ error: "Please wait a minute before saving more changes." }, 429)
  if (Number(request.headers.get("content-length") || 0) > 12000) return reply({ error: "Review is too long." }, 413)
  const raw = await request.text()
  if (raw.length > 12000) return reply({ error: "Review is too long." }, 413)
  let body: unknown
  try { body = JSON.parse(raw) } catch { return reply({ error: "Invalid review." }, 400) }
  const parsed = clientSelectionInput.safeParse(body)
  if (!parsed.success) return reply({ error: "Enter a name up to 80 characters and a note up to 2,000 characters." }, 400)
  const data = parsed.data
  const ctx = await context(request, galleryId, data.action === "save" ? data.photoId : undefined)
  if (!ctx) return reply({ error: "Client selection is unavailable or this photo is no longer shared." }, 403)
  const block = await getSubscriptionWriteBlock(ctx.gallery.workspaceId)
  if (block) return block
  if (data.action === "start") {
    const current = reviewer(request, galleryId)
    if (current) return reply({ name: current.name })
    const response = reply({ name: data.name })
    response.cookies.set(cookieName(galleryId), JSON.stringify({ id: randomUUID(), name: data.name }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 180 })
    return response
  }
  const who = reviewer(request, galleryId)
  if (!who) return reply({ error: "Enter your name to begin reviewing." }, 401)
  if (data.action === "complete") {
    const existingCompletion = await getPrismaClient().proofReview.findUnique({ where: { galleryId_reviewerKey: { galleryId, reviewerKey: who.key } } })
    if (!existingCompletion) {
      const completionLimit = await checkRequestRateLimit(`client-review-complete:${galleryId}:${requestClientKey(request)}`, 10, 60 * 60_000)
      if (!completionLimit.allowed) return reply({ error: "Too many review submissions. Your saved choices are safe; please try finishing later." }, 429)
    }
    if (ctx.photos.length !== ctx.gallery.photos.filter(p => !p.isHidden && p.kind === "IMAGE").length) return reply({ error: "Open the full portfolio link to finish this review." }, 403)
    try {
      const completed = await completeClientReview(galleryId, who.key, who.name)
      return reply({ completedAt: completed.completedAt.toISOString() })
    } catch (error) {
      if (error instanceof Error && error.message === "REVIEW_EMPTY") return reply({ error: "Save at least one choice or note before finishing." }, 400)
      throw error
    }
  }
  if (!ctx.photo) return reply({ error: "Enter your name to begin reviewing." }, 401)
  if (!ctx.notesEnabled && data.comment) return reply({ error: "Notes are turned off for this portfolio. Refresh to continue." }, 409)
  const prisma = getPrismaClient()
  const key = { galleryId, photoId: ctx.photo.id, reviewerKey: who.key }
  const values = { clientName: who.name, decision: data.decision, isFavorite: data.decision === true, ...(ctx.notesEnabled ? { comment: data.comment || null } : {}) }
  try {
    const saved = await prisma.$transaction(async tx => {
    await lockClientReview(tx, galleryId, who.key)
    if (await tx.proofReview.findUnique({ where: { galleryId_reviewerKey: { galleryId, reviewerKey: who.key } } })) throw new Error("REVIEW_COMPLETED")
    let saved
    if (data.version) {
      const updatedAt = new Date(Math.max(Date.now(), new Date(data.version).getTime() + 1))
      const result = await tx.proofSelection.updateMany({ where: { ...key, updatedAt: new Date(data.version) }, data: { ...values, updatedAt } })
      if (result.count !== 1) throw new Error("REVIEW_CONFLICT")
      saved = await tx.proofSelection.findUniqueOrThrow({ where: { galleryId_photoId_reviewerKey: key } })
    } else {
      saved = await tx.proofSelection.create({ data: { ...key, ...values } })
    }
    return saved
    })
    return reply({ selection: { photoId: data.photoId, decision: saved.decision, comment: ctx.notesEnabled ? saved.comment || "" : "", version: saved.updatedAt.toISOString() } })
  } catch (error) {
    if (error instanceof Error && error.message === "REVIEW_COMPLETED") return reply({ error: "This review has been submitted. Contact the photographer if you need to change it." }, 409)
    if (error instanceof Error && error.message === "REVIEW_CONFLICT") return reply({ error: "This photo changed in another tab. Reload your choices before saving again." }, 409)
    if (record(error).code === "P2002") return reply({ error: "This photo was already saved. Reload your choices before saving again." }, 409)
    throw error
  }
}
