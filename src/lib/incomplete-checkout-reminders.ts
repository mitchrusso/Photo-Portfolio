export const incompleteCheckoutReminderStages = [
  { delayMs: 60 * 60 * 1000, key: "checkout_completion_reminder_1", stage: 1 },
  { delayMs: 3 * 24 * 60 * 60 * 1000, key: "checkout_completion_reminder_2", stage: 2 },
  { delayMs: 7 * 24 * 60 * 60 * 1000, key: "checkout_completion_reminder_3", stage: 3 },
] as const

export type IncompleteCheckoutReminderKey = typeof incompleteCheckoutReminderStages[number]["key"]

type ReminderDelivery = {
  automationKey: string
  sentAt: Date | null
  status: string
}

export function isIncompleteCheckoutEligible(input: {
  status: string
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
}) {
  return input.status === "INCOMPLETE" && !input.stripeCustomerId && !input.stripeSubscriptionId
}

export function getNextIncompleteCheckoutReminder(input: {
  createdAt: Date
  deliveries: ReminderDelivery[]
  now: Date
}) {
  let priorSentAt = input.createdAt

  for (const stage of incompleteCheckoutReminderStages) {
    const successfulDelivery = input.deliveries.find(
      (delivery) => delivery.automationKey === stage.key && delivery.status === "SENT" && delivery.sentAt,
    )
    if (successfulDelivery?.sentAt) {
      priorSentAt = successfulDelivery.sentAt
      continue
    }

    const dueAt = new Date(priorSentAt.getTime() + stage.delayMs)
    return dueAt <= input.now ? { ...stage, dueAt } : null
  }

  return null
}
