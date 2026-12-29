import { createHash, randomUUID } from "node:crypto"
import { constants, createReadStream, createWriteStream } from "node:fs"
import { copyFile, lstat, mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises"
import { EventEmitter } from "node:events"
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path"
import { Readable } from "node:stream"
import { pipeline } from "node:stream/promises"

import { Crc64NvmeJs } from "@aws-sdk/checksums/crc"
import chokidar from "chokidar"

import { contentTypeFor, isSupportedFile, MAX_FILE_BYTES, shouldExcludeName } from "./archive-policy.mjs"

const SETTLED_RESTORE_STATES = new Set(["COMPLETED", "FAILED", "CANCELED"])
const RESTORE_POLL_MS = 60_000

function sleep(milliseconds) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, milliseconds))
}

function normalizedRelative(root, absolute) {
  return relative(root, absolute).split(sep).join("/")
}

function archivePath(root, relativePath) {
  const safeLabel = root.label.trim().replace(/[\\/]+/g, "-") || "Archive"
  return `${safeLabel}/${relativePath}`
}

function stateKey(rootId, relativePath) {
  return `${rootId}:${relativePath}`
}

async function atomicJson(path, value) {
  await mkdir(dirname(path), { recursive: true })
  const temporary = `${path}.${randomUUID()}.tmp`
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 })
  await rename(temporary, path)
}

async function loadState(path) {
  try {
    const value = JSON.parse(await readFile(path, "utf8"))
    return value && typeof value === "object" && value.files ? value : { files: {} }
  } catch {
    return { files: {} }
  }
}

async function checksums(path, onProgress) {
  const info = await stat(path)
  const sha256 = createHash("sha256")
  const crc64Nvme = new Crc64NvmeJs()
  let read = 0
  for await (const chunk of createReadStream(path, { highWaterMark: 8 * 1024 * 1024 })) {
    sha256.update(chunk)
    crc64Nvme.update(chunk)
    read += chunk.length
    onProgress?.(Math.round((read / Math.max(1, info.size)) * 100))
  }
  return {
    checksumCrc64NvmeBase64: Buffer.from(await crc64Nvme.digest()).toString("base64"),
    checksumSha256: sha256.digest("hex"),
  }
}

async function sha256File(path) {
  const hash = createHash("sha256")
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  return hash.digest("hex")
}

async function keepBothPath(path) {
  try {
    await lstat(path)
  } catch {
    return path
  }
  const extension = extname(path)
  const stem = path.slice(0, path.length - extension.length)
  for (let number = 1; number < 10_000; number += 1) {
    const candidate = `${stem} (PhotoView recovery ${number})${extension}`
    try {
      await lstat(candidate)
    } catch {
      return candidate
    }
  }
  throw new Error("PhotoView could not choose a non-destructive recovery name.")
}

function safeDestination(root, relativePath, fileName) {
  const candidate = resolve(root, relativePath || "", fileName)
  const prefix = root.endsWith(sep) ? root : `${root}${sep}`
  if (candidate !== root && !candidate.startsWith(prefix)) throw new Error("A recovery manifest attempted to leave the selected destination.")
  return candidate
}

function rootForArchivePath(roots, relativePath) {
  if (!relativePath) return null
  return roots.find((root) => relativePath === root.label || relativePath.startsWith(`${root.label}/`)) || null
}

function localRelativePath(root, archivedRelativePath) {
  if (!archivedRelativePath) return ""
  return archivedRelativePath.startsWith(`${root.label}/`) ? archivedRelativePath.slice(root.label.length + 1) : archivedRelativePath
}

function localRelativeDirectory(archivedRelativePath) {
  const segments = String(archivedRelativePath || "").split("/").filter(Boolean)
  return segments.slice(0, -1).join(sep)
}

