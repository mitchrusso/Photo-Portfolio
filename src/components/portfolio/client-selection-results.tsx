"use client"
import { useCallback, useEffect, useState } from "react"
import { selectionStatus } from "@/lib/client-selection-policy"
type Row = { id: string; reviewer: number; name: string; completedAt: string | null; fileName: string; hidden: boolean; decision: boolean | null; comment: string | null; updatedAt: string }
export function ClientSelectionResults({ galleryId }: { galleryId: string }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("all")
  const load = useCallback(async () => {
    setBusy(true); setError("")
    try {
      const response = await fetch(`/api/portfolio/galleries/${encodeURIComponent(galleryId)}/selections`, { cache: "no-store" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not load client choices.")
      setRows(data.selections)
    } catch(e) { setError(e instanceof Error ? e.message : "Could not load client choices.") }
    finally { setBusy(false) }
  }, [galleryId])
  useEffect(() => { void load() }, [load])
  const visible = (rows || []).filter(row => filter === "all" || filter === "selected" && row.decision === true || filter === "not-selected" && row.decision === false || filter === "notes" && row.comment)
  return <div className="mt-3 text-sm">
    <button className="min-h-11 rounded border px-3 font-semibold disabled:opacity-50" disabled={busy} onClick={() => void load()} type="button">{busy ? "Loading client choices…" : rows ? "Refresh client choices" : "Review client choices"}</button>
    {error && <p className="mt-2 text-red-600" role="alert">{error}</p>}
    {rows && <>
      <p className="my-3">{rows.filter(r => r.decision === true).length} selections across {new Set(rows.map(r => r.reviewer)).size} reviewers. Choices save as clients review. Completed means the client submitted their review, not a final order.</p>
      <label className="flex items-center gap-2">Show<select className="min-h-11 rounded border bg-white px-2 text-black" onChange={e => setFilter(e.target.value)} value={filter}><option value="all">All responses</option><option value="selected">Selected</option><option value="not-selected">Not selected</option><option value="notes">With notes</option></select></label>
      {!rows.length && <p className="mt-3">No client choices yet. Enable client selections, save the portfolio, then share its existing link. Only clients with access can respond.</p>}
      <div className="mt-3 max-h-96 overflow-auto"><table className="w-full text-left text-xs"><thead><tr><th className="p-2">Reviewer</th><th className="p-2">Photo</th><th className="p-2">Choice</th><th className="p-2">Private note</th><th className="p-2">Saved</th></tr></thead><tbody>{visible.map(row => <tr className="border-t" key={row.id}><td className="p-2">{row.name}<br /><span>Review {row.reviewer}</span><br /><span>{row.completedAt ? `Completed ${new Date(row.completedAt).toLocaleString()}` : "In progress"}</span></td><td className="break-words p-2">{row.fileName}{row.hidden ? " (now hidden)" : ""}</td><td className="p-2">{selectionStatus(row.decision)}</td><td className="max-w-sm whitespace-pre-wrap break-words p-2">{row.comment || "—"}</td><td className="p-2">{new Date(row.updatedAt).toLocaleString()}</td></tr>)}</tbody></table></div>
      <p className="mt-2 text-xs">Names are self-entered. Separate browsers create separate reviews. Disabling client selections stops new responses and keeps this history.</p>
    </>}
  </div>
}
