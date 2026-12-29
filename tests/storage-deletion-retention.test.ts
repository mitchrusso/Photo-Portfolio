import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import ts from "typescript"
import * as retentionPolicy from "../src/lib/storage-retention-policy.ts"

const executable = ts.transpileModule(readFileSync(new URL("../src/lib/storage-deletion.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText
const lock = "The object is locked by the bucket policy."
// Dynamic Prisma-shaped records are intentional in this isolated query evaluator.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([key, value]) => {
    if (key === "OR") return value.some((item: Row) => matches(row, item))
    if (key === "NOT") return !matches(row, value)
    if (value instanceof Date) return +row[key] === +value
    if (value && typeof value === "object") return Object.entries(value as Row).every(([op, expected]) => {
      if (op === "in") return expected.includes(row[key])
      if (op === "not") return row[key] !== expected
      if (op === "lt") return row[key] < expected
      if (op === "lte") return row[key] <= expected
      throw Error(`Unexpected query ${op}`)
    })
    return row[key] === value
  })
}
function harness(options: { jobs?: Row[], error?: string, backupError?: string, saveIncident?: boolean } = {}) {
  const jobs = options.jobs ?? [job()]
  const events: Row[] = jobs.map(j => ({ id: `event-${j.id}`, source: "storage-deletion-worker", status: "OPEN", fingerprint: `storage-delete:${j.id}`, workspaceId: j.workspaceId }))
  const calls = { primary: 0, backup: 0, alerts: [] as Row[], transactions: 0 }
  function update(row: Row, data: Row) {
    for (const [key, value] of Object.entries(data)) row[key] = value?.increment ? row[key] + value.increment : value
    row.updatedAt = new Date()
    return row
  }
  const prisma: Row = {
    storageDeletionJob: {
      findMany: async ({ where, take }: Row) => jobs.filter(j => matches(j, where)).slice(0, take).map(j => ({ ...j })),
      updateMany: async ({ where, data }: Row) => { const rows = jobs.filter(j => matches(j, where)); rows.forEach(j => update(j, data)); return { count: rows.length } },
      update: async ({ where, data }: Row) => update(jobs.find(j => j.id === where.id)!, data),
    },
    operationalEvent: {
      findMany: async ({ where }: Row) => events.filter(e => matches(e, where)),
      updateMany: async ({ where, data }: Row) => { const rows = events.filter(e => matches(e, where)); rows.forEach(e => update(e, data)); return { count: rows.length } },
    },
    archiveAsset: { findUnique: async () => null },
  }
  prisma.$transaction = async (fn: (tx: Row) => unknown) => { calls.transactions++; return fn(prisma) }
  const exports: Row = {}
  runInNewContext(executable, { exports, Error, Date, Map, process: { env: { DATABASE_URL: "test-only" } }, require: (name: string) => {
    if (name === "./storage-retention-policy") return retentionPolicy
    if (name === "./db") return { getPrismaClient: () => prisma }
    if (name === "./photo-storage") return {
      resolveR2ObjectReference: () => ({ pathname: "test.jpg" }),
      deleteManagedPhotoObject: async () => { calls.primary++; if (options.error) throw Error(options.error) },
    }
    if (name === "./media-backup") return { deleteMediaBackupObject: async () => { calls.backup++; if (options.backupError) throw Error(options.backupError) } }
    if (name === "./operational-monitoring") return {
      recordOperationalEvent: async (input: Row) => { calls.alerts.push(input); if (options.saveIncident === false) return null; const e = events.find(e => e.fingerprint === input.fingerprint); if (e) return Object.assign(e, input, {status:"OPEN"}); const added = { ...input, id: "aggregate", status: "OPEN" }; events.push(added); return added },
      resolveOperationalEventByFingerprint: async (fingerprint: string) => { events.filter(e => e.fingerprint === fingerprint).forEach(e => { e.status = "RESOLVED" }) },
    }
    if (name.includes("enums")) return { StorageDeletionStatus: { PENDING: "PENDING", FAILED: "FAILED", PROCESSING: "PROCESSING", COMPLETED: "COMPLETED" } }
    throw Error(name)
  } })
  return { run: exports.processStorageDeletionJobs, jobs, events, calls }
}
function job(patch: Row = {}): Row {
  return { id: "one", workspaceId: "workspace", reference: "r2://bucket/test.jpg", status: "PENDING", attemptCount: 0, lastError: null, updatedAt: new Date(Date.now() - 48 * 3600_000), ...patch }
}

test("33 legacy lock failures consolidate without deleting or sending critical alerts", async () => {
  const h = harness({ jobs: Array.from({length:33}, (_, i) => job({id:String(i), status:"FAILED", attemptCount:3, lastError:lock, updatedAt:new Date()})) })
  const result = await h.run()
  assert.equal(result.processed, 0)
  assert.equal(result.deferred, 33)
  assert.equal(h.calls.primary, 0)
  assert.equal(h.calls.alerts.length, 1)
  assert.equal(h.calls.alerts[0].severity, "WARNING")
  assert.equal(h.events.filter(e => e.status === "OPEN").length, 1)
})
test("locks retry after a day even when the old retry cap was exhausted, then complete", async () => {
  const h = harness({jobs:[job({status:"FAILED",attemptCount:10,lastError:lock})]})
  const result = await h.run()
  assert.equal(result.completed, 1)
  assert.equal(h.jobs[0].lastError, null)
  assert.equal(h.jobs[0].status, "COMPLETED")
})
test("new primary retention lock defers and a repeated invocation cannot immediately retry", async () => {
  const h=harness({error:lock}); await h.run(); await h.run()
  assert.equal(h.calls.primary,1); assert.equal(h.calls.backup,0)
  assert.equal(h.jobs[0].lastError,`[primary] ${lock}`)
  assert.equal(h.calls.transactions,0)
  assert.ok(h.calls.alerts.every(a=>a.severity==='WARNING'))
})
test("backup lock records the failing stage without marking deletion complete", async () => {
  const h=harness({backupError:lock}); await h.run()
  assert.equal(h.jobs[0].lastError,`[backup] ${lock}`)
  assert.equal(h.jobs[0].status,'FAILED'); assert.equal(h.calls.transactions,0)
})
test("ordinary access failures still escalate on third attempt", async () => {
  const h=harness({jobs:[job({attemptCount:2})],error:'Access denied'});await h.run()
  assert.equal(h.calls.alerts[0].severity,'CRITICAL')
  assert.equal(h.calls.alerts[0].metadata.stage,'primary')
})
test("ordinary exhausted failures stay stopped", async()=>{
  const h=harness({jobs:[job({status:'FAILED',attemptCount:10,lastError:'Access denied'})]});await h.run()
  assert.equal(h.calls.primary,0)
})
test("simultaneous workers claim each job once",async()=>{
  const h=harness();await Promise.all([h.run(),h.run()]);assert.equal(h.calls.primary,1)
})
test("old alerts remain open if consolidated incident could not be persisted",async()=>{
  const h=harness({jobs:[job({status:'FAILED',lastError:lock,updatedAt:new Date()})],saveIncident:false});await h.run()
  assert.equal(h.events[0].status,'OPEN')
})
