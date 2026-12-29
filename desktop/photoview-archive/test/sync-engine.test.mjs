import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { EventEmitter } from "node:events"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

import { ArchiveSyncEngine } from "../src/sync-engine.mjs"

function watcherFactory() {
  const watcher = new EventEmitter()
  watcher.close = async () => undefined
  return watcher
}

function settings(root, paused = false) {
  return {
    excludedExtensions: [],
    excludedNames: [],
    paused,
    roots: [{ enabled: true, id: "root-1", label: "Studio RAW", path: root }],
    scanIntervalSeconds: 86_400,
  }
}

function mockClient(overrides = {}) {
  const calls = { complete: [], heartbeat: [], prepare: [], reports: [] }
  const client = {
    completeUpload: async (input) => { calls.complete.push(input); return { ok: true } },
    download: async () => new Response("restored-bytes", { headers: { "Content-Length": "14" } }),
    getRestoreJob: async () => ({ job: { items: [] } }),
    heartbeat: async (input) => { calls.heartbeat.push(input); return { source: { status: "ACTIVE" } } },
    listRestoreJobs: async () => ({ jobs: [] }),
    prepareUpload: async (input) => { calls.prepare.push(input); return { assetId: `asset-${calls.prepare.length}`, contentType: "application/octet-stream", uploadUrl: "https://storage.test/upload" } },
    reportRestore: async (jobId, items) => { calls.reports.push({ items, jobId }); return { ok: true } },
    validate: async () => ({ access: {}, summary: {} }),
    ...overrides,
  }
  return { calls, client }
}

