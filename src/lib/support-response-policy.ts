// Topic relevance is not evidence that an answer resolves the subscriber's
// question. Recognize legacy producers, including their bounce recoveries.
// Reviewed agent replies also use support_verified_answer: never block that
// source alone, or ordinary support-answer / support-correction delivery keys.
export function isUnreviewedSupportRecipe(message: {
  source: string
  deliveryKey: string
  resolutionNote?: string | null
}) {
  return ["support_verified_followup_answer", "support_verified_escalation_recovery"].includes(message.source)
    || /^(support-followup-answer:|support-escalated-answer:)/.test(message.deliveryKey)
    || (message.deliveryKey.startsWith("support-ack:")
      && ["support_verified_answer", "support_delivery_recovery_plain_text"].includes(message.source))
    || /(?:answered (?:follow-up )?from|recovered escalation with) verified help recipe /i.test(message.resolutionNote ?? "")
}
