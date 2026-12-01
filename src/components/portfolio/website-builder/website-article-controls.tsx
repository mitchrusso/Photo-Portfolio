"use client"

import { ArrowDown, ArrowUp, ImagePlus, Plus, X } from "lucide-react"
import Image from "next/image"
import { useMemo, useState } from "react"

import type { WebsiteArticleEntry } from "@/components/portfolio/portfolio-dashboard-model"
import type { WebsiteTripLibraryItem } from "@/components/portfolio/website-builder/website-trip-controls"

type Props = {
  articleEntries: WebsiteArticleEntry[]
  fieldClass: string
  isDark: boolean
  libraryItems: WebsiteTripLibraryItem[]
  mutedTextClass: string
  onChange: (entries: WebsiteArticleEntry[]) => void
  onReturnToSingle: (entry: WebsiteArticleEntry) => void
  singleBody: string
  singleTitle: string
}

function newArticle(index: number): WebsiteArticleEntry {
  return {
    body: "Write the full article here.",
    id: `article-${Date.now()}-${index}`,
    summary: "Add a short description so visitors know why this article is useful.",
    title: `New article ${index}`,
    visible: true,
  }
}

export function WebsiteArticleControls({
  articleEntries,
  fieldClass,
  isDark,
  libraryItems,
  mutedTextClass,
  onChange,
  onReturnToSingle,
  singleBody,
  singleTitle,
}: Props) {
  const [editingId, setEditingId] = useState(articleEntries[0]?.id ?? "")
  const [photoGalleryId, setPhotoGalleryId] = useState("")
  const [photoPickerId, setPhotoPickerId] = useState("")
  const [photoQuery, setPhotoQuery] = useState("")
  const libraryGalleries = useMemo(() => {
    const seen = new Map<string, string>()
    for (const item of libraryItems) seen.set(item.galleryId, item.galleryName)
    return [...seen.entries()].sort((left, right) => left[1].localeCompare(right[1]))
  }, [libraryItems])
  const filteredLibraryItems = useMemo(() => {
    const query = photoQuery.trim().toLowerCase()
    return libraryItems
      .filter((item) => !photoGalleryId || item.galleryId === photoGalleryId)
      .filter((item) => !query || `${item.title} ${item.galleryName}`.toLowerCase().includes(query))
      .slice(0, 80)
  }, [libraryItems, photoGalleryId, photoQuery])

  const updateEntry = (id: string, patch: Partial<WebsiteArticleEntry>) => {
    onChange(articleEntries.map((entry) => entry.id === id ? { ...entry, ...patch } : entry))
  }
  const moveEntry = (index: number, offset: -1 | 1) => {
    const destination = index + offset
    if (destination < 0 || destination >= articleEntries.length) return
    const next = [...articleEntries]
    const [entry] = next.splice(index, 1)
    next.splice(destination, 0, entry)
    onChange(next)
  }
  const addFirstAdditionalArticle = () => {
    const first: WebsiteArticleEntry = {
      body: singleBody,
      id: `article-${Date.now()}-1`,
      summary: "",
      title: singleTitle || "Useful article",
      visible: true,
    }
    const second = newArticle(2)
    setEditingId(second.id)
    onChange([first, second])
  }
  const removeEntry = (id: string) => {
    const next = articleEntries.filter((entry) => entry.id !== id)
    if (next.length === 1) {
      onReturnToSingle(next[0])
      setEditingId("")
      return
    }
    onChange(next)
    if (editingId === id) setEditingId(next[0]?.id ?? "")
  }

  if (articleEntries.length < 2) {
    return (
      <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-white/[0.04]" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em]">More useful articles</p>
        <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>Keep this single page as it is, or add another article to create an ordered article index.</p>
        <button className="mt-3 flex h-9 items-center gap-2 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white" onClick={addFirstAdditionalArticle} type="button">
          <Plus className="size-3.5" /> Add another article
        </button>
      </div>
    )
  }

  const editingEntry = articleEntries.find((entry) => entry.id === editingId) ?? articleEntries[0]
  const editingIndex = articleEntries.findIndex((entry) => entry.id === editingEntry.id)

  return (
    <div className={`rounded-md border p-3 ${isDark ? "border-white/10 bg-white/[0.04]" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em]">Useful articles</p>
          <p className={`mt-1 text-xs leading-5 ${mutedTextClass}`}>Visitors see these in this order. Choose an article to edit it.</p>
        </div>
        <button className="flex h-9 shrink-0 items-center gap-2 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white" onClick={() => {
          const entry = newArticle(articleEntries.length + 1)
          onChange([...articleEntries, entry])
          setEditingId(entry.id)
        }} type="button"><Plus className="size-3.5" /> Add</button>
      </div>

      <div className="mt-3 space-y-2">
        {articleEntries.map((entry, index) => (
          <div className={`flex items-center gap-2 rounded-md border p-2 ${entry.id === editingEntry.id ? "border-[#d8a84f]" : isDark ? "border-white/10" : "border-[#ded8cc]"}`} key={entry.id}>
            <button className="min-w-0 flex-1 truncate text-left text-xs font-semibold" onClick={() => setEditingId(entry.id)} type="button">{index + 1}. {entry.title || "Untitled article"}</button>
            <button aria-label={`Move article ${index + 1} up`} className="size-7 disabled:opacity-30" disabled={index === 0} onClick={() => moveEntry(index, -1)} type="button"><ArrowUp className="size-3.5" /></button>
            <button aria-label={`Move article ${index + 1} down`} className="size-7 disabled:opacity-30" disabled={index === articleEntries.length - 1} onClick={() => moveEntry(index, 1)} type="button"><ArrowDown className="size-3.5" /></button>
            <button className="text-xs font-semibold text-[#a43b2f]" onClick={() => removeEntry(entry.id)} type="button">Remove</button>
          </div>
        ))}
      </div>

      <div className={`mt-3 grid gap-2 rounded-md border p-3 ${isDark ? "border-white/10 bg-black/20" : "border-[#ded8cc] bg-white"}`}>
        <p className="text-xs font-semibold">Editing article {editingIndex + 1}</p>
        <input aria-label="Article title" className={`h-10 rounded-md border px-3 text-sm outline-none ${fieldClass}`} onChange={(event) => updateEntry(editingEntry.id, { title: event.target.value })} placeholder="Article title" value={editingEntry.title} />
        <textarea aria-label="Article summary" className={`min-h-20 resize-y rounded-md border px-3 py-2 text-sm leading-6 outline-none ${fieldClass}`} onChange={(event) => updateEntry(editingEntry.id, { summary: event.target.value })} placeholder="Short description for the article index" value={editingEntry.summary} />
        <div className="max-w-full overflow-x-auto pb-1">
          <textarea aria-label="Article body" className={`min-h-48 min-w-full resize rounded-md border px-3 py-2 text-sm leading-6 outline-none ${fieldClass}`} onChange={(event) => updateEntry(editingEntry.id, { body: event.target.value })} placeholder="Full article" value={editingEntry.body} />
        </div>
        <p className={`text-[11px] leading-4 ${mutedTextClass}`}>Drag the lower-right corner to widen the writing area. Paste a full https:// link anywhere in the article to make it clickable.</p>
        <label className="flex items-center gap-2 text-xs font-semibold"><input checked={editingEntry.visible} onChange={(event) => updateEntry(editingEntry.id, { visible: event.target.checked })} type="checkbox" /> Show this article on the website</label>

        <div className={`rounded-md border p-3 ${isDark ? "border-white/10" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-xs font-semibold">Optional Library image</p><p className={`mt-1 text-[11px] ${mutedTextClass}`}>Adds a cover image without changing any portfolio.</p></div>
            <button className="flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold" onClick={() => { setPhotoGalleryId(""); setPhotoQuery(""); setPhotoPickerId(photoPickerId === editingEntry.id ? "" : editingEntry.id) }} type="button"><ImagePlus className="size-3.5" /> {editingEntry.imageUrl ? "Replace" : "Choose"}</button>
          </div>
          {editingEntry.imageUrl ? <div className="mt-3 grid gap-2 sm:grid-cols-[9rem_1fr]"><div className="relative aspect-[4/3] overflow-hidden rounded-md bg-black"><Image alt={editingEntry.imageAlt || editingEntry.title} className="object-cover" fill sizes="144px" src={editingEntry.imageUrl} /></div><div className="grid content-start gap-2"><input aria-label="Article image alternative text" className={`h-10 rounded-md border px-3 text-sm outline-none ${fieldClass}`} onChange={(event) => updateEntry(editingEntry.id, { imageAlt: event.target.value })} placeholder="Describe the image" value={editingEntry.imageAlt ?? ""} /><button className="flex h-9 items-center justify-center gap-2 rounded-md border border-[#d9a29d] text-xs font-semibold text-[#9f1f17]" onClick={() => updateEntry(editingEntry.id, { imageAlt: "", imageGalleryId: "", imagePhotoId: "", imageUrl: "" })} type="button"><X className="size-3.5" /> Remove image</button></div></div> : null}
          {photoPickerId === editingEntry.id ? <div className="mt-3"><label className="grid gap-1 text-xs font-medium">Portfolio<select className={`h-10 rounded-md border px-3 text-sm font-normal outline-none ${fieldClass}`} onChange={(event) => setPhotoGalleryId(event.target.value)} value={photoGalleryId}><option value="">All portfolios</option>{libraryGalleries.map(([galleryId, galleryName]) => <option key={galleryId} value={galleryId}>{galleryName}</option>)}</select></label><input className={`mt-3 h-10 w-full rounded-md border px-3 text-sm outline-none ${fieldClass}`} onChange={(event) => setPhotoQuery(event.target.value)} placeholder="Search your Library" value={photoQuery} /><div className="mt-2 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto">{filteredLibraryItems.map((item) => <button className="group relative aspect-[4/3] overflow-hidden rounded-md bg-black" key={item.key} onClick={() => { updateEntry(editingEntry.id, { imageAlt: item.title, imageGalleryId: item.galleryId, imagePhotoId: item.photoId, imageUrl: item.source }); setPhotoPickerId(""); setPhotoGalleryId(""); setPhotoQuery("") }} type="button"><Image alt={item.title} className="object-cover" fill sizes="150px" src={item.source} /><span className="absolute inset-x-0 bottom-0 bg-black/70 px-2 py-1 text-left text-[11px] text-white"><span className="block truncate">{item.title}</span><span className="block truncate font-normal text-white/70">{item.galleryName}</span></span></button>)}</div>{filteredLibraryItems.length === 0 ? <p className={`mt-3 text-xs ${mutedTextClass}`}>No Library images match that portfolio and search.</p> : null}</div> : null}
        </div>
      </div>
    </div>
  )
}
