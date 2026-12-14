import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { PlatformAnalyticsDashboard } from "@/components/admin/platform-analytics-dashboard"
import { isAdminSession } from "@/lib/admin-access"
import { hasValidSuperAdminMfa } from "@/lib/admin-mfa"
import { getPlatformAnalytics, type AnalyticsRangeDays } from "@/lib/admin-platform-analytics"
import { getPlatformAnalyticsPreviewFixture } from "@/lib/admin-platform-analytics-fixture"
import { adminAccessDeniedPath } from "@/lib/login-return-path"

export const dynamic = "force-dynamic"

type AnalyticsPageProps = {
  searchParams?: Promise<{ range?: string }>
}

function readRange(value?: string): AnalyticsRangeDays {
  if (value === "7") return 7
  if (value === "90") return 90
  return 30
}

export default async function AnalyticsPage({ searchParams }: AnalyticsPageProps) {
  const session = await auth()
  const isLocalPreview = process.env.NODE_ENV === "development"
  if (!session?.user) redirect("/login?next=%2Fadmin%2Fanalytics")
  if (!isLocalPreview && !isAdminSession(session)) redirect(adminAccessDeniedPath("/admin/analytics"))
  if (!isLocalPreview && !(await hasValidSuperAdminMfa(session))) redirect("/admin/verify?next=%2Fadmin%2Fanalytics")

  const params = await searchParams
  const range = readRange(params?.range)
  const usesPreviewData = isLocalPreview && !process.env.DATABASE_URL
  const data = usesPreviewData
    ? getPlatformAnalyticsPreviewFixture(range)
    : await getPlatformAnalytics(range)
  return <PlatformAnalyticsDashboard data={data} usesPreviewData={usesPreviewData} />
}