export class ArchiveSyncEngine extends EventEmitter {
  constructor({ agentVersion = "0.1.0", alreadyValidated = false, client, fetchImpl = globalThis.fetch, logger = console, settings, statePath, watcherFactory = chokidar.watch }) {
    super()
    this.agentVersion = agentVersion
    this.alreadyValidated = alreadyValidated
    this.client = client
    this.fetch = fetchImpl
    this.logger = logger
    this.settings = settings
    this.rootsSignature = JSON.stringify(settings.roots)
    this.statePath = statePath
    this.watcherFactory = watcherFactory
    this.state = { files: {} }
    this.queue = []
    this.queued = new Set()
    this.skippedFingerprints = new Map()
    this.watchers = []
    this.running = false
    this.processing = false
    this.restoring = false
    this.scanTimer = null
    this.restoreTimer = null
    this.current = null
    this.stats = { failed: 0, skipped: 0, uploaded: 0, uploadedBytes: 0 }
    this.lastScanAt = null
    this.lastSuccessfulAt = null
    this.heartbeatSupported = true
  }

  getSnapshot() {
    return {
      connected: Boolean(this.client),
      current: this.current,
      lastScanAt: this.lastScanAt,
      lastSuccessfulAt: this.lastSuccessfulAt,
      paused: Boolean(this.settings.paused),
      queueCount: this.queue.length,
      roots: this.settings.roots,
      running: this.running,
      scanning: this.scanning || false,
      stats: this.stats,
    }
  }

  publish() {
    this.emit("snapshot", this.getSnapshot())
  }

  activity(level, message, details = {}) {
    const entry = { details, id: randomUUID(), level, message, timestamp: new Date().toISOString() }
    this.emit("activity", entry)
    const method = level === "error" ? "error" : level === "warning" ? "warn" : "log"
    this.logger?.[method]?.(`[PhotoView Archive] ${message}`)
  }

  async start() {
    if (this.running) return
    this.running = true
    this.state = await loadState(this.statePath)
    if (!this.alreadyValidated) await this.client.validate()
    await this.heartbeat()
    await this.configureWatchers()
    this.publish()
    await this.scanNow()
    this.schedule()
  }

  async stop() {
    this.running = false
    clearTimeout(this.scanTimer)
    clearTimeout(this.restoreTimer)
    await Promise.all(this.watchers.map((watcher) => watcher.close().catch(() => undefined)))
    this.watchers = []
    await atomicJson(this.statePath, this.state)
    this.publish()
  }

  async updateSettings(settings) {
    const nextRootsSignature = JSON.stringify(settings.roots)
    const rootsChanged = this.rootsSignature !== nextRootsSignature
    this.settings = settings
    this.rootsSignature = nextRootsSignature
    if (rootsChanged && this.running) await this.configureWatchers()
    this.publish()
    if (!settings.paused) void this.processQueue()
  }

  async setPaused(paused) {
    this.settings.paused = paused
    this.activity("info", paused ? "Sync will pause after the current file." : "Sync resumed.")
    this.publish()
    if (!paused) void this.processQueue()
  }

  schedule() {
    clearTimeout(this.scanTimer)
    clearTimeout(this.restoreTimer)
    if (!this.running) return
    this.scanTimer = setTimeout(() => void this.scanNow().finally(() => this.schedule()), Math.max(30, this.settings.scanIntervalSeconds || 300) * 1000)
    this.scheduleRestoreCheck()
  }

  scheduleRestoreCheck() {
    clearTimeout(this.restoreTimer)
    if (!this.running) return
    this.restoreTimer = setTimeout(() => {
      void this.processRestoreJobs()
        .catch((error) => this.activity("error", `Recovery check failed: ${error.message}`))
        .finally(() => this.scheduleRestoreCheck())
    }, RESTORE_POLL_MS)
  }

  async heartbeat({ successful = false } = {}) {
    if (!this.heartbeatSupported) return
    const roots = this.settings.roots.filter((root) => root.enabled !== false)
    try {
      await this.client.heartbeat({
        agentVersion: this.agentVersion,
        platform: process.platform,
        rootCount: roots.length,
        rootPath: roots.length === 1 ? roots[0].path : null,
        successfulAt: successful ? new Date().toISOString() : null,
      })
    } catch (error) {
      if (error?.status !== 404) throw error
      this.heartbeatSupported = false
      this.activity("warning", "Folder sync is connected; desktop status reporting will begin after PhotoView's next web update.")
    }
  }

