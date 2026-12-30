import type { PrismaClient } from "../generated/prisma/client"

export const DESKTOP_CONNECTION_TTL_MS = 10 * 60 * 1000

export class DesktopConnectionError extends Error {
  constructor(message: string, public status = 409) { super(message) }
}

export async function approveDesktopConnection(db: PrismaClient, id: string, workspaceId: string, userId: string, now = new Date()) {
  return db.$transaction(async (tx) => {
    // Claim before creating the source: retries and simultaneous approvals must
    // never rotate an existing device or attach it to two accounts.
    const claimed = await tx.archiveDesktopConnection.updateMany({
      where: { id, status: "PENDING", expiresAt: { gt: now } },
      data: { status: "APPROVED", workspaceId },
    })
    const request = await tx.archiveDesktopConnection.findUnique({ where: { id } })
    if (!request || request.expiresAt <= now) throw new DesktopConnectionError("This connection request expired. Return to the desktop app and connect again.", 410)
    if (!claimed.count) {
      if (request.status === "APPROVED" && request.workspaceId === workspaceId) {
        const source = await tx.archiveSource.findUnique({ where: { id } })
        if (source && source.status !== "REVOKED" && !source.revokedAt && source.deviceTokenHash === request.credentialHash) return { approved: true }
      }
      throw new DesktopConnectionError("This request is no longer available. Start a new connection from the desktop app.")
    }
    await tx.archiveSource.create({ data: {
      id, workspaceId, kind: "DESKTOP_FOLDER", status: "ACTIVE",
      label: `${request.deviceName} · ${id.slice(-6).toUpperCase()}`, deviceName: request.deviceName,
      deviceIdentifier: id, agentVersion: request.agentVersion,
      deviceTokenHash: request.credentialHash, tokenLastFour: request.tokenLastFour,
      tokenCreatedAt: now,
    } })
    await tx.archiveAuditEvent.create({ data: {
      action: "SOURCE_REGISTERED", actorUserId: userId, workspaceId,
      subjectType: "ArchiveSource", subjectId: id,
      metadata: { deviceName: request.deviceName, method: "browser-confirmation" },
    } })
    return { approved: true }
  })
}
