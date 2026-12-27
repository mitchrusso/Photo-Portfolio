#!/usr/bin/env node

import { createHash } from "node:crypto"
import { Crc64NvmeJs } from "@aws-sdk/checksums/crc"
import { createReadStream, createWriteStream } from "node:fs"
import { lstat, mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path"
import { pipeline } from "node:stream/promises"

const SUPPORTED = new Set("3fr arw avif bmp cof comask cop cos cot cr2 cr3 crw dcr dng dop erf fff heic heif icc icm iiq jpeg jpg jxl kdc mef mfw mos mrw nef nrw on1 orf pef png pp3 psb psd ptx raf raw rw2 rwl sr2 srw tif tiff webp x3f xmp".split(" "))
const DEFAULT_API = "https://photoview.io"
const DEFAULT_INTERVAL_MS = 5 * 60 * 1000
const MAX_FILE_BYTES = 5 * 1024 ** 3

function usage() {
  console.log(`PhotoView Archive reference agent

Usage:
  node scripts/photoview-archive-agent.mjs scan --root /path/to/folder
  node scripts/photoview-archive-agent.mjs watch --root /path/to/folder
  node scripts/photoview-archive-agent.mjs restore --root /path/to/folder

Required environment:
  PHOTOVIEW_ARCHIVE_TOKEN   One-time paired-device token from PhotoView Archive

Optional environment:
  PHOTOVIEW_ARCHIVE_API     Defaults to https://photoview.io
  PHOTOVIEW_ARCHIVE_STATE   Agent state file path
  PHOTOVIEW_ARCHIVE_INTERVAL_SECONDS  Watch/poll interval, minimum 30 seconds

The agent reads source files and uploads new or changed supported files. It never
deletes cloud files when a local file disappears. Recovery defaults to keep-both.`)
}

function arg(name) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : null
}

function sourceIdFromToken(token) {
  const match = /^pva_([^\.]+)\./.exec(token)
  return match?.[1] ?? "device"
}

function configuration() {
  const command = process.argv[2]
  const token = process.env.PHOTOVIEW_ARCHIVE_TOKEN?.trim()
  const root = resolve(arg("--root") || process.env.PHOTOVIEW_ARCHIVE_ROOT || "")
  if (!new Set(["scan", "watch", "restore"]).has(command) || !token || !root || root === resolve("")) {
    usage()
    process.exitCode = 2
    return null
  }
  const intervalSeconds = Math.max(30, Number(process.env.PHOTOVIEW_ARCHIVE_INTERVAL_SECONDS || DEFAULT_INTERVAL_MS / 1000))
  const statePath = resolve(process.env.PHOTOVIEW_ARCHIVE_STATE || join(homedir(), ".photoview-archive", `${sourceIdFromToken(token)}.json`))
  return { api: (process.env.PHOTOVIEW_ARCHIVE_API || DEFAULT_API).replace(/\/$/, ""), command, intervalMs: intervalSeconds * 1000, root, statePath, token }
}

async function loadState(path) {
  try {
    const parsed = JSON.parse(await readFile(path, "utf8"))
    return parsed && typeof parsed === "object" && parsed.files ? parsed : { files: {} }
  } catch {
    return { files: {} }
  }
}

async function saveState(path, state) {
  await mkdir(dirname(path), { recursive: true })
  const temporary = `${path}.tmp`
  await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 })
  await rename(temporary, path)
}

async function walk(root) {
  const files = []
  const pending = [root]
  while (pending.length) {
    const current = pending.pop()
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const absolute = join(current, entry.name)
      if (entry.isSymbolicLink()) continue
      if (entry.isDirectory()) {
        pending.push(absolute)
        continue
      }
      if (!entry.isFile()) continue
      const extension = extname(entry.name).slice(1).toLowerCase()
      if (!SUPPORTED.has(extension)) continue
      const info = await stat(absolute)
      if (info.size <= 0 || info.size > MAX_FILE_BYTES) continue
      files.push({ absolute, info, relativePath: relative(root, absolute).split(sep).join("/") })
    }
  }
  return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath))
}

async function archiveChecksums(path) {
  const sha256 = createHash("sha256")
  const crc64Nvme = new Crc64NvmeJs()
  for await (const chunk of createReadStream(path)) {
    sha256.update(chunk)
    crc64Nvme.update(chunk)
  }
  return { checksumCrc64NvmeBase64: Buffer.from(await crc64Nvme.digest()).toString("base64"), checksumSha256: sha256.digest("hex") }
}

async function api(config, pathname, init = {}) {
  const response = await fetch(`${config.api}${pathname}`, { ...init, headers: { Authorization: `Bearer ${config.token}`, ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers } })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new Error(payload.error || `PhotoView returned HTTP ${response.status}.`)
  }
  return response
}

