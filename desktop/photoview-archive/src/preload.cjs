const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("photoViewArchive", {
  addFolder: () => ipcRenderer.invoke("archive:add-folder"),
  cancelConnect: () => ipcRenderer.invoke("archive:cancel-connect"),
  connectBrowser: () => ipcRenderer.invoke("archive:connect-browser"),
  onConnectionProgress: (listener) => {
    const handler = (_event, message) => listener(message)
    ipcRenderer.on("archive:connection-progress", handler)
    return () => ipcRenderer.removeListener("archive:connection-progress", handler)
  },
  connect: (input) => ipcRenderer.invoke("archive:connect", input),
  disconnect: () => ipcRenderer.invoke("archive:disconnect"),
  getState: () => ipcRenderer.invoke("archive:get-state"),
  onActivity: (listener) => {
    const handler = (_event, value) => listener(value)
    ipcRenderer.on("archive:activity", handler)
    return () => ipcRenderer.removeListener("archive:activity", handler)
  },
  onSnapshot: (listener) => {
    const handler = (_event, value) => listener(value)
    ipcRenderer.on("archive:snapshot", handler)
    return () => ipcRenderer.removeListener("archive:snapshot", handler)
  },
  openArchive: () => ipcRenderer.invoke("archive:open-dashboard"),
  removeFolder: (rootId) => ipcRenderer.invoke("archive:remove-folder", rootId),
  savePreferences: (input) => ipcRenderer.invoke("archive:save-preferences", input),
  setFolderEnabled: (input) => ipcRenderer.invoke("archive:set-folder-enabled", input),
  setPaused: (paused) => ipcRenderer.invoke("archive:set-paused", paused),
  syncNow: () => ipcRenderer.invoke("archive:sync-now"),
})
