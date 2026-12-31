import { createHash } from "node:crypto"
import { getPrismaClient } from "@/lib/db"
import { ARCHIVE_LAUNCH_OFFER_START, ARCHIVE_LAUNCH_OFFER_END } from "@/lib/archive-launch-offer"

export function archiveOfferEmailHash(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex")
}

// Look up only the authenticated workspace's owners. A fee offer never restores
// an expired subscription or overrides account deletion/access restrictions.
export async function getReturningArchiveOffer(workspaceId: string, now = new Date()) {
  if (now < new Date(ARCHIVE_LAUNCH_OFFER_START) || now >= new Date(ARCHIVE_LAUNCH_OFFER_END)) return null
  const prisma = getPrismaClient()
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: {
      accessDisabledAt: true, deletionScheduledAt: true,
      members: { where: { role: "OWNER" }, select: { user: { select: { email: true } } } },
    },
  })
  if (!workspace || workspace.accessDisabledAt || workspace.deletionScheduledAt) return null
  const hashes = workspace.members.map(({ user }) => archiveOfferEmailHash(user.email))
  if (!hashes.length) return null
  return prisma.archiveSetupOffer.findFirst({
    where: { emailHash: { in: hashes }, expiresAt: { gt: now }, campaign: "photoview-returning-trials-2027" },
    select: { expiresAt: true },
    orderBy: { expiresAt: "desc" },
  })
}