  async configureWatchers() {
    await Promise.all(this.watchers.map((watcher) => watcher.close().catch(() => undefined)))
    this.watchers = []
    for (const root of this.settings.roots.filter((item) => item.enabled !== false)) {
      const watcher = this.watcherFactory(root.path, {
        awaitWriteFinish: { pollInterval: 1000, stabilityThreshold: 3000 },
        ignored: (path) => normalizedRelative(root.path, path).split("/").some((segment) => shouldExcludeName(segment, this.settings.excludedNames)),
        ignoreInitial: false,
        persistent: true,
      })
      watcher.on("add", (path) => void this.queuePath(root, path))
      watcher.on("change", (path) => void this.queuePath(root, path))
      watcher.on("error", (error) => this.activity("error", `${root.label}: folder watcher failed.`, { error: String(error) }))
      this.watchers.push(watcher)
    }
  }

  async scanNow() {
    if (!this.running || this.scanning) return
    this.scanning = true
    this.publish()
    let checked = 0
    try {
      for (const root of this.settings.roots.filter((item) => item.enabled !== false)) {
        const pending = [root.path]
        while (pending.length) {
          const current = pending.pop()
          let entries
          try {
            entries = await readdir(current, { withFileTypes: true })
          } catch (error) {
            this.activity("error", `${root.label}: PhotoView cannot read ${current}.`, { error: String(error) })
            continue
          }
          for (const entry of entries) {
            if (shouldExcludeName(entry.name, this.settings.excludedNames) || entry.isSymbolicLink()) continue
            const absolute = join(current, entry.name)
            if (entry.isDirectory()) pending.push(absolute)
            else if (entry.isFile()) {
              checked += 1
              await this.queuePath(root, absolute)
            }
          }
        }
      }
      this.lastScanAt = new Date().toISOString()
      this.activity("info", `Folder scan checked ${checked.toLocaleString()} files; ${this.queue.length.toLocaleString()} need attention.`)
      await this.heartbeat()
    } finally {
      this.scanning = false
      this.publish()
    }
    void this.processQueue()
    void this.processRestoreJobs().catch((error) => this.activity("error", `Recovery check failed: ${error.message}`))
  }

  async queuePath(root, absolute) {
    if (!isSupportedFile(absolute, this.settings.excludedExtensions)) return
    let info
    try {
      info = await stat(absolute)
    } catch {
      return
    }
    if (!info.isFile() || info.size <= 0) return
    const relativePath = normalizedRelative(root.path, absolute)
    const key = stateKey(root.id, relativePath)
    if (info.size > MAX_FILE_BYTES) {
      const fingerprint = `${info.size}:${Math.round(info.mtimeMs)}`
      if (this.skippedFingerprints.get(key) !== fingerprint) {
        this.skippedFingerprints.set(key, fingerprint)
        this.stats.skipped += 1
        this.activity("warning", `${basename(absolute)} was skipped because it exceeds the 5 GB desktop limit.`)
        this.publish()
      }
      return
    }
    this.skippedFingerprints.delete(key)
    const previous = this.state.files[key]
    if (previous?.size === info.size && Math.round(previous.mtimeMs) === Math.round(info.mtimeMs)) return
    if (this.queued.has(key) || this.current?.key === key) return
    this.queue.push({ absolute, info, key, relativePath, root })
    this.queued.add(key)
    this.publish()
    void this.processQueue()
  }

  async processQueue() {
    if (this.processing || !this.running || this.settings.paused) return
    this.processing = true
    try {
      while (this.queue.length && this.running && !this.settings.paused) {
        const file = this.queue.shift()
        this.queued.delete(file.key)
        try {
          await this.uploadFile(file)
        } catch (error) {
          this.stats.failed += 1
          this.activity("error", `${file.relativePath} failed: ${error.message}`)
        } finally {
          this.current = null
          this.publish()
        }
      }
    } finally {
      this.processing = false
      this.publish()
    }
  }

