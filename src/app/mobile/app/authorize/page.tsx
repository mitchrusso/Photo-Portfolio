import Link from "next/link"
import { getMobileLoginRequest } from "@/lib/mobile-app-auth"

type MobileAuthorizePageProps = {
  searchParams: Promise<{ error?: string; token?: string }>
}

export const dynamic = "force-dynamic"

export default async function MobileAuthorizePage({ searchParams }: MobileAuthorizePageProps) {
  const query = await searchParams
  const token = query.token?.trim() ?? ""
  const loginRequest = token ? await getMobileLoginRequest(token) : null

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f3ec] px-5 py-12 text-[#1d1d1b]">
      <section className="w-full max-w-lg rounded-2xl border border-[#ded4c4] bg-white p-7 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#a66b13]">PhotoView Galleries</p>
        {loginRequest ? (
          <>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">Connect this iPhone</h1>
            <p className="mt-4 text-sm leading-6 text-[#655f56]">
              Confirm access for <strong className="text-[#1d1d1b]">{loginRequest.email}</strong>. PhotoView will return you to the app, where your galleries can be viewed and shared.
            </p>
            <form action="/api/mobile/auth/authorize" className="mt-7" method="post">
              <input name="token" type="hidden" value={token} />
              <button className="w-full rounded-lg bg-[#1f2a24] px-5 py-3 text-sm font-semibold text-white" type="submit">
                Open PhotoView Galleries
              </button>
            </form>
            <p className="mt-5 text-xs leading-5 text-[#7a7267]">This one-time link expires shortly and connects only the device that requested it.</p>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">This link is no longer available</h1>
            <p className="mt-4 text-sm leading-6 text-[#655f56]">Return to the PhotoView Galleries app and request a new secure link.</p>
            <Link className="mt-7 inline-flex text-sm font-semibold text-[#1f2a24] underline" href="/">Visit PhotoView.io</Link>
          </>
        )}
      </section>
    </main>
  )
}
