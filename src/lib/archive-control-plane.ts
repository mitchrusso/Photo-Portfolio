import type { Prisma } from "@/generated/prisma/client"

import { getPrismaClient } from "@/lib/db"

export async function ensureBrowserArchiveSource(workspaceId: string) {
  const now = new Date()
  return getPrismaClient().archiveSource.upsert({
    create: {
      kind: "BROWSER",
      label: "Browser uploads",
      lastSeenAt: now,
      status: "ACTIVE",
      workspaceId,
    },
    update: { lastSeenAt: now, status: "ACTIVE" },
    where: { workspaceId_kind_label: { kind: "BROWSER", label: "Browser uploads", workspaceId } },
  })
}
export async function recordArchiveAuditEvent(input: {
  action: string
  actorUserId?: string | null
  metadata?: Prisma.InputJsonValue
  subjectId?: string | null
  subjectType: string
  workspaceId: string
}) {
  return getPrismaClient().archiveAuditEvent.create({
    data: {
      action: input.action,
      actorUserId: input.actorUserId ?? null,
      metadata: input.metadata,
      subjectId: input.subjectId ?? null,
      subjectType: input.subjectType,
      workspaceId: input.workspaceId,
    },
  })
}
