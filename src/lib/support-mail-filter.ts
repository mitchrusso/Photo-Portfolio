export type SupportMailFilterInput = {
  body?: string
  fromEmail: string
  isBulkAutomated?: boolean
  subject: string
}

export function ignoreSupportMailboxMessage(input: SupportMailFilterInput) {
  const fromEmail = input.fromEmail.trim().toLowerCase()
  const value = `${input.fromEmail} ${input.subject}`.toLowerCase()
  const body = input.body ?? ""
  const selfGeneratedOperationalAlert = fromEmail === "support@photoview.io"
  const reactionOnlyNotification = /^\s*\[[^\]\r\n]{1,32}\]\s+[^\r\n]+\s+reacted to your message\s*:/i.test(body)
  const commercialPitch = [
    /\b(?:backlinks?|do[ -]?follow|domain rating|seo (?:review|equity)|sponsored (?:post|listing))\b/i,
    /\b(?:launch|list|submit|feature)\b[\s\S]{0,80}\b(?:directory|marketplace|platform|feed|homepage|product page)\b/i,
  ].some((pattern) => pattern.test(body))
    && /\b(?:pricing|\$\d+|one[ -]?time|book (?:a )?call|launch .{0,30}now|submit directly|what you get)\b/i.test(body)
    && /\b(?:founder|sales|partnership|promotion|visibility|buyers?|customers?)\b/i.test(body)
  return Boolean(input.isBulkAutomated)
    || selfGeneratedOperationalAlert
    || reactionOnlyNotification
    || commercialPitch
    || /mailer-daemon|postmaster|delivery status notification|undeliverable|do-not-reply|donotreply|no-reply/.test(value)
}
