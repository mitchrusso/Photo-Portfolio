import { randomUUID } from "node:crypto"
import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"

const DEFAULT_SETTINGS = {
  api: "https://photoview.io",
  autoLaunch: true,
  excludedExtensions: [],
  excludedNames: [],
  paused: false,
  roots: [],
  scanIntervalSeconds: 300,
}

async function atomicWrite(path, value, mode = 0o600) {
  await mkdir(dirname(path), { recursive: true })
  const temporary = `${path}.${randomUUID()}.tmp`
  await writeFile(temporary, value, { mode })
  await rename(temporary, path)
}

export class DesktopConfigStore {
  constructor({ safeStorage, userDataPath }) {
    this.safeStorage = safeStorage
    this.settingsPath = join(userDataPath, "settings.json")
    this.secretPath = join(userDataPath, "pairing-token.bin")
    this.statePath = join(userDataPath, "sync-state.json")
  }

  async loadSettings() {
    try {
      const value = JSON.parse(await readFile(this.settingsPath, "utf8"))
      return { ...DEFAULT_SETTINGS, ...(value && typeof value === "object" ? value : {}) }
    } catch {
      return structuredClone(DEFAULT_SETTINGS)
    }
  }

  async saveSettings(settings) {
    await atomicWrite(this.settingsPath, `${JSON.stringify(settings, null, 2)}\n`)
  }

  async loadToken() {
    try {
      const encrypted = await readFile(this.secretPath)
      if (!encrypted.length) return null
      if (!await this.safeStorage.isAsyncEncryptionAvailable()) return null
      return this.safeStorage.decryptStringAsync(encrypted)
    } catch {
      return null
    }
  }

  async saveToken(token) {
    if (!await this.safeStorage.isAsyncEncryptionAvailable()) throw new Error("The operating-system credential vault is unavailable. PhotoView will not store the token in plain text.")
    await atomicWrite(this.secretPath, await this.safeStorage.encryptStringAsync(token))
  }

  async clearToken() {
    await writeFile(this.secretPath, Buffer.alloc(0), { mode: 0o600 }).catch(() => undefined)
  }
}
