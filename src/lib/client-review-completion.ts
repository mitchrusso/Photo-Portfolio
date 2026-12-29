import { getPrismaClient } from "@/lib/db"
import type { Prisma } from "@/generated/prisma/client"

// Serialize completion and edits from the same reviewer, including concurrent tabs.
export async function lockClientReview(tx: Prisma.TransactionClient, galleryId: string, reviewerKey: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${galleryId}), hashtext(${reviewerKey}))`
}
export function clientReviewResultsPath(slug: string) {
  return `/dashboard?panel=settings&settings=gallery&reviewPortfolio=${encodeURIComponent(slug)}#client-photo-selections`
}
export async function completeClientReview(galleryId: string, reviewerKey: string, clientName: string) {
  return getPrismaClient().$transaction(async tx => {
    await lockClientReview(tx, galleryId, reviewerKey)
    const previous = await tx.proofReview.findUnique({ where: { galleryId_reviewerKey: { galleryId, reviewerKey } } })
    if (previous) return previous
    const gallery = await tx.gallery.findUniqueOrThrow({ where: { id: galleryId }, include: { workspace: { include: { members: { where: { role: "OWNER" }, include: { user: { select: { id: true, email: true } } } } } } } })
    const choices = await tx.proofSelection.findMany({ where: { galleryId, reviewerKey, photo: { isHidden: false, kind: "IMAGE" } }, select: { decision: true, comment: true } })
    if (!choices.length) throw new Error("REVIEW_EMPTY")
    const completed = await tx.proofReview.create({ data: { galleryId, reviewerKey, clientName } })
    const selected = choices.filter(c => c.decision === true).length
    const declined = choices.filter(c => c.decision === false).length
    // Completion and pending emails commit together. Existing outbox worker owns delivery/retries.
    for (const member of gallery.workspace.members) {
      if (!member.user.email) continue
      await tx.supportEmailOutbox.create({ data: {
        deliveryKey: `proof-review-completed:${completed.id}:${member.user.id}`,
        source: "client_review_completed",
        toEmail: member.user.email,
        subject: `Client review completed: ${gallery.name}`.replace(/[\r\n]/g, " ").slice(0, 240),
        body: `${clientName} has finished reviewing ${gallery.name}.\n\n${selected} selected; ${declined} not selected. Photos without a choice remain not reviewed.\n\nOpen the portfolio results to see the selections and private comments:\nhttps://photoview.io${clientReviewResultsPath(gallery.slug)}\n\nThe reviewer’s name is self-entered. These selections are not a purchase or order.`,
      } })
    }
    return completed
  })
}
export async function getClientReviewNotifications(workspaceId: string) {
  return getPrismaClient().proofReview.findMany({
    where: { gallery: { workspaceId }, acknowledgedAt: null },
    orderBy: { completedAt: "desc" }, take: 50,
    select: { id: true, clientName: true, completedAt: true, gallery: { select: { name: true, slug: true } } },
  })
}
export async function acknowledgeClientReview(workspaceId: string, id: string) {
  return getPrismaClient().proofReview.updateMany({ where: { id, gallery: { workspaceId }, acknowledgedAt: null }, data: { acknowledgedAt: new Date() } })
}
