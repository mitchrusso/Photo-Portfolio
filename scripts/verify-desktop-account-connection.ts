// Isolated Postgres integration test. Never runs against a remote database.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../src/generated/prisma/client"
import { approveDesktopConnection } from "../src/lib/archive-desktop-connection"
import { createArchiveDeviceToken } from "../src/lib/archive-device-token"
const url = process.env.DESKTOP_CONNECTION_TEST_DATABASE_URL
if (!url || new URL(url).hostname !== "127.0.0.1" || new URL(url).port !== "55439") throw new Error("Explicit isolated localhost database required")
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
const tag = `desktop-connect-test-${randomUUID()}`
const workspaces: string[] = [], ids: string[] = []
async function pending(expired = false) {
  const id = randomUUID(); ids.push(id)
  const credential = createArchiveDeviceToken(id)
  await db.archiveDesktopConnection.create({ data: { id, deviceName: "Test computer", agentVersion: "0.1.3", credentialHash: credential.hash, tokenLastFour: credential.lastFour, expiresAt: new Date(Date.now() + (expired ? -1000 : 600000)) } })
  return {id, credential}
}
async function main() {
try {
  for (const suffix of ["a", "b"]) { const w = await db.workspace.create({ data: { name: tag, slug: `${tag}-${suffix}` } }); workspaces.push(w.id) }
  const first = await pending()
  await Promise.all([approveDesktopConnection(db, first.id, workspaces[0], "test-operator"), approveDesktopConnection(db, first.id, workspaces[0], "test-operator")])
  assert.equal(await db.archiveSource.count({where:{id:first.id}}), 1)
  assert.equal(await db.archiveAuditEvent.count({where:{subjectId:first.id}}), 1)
  assert.equal((await db.archiveSource.findUniqueOrThrow({where:{id:first.id}})).deviceTokenHash,first.credential.hash)
  await assert.rejects(approveDesktopConnection(db, first.id, workspaces[1], "test-operator"), /no longer available/)
  await db.archiveSource.update({where:{id:first.id},data:{status:"REVOKED",revokedAt:new Date()}})
  await assert.rejects(approveDesktopConnection(db, first.id, workspaces[0], "test-operator"), /no longer available/)
  const expired=await pending(true)
  await assert.rejects(approveDesktopConnection(db, expired.id, workspaces[0], "test-operator"), /expired/)
  assert.equal(await db.archiveSource.count({where:{id:expired.id}}),0)
  const race=await pending()
  const winners=await Promise.allSettled(workspaces.map(w=>approveDesktopConnection(db,race.id,w,"test-operator")))
  assert.equal(winners.filter(x=>x.status==='fulfilled').length,1)
  const saved=await db.archiveSource.findUniqueOrThrow({where:{id:race.id}})
  assert.equal((await db.archiveDesktopConnection.findUniqueOrThrow({where:{id:race.id}})).workspaceId,saved.workspaceId)
  const rollback=await pending()
  await assert.rejects(approveDesktopConnection(db,rollback.id,"missing-workspace","test-operator"))
  assert.equal((await db.archiveDesktopConnection.findUniqueOrThrow({where:{id:rollback.id}})).status,"PENDING")
  assert.equal(await db.archiveAsset.count({where:{workspaceId:{in:workspaces}}}),0)
  console.log("PASS: concurrent approval, retry, cross-account rejection, revoked and expired requests, transaction rollback, no uploaded files; isolated Postgres")
} finally {
  await db.archiveAuditEvent.deleteMany({where:{workspaceId:{in:workspaces}}})
  await db.archiveSource.deleteMany({where:{workspaceId:{in:workspaces}}})
  await db.archiveDesktopConnection.deleteMany({where:{id:{in:ids}}})
  await db.workspace.deleteMany({where:{id:{in:workspaces}}})
  await db.$disconnect()
}

}
main().catch(error => { console.error(error); process.exitCode = 1 })
