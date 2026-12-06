import { auth } from "@/auth"
import { DashboardTelemetry } from "@/components/analytics/dashboard-telemetry"
import { SubscriberFeedback } from "@/components/feedback/subscriber-feedback"
import { RegistrationSetup, type RegistrationContext } from "@/components/auth/registration-setup"
import { PortfolioDashboard } from "@/components/portfolio/portfolio-dashboard"
import { getWorkspacePortfolioGroups } from "@/lib/portfolio-groups"
import { getWorkspacePortfolioGalleries } from "@/lib/portfolio-persistence"
import { getSubscriberOnboardingProgress } from "@/lib/onboarding-progress"
import { getSubscriberServiceNotice } from "@/lib/operational-monitoring"
import { isSubscriberWelcomeTourPending } from "@/lib/subscriber-welcome"
import { getWorkspaceEntitlement } from "@/lib/subscription-entitlements"
import { getPrismaClient } from "@/lib/db"

type DashboardPageProps = {
  searchParams?: Promise<{ welcome?: string }>
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const resolvedSearchParams = await searchParams
  const session = await auth()
  if (session?.user?.subscriptionStatus === "SETUP_REQUIRED") {
    const account = await getPrismaClient().user.findUnique({
      select: { registrationSetup: true },
      where: { id: session.user.id },
    })
    const saved = account?.registrationSetup && typeof account.registrationSetup === "object" && !Array.isArray(account.registrationSetup)
      ? account.registrationSetup as Record<string, unknown>
      : {}
    const initialContext: RegistrationContext = {
      billingCycle: saved.billingCycle === "annual" ? "annual" : "monthly",
      couponCode: typeof saved.couponCode === "string" ? saved.couponCode : "",
      firstName: typeof saved.firstName === "string" ? saved.firstName : "",
      planSlug: typeof saved.planSlug === "string" ? saved.planSlug : "starter",
      referralCode: typeof saved.referralCode === "string" ? saved.referralCode : "",
      utmCampaign: typeof saved.utmCampaign === "string" ? saved.utmCampaign : "",
      utmContent: typeof saved.utmContent === "string" ? saved.utmContent : "",
      utmMedium: typeof saved.utmMedium === "string" ? saved.utmMedium : "",
      utmSource: typeof saved.utmSource === "string" ? saved.utmSource : "",
    }
    return <RegistrationSetup email={session.user.email?.trim() ?? ""} initialContext={initialContext} />
  }
  const galleries = session?.user?.workspaceId
    ? await getWorkspacePortfolioGalleries(session.user.workspaceId)
    : []
  const portfolioGroups = session?.user?.workspaceId
    ? await getWorkspacePortfolioGroups(session.user.workspaceId)
    : []
  const entitlement = session?.user?.workspaceId
    ? await getWorkspaceEntitlement(session.user.workspaceId)
    : null
  const onboardingProgress = session?.user?.workspaceId
    ? await getSubscriberOnboardingProgress(session.user.workspaceId)
    : null
  const serviceNotice = session?.user?.workspaceId
    ? await getSubscriberServiceNotice()
    : null
  const welcomeTourPending = session?.user?.workspaceId
    ? await isSubscriberWelcomeTourPending(session.user.workspaceId)
    : false

  return (
    <>
      {session?.user?.workspaceId ? <DashboardTelemetry workspaceId={session.user.workspaceId} /> : null}
      <PortfolioDashboard
        initialGalleries={galleries}
        initialPortfolioGroups={portfolioGroups}
        initialOnboardingProgress={onboardingProgress}
        initialWelcomeTourPending={welcomeTourPending || (process.env.NODE_ENV !== "production" && resolvedSearchParams?.welcome === "1")}
        loginSessionId={session?.user?.loginSessionId ?? "current-login"}
        readOnlyReason={entitlement && entitlement.mode !== "write" ? entitlement.message : null}
        serviceNotice={serviceNotice}
        storageLimitBytes={entitlement?.storageLimitBytes ?? 0}
        subscriberEmail={session?.user?.email?.trim() || "Email unavailable"}
        subscriberName={session?.user?.name?.trim() || "Your portfolio"}
        workspaceSlug={session?.user?.workspaceSlug ?? ""}
      />
      <SubscriberFeedback
        subscriberEmail={session?.user?.email?.trim() || ""}
        subscriberName={session?.user?.name?.trim() || ""}
      />
    </>
  )
}
