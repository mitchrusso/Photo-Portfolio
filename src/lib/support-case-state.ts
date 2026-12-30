export const resolvedSupportStatuses = ["ANSWERED", "FIXED", "CLOSED"] as const

const MAGIC_LOGIN_REPLY_SUBJECT = /^re:\s*Your PhotoView\.io login link \[[A-F0-9]{6}\]\s*$/i

export type SupportMessageType = "bug" | "feedback" | "improvement" | "question"

export function isMagicLoginReplySubject(subject: string) {
  return MAGIC_LOGIN_REPLY_SUBJECT.test(subject.trim())
}

function cleanSupportText(value: string, max: number) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max)
}

export function classifySupportMessage(subject: string, body: string): SupportMessageType {
  const value = `${subject}\n${newestSupportReplyText(body)}`.toLowerCase().replace(/[’‘]/g, "'")
  const recurringProblem = /\b(?:happened|problem|issue) (?:before|again)\b|\bsupport had to\b/.test(value) && /\b(?:can(?:not|'t) (?:figure out|fix|resolve)|still (?:broken|not working)|happening again)\b/.test(value)
  if (recurringProblem) return "bug"
  const improvementRequest = /\b(feature request|suggestion|would be (?:great|helpful)|would it be possible|please add|could you add|wish (?:i|we) could|additional guidance|would help (?:people|folks|users|customers))\b/.test(value)
  const activeProblem = /\b(error|bug|broken|doesn'?t work|not working|not showing|nothing showing|does not show(?: up)?|doesn'?t show(?: up)?|crash|failed|failure|404|unable to|cannot|can'?t sign in|timeout)\b/.test(value)
  const resolvedProblem = /\b(?:is|are|now) (?:showing|working)|\bworks? after\b|\bafter (?:i|we) (?:selected|enabled|turned on)\b/.test(value)
  if (improvementRequest && (!activeProblem || resolvedProblem)) return "improvement"
  if (/\b(can(?:not|'t) find|where (?:is|do)|how do i|how can i)\b/.test(value) && !/\b(404|error|broken|crash|failed|failure|timeout)\b/.test(value)) return "question"
  if (activeProblem) return "bug"
  if (/\?|\b(how do i|how can i|where (?:is|do)|can i|what is|why does|help me)\b/.test(value)) return "question"
  return "feedback"
}

export function supportIntakeType(selectedType: SupportMessageType, subject: string, body: string): SupportMessageType {
  const inferredType = classifySupportMessage(subject, body)
  if (selectedType === "feedback") return inferredType
  if (selectedType === "bug" && inferredType === "improvement") return inferredType
  return selectedType
}

export function supportReplyTransition(
  report: { message: string; type: string },
  message: { body: string; subject: string },
  now = new Date(),
) {
  const replyType = classifySupportMessage(message.subject, message.body)
  if (replyType === "bug") {
    return {
      attemptCount: 0,
      deliveredAt: null,
      escalatedAt: null,
      escalationReason: null,
      fixedAt: null,
      leaseExpiresAt: null,
      leaseId: null,
      lifecycleState: "QUEUED",
      message: cleanSupportText(`${report.message}\n\nLatest subscriber follow-up:\n${message.body}`, 20_000),
      nextAttemptAt: now,
      resolvedAt: null,
      responseAcceptedAt: null,
      status: "PENDING_REPAIR",
      type: "bug",
    }
  }
  if (replyType === "improvement") {
    return {
      escalatedAt: null,
      escalationReason: null,
      leaseExpiresAt: null,
      leaseId: null,
      lifecycleState: "AWAITING_PRODUCT_REVIEW",
      resolvedAt: null,
      status: "AWAITING_APPROVAL",
      type: "improvement",
    }
  }
  return {
    escalatedAt: now,
    escalationReason: "The subscriber replied and needs a follow-up.",
    leaseExpiresAt: null,
    leaseId: null,
    lifecycleState: "ESCALATED",
    resolvedAt: null,
    status: "RECEIVED",
    type: replyType,
  }
}

export function isResolvedSupportStatus(status: string) {
  return (resolvedSupportStatuses as readonly string[]).includes(status)
}

const supportStatusRank: Record<string, number> = {
  RECEIVED: 0,
  AWAITING_APPROVAL: 1,
  IMPLEMENTATION_QUEUED: 2,
  ANSWERED: 2,
  DECLINED: 3,
  IMPLEMENTED: 3,
  FIXED: 3,
  CLOSED: 4,
}

export function canAdvanceSupportStatus(currentStatus: string, targetStatus: string) {
  const currentRank = supportStatusRank[currentStatus]
  const targetRank = supportStatusRank[targetStatus]
  if (currentRank === undefined || targetRank === undefined) return true
  return targetRank >= currentRank
}

export function isCurrentSupportResponse(responseAcceptedAt: Date | null, sentAt: Date | null) {
  return Boolean(responseAcceptedAt && sentAt && responseAcceptedAt.getTime() === sentAt.getTime())
}

export function newestSupportReplyText(body: string) {
  return body
    .split(/\n\s*(?:On .+wrote:|Am .+ schrieb(?: .+)?:|From:|Von:|-----Original Message-----|-----Ursprüngliche Nachricht-----)\s*/i, 1)[0]
    .split("\n")
    .filter((line) => !/^\s*>/.test(line))
    .join("\n")
    .trim()
}

export function isDirectSupportQuestion(body: string) {
  const text = newestSupportReplyText(body)
  if (!text) return false
  if (text.includes("?")) return true
  return /\b(?:how (?:do|can|should|would|to)|where (?:do|can|is|are)|what (?:is|are|does|do|should|can)|why (?:is|are|does|do|can)|can you|could you|would you|please (?:show|tell|explain|help)|i (?:need|want|would like) (?:to know|help|instructions)|help me|need help|unable to|can't|cannot|not working|doesn't work|does not work|isn't working|is not working)\b/i.test(text)
}

export function isBenignClosingReply(body: string) {
  const reply = newestSupportReplyText(body).slice(0, 800)
  if (!reply || reply.includes("?")) return false
  const issueText = reply
    .replace(/\bnot\s+to\s+mention\b/gi, "")
    .replace(/\b(?:without|no)\s+(?:an?\s+)?(?:issue|issues|problem|problems|error|errors)\b/gi, "")
    .replace(
      /\b(?:honestly,\s*)?(?:i|we)\s+have\s+not\s+yet\s+(?:tested|tried|used|checked)(?:\s+(?:it|the\s+(?:update|feature|change)))?\s*,?\s*but\s+(?:i|we)\s+will\s+(?:do\s+so\s+)?shortly\b/gi,
      "",
    )
  if (/\b(?:but|however|still|not|problem|issue|error|failed|broken|can't|cannot|won't|help)\b/i.test(issueText)) return false
  const isThankYou = /\b(?:thank you|thanks|appreciate)\b/i.test(reply)
  const acknowledgesCompletedWork = /\b(?:implemented|implementation|programmed|programming|made (?:the|this|that) change|added (?:the|this|that) (?:feature|enhancement))\b/i.test(issueText)
  return isThankYou && (
    reply.length <= 200
    || /\b(?:looks? good|works?|working|fixed|resolved|all set|good now|check it out|got it|understood|impressed|love|excellent|perfection?)\b/i.test(issueText)
    || acknowledgesCompletedWork
  )
}
