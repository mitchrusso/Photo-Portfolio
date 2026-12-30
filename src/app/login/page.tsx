import { auth } from "@/auth"
import { Camera, LockKeyhole, Mail } from "lucide-react"
import { MagicLoginForm } from "@/components/auth/magic-login-form"
import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { resolveLoginReturnPath, WEBSITE_BUILDER_RETURN_PATH } from "@/lib/login-return-path"

export const metadata: Metadata = {
  alternates: { canonical: "/login" },
  description: "Sign in securely to your PhotoView.io subscriber dashboard.",
  robots: { follow: true, index: false },
  title: "Subscriber Login | PhotoView.io",
}

type LoginPageProps = {
  searchParams?: Promise<{
    email?: string
    error?: string
    next?: string
    reason?: string
    sent?: string
    testimonial?: string
  }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth()
  const params = await searchParams
  const returnPath = resolveLoginReturnPath(params?.next)

  if (session?.user) {
    redirect(returnPath)
  }

  const desktopConnectionRequested = returnPath.startsWith("/archive/connect")
  const linkSent = params?.sent === "1"
  const subscriberEmail = params?.email ?? ""
  const testimonial = params?.testimonial === "1"
  const adminLoginRequested = params?.reason === "admin-required"
  const restartLoginHref = `/login?next=${encodeURIComponent(returnPath)}${adminLoginRequested ? "&reason=admin-required" : ""}${testimonial ? "&testimonial=1" : ""}`

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-5 text-[#1f211e]">
      <div className="w-full max-w-md rounded-md border border-[#ded8cc] bg-white p-6 shadow-[0_18px_55px_rgba(42,48,43,0.10)]">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-[#d8a84f] text-black">
            <Camera className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">PhotoView.io login</h1>
            <p className="text-sm text-[#6f685d]">Subscriber access check</p>
          </div>
        </div>
        {adminLoginRequested ? (
          <p className="mt-5 rounded-md border border-[#e0bd69] bg-[#fff8e8] px-4 py-3 text-sm leading-6 text-[#735223]" role="status">
            <span className="font-semibold">Sign in with the PhotoView administrator email.</span>{" "}
            Enter the email below and use the secure link we send. After confirmation, PhotoView will return you to administration.
          </p>
        ) : null}
        {linkSent ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-md border border-[#bdd5c8] bg-[#eef7f3] p-4">
              <Mail className="size-5 text-[#426b58]" />
              <h2 className="mt-3 text-base font-semibold text-[#1d2b22]">Check your inbox</h2>
              <p className="mt-2 text-sm leading-6 text-[#4f6258]">
                If <span className="font-semibold">{subscriberEmail}</span> belongs to an eligible PhotoView.io account, a secure one-time login email is on its way. Open the newest email, select <span className="font-semibold">Log in to PhotoView.io</span>, and then confirm {desktopConnectionRequested ? "to return to your desktop account confirmation." : "to open your dashboard."}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#687a70]">The link expires in 15 minutes and can only be used once.</p>
              <p className="mt-2 text-xs leading-5 text-[#687a70]">Delivery can take a few minutes, especially with Yahoo. Use only the newest link if you request another.</p>
            </div>
            <MagicLoginForm defaultEmail={subscriberEmail} resend returnPath={returnPath} testimonial={testimonial} />
            <Link className="block text-center text-sm text-[#6f685d] hover:text-[#1d2b22]" href={restartLoginHref}>
              Use a different email
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6 rounded-md border border-[#ead7aa] bg-[#fffaf0] p-4">
              <LockKeyhole className="size-5 text-[#b8862e]" />
              <p className="mt-3 text-sm leading-6 text-[#625948]">
                {desktopConnectionRequested ? "Sign in with your PhotoView subscription email. Your secure email link will return you to the page where you confirm this computer. Keep the desktop app open; there is no connection code to copy." : "Enter the email used for your trial or paid subscription. We will send a secure one-time login link to that inbox before opening the dashboard."}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#786e5d]">
                On a private device, one successful link keeps you signed in for up to 30 days. Log out when using a shared computer.
              </p>
            </div>
            {params?.error ? (
              <p className="mt-3 rounded-md border border-[#d8a84f]/45 bg-[#fff5d8] px-3 py-2 text-sm text-[#735223]" role="alert">
                {params.error === "email-required"
                  ? "Please enter your subscriber email."
                  : params.error === "trial-canceled"
                      ? "Your trial access has been ended. Start a new registration if you want to continue."
                    : "That secure link is invalid or has expired. Request a fresh link below."}
              </p>
            ) : null}
            {!adminLoginRequested && !desktopConnectionRequested ? (
              <>
                <Link
                  className="mt-5 flex min-h-11 w-full items-center justify-center rounded-md border border-[#1d2b22] bg-white px-4 text-sm font-semibold text-[#1d2b22] hover:bg-[#eef7f3]"
                  href={WEBSITE_BUILDER_RETURN_PATH}
                >
                  Return to your builder
                </Link>
                <p className="mt-2 text-center text-xs leading-5 text-[#6f685d]">
                  If this device still recognizes you, PhotoView opens your saved website work immediately.
                </p>
                <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-[#948b7e]" aria-hidden="true">
                  <span className="h-px flex-1 bg-[#ded8cc]" />
                  Or email a new link
                  <span className="h-px flex-1 bg-[#ded8cc]" />
                </div>
              </>
            ) : null}
            <MagicLoginForm defaultEmail={subscriberEmail} returnPath={returnPath} testimonial={testimonial} />
          </>
        )}
        <div className="mt-4 rounded-md border border-[#ead7aa] bg-[#fffaf0] p-3 text-center text-sm text-[#625948]">
          Have an invitation code? It must be activated before your first login.{" "}
          <Link className="font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href="/register#couponCode">
            Accept an invitation
          </Link>
        </div>
        <Link className="mt-4 block text-center text-sm text-[#6f685d] hover:text-[#1d2b22]" href="/">
          Back to PhotoView.io
        </Link>
      </div>
    </main>
  )
}
