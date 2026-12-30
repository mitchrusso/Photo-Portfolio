const api = window.photoViewArchive
let state = null
let toastTimer = null

const byId = (id) => document.getElementById(id)
const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character])

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  const unit = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  const value = bytes / 1024 ** unit
  return `${value >= 100 || unit === 0 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[unit]}`
}

function toast(message) {
  const element = byId("toast")
  element.textContent = message
  element.classList.add("show")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => element.classList.remove("show"), 3200)
}

function setConnectionPill() {
  const pill = byId("connection-pill")
  const label = pill.querySelector("span")
  pill.className = "status-pill"
  if (state.connectionError) {
    pill.classList.add("error")
    label.textContent = "Connection needs attention"
  } else if (!state.connected) {
    pill.classList.add("neutral")
    label.textContent = "Not connected"
  } else if (state.settings?.paused) {
    pill.classList.add("paused")
    label.textContent = "Sync paused"
  } else {
    pill.classList.add("connected")
    label.textContent = state.engine?.current || state.engine?.queueCount ? "Backing up" : "Connected"
  }
}

function renderMetrics() {
  const summary = state.account?.summary
  const access = state.account?.access
  const archiveBytes = Number(summary?.activeBytes || 0)
  const usedBytes = Number(access?.storageUsedBytes || 0)
  const capacity = Number(access?.storageLimitBytes || 0)
  byId("metric-archive").textContent = formatBytes(archiveBytes)
  byId("metric-files").textContent = `${Number(summary?.files || 0).toLocaleString()} files`
  byId("metric-available").textContent = formatBytes(Math.max(0, capacity - usedBytes))
  byId("metric-capacity").textContent = `${formatBytes(capacity)} total capacity`
  byId("metric-queue").textContent = Number(state.engine?.queueCount || 0).toLocaleString()
  byId("metric-uploaded").textContent = Number(state.engine?.stats?.uploaded || 0).toLocaleString()
  byId("metric-uploaded-bytes").textContent = `${formatBytes(Number(state.engine?.stats?.uploadedBytes || 0))} copied`
}

function renderTransfer() {
  const transfer = state.engine?.current
  const section = byId("current-transfer")
  if (!transfer) {
    section.hidden = true
    return
  }
  section.hidden = false
  const labels = { checksumming: "Checking integrity", restoring: "Restoring from Archive", uploading: "Copying to Archive", verifying: "Verifying cloud copy" }
  byId("transfer-phase").textContent = labels[transfer.phase] || "Working"
  byId("transfer-file").textContent = transfer.fileName
  byId("transfer-percent").textContent = `${transfer.percent || 0}%`
  byId("transfer-bar").style.width = `${transfer.percent || 0}%`
  byId("transfer-note").textContent = transfer.phase === "restoring" ? "The archived original remains protected." : "The original remains on this computer."
}

function renderFolders() {
  const roots = state.settings?.roots || []
  byId("empty-folders").hidden = roots.length > 0
  byId("folder-list").innerHTML = roots.map((root) => `
    <div class="folder-row">
      <div class="folder-icon" aria-hidden="true">⌑</div>
      <div class="folder-copy"><strong>${escapeHtml(root.label)}</strong><small title="${escapeHtml(root.path)}">${escapeHtml(root.path)}</small></div>
      <div class="folder-actions">
        <label class="switch" title="${root.enabled === false ? "Resume this folder" : "Pause this folder"}"><input type="checkbox" data-action="toggle-folder" data-root-id="${escapeHtml(root.id)}" ${root.enabled === false ? "" : "checked"}/><span></span></label>
        <button class="icon-button" data-action="remove-folder" data-root-id="${escapeHtml(root.id)}" title="Stop protecting this folder">Remove</button>
      </div>
    </div>`).join("")
}

function renderActivity() {
  const activities = state.activities || []
  byId("empty-activity").hidden = activities.length > 0
  byId("activity-list").innerHTML = activities.slice(0, 80).map((entry) => `
    <div class="activity-row ${escapeHtml(entry.level)}"><i class="activity-dot"></i><div><p>${escapeHtml(entry.message)}</p><time>${new Date(entry.timestamp).toLocaleString()}</time></div></div>`).join("")
}

function renderPreferences() {
  const settings = state.settings
  if (!settings) return
  byId("interval-input").value = String(settings.scanIntervalSeconds || 300)
  byId("extensions-input").value = (settings.excludedExtensions || []).join(", ")
  byId("names-input").value = (settings.excludedNames || []).join(", ")
  byId("launch-input").checked = Boolean(settings.autoLaunch)
}

