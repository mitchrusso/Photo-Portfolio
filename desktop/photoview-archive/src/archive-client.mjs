const DEFAULT_API = "https://photoview.io"

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export class PhotoViewArchiveClient {
  constructor({ api = DEFAULT_API, fetchImpl = globalThis.fetch, token }) {
    if (!token) throw new Error("A PhotoView Archive pairing token is required.")
    this.api = api.replace(/\/$/, "")
    this.fetch = fetchImpl
    this.token = token.trim()
  }

  async request(pathname, init = {}) {
    const response = await this.fetch(`${this.api}${pathname}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    })
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}))
      const error = new Error(payload.error || `PhotoView returned HTTP ${response.status}.`)
      error.status = response.status
      error.retryAfter = Number(response.headers.get("retry-after") || 0)
      throw error
    }
    return response
  }

  async validate() {
    const response = await this.request("/api/archive/assets?sort=date&direction=desc")
    return response.json()
  }

  async heartbeat(input) {
    const response = await this.request("/api/archive/device/heartbeat", { body: JSON.stringify(input), method: "POST" })
    return response.json()
  }

  async prepareUpload(input) {
    const response = await this.request("/api/archive/assets", { body: JSON.stringify(input), method: "POST" })
    return response.json()
  }

  async completeUpload(input) {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const response = await this.request("/api/archive/assets", { body: JSON.stringify(input), method: "PUT" })
      const payload = await response.json()
      if (!payload.pending) return payload
      await sleep(Math.min(5000, 750 + attempt * 400))
    }
    throw new Error("PhotoView is still verifying the uploaded file. It will be checked again automatically.")
  }

  async listRestoreJobs() {
    const response = await this.request("/api/archive/restores")
    return response.json()
  }

  async getRestoreJob(jobId) {
    const response = await this.request(`/api/archive/restores/${encodeURIComponent(jobId)}`)
    return response.json()
  }

  async reportRestore(jobId, items) {
    const response = await this.request(`/api/archive/restores/${encodeURIComponent(jobId)}`, { body: JSON.stringify({ items }), method: "PUT" })
    return response.json()
  }

  async download(assetId) {
    return this.request(`/api/archive/assets/${encodeURIComponent(assetId)}/download`)
  }
}
