"use client"
import { useEffect, useState } from "react"
type Notice = { id: string; name: string; portfolio: string; completedAt: string; href: string }
export function ClientReviewNotifications() {
  const [reviews, setReviews] = useState<Notice[]>([])
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const response = await fetch("/api/portfolio/client-reviews", { cache: "no-store" })
        if (!response.ok) throw new Error("Could not check completed reviews.")
        const data = await response.json()
        if (active) { setReviews(data.reviews); setError("") }
      } catch { if (active) setError("Could not check completed reviews. Try again shortly.") }
    }
    void load()
    const timer = setInterval(() => { if (document.visibilityState === "visible") void load() }, 60_000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  async function dismiss(id: string) {
    const response = await fetch("/api/portfolio/client-reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null)
    if (!response?.ok) { setError("Could not mark this notification read. Please try again."); return }
    setReviews(old => old.filter(r => r.id !== id))
  }
  return <div className="relative">
    <button className="min-h-11 rounded border border-amber-300 bg-amber-50 px-3 text-sm font-semibold text-amber-950" aria-expanded={open} onClick={() => setOpen(!open)} type="button">Client reviews{reviews.length ? ` (${reviews.length}${reviews.length === 50 ? "+" : ""})` : ""}</button>
    {open && <div className="absolute right-0 z-50 mt-2 max-h-96 w-80 max-w-[85vw] overflow-auto rounded-lg border bg-white p-4 text-sm text-black shadow-xl">
      <p className="mb-3 font-semibold">Completed client reviews</p>
      {error && <p role="alert" className="mb-2 text-red-700">{error}</p>}
      {!reviews.length && !error && <p>No unread completed reviews.</p>}
      {reviews.map(r => <article className="border-t py-3" key={r.id}><p className="break-words">{r.name} finished reviewing <strong>{r.portfolio}</strong>.</p><p className="text-xs text-gray-600">{new Date(r.completedAt).toLocaleString()}</p><a className="mr-4 inline-flex min-h-11 items-center underline" href={r.href}>View choices and comments</a><button className="min-h-11 text-xs underline" onClick={() => void dismiss(r.id)} type="button">Mark read</button></article>)}
      <p className="mt-2 text-xs text-gray-600">Marking a notice read does not remove the review.</p>
    </div>}
  </div>
}