async function uploadFile(config, file, state) {
  const previous = state.files[file.relativePath]
  if (previous?.size === file.info.size && Math.round(previous.mtimeMs) === Math.round(file.info.mtimeMs)) return false
  const { checksumCrc64NvmeBase64, checksumSha256 } = await archiveChecksums(file.absolute)
  if (previous?.checksumSha256 === checksumSha256) {
    state.files[file.relativePath] = { checksumSha256, mtimeMs: file.info.mtimeMs, size: file.info.size }
    return false
  }
  const response = await api(config, "/api/archive/assets", { body: JSON.stringify({ checksumCrc64NvmeBase64, checksumSha256, duplicateAction: previous ? "replace" : "keep_both", fileName: basename(file.absolute), fileSize: file.info.size, relativePath: file.relativePath, sourceModifiedAt: Math.trunc(file.info.mtimeMs) }), method: "POST" })
  const slot = await response.json()
  if (!slot.skipped) {
    const upload = await fetch(slot.uploadUrl, { body: createReadStream(file.absolute), duplex: "half", headers: { "Content-Type": slot.contentType }, method: "PUT" })
    if (!upload.ok) throw new Error(`${file.relativePath} failed during storage transfer (HTTP ${upload.status}).`)
    await api(config, "/api/archive/assets", { body: JSON.stringify({ assetId: slot.assetId, replaceAssetId: slot.replaceAssetId }), method: "PUT" })
  }
  state.files[file.relativePath] = { assetId: slot.assetId || slot.existingAssetId || previous?.assetId || null, checksumSha256, mtimeMs: file.info.mtimeMs, size: file.info.size }
  return true
}

async function scan(config) {
  const state = await loadState(config.statePath)
  const files = await walk(config.root)
  let uploaded = 0
  for (const [index, file] of files.entries()) {
    try {
      if (await uploadFile(config, file, state)) uploaded += 1
      await saveState(config.statePath, state)
      console.log(`[${index + 1}/${files.length}] ${file.relativePath}`)
    } catch (error) {
      console.error(`[failed] ${file.relativePath}: ${error instanceof Error ? error.message : error}`)
    }
  }
  console.log(`Scan complete: ${files.length} supported files checked, ${uploaded} uploaded or versioned. Local deletions were not propagated.`)
}

function safeDestination(root, relativePath, fileName) {
  const candidate = resolve(root, relativePath || "", fileName)
  const prefix = root.endsWith(sep) ? root : `${root}${sep}`
  if (candidate !== root && !candidate.startsWith(prefix)) throw new Error("Recovery manifest attempted to leave the selected destination.")
  return candidate
}

async function keepBothPath(path) {
  try {
    await lstat(path)
  } catch {
    return path
  }
  const extension = extname(path)
  const stem = path.slice(0, path.length - extension.length)
  for (let number = 1; number < 10000; number += 1) {
    const candidate = `${stem} (PhotoView recovery ${number})${extension}`
    try { await lstat(candidate) } catch { return candidate }
  }
  throw new Error("PhotoView could not choose a non-destructive recovery name.")
}

async function restoreItem(config, job, item) {
  const root = job.destinationPath && isAbsolute(job.destinationPath) ? resolve(job.destinationPath) : config.root
  let destination = safeDestination(root, item.asset.relativePath, item.asset.fileName)
  await mkdir(dirname(destination), { recursive: true })
  try {
    await lstat(destination)
    if (job.conflictPolicy === "SKIP_EXISTING") return { assetId: item.asset.id, status: "COMPLETED" }
    if (job.conflictPolicy === "KEEP_BOTH") destination = await keepBothPath(destination)
  } catch {}
  const temporary = `${destination}.photoview-partial`
  try {
    const response = await api(config, `/api/archive/assets/${item.asset.id}/download`)
    await pipeline(response.body, createWriteStream(temporary, { mode: 0o600 }))
    const info = await stat(temporary)
    const checksum = await sha256(temporary)
    if (info.size !== item.asset.sizeBytes || checksum !== item.asset.checksumSha256) throw new Error("Downloaded bytes failed the recovery checksum.")
    await rename(temporary, destination)
    return { assetId: item.asset.id, status: "COMPLETED" }
  } catch (error) {
    await unlink(temporary).catch(() => undefined)
    return { assetId: item.asset.id, lastError: error instanceof Error ? error.message : String(error), status: "FAILED" }
  }
}

async function restore(config) {
  const jobsResponse = await api(config, "/api/archive/restores")
  const { jobs = [] } = await jobsResponse.json()
  for (const summary of jobs) {
    const response = await api(config, `/api/archive/restores/${summary.id}`)
    const { job } = await response.json()
    const pending = job.items.filter((item) => !new Set(["COMPLETED", "FAILED", "CANCELED"]).has(item.status))
    for (const item of pending) {
      await api(config, `/api/archive/restores/${job.id}`, { body: JSON.stringify({ items: [{ assetId: item.asset.id, status: "IN_PROGRESS" }] }), method: "PUT" })
      const result = await restoreItem(config, job, item)
      await api(config, `/api/archive/restores/${job.id}`, { body: JSON.stringify({ items: [result] }), method: "PUT" })
      console.log(`[${result.status.toLowerCase()}] ${item.asset.relativePath || ""}/${item.asset.fileName}`)
    }
  }
  if (!jobs.length) console.log("No recovery jobs are waiting for this device.")
}

async function main() {
  const config = configuration()
  if (!config) return
  await stat(config.root).catch(() => { throw new Error(`Archive root does not exist: ${config.root}`) })
  if (config.command === "scan") return scan(config)
  if (config.command === "restore") return restore(config)
  for (;;) {
    await scan(config)
    await restore(config)
    await new Promise((resolvePromise) => setTimeout(resolvePromise, config.intervalMs))
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
