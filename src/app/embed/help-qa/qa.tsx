"use client"
import { useState } from "react"
import { AskAiHelp } from "@/components/ai/ask-ai-help"
import { ToursWalkthrough } from "@/components/website/merlin-walkthrough"
export function HelpQa() {
  const [destination, setDestination] = useState("None")
  return <main className="min-h-screen bg-white p-8 text-black">
    <h1 className="text-2xl font-semibold">Help component verification</h1>
    <p className="my-4">Local test screen. Tour destinations are displayed here; this does not change subscriber settings.</p>
    <AskAiHelp helpContext="Settings" />
    <ToursWalkthrough context="settings" onNavigate={(value) => setDestination(JSON.stringify(value))} />
    <p role="status">Destination: {destination}</p>
  </main>
}
