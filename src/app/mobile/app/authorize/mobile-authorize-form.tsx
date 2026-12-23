"use client"

import { FormEvent, useRef, useState } from "react"

export function MobileAuthorizeForm({ token }: { token: string }) {
  const submittingRef = useRef(false)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (submittingRef.current) {
      event.preventDefault()
      return
    }

    submittingRef.current = true
    setSubmitting(true)
  }

  return (
    <form action="/api/mobile/auth/authorize" className="mt-7" method="post" onSubmit={handleSubmit}>
      <input name="token" type="hidden" value={token} />
      <button
        className="w-full rounded-lg bg-[#1f2a24] px-5 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70"
        disabled={submitting}
        type="submit"
      >
        {submitting ? "Preparing PhotoView Galleries…" : "Connect this iPhone"}
      </button>
      <p aria-live="polite" className="mt-3 min-h-5 text-center text-xs text-[#7a7267]">
        {submitting ? "Please wait while PhotoView prepares the secure app handoff." : "You will confirm one final button before the app opens."}
      </p>
    </form>
  )
}