async function waitFor(predicate, timeout = 3000) {
  const started = Date.now()
  while (!predicate()) {
    if (Date.now() - started > timeout) throw new Error("Timed out waiting for sync state")
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
}

async function consumeUpload(_url, init) {
  for await (const chunk of init.body) assert.ok(chunk.length >= 0)
  return new Response(null, { status: 200 })
}

test("initial scan copies and verifies a supported file without changing the original", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-desktop-"))
  const file = join(root, "capture.dng")
  const statePath = join(root, ".state", "sync.json")
  await writeFile(file, "camera-original")
  const { calls, client } = mockClient()
  const engine = new ArchiveSyncEngine({ agentVersion: "2.4.6", client, fetchImpl: consumeUpload, settings: settings(root), statePath, watcherFactory })
  try {
    await engine.start()
    await waitFor(() => calls.complete.length === 1 && engine.getSnapshot().stats.uploaded === 1)
    assert.equal(calls.heartbeat[0].agentVersion, "2.4.6")
    assert.equal(calls.prepare[0].fileName, "capture.dng")
    assert.equal(calls.prepare[0].relativePath, "Studio RAW/capture.dng")
    assert.equal(calls.prepare[0].duplicateAction, "keep_both")
    assert.match(calls.prepare[0].checksumSha256, /^[a-f0-9]{64}$/)
    assert.equal(await readFile(file, "utf8"), "camera-original")
    assert.equal(engine.getSnapshot().stats.uploaded, 1)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("storage transfer uses the prepared media type and explicit byte length", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-desktop-headers-"))
  const file = join(root, "capture.dng")
  await writeFile(file, "camera-original")
  const { client } = mockClient({
    prepareUpload: async () => ({ assetId: "asset-1", contentType: "image/x-adobe-dng", uploadUrl: "https://storage.test/upload" }),
  })
  let headers
  let transferred = 0
  const engine = new ArchiveSyncEngine({
    client,
    fetchImpl: async (_url, init) => {
      headers = new Headers(init.headers)
      for await (const chunk of init.body) transferred += chunk.length
      return new Response(null, { status: 200 })
    },
    settings: settings(root),
    statePath: join(root, ".state", "sync.json"),
    watcherFactory,
  })
  try {
    await engine.start()
    await waitFor(() => engine.getSnapshot().stats.uploaded === 1)
    assert.equal(headers.get("content-length"), String(Buffer.byteLength("camera-original")))
    assert.equal(headers.get("content-type"), "image/x-adobe-dng")
    assert.equal(transferred, Buffer.byteLength("camera-original"))
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("restart skips unchanged files and versions a changed file", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-desktop-"))
  const file = join(root, "master.tiff")
  const statePath = join(root, ".state", "sync.json")
  await writeFile(file, "version-one")
  const first = mockClient()
  const firstEngine = new ArchiveSyncEngine({ client: first.client, fetchImpl: consumeUpload, settings: settings(root), statePath, watcherFactory })
  await firstEngine.start()
  await waitFor(() => first.calls.complete.length === 1)
  await firstEngine.stop()

  const second = mockClient()
  const secondEngine = new ArchiveSyncEngine({ client: second.client, fetchImpl: consumeUpload, settings: settings(root), statePath, watcherFactory })
  try {
    await secondEngine.start()
    await new Promise((resolve) => setTimeout(resolve, 120))
    assert.equal(second.calls.prepare.length, 0)
    await writeFile(file, "version-two-with-a-different-size")
    await secondEngine.scanNow()
    await waitFor(() => second.calls.complete.length === 1)
    assert.equal(second.calls.prepare[0].duplicateAction, "replace")
  } finally {
    await secondEngine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("paused startup queues work but does not upload until resume", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-desktop-"))
  const statePath = join(root, ".state", "sync.json")
  await writeFile(join(root, "portrait.nef"), "raw-data")
  const { calls, client } = mockClient()
  const engine = new ArchiveSyncEngine({ client, fetchImpl: consumeUpload, settings: settings(root, true), statePath, watcherFactory })
  try {
    await engine.start()
    assert.equal(calls.prepare.length, 0)
    assert.equal(engine.getSnapshot().queueCount, 1)
    await engine.setPaused(false)
    await waitFor(() => calls.complete.length === 1)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("storage retry reuses the prepared upload slot and succeeds", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-desktop-"))
  const statePath = join(root, ".state", "sync.json")
  await writeFile(join(root, "retry.arw"), "raw-data")
  const { calls, client } = mockClient()
  let attempts = 0
  const fetchImpl = async (url, init) => {
    attempts += 1
    for await (const chunk of init.body) assert.ok(chunk.length >= 0)
    if (attempts < 3) throw new Error("offline")
    return new Response(null, { status: 200 })
  }
  const engine = new ArchiveSyncEngine({ client, fetchImpl, settings: settings(root), statePath, watcherFactory })
  try {
    await engine.start()
    await waitFor(() => calls.complete.length === 1, 8000)
    assert.equal(attempts, 3)
    assert.equal(calls.prepare.length, 1)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("a file changed during transfer is queued and protected as a new version", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-changing-file-"))
  const file = join(root, "changing.cr3")
  const statePath = join(root, ".state", "sync.json")
  await writeFile(file, "version-one")
  const { calls, client } = mockClient()
  let transfers = 0
  const engine = new ArchiveSyncEngine({
    client,
    fetchImpl: async (_url, init) => {
      for await (const chunk of init.body) assert.ok(chunk.length >= 0)
      transfers += 1
      if (transfers === 1) await writeFile(file, "version-two-is-different")
      return new Response(null, { status: 200 })
    },
    settings: settings(root),
    statePath,
    watcherFactory,
  })
  try {
    await engine.start()
    await waitFor(() => calls.complete.length === 2)
    assert.equal(calls.prepare.length, 2)
    assert.equal(calls.prepare[0].duplicateAction, "keep_both")
    assert.equal(calls.prepare[1].duplicateAction, "replace")
    assert.equal(await readFile(file, "utf8"), "version-two-is-different")
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("adding a folder to a mutable settings object reconfigures folder watchers", async () => {
  const firstRoot = await mkdtemp(join(tmpdir(), "photoview-desktop-first-"))
  const secondRoot = await mkdtemp(join(tmpdir(), "photoview-desktop-second-"))
  const statePath = join(firstRoot, ".state", "sync.json")
  const watched = []
  const factory = (path) => {
    watched.push(path)
    return watcherFactory()
  }
  const mutableSettings = settings(firstRoot)
  const { client } = mockClient()
  const engine = new ArchiveSyncEngine({ client, fetchImpl: consumeUpload, settings: mutableSettings, statePath, watcherFactory: factory })
  try {
    await engine.start()
    mutableSettings.roots.push({ enabled: true, id: "root-2", label: "Second", path: secondRoot })
    await engine.updateSettings(mutableSettings)
    assert.deepEqual(watched, [firstRoot, firstRoot, secondRoot])
  } finally {
    await engine.stop()
    await rm(firstRoot, { force: true, recursive: true })
    await rm(secondRoot, { force: true, recursive: true })
  }
})

test("an older PhotoView server without heartbeat support still starts folder sync", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-backward-compatible-"))
  const { client } = mockClient({
    heartbeat: async () => {
      const error = new Error("Not found")
      error.status = 404
      throw error
    },
  })
  const engine = new ArchiveSyncEngine({ client, fetchImpl: consumeUpload, settings: settings(root), statePath: join(root, ".state", "sync.json"), watcherFactory })
  try {
    await engine.start()
    assert.equal(engine.getSnapshot().running, true)
    assert.equal(engine.heartbeatSupported, false)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("recovery restores into the original folder without duplicating the filename as a directory", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-restore-"))
  const restored = Buffer.from("restored-bytes")
  const checksumSha256 = createHash("sha256").update(restored).digest("hex")
  const { calls, client } = mockClient({
    download: async () => new Response(restored, { headers: { "Content-Length": String(restored.length) } }),
    getRestoreJob: async () => ({
      job: {
        conflictPolicy: "KEEP_BOTH",
        destination: "ORIGINAL_LOCATION",
        id: "restore-1",
        items: [{ asset: { checksumSha256, fileName: "capture.dng", id: "asset-1", relativePath: "Studio RAW/2026/capture.dng", sizeBytes: restored.length }, status: "PENDING" }],
      },
    }),
    listRestoreJobs: async () => ({ jobs: [{ id: "restore-1" }] }),
  })
  const engine = new ArchiveSyncEngine({ client, fetchImpl: consumeUpload, settings: settings(root), statePath: join(root, ".state", "sync.json"), watcherFactory })
  engine.running = true
  try {
    await engine.processRestoreJobs()
    assert.equal((await readFile(join(root, "2026", "capture.dng"))).toString("utf8"), "restored-bytes")
    await assert.rejects(() => readFile(join(root, "2026", "capture.dng", "capture.dng")))
    assert.equal(calls.reports.at(-1).items[0].status, "COMPLETED")
  } finally {
    engine.running = false
    await rm(root, { force: true, recursive: true })
  }
})

for (const failure of ["network", "checksum", "truncated"]) {
  test(`overwrite recovery preserves existing bytes after ${failure} failure`, async () => {
    const root = await mkdtemp(join(tmpdir(), "photoview-restore-safety-"))
    const destination = join(root, "master.tiff")
    await writeFile(destination, "original-local-master")
    const expected = Buffer.from("verified-archive-copy")
    const { client } = mockClient({ download: async () => {
      assert.equal(await readFile(destination, "utf8"), "original-local-master")
      if (failure === "network") throw new Error("Connection interrupted")
      return new Response(failure === "checksum" ? Buffer.alloc(expected.length) : expected.subarray(0, 3))
    } })
    const engine = new ArchiveSyncEngine({ client, settings: settings(root, true), statePath: join(root, "state.json"), watcherFactory })
    try {
      const result = await engine.restoreItem({ destination: "NEW_LOCATION", destinationPath: root, conflictPolicy: "OVERWRITE" }, {
        asset: { id: "asset", fileName: "master.tiff", relativePath: "", sizeBytes: expected.length, checksumSha256: createHash("sha256").update(expected).digest("hex") },
      })
      assert.equal(result.status, "FAILED")
      assert.equal(await readFile(destination, "utf8"), "original-local-master")
    } finally { await rm(root, { recursive: true, force: true }) }
  })
}

for (const policy of ["OVERWRITE", "KEEP_BOTH", "SKIP_EXISTING"]) {
  test(`recovery respects ${policy} with an existing destination`, async () => {
    const root = await mkdtemp(join(tmpdir(), "photoview-restore-policy-"))
    const destination = join(root, "master.tiff")
    await writeFile(destination, "original-local-master")
    const expected = Buffer.from("verified-archive-copy")
    let downloads = 0
    const { client } = mockClient({ download: async () => {
      downloads++
      assert.equal(await readFile(destination, "utf8"), "original-local-master")
      return new Response(expected)
    } })
    const engine = new ArchiveSyncEngine({ client, settings: settings(root, true), statePath: join(root, "state.json"), watcherFactory })
    try {
      const result = await engine.restoreItem({ destination: "NEW_LOCATION", destinationPath: root, conflictPolicy: policy }, {
        asset: { id: "asset", fileName: "master.tiff", relativePath: "", sizeBytes: expected.length, checksumSha256: createHash("sha256").update(expected).digest("hex") },
      })
      assert.equal(result.status, "COMPLETED")
      assert.equal(downloads, policy === "SKIP_EXISTING" ? 0 : 1)
      assert.equal(await readFile(destination, "utf8"), policy === "OVERWRITE" ? expected.toString() : "original-local-master")
      if (policy === "KEEP_BOTH") assert.deepEqual(await readFile(join(root, "master (PhotoView recovery 1).tiff")), expected)
    } finally { await rm(root, { recursive: true, force: true }) }
  })
}

for (const policy of ["KEEP_BOTH", "SKIP_EXISTING"]) {
  test(`${policy} never replaces a destination created during download`, async () => {
    const root = await mkdtemp(join(tmpdir(), "photoview-restore-race-"))
    const destination = join(root, "master.tiff")
    const expected = Buffer.from("archived-copy")
    const { client } = mockClient({ download: async () => {
      await writeFile(destination, "new-local-file")
      return new Response(expected)
    } })
    const engine = new ArchiveSyncEngine({ client, settings: settings(root, true), statePath: join(root, "state.json"), watcherFactory })
    try {
      const result = await engine.restoreItem({ destination: "NEW_LOCATION", destinationPath: root, conflictPolicy: policy }, {
        asset: { id: "asset", fileName: "master.tiff", relativePath: "", sizeBytes: expected.length, checksumSha256: createHash("sha256").update(expected).digest("hex") },
      })
      assert.equal(result.status, "COMPLETED")
      assert.equal(await readFile(destination, "utf8"), "new-local-file")
      if (policy === "KEEP_BOTH") assert.deepEqual(await readFile(join(root, "master (PhotoView recovery 1).tiff")), expected)
    } finally { await rm(root, { recursive: true, force: true }) }
  })
}
