import assert from "node:assert/strict"
import { EventEmitter } from "node:events"
import { mkdtemp, open, readFile, rm, stat, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

import { MAX_FILE_BYTES } from "../../src/archive-policy.mjs"
import { ArchiveSyncEngine } from "../../src/sync-engine.mjs"

function settings(root, paused = false) {
  return {
    excludedExtensions: [],
    excludedNames: [],
    paused,
    roots: [{ enabled: true, id: "stress-root", label: "Stress Archive", path: root }],
    scanIntervalSeconds: 86_400,
  }
}

function watcherFactory() {
  const watcher = new EventEmitter()
  watcher.close = async () => undefined
  return watcher
}

function mockClient() {
  const calls = { complete: [], prepare: [] }
  return {
    calls,
    client: {
      completeUpload: async (input) => { calls.complete.push(input); return { ok: true } },
      getRestoreJob: async () => ({ job: { items: [] } }),
      heartbeat: async () => ({ source: { status: "ACTIVE" } }),
      listRestoreJobs: async () => ({ jobs: [] }),
      prepareUpload: async (input) => {
        calls.prepare.push(input)
        return { assetId: `asset-${calls.prepare.length}`, uploadUrl: "https://storage.test/upload" }
      },
      reportRestore: async () => ({ ok: true }),
      validate: async () => ({ access: {}, summary: {} }),
    },
  }
}

async function sparseFile(path, bytes) {
  const handle = await open(path, "w")
  try {
    await handle.truncate(bytes)
  } finally {
    await handle.close()
  }
}

async function waitFor(predicate, timeout = 300_000) {
  const started = Date.now()
  while (!predicate()) {
    if (Date.now() - started > timeout) throw new Error("Timed out waiting for the desktop stress transfer")
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
}

test("one-byte originals upload while empty and unsupported files stay local and unqueued", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-tiny-stress-"))
  const oneByte = join(root, "one-byte.dng")
  const empty = join(root, "empty.nef")
  const unsupported = join(root, "notes.txt")
  await writeFile(oneByte, Buffer.from([7]))
  await writeFile(empty, Buffer.alloc(0))
  await writeFile(unsupported, "not archival media")
  const { calls, client } = mockClient()
  let transferred = 0
  const engine = new ArchiveSyncEngine({
    client,
    fetchImpl: async (_url, init) => {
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
    assert.equal(transferred, 1)
    assert.deepEqual(calls.prepare.map((call) => call.fileName), ["one-byte.dng"])
    assert.deepEqual(await readFile(oneByte), Buffer.from([7]))
    assert.equal((await stat(empty)).size, 0)
    assert.equal(await readFile(unsupported, "utf8"), "not archival media")
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("a sparse 5 GiB maximum-size master streams through checksum and upload without buffering the file", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "photoview-large-stress-"))
  const file = join(root, "five-gib.psb")
  await sparseFile(file, MAX_FILE_BYTES)
  const { calls, client } = mockClient()
  let transferred = 0
  const baselineRss = process.memoryUsage().rss
  let peakRss = baselineRss
  const engine = new ArchiveSyncEngine({
    client,
    fetchImpl: async (_url, init) => {
      for await (const chunk of init.body) {
        transferred += chunk.length
        peakRss = Math.max(peakRss, process.memoryUsage().rss)
      }
      return new Response(null, { status: 200 })
    },
    settings: settings(root),
    statePath: join(root, ".state", "sync.json"),
    watcherFactory,
  })
  engine.on("snapshot", () => { peakRss = Math.max(peakRss, process.memoryUsage().rss) })
  try {
    await engine.start()
    await waitFor(() => engine.getSnapshot().stats.uploaded === 1)
    assert.equal(calls.prepare[0].fileSize, MAX_FILE_BYTES)
    assert.equal(transferred, MAX_FILE_BYTES)
    assert.equal(engine.getSnapshot().stats.uploadedBytes, MAX_FILE_BYTES)
    assert.equal((await stat(file)).size, MAX_FILE_BYTES)
    assert.ok(peakRss - baselineRss < 512 * 1024 ** 2, `RSS grew by ${peakRss - baselineRss} bytes`)
    t.diagnostic(`5 GiB transfer peak RSS growth: ${Math.round((peakRss - baselineRss) / 1024 ** 2)} MiB`)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("one byte over 5 GiB is rejected once across repeated scans", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-boundary-stress-"))
  const overLimit = join(root, "over-limit.tiff")
  await sparseFile(overLimit, MAX_FILE_BYTES + 1)
  const { client } = mockClient()
  const engine = new ArchiveSyncEngine({
    client,
    fetchImpl: async () => { throw new Error("Paused boundary test must not transfer") },
    settings: settings(root, true),
    statePath: join(root, ".state", "sync.json"),
    watcherFactory,
  })
  try {
    await engine.start()
    assert.equal(engine.queue.some((item) => item.relativePath === "over-limit.tiff"), false)
    assert.equal(engine.getSnapshot().stats.skipped, 1)
    await engine.scanNow()
    assert.equal(engine.getSnapshot().stats.skipped, 1)
    await sparseFile(overLimit, 1)
    await engine.scanNow()
    assert.equal(engine.queue.some((item) => item.relativePath === "over-limit.tiff"), true)
    assert.equal(engine.getSnapshot().queueCount, 1)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})

test("a 3,000-file folder produces one durable queue entry per supported file", async () => {
  const root = await mkdtemp(join(tmpdir(), "photoview-many-files-stress-"))
  for (let batch = 0; batch < 30; batch += 1) {
    await Promise.all(Array.from({ length: 100 }, (_, index) => writeFile(join(root, `sidecar-${batch * 100 + index}.xmp`), "x")))
  }
  const { client } = mockClient()
  const engine = new ArchiveSyncEngine({
    client,
    fetchImpl: async () => { throw new Error("Paused high-count test must not transfer") },
    settings: settings(root, true),
    statePath: join(root, ".state", "sync.json"),
    watcherFactory,
  })
  try {
    await engine.start()
    assert.equal(engine.getSnapshot().queueCount, 3000)
    assert.equal(new Set(engine.queue.map((item) => item.key)).size, 3000)
    await engine.scanNow()
    assert.equal(engine.getSnapshot().queueCount, 3000)
    assert.equal(new Set(engine.queue.map((item) => item.key)).size, 3000)
  } finally {
    await engine.stop()
    await rm(root, { force: true, recursive: true })
  }
})