  async uploadFile(file) {
    const previous = this.state.files[file.key]
    this.current = { fileName: file.relativePath, phase: "checksumming", percent: 0, rootLabel: file.root.label }
    this.publish()
    const checksum = await checksums(file.absolute, (percent) => {
      this.current = { ...this.current, percent }
      this.publish()
    })
    if (previous?.checksumSha256 === checksum.checksumSha256) {
      this.state.files[file.key] = { ...previous, checksumSha256: checksum.checksumSha256, mtimeMs: file.info.mtimeMs, size: file.info.size }
      await atomicJson(this.statePath, this.state)
      return
    }

    const slot = await this.client.prepareUpload({
      ...checksum,
      duplicateAction: previous ? "replace" : "keep_both",
      fileName: basename(file.absolute),
      fileSize: file.info.size,
      fileType: contentTypeFor(file.absolute),
      relativePath: archivePath(file.root, file.relativePath),
      sourceModifiedAt: Math.trunc(file.info.mtimeMs),
    })
    if (!slot.skipped) {
      await this.uploadToSlot(slot.uploadUrl, file, slot.contentType)
      await this.client.completeUpload({ assetId: slot.assetId, ...(slot.replaceAssetId ? { replaceAssetId: slot.replaceAssetId } : {}) })
    }
    this.state.files[file.key] = {
      assetId: slot.assetId || slot.existingAssetId || previous?.assetId || null,
      checksumSha256: checksum.checksumSha256,
      mtimeMs: file.info.mtimeMs,
      size: file.info.size,
    }
    await atomicJson(this.statePath, this.state)
    this.stats.uploaded += slot.skipped ? 0 : 1
    this.stats.uploadedBytes += slot.skipped ? 0 : file.info.size
    this.lastSuccessfulAt = new Date().toISOString()
    this.activity("success", slot.skipped ? `${file.relativePath} already exists in Archive.` : `${file.relativePath} uploaded and verified.`)

    const latest = await stat(file.absolute).catch(() => null)
    if (latest && (latest.size !== file.info.size || Math.round(latest.mtimeMs) !== Math.round(file.info.mtimeMs))) await this.queuePath(file.root, file.absolute)
  }

