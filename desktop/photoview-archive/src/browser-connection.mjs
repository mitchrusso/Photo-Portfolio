import { createHash, randomBytes, randomUUID } from "node:crypto"

// A desktop-held credential is registered only after browser account approval.
// It never enters the browser, a URL, the renderer, or logs.
export class BrowserConnection {
  constructor({ fetchImpl = fetch, openBrowser, onProgress = () => {}, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), now = Date.now }) {
    Object.assign(this, { fetch: fetchImpl, openBrowser, onProgress, sleep, now })
    this.running = false
    this.cancelled = false
  }
  cancel() { this.cancelled = true }
  async connect({ deviceName, agentVersion }) {
    if (this.running) throw new Error("Finish the account confirmation already open in your browser.")
    this.running = true; this.cancelled = false
    const id = randomUUID()
    const secret = randomBytes(32).toString("base64url")
    const token = `pva_${id}.${secret}`
    const api = "https://photoview.io"
    try {
      const response = await this.fetch(`${api}/api/archive/desktop/connect`, {
        method: "POST", signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, deviceName, agentVersion, credentialHash: createHash("sha256").update(token).digest("hex"), tokenLastFour: secret.slice(-4) }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "PhotoView could not start account confirmation. Please try again.")
      const expectedPath = `/archive/connect?request=${id}`
      if (payload.approvalPath !== expectedPath) throw new Error("PhotoView returned an unexpected connection page. Please update the app.")
      const deadline = Math.min(Date.parse(payload.expiresAt) || 0, this.now() + 600000)
      this.onProgress(`Confirm your account in the browser. Connection ${id.slice(-6).toUpperCase()}. This app will continue automatically.`)
      await this.openBrowser(`${api}${expectedPath}`)
      while (!this.cancelled && this.now() < deadline) {
        await this.sleep(2500)
        if (this.cancelled) break
        let statusResponse
        try {
          statusResponse = await this.fetch(`${api}/api/archive/desktop/connect?request=${id}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) })
        } catch {
          this.onProgress("Waiting for the internet connection. Your account confirmation stays open; retrying automatically.")
          continue
        }
        const result = await statusResponse.json().catch(() => ({}))
        if (statusResponse.status >= 500 || statusResponse.status === 429) continue
        if (!statusResponse.ok) throw new Error(result.error || "Please start a new account connection.")
        if (this.cancelled) break
        if (result.status === "APPROVED") return { api, token }
        this.onProgress(`Waiting for account confirmation in your browser. Connection ${id.slice(-6).toUpperCase()}.`)
      }
      throw new Error(this.cancelled ? "Connection cancelled. No folders were uploaded." : "Account confirmation timed out. Click Connect my account to try again.")
    } finally { this.running = false }
  }
}
