"use client"
import { useState } from "react"
export function DesktopConnectionApproval({ id, deviceName, initiallyApproved }: { id: string; deviceName: string; initiallyApproved: boolean }) {
  const [approved, setApproved] = useState(initiallyApproved)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function connect() {
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/archive/desktop/connect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "approve", id }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not connect. Please try again.")
      setApproved(true)
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not connect. Please try again.") }
    finally { setBusy(false) }
  }
  if (approved) return <div className="mt-6 rounded-md bg-emerald-50 p-4" role="status"><h2 className="font-semibold">Account confirmed</h2><p className="mt-2">Return to PhotoView Archive. It will connect automatically and show Choose folders. No code to copy.</p><p className="mt-2 text-sm">Nothing uploads until you choose folders and click Start backing up.</p></div>
  return <div className="mt-5 space-y-4">
    <p>Connect <strong>{deviceName}</strong> to this account?</p>
    <p className="rounded-md bg-amber-50 p-3 text-sm">Check that the desktop app shows connection {id.slice(-6).toUpperCase()}. Only continue if you started this request on your computer.</p>
    <p className="text-sm">This computer can upload to your private Archive and retrieve files you assign to it for recovery. You can disconnect it in Archive settings. Your browser login is not shared with the app.</p>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <button className="min-h-12 w-full rounded-md bg-[#1d2b22] px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={busy} onClick={() => void connect()}>{busy ? "Connecting…" : "Connect this computer"}</button>
  </div>
}