  async uploadToSlot(uploadUrl, file, preparedContentType) {
    let lastError
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      try {
        let uploaded = 0
        const total = file.info.size
        const source = createReadStream(file.absolute, { highWaterMark: 8 * 1024 * 1024 })
        const body = Readable.from((async function* () {
          for await (const chunk of source) {
            uploaded += chunk.length
            yield chunk
          }
        })())
        const progress = setInterval(() => {
          this.current = { ...this.current, phase: "uploading", percent: Math.min(100, Math.round((uploaded / Math.max(1, total)) * 100)) }
          this.publish()
        }, 250)
        let response
        try {
          response = await this.fetch(uploadUrl, {
            body,
            duplex: "half",
            headers: {
              "Content-Length": String(total),
              "Content-Type": preparedContentType || contentTypeFor(file.absolute),
            },
            method: "PUT",
          })
        } finally {
          clearInterval(progress)
        }
        if (!response.ok) throw new Error(`storage transfer returned HTTP ${response.status}`)
        this.current = { ...this.current, phase: "verifying", percent: 100 }
        this.publish()
        return
      } catch (error) {
        lastError = error
        if (attempt < 4) {
          this.activity("warning", `${file.relativePath} lost its connection; retry ${attempt} of 3 will start automatically.`)
          await sleep(1000 * 2 ** (attempt - 1))
        }
      }
    }
    throw lastError
  }

  async processRestoreJobs() {
    if (!this.running || this.settings.paused || this.restoring) return
    this.restoring = true
    try {
      const { jobs = [] } = await this.client.listRestoreJobs()
      for (const summary of jobs) {
        const { job } = await this.client.getRestoreJob(summary.id)
        for (const item of job.items.filter((entry) => !SETTLED_RESTORE_STATES.has(entry.status))) {
          await this.client.reportRestore(job.id, [{ assetId: item.asset.id, status: "IN_PROGRESS" }])
          const result = await this.restoreItem(job, item)
          await this.client.reportRestore(job.id, [result])
        }
      }
    } finally {
      this.restoring = false
    }
  }

  async restoreItem(job, item) {
    const sourceRoot = rootForArchivePath(this.settings.roots, item.asset.relativePath)
    const baseRoot = job.destination === "ORIGINAL_LOCATION"
      ? sourceRoot?.path
      : job.destinationPath
    if (!baseRoot) return { assetId: item.asset.id, lastError: "Choose an available local recovery destination.", status: "FAILED" }
    const archivedRelativePath = sourceRoot ? localRelativePath(sourceRoot, item.asset.relativePath) : item.asset.relativePath || ""
    const relativeDirectory = localRelativeDirectory(archivedRelativePath)
    let destination = safeDestination(resolve(baseRoot), relativeDirectory, item.asset.fileName)
    let temporary = `${destination}.${randomUUID()}.photoview-partial`
    try {
      await mkdir(dirname(destination), { recursive: true })
      try {
        await lstat(destination)
        if (job.conflictPolicy === "SKIP_EXISTING") return { assetId: item.asset.id, status: "COMPLETED" }
        if (job.conflictPolicy === "KEEP_BOTH") destination = await keepBothPath(destination)
      } catch (error) {
        if (error.code !== "ENOENT") throw error
      }
      temporary = `${destination}.${randomUUID()}.photoview-partial`
      this.current = { fileName: item.asset.fileName, phase: "restoring", percent: 0, rootLabel: "Recovery" }
      this.publish()
      const response = await this.client.download(item.asset.id)
      const total = Number(response.headers.get("content-length") || item.asset.sizeBytes || 0)
      let written = 0
      const reader = Readable.fromWeb(response.body)
      reader.on("data", (chunk) => {
        written += chunk.length
        this.current = { ...this.current, percent: total ? Math.round((written / total) * 100) : 0 }
        this.publish()
      })
      await pipeline(reader, createWriteStream(temporary, { flags: "wx", mode: 0o600 }))
      const info = await stat(temporary)
      const checksum = await sha256File(temporary)
      if (info.size !== item.asset.sizeBytes || checksum !== item.asset.checksumSha256) throw new Error("Downloaded bytes failed the recovery checksum.")
      if (job.conflictPolicy === "OVERWRITE") {
        // Replace only after verification. Never unlink the original first:
        // a failed transfer or rename must leave existing local bytes intact.
        await rename(temporary, destination)
      } else {
        // Exclusive publication also supports removable drives without hard links.
        // Never replace files created during download.
        while (true) {
          try {
            await copyFile(temporary, destination, constants.COPYFILE_EXCL)
            break
          } catch (error) {
            if (error.code !== "EEXIST") throw error
            if (job.conflictPolicy === "SKIP_EXISTING") {
              await unlink(temporary)
              return { assetId: item.asset.id, status: "COMPLETED" }
            }
            if (job.conflictPolicy !== "KEEP_BOTH") throw error
            destination = await keepBothPath(destination)
          }
        }
        await unlink(temporary)
      }
      this.activity("success", `${item.asset.fileName} restored to ${destination}.`)
      return { assetId: item.asset.id, status: "COMPLETED" }
    } catch (error) {
      await unlink(temporary).catch(() => undefined)
      this.activity("error", `${item.asset.fileName} recovery failed: ${error.message}`)
      return { assetId: item.asset.id, lastError: error.message, status: "FAILED" }
    } finally {
      this.current = null
      this.publish()
    }
  }
}

export function createRoot(path, label = basename(path)) {
  return { enabled: true, id: randomUUID(), label: label || "Photo Archive", path: resolve(path) }
}
