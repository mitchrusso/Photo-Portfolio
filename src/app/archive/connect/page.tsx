import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { getPrismaClient } from "@/lib/db"
import { LogoutButton } from "@/components/auth/logout-button"
import { DesktopConnectionApproval } from "./approval"

export const metadata = { title: "Connect PhotoView Archive", robots: { index: false, follow: false } }
export default async function DesktopConnectPage({ searchParams }: { searchParams: Promise<{ request?: string }> }) {
  const { request: id } = await searchParams
  const valid = /^[0-9a-f-]{36}$/i.test(id || "")
  const returnPath = valid ? `/archive/connect?request=${id}` : "/archive/connect"
  const session = await auth()
  if (!session?.user) redirect(`/login?next=${encodeURIComponent(returnPath)}`)
  const pending = valid ? await getPrismaClient().archiveDesktopConnection.findUnique({ where: { id } }) : null
  const source = pending?.status === "APPROVED" ? await getPrismaClient().archiveSource.findUnique({ where: { id: pending.id } }) : null
  const sourceValid = pending?.status !== "APPROVED" || (source && source.status !== "REVOKED" && !source.revokedAt && source.deviceTokenHash === pending.credentialHash)
  const available = sourceValid && pending && pending.expiresAt > new Date() && (pending.status === "PENDING" || pending.workspaceId === session.user.workspaceId)
  return <main className="min-h-screen bg-[#f7f6f1] px-5 py-16 text-[#1d2b22]"><div className="mx-auto max-w-lg rounded-xl border bg-white p-7 shadow-sm">
    <p className="text-sm font-semibold">PhotoView Archive · Connect this computer</p>
    <h1 className="mt-4 text-3xl font-semibold">Confirm your account</h1>
    <p className="mt-4 break-all">Signed in as <strong>{session.user.email}</strong></p>
    {!session.user.workspaceId ? <p className="mt-4" role="alert">This login has no subscriber workspace. Use the email for your PhotoView subscription.</p> : available ? <DesktopConnectionApproval id={pending.id} deviceName={pending.deviceName} initiallyApproved={pending.status === "APPROVED"} /> : <p className="mt-4" role="alert">This connection request is missing or expired. Return to the desktop app and click Connect my account.</p>}
    <LogoutButton className="mt-6 flex items-center gap-2 underline" label="Use a different account" redirectTo={`/login?next=${encodeURIComponent(returnPath)}`} />
  </div></main>
}
