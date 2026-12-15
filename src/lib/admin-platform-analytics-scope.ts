export type AnalyticsAccountScope = {
  accessDisabledAt: Date | string | null
  deletionScheduledAt: Date | string | null
  subscription: {
    cancelAtPeriodEnd: boolean
    status: string
  } | null
}

export function isAnalyticsEligibleAccount(account: AnalyticsAccountScope) {
  if (account.accessDisabledAt || account.deletionScheduledAt) return false
  if (!account.subscription || account.subscription.cancelAtPeriodEnd) return false
  return account.subscription.status === "ACTIVE" || account.subscription.status === "TRIALING"
}