function render() {
  if (!state) return
  const connected = Boolean(state.connected)
  byId("onboarding").hidden = connected
  byId("workspace").hidden = !connected
  setConnectionPill()
  if (!connected) {
    const error = byId("connect-error")
    error.hidden = !state.connectionError
    error.textContent = state.connectionError || ""
    return
  }
  const paused = Boolean(state.settings?.paused)
  const hasFolders = state.settings?.roots?.some((root) => root.enabled !== false)
  byId("start-backup-button").disabled = !hasFolders
  byId("start-backup-button").textContent = paused ? "Step 3: Start backing up" : "Check for new files now"
  byId("pause-button").hidden = !hasFolders || paused
  byId("pause-button").textContent = paused ? "Resume sync" : "Pause after current file"
  byId("hero-message").textContent = state.connectionError
    ? state.connectionError
    : paused
      ? "Choose and review your folders below, then click Step 3: Start backing up. Nothing is uploading while paused."
      : state.engine?.scanning
        ? "Scanning approved folders for new and changed files."
        : state.engine?.lastSuccessfulAt
          ? `Last protected file completed ${new Date(state.engine.lastSuccessfulAt).toLocaleString()}.`
          : "PhotoView is watching approved folders for supported new and changed files."
  renderMetrics()
  renderTransfer()
  renderFolders()
  renderActivity()
  renderPreferences()
}

async function action(name, element) {
  try {
    if (name === "open-dashboard") { await api.openArchive(); return }
    if (name === "cancel-connect") { await api.cancelConnect(); byId("connect-progress").textContent = "Cancelling connection…"; return }
    if (name === "connect-browser") {
      element.disabled = true
      byId("cancel-connect-button").hidden = false
      element.textContent = "Waiting for account confirmation…"
      const error = byId("connect-error")
      error.hidden = true
      try {
        state = await api.connectBrowser()
        render()
        toast("Connected. Choose your folders, then start backing up.")
      } catch (cause) {
        error.hidden = false
        error.textContent = cause?.message || "Could not connect. Please try again."
      } finally {
        element.disabled = false
        byId("cancel-connect-button").hidden = true
        byId("connect-progress").hidden = true
        element.textContent = "Connect my account"
      }
      return
    }
    if (name === "add-folder") state = await api.addFolder()
    if (name === "sync-now") { state = await api.syncNow(); toast("Backup started. New and changed supported files will be copied automatically.") }
    if (name === "toggle-pause") state = await api.setPaused(!state.settings.paused)
    if (name === "toggle-folder") state = await api.setFolderEnabled({ enabled: element.checked, rootId: element.dataset.rootId })
    if (name === "remove-folder") {
      if (!confirm("Stop protecting this folder? Local files and existing archived copies will not be deleted.")) return
      state = await api.removeFolder(element.dataset.rootId)
    }
    if (name === "disconnect") {
      if (!confirm("Disconnect this computer? Existing archived files remain protected, but folder sync and desktop recovery will stop.")) return
      state = await api.disconnect()
      toast("This computer was disconnected.")
    }
    render()
  } catch (error) {
    toast(error?.message || "PhotoView could not complete that action.")
  }
}

document.addEventListener("click", (event) => {
  const element = event.target.closest("[data-action]")
  if (!element || element.matches('input[type="checkbox"]')) return
  event.preventDefault()
  void action(element.dataset.action, element)
})

document.addEventListener("change", (event) => {
  const element = event.target.closest('[data-action="toggle-folder"]')
  if (element) void action("toggle-folder", element)
})

api.onConnectionProgress?.((message) => {
  byId("connect-progress").hidden = false
  byId("connect-progress").textContent = message
})

byId("connect-form").addEventListener("submit", async (event) => {
  event.preventDefault()
  const button = event.submitter
  const error = byId("connect-error")
  error.hidden = true
  button.disabled = true
  button.textContent = "Connecting…"
  try {
    state = await api.connect({ api: "https://photoview.io", token: byId("token-input").value })
    byId("token-input").value = ""
    toast("Connected to your Archive. Next: choose folders to back up.")
    render()
  } catch (connectError) {
    error.hidden = false
    error.textContent = connectError?.message || "PhotoView could not connect this computer."
  } finally {
    button.disabled = false
    button.textContent = "Use existing code"
  }
})

byId("preferences-form").addEventListener("submit", async (event) => {
  event.preventDefault()
  try {
    const split = (value) => value.split(",").map((entry) => entry.trim()).filter(Boolean)
    state = await api.savePreferences({
      autoLaunch: byId("launch-input").checked,
      excludedExtensions: split(byId("extensions-input").value),
      excludedNames: split(byId("names-input").value),
      scanIntervalSeconds: Number(byId("interval-input").value),
    })
    toast("Preferences saved.")
    render()
  } catch (error) {
    toast(error?.message || "PhotoView could not save preferences.")
  }
})

api.onSnapshot((nextState) => { state = nextState; render() })
api.onActivity((entry) => {
  if (!state) return
  state.activities = [entry, ...(state.activities || []).filter((item) => item.id !== entry.id)]
  renderActivity()
})

state = await api.getState()
render()
