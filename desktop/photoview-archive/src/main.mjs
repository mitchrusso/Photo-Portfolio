import { randomUUID } from "node:crypto"
import { hostname } from "node:os"
import { BrowserConnection } from "./browser-connection.mjs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, safeStorage, shell, Tray } from "electron"

import { PhotoViewArchiveClient } from "./archive-client.mjs"
import { DesktopConfigStore } from "./config-store.mjs"
import { ArchiveSyncEngine, createRoot } from "./sync-engine.mjs"

const directory = fileURLToPath(new URL(".", import.meta.url))
const APP_VERSION = app.getVersion()
const ACTIVITY_LIMIT = 250

let desktopReady = false
let window = null
let tray = null
let store = null
let settings = null
let token = null
let engine = null
let activities = []
let connectionError = ""
let accountSummary = null
let archiveClient = null
let accountRefreshTimer = null
let browserConnection = null
let accountConnectionBusy = false

function trayImage() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#dba93f"/><path d="M9 11h4l1.4-2h3.2l1.4 2h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm7 3.2a4.1 4.1 0 1 0 0 8.2 4.1 4.1 0 0 0 0-8.2Z" fill="#17241c"/></svg>`
  const image = nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`)
  return image.resize({ height: 20, width: 20 })
}

function publicState() {
  return {
    activities,
    account: accountSummary,
    connected: Boolean(token),
    connectionError,
    engine: engine?.getSnapshot() || null,
    platform: process.platform,
    settings: settings ? {
      api: settings.api,
      autoLaunch: settings.autoLaunch,
      excludedExtensions: settings.excludedExtensions,
      excludedNames: settings.excludedNames,
      paused: settings.paused,
      roots: settings.roots,
      scanIntervalSeconds: settings.scanIntervalSeconds,
    } : null,
    version: APP_VERSION,
  }
}

function send(channel, value) {
  if (window && !window.isDestroyed()) window.webContents.send(channel, value)
}

function publish() {
  send("archive:snapshot", publicState())
  updateTrayMenu()
}

function recordActivity(entry) {
  activities = [entry, ...activities].slice(0, ACTIVITY_LIMIT)
  send("archive:activity", entry)
  publish()
  if (entry.level === "success" && archiveClient) {
    clearTimeout(accountRefreshTimer)
    accountRefreshTimer = setTimeout(() => void refreshAccount(), 5000)
  }
}

async function refreshAccount() {
  if (!archiveClient) return
  try {
    const archive = await archiveClient.validate()
    accountSummary = { access: archive.access, summary: archive.summary }
    publish()
  } catch {}
}

async function saveSettings() {
  await store.saveSettings(settings)
  app.setLoginItemSettings({ openAtLogin: Boolean(settings.autoLaunch), openAsHidden: true })
}

async function stopEngine() {
  if (engine) await engine.stop().catch(() => undefined)
  engine = null
}

async function bootEngine() {
  await stopEngine()
  connectionError = ""
  accountSummary = null
  archiveClient = null
  if (!token) return publish()
  const client = new PhotoViewArchiveClient({ api: settings.api, token })
  archiveClient = client
  try {
    const archive = await client.validate()
    accountSummary = { access: archive.access, summary: archive.summary }
    engine = new ArchiveSyncEngine({ agentVersion: APP_VERSION, alreadyValidated: true, client, settings, statePath: store.statePath })
    engine.on("snapshot", publish)
    engine.on("activity", recordActivity)
    await engine.start()
  } catch (error) {
    connectionError = error instanceof Error ? error.message : String(error)
    recordActivity({ id: randomUUID(), level: "error", message: `PhotoView connection failed: ${connectionError}`, timestamp: new Date().toISOString() })
    await engine?.stop().catch(() => undefined)
    engine = null
  }
  publish()
}

function createWindow() {
  window = new BrowserWindow({
    backgroundColor: "#f7f4ee",
    height: 820,
    minHeight: 680,
    minWidth: 980,
    show: false,
    title: "PhotoView Archive",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: join(directory, "preload.cjs"),
      sandbox: true,
    },
    width: 1220,
  })
  window.loadFile(join(directory, "renderer", "index.html"))
  window.once("ready-to-show", () => window.show())
  window.on("close", (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      window.hide()
    }
  })
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\/(www\.)?photoview\.io\//.test(url)) void shell.openExternal(url)
    return { action: "deny" }
  })
  window.webContents.on("will-navigate", (event, url) => {
    if (url !== window.webContents.getURL()) event.preventDefault()
  })
}

function updateTrayMenu() {
  if (!tray) return
  const paused = Boolean(settings?.paused)
  tray.setContextMenu(Menu.buildFromTemplate([
    { click: () => { window.show(); window.focus() }, label: "Open PhotoView Archive" },
    { click: () => void setPaused(!paused), label: paused ? "Resume sync" : "Pause sync" },
    { click: () => void engine?.scanNow(), enabled: Boolean(engine) && !paused, label: "Sync now" },
    { type: "separator" },
    { click: () => void shell.openExternal("https://photoview.io/dashboard?panel=settings&settings=archive"), label: "Open Archive dashboard" },
    { type: "separator" },
    { click: () => { app.isQuitting = true; app.quit() }, label: "Quit" },
  ]))
  tray.setToolTip(paused ? "PhotoView Archive — paused" : "PhotoView Archive")
}

async function setPaused(paused) {
  settings.paused = Boolean(paused)
  await saveSettings()
  await engine?.setPaused(settings.paused)
  publish()
  return publicState()
}

function registerIpc() {
  ipcMain.handle("archive:get-state", () => publicState())
  ipcMain.handle("archive:cancel-connect", () => { browserConnection?.cancel(); return true })
  ipcMain.handle("archive:connect-browser", async () => {
    if (token) return publicState()
    if (accountConnectionBusy) throw new Error("Finish the account connection already in progress.")
    accountConnectionBusy = true
    try {
      browserConnection = new BrowserConnection({
        openBrowser: (url) => shell.openExternal(url),
        onProgress: (message) => send("archive:connection-progress", message),
      })
      const connection = await browserConnection.connect({ deviceName: hostname().slice(0, 100) || "My computer", agentVersion: APP_VERSION })
      const client = new PhotoViewArchiveClient(connection)
      await client.validate()
      if (browserConnection.cancelled) throw new Error("Connection cancelled. No folders were uploaded.")
      settings.api = connection.api
      settings.paused = true
      await saveSettings()
      await store.saveToken(connection.token)
      token = connection.token
      await bootEngine()
      window?.show(); window?.focus()
      return publicState()
    } finally { accountConnectionBusy = false }
  })
  ipcMain.handle("archive:connect", async (_event, input) => {
    if (accountConnectionBusy) throw new Error("Finish or cancel the browser account connection first.")
    accountConnectionBusy = true
    try {
      const nextToken = typeof input?.token === "string" ? input.token.trim() : ""
      const nextApi = typeof input?.api === "string" ? input.api.trim().replace(/\/$/, "") : "https://photoview.io"
      if (!/^pva_[^.]+\.[A-Za-z0-9_-]{20,}$/.test(nextToken)) throw new Error("Paste the complete connection code from Settings → Archive → Connect your desktop app in your PhotoView dashboard.")
      if (!/^https:\/\//.test(nextApi)) throw new Error("The PhotoView address must begin with https://")
      const client = new PhotoViewArchiveClient({ api: nextApi, token: nextToken })
      await client.validate()
      settings.api = nextApi
      settings.paused = true
      await saveSettings()
      await store.saveToken(nextToken)
      token = nextToken
      await bootEngine()
      return publicState()
    } finally { accountConnectionBusy = false }
  })
  ipcMain.handle("archive:disconnect", async () => {
    browserConnection?.cancel()
    await stopEngine()
    await store.clearToken()
    token = null
    connectionError = ""
    accountSummary = null
    archiveClient = null
    publish()
    return publicState()
  })
  ipcMain.handle("archive:add-folder", async () => {
    const result = await dialog.showOpenDialog(window, { buttonLabel: "Select this folder", properties: ["openDirectory", "createDirectory"] })
    if (result.canceled || !result.filePaths[0]) return publicState()
    const path = result.filePaths[0]
    await setPaused(true)
    if (!settings.roots.some((root) => root.path === path)) settings.roots.push(createRoot(path))
    await saveSettings()
    await engine?.updateSettings(settings)
    if (engine) await engine.scanNow()
    publish()
    return publicState()
  })
  ipcMain.handle("archive:remove-folder", async (_event, rootId) => {
    settings.roots = settings.roots.filter((root) => root.id !== rootId)
    await saveSettings()
    await engine?.updateSettings(settings)
    publish()
    return publicState()
  })
  ipcMain.handle("archive:set-folder-enabled", async (_event, input) => {
    settings.roots = settings.roots.map((root) => root.id === input?.rootId ? { ...root, enabled: Boolean(input.enabled) } : root)
    await saveSettings()
    await engine?.updateSettings(settings)
    publish()
    return publicState()
  })
  ipcMain.handle("archive:save-preferences", async (_event, input) => {
    settings.autoLaunch = Boolean(input?.autoLaunch)
    settings.excludedExtensions = Array.isArray(input?.excludedExtensions) ? input.excludedExtensions.slice(0, 100) : []
    settings.excludedNames = Array.isArray(input?.excludedNames) ? input.excludedNames.slice(0, 100) : []
    settings.scanIntervalSeconds = Math.max(30, Math.min(86_400, Number(input?.scanIntervalSeconds) || 300))
    await saveSettings()
    await engine?.updateSettings(settings)
    publish()
    return publicState()
  })
  ipcMain.handle("archive:set-paused", (_event, paused) => setPaused(paused))
  ipcMain.handle("archive:sync-now", async () => {
    if (!engine) throw new Error("Connect this computer to PhotoView Archive first.")
    if (!settings.roots.some((root) => root.enabled !== false)) throw new Error("Choose at least one folder before starting your backup.")
    await setPaused(false)
    await engine.scanNow()
    return publicState()
  })
  ipcMain.handle("archive:open-dashboard", async () => {
    await shell.openExternal("https://photoview.io/dashboard?panel=settings&settings=archive")
    return true
  })
}

app.whenReady().then(async () => {
  store = new DesktopConfigStore({ safeStorage, userDataPath: app.getPath("userData") })
  settings = await store.loadSettings()
  token = await store.loadToken()
  registerIpc()
  desktopReady = true
  createWindow()
  tray = new Tray(trayImage())
  tray.on("click", () => { window.show(); window.focus() })
  updateTrayMenu()
  app.setLoginItemSettings({ openAtLogin: Boolean(settings.autoLaunch), openAsHidden: true })
  await bootEngine()
})

app.on("activate", () => {
  if (!desktopReady) return
  if (!window) createWindow()
  window.show()
})

app.on("before-quit", () => {
  app.isQuitting = true
})

app.on("window-all-closed", () => {
  // Folder protection continues in the tray until the user chooses Quit.
})
