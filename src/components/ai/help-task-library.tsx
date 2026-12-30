"use client"

import { useState } from "react"
import type { AiHelpRecipe } from "@/lib/ai-help-recipes"

export function HelpTaskLibrary({ recipes }: { recipes: AiHelpRecipe[] }) {
  const [query, setQuery] = useState("")
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const matches = recipes.filter((recipe) => {
    const text = [recipe.topic, ...recipe.questions, ...recipe.steps].join(" ").toLowerCase()
    return terms.every((term) => text.includes(term))
  })
  return <section className="mb-14 rounded-md border border-[#ded8cc] bg-white p-6" aria-labelledby="task-library-title">
    <h2 className="text-2xl font-semibold" id="task-library-title">Find instructions for a task</h2>
    <label className="mt-4 grid gap-2 text-sm font-medium">Search help
      <input className="min-h-11 rounded-md border border-[#d7cec0] px-3 text-base" onChange={(event) => setQuery(event.target.value)} placeholder="Try Archive, client comments, watermark, or template" type="search" value={query} />
    </label>
    <p className="my-3 text-sm text-[#6f685d]" role="status">{matches.length} tasks found</p>
    <div className="max-h-[32rem] overflow-y-auto">
      {matches.map((recipe) => <details className="border-t border-[#e5ded2] py-3" key={recipe.id}>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">{recipe.questions[0] ? recipe.questions[0].charAt(0).toUpperCase() + recipe.questions[0].slice(1) : recipe.topic}</summary>
        <ol className="list-decimal space-y-3 pb-3 pl-6 text-sm leading-6 text-[#5f594f]">{recipe.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
        {recipe.guideHref ? <a className="inline-block min-h-11 py-2 text-sm font-semibold underline" href={recipe.guideHref}>Read the complete guide</a> : null}
      </details>)}
      {!matches.length && <p className="py-4 text-sm">Try fewer words, or use Ask AI How To with the page name and what you want to do.</p>}
    </div>
  </section>
}
