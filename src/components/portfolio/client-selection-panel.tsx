"use client"

import { useState } from "react"
import type { PortfolioGallery } from "@/lib/gallery-utils"
import { selectionStatus } from "@/lib/client-selection-policy"

type Choice = { photoId: string; decision: boolean | null; comment: string; version: string }
export function ClientSelectionPanel({ gallery }: { gallery: PortfolioGallery }) {
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [name, setName] = useState("")
  const [reviewer, setReviewer] = useState<string | null>(null)
  const [choices, setChoices] = useState<Record<string, Choice>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [notesEnabled, setNotesEnabled] = useState(gallery.clientSelectionNotesEnabled === true)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const [completionAllowed, setCompletionAllowed] = useState(true)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const photos = (gallery.photos || []).filter(p => !p.hidden && p.kind !== "Video")
  const share = photos.map(p => new URL(p.deliveryUrl || "/", "https://photoview.io").searchParams.get("share")).find(Boolean)
  const endpoint = `/api/client-selections/${encodeURIComponent(gallery.accessId || "")}${share ? `?share=${encodeURIComponent(share)}` : ""}`
  async function request(body?: unknown) {
    const response = await fetch(endpoint, { method: body ? "POST" : "GET", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, cache: "no-store" })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || "Your choices could not be saved. Please try again.")
    return result
  }
  async function load() {
    setBusy(true); setError(""); setNotice("")
    try {
      const result = await request()
      setCompletedAt(result.completedAt); setCompletionAllowed(result.completionAllowed !== false)
      setReviewer(result.name); setNotesEnabled(result.notesEnabled)
      setChoices(Object.fromEntries(result.selections.map((s: Choice) => [s.photoId, s])))
      setNotes(Object.fromEntries(result.selections.map((s: Choice) => [s.photoId, s.comment])))
      setLoaded(true)
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load your choices.") }
    finally { setBusy(false) }
  }
  async function start() {
    setBusy(true); setError("")
    try { const result = await request({ action: "start", name }); setReviewer(result.name); setNotice("You can now select photos. Each saved choice is visible to the photographer.") }
    catch (e) { setError(e instanceof Error ? e.message : "Could not begin review.") }
    finally { setBusy(false) }
  }
  async function save(photoId: string, decision: boolean | null) {
    setBusy(true); setError(""); setNotice("")
    try {
      const result = await request({ action: "save", photoId, decision, comment: notesEnabled ? notes[photoId] || "" : "", version: choices[photoId]?.version || null })
      setChoices(old => ({ ...old, [photoId]: result.selection })); setNotes(old => ({ ...old, [photoId]: result.selection.comment })); setNotice("Saved to the photographer’s portfolio.")
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save. Your changes have not been confirmed.") }
    finally { setBusy(false) }
  }
  const unsavedNotes = notesEnabled && Object.entries(notes).some(([id, note]) => note !== (choices[id]?.comment || ""))
  async function complete() {
    setBusy(true); setError(""); setNotice("")
    try {
      const result = await request({ action: "complete" })
      setCompletedAt(result.completedAt); setConfirmFinish(false)
      setNotice("Review submitted. The photographer can now see that you are finished.")
    } catch (e) { setError(e instanceof Error ? e.message : "Could not submit. Please try again.") }
    finally { setBusy(false) }
  }
  if (!gallery.accessId || !gallery.clientSelectionsEnabled) return null
  return <section className="border-y border-[#d7cec0] bg-[#fbf8f2] p-4 text-[#1d2b22] md:px-8">
    <button aria-expanded={open} className="min-h-11 font-semibold underline underline-offset-4" onClick={() => { setOpen(!open); if (!open && !loaded) void load() }} type="button">{open ? "Close client selections" : "Review and select photos"}</button>
    {open && <div className="mx-auto mt-3 max-w-6xl">
      <p className="text-sm leading-6">Select the photos you want and leave a private note if enabled. Choices save to the photographer’s portfolio; they are not a purchase or final order.</p>
      <p className="mt-1 text-xs leading-5">This browser remembers your review. Another browser or device starts a separate review. Your name is self-entered, not a verified identity.</p>
      <div aria-live="polite" className="my-3 text-sm">{busy ? "Saving or loading…" : notice}</div>
      {error && <div role="alert" className="my-3 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}<p className="mt-1">Reloading replaces unsaved notes with the last saved version.</p><button className="ml-3 min-h-11 underline" disabled={busy} onClick={() => void load()} type="button">Reload saved choices</button></div>}
      {loaded && !reviewer && <form className="my-4 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); void start() }}><label className="grid gap-1 text-sm">Your name<input className="min-h-11 rounded border bg-white px-3 text-black" maxLength={80} onChange={e => setName(e.target.value)} required value={name} /></label><button className="min-h-11 rounded bg-[#1d2b22] px-4 text-white disabled:opacity-50" disabled={busy || !name.trim()}>Start reviewing</button></form>}
      {reviewer && <>
        <p className="my-3 font-semibold">Reviewing as {reviewer} · {Object.values(choices).filter(s => s.decision === true).length} selected</p>
        <div className="my-4 rounded border border-[#d7cec0] bg-white p-3 text-sm">
          {completedAt ? <p role="status"><strong>Review completed.</strong> Your submitted choices are saved. Contact the photographer if you need a change.</p> : <>
            <p>{photos.filter(p => choices[p.id]?.decision != null).length} of {photos.length} photos have a yes/no choice. Untouched photos stay “Not reviewed.”</p>
            {unsavedNotes && <p className="mt-2 font-semibold">Save your unfinished notes before submitting your review.</p>}
            {!completionAllowed && <p>Open the full portfolio link to finish the review.</p>}
            {confirmFinish ? <><p className="mt-2">Submit these saved choices? This marks your review complete and notifies the photographer. You will need to contact them for later changes.</p><button className="mr-3 mt-2 min-h-11 rounded bg-[#1d2b22] px-4 text-white disabled:opacity-50" disabled={busy || unsavedNotes} onClick={() => void complete()} type="button">Submit reviewed choices</button><button className="min-h-11 underline" disabled={busy} onClick={() => setConfirmFinish(false)} type="button">Keep reviewing</button></> : <button className="mt-2 min-h-11 rounded bg-[#1d2b22] px-4 text-white disabled:opacity-50" disabled={busy || unsavedNotes || !completionAllowed || !Object.keys(choices).length} onClick={() => setConfirmFinish(true)} type="button">I’m finished reviewing</button>}
          </>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.slice(page * 24, (page + 1) * 24).map(photo => {
          const choice = choices[photo.id]; const decision = choice?.decision ?? null
          return <article className="min-w-0 rounded-lg border border-[#d7cec0] bg-white p-3" key={photo.id}>
            {/* Existing protected media route retains portfolio access controls. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={photo.title || photo.fileName} className="aspect-[4/3] w-full bg-[#eee] object-contain" loading="lazy" src={photo.thumbnailUrl || photo.deliveryUrl} />
            <p className="mt-2 break-words text-sm font-semibold">{photo.fileName}</p>
            <p className="mt-1 text-sm">{selectionStatus(decision)}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Choice for ${photo.fileName}`}>
              <button aria-pressed={decision === true} className={`min-h-11 rounded border px-3 text-sm disabled:opacity-50 ${decision === true ? "bg-[#1d2b22] text-white" : "bg-white"}`} disabled={busy || Boolean(completedAt)} onClick={() => void save(photo.id, true)} type="button">Yes — select</button>
              <button aria-pressed={decision === false} className={`min-h-11 rounded border px-3 text-sm disabled:opacity-50 ${decision === false ? "bg-[#1d2b22] text-white" : "bg-white"}`} disabled={busy || Boolean(completedAt)} onClick={() => void save(photo.id, false)} type="button">No — not selected</button>
              {decision !== null && <button className="min-h-11 px-2 text-xs underline" disabled={busy || Boolean(completedAt)} onClick={() => void save(photo.id, null)} type="button">Clear choice</button>}
            </div>
            {notesEnabled && <label className="mt-3 grid gap-2 text-sm">Private note to photographer<textarea aria-label={`Private note for ${photo.fileName}`} className="min-h-20 rounded border p-2" disabled={busy || Boolean(completedAt)} maxLength={2000} onChange={e => setNotes(old => ({ ...old, [photo.id]: e.target.value }))} value={notes[photo.id] || ""} /><button className="min-h-11 rounded border px-3 text-sm disabled:opacity-50" disabled={busy || Boolean(completedAt) || (notes[photo.id] || "") === (choice?.comment || "")} onClick={() => void save(photo.id, decision)} type="button">Save note</button></label>}
          </article>
        })}</div>
        {photos.length > 24 && <div className="mt-4 flex items-center gap-4"><button className="min-h-11 rounded border px-3 disabled:opacity-50" disabled={page === 0 || busy} onClick={() => setPage(p => p - 1)} type="button">Previous photos</button><span>Page {page + 1} of {Math.ceil(photos.length / 24)}</span><button className="min-h-11 rounded border px-3 disabled:opacity-50" disabled={(page + 1) * 24 >= photos.length || busy} onClick={() => setPage(p => p + 1)} type="button">Next photos</button></div>}
      </>}
    </div>}
  </section>
}
