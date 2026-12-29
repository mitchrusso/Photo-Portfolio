export type SupportMailFilterInput = {
  body?: string
  fromEmail: string
  isBulkAutomated?: boolean
  subject: string
  existingCase?: boolean
}

export function ignoreSupportMailboxMessage(input: SupportMailFilterInput) {
  const fromEmail = input.fromEmail.trim().toLowerCase()
  const value = `${input.fromEmail} ${input.subject}`.toLowerCase()
  const body = input.body ?? ""
  // Narrow unsolicited invitations, not a customer's question about a
  // directory/community or quoted marketing in an existing support reply.
  const asksForSupport = /\b(?:cannot|can't|unable|broken|error|doesn.t work|not working|how (?:do|can)|help me|my (?:account|website|portfolio|gallery)|refund|charged)\b/i.test(body)
  const founderCommunityInvitation = !input.existingCase && !asksForSupport
    && /\bfounder(?:[ -]helping[ -]founder| community|s?[^\n]{0,60}lonely journey)\b/i.test(body)
    && /\b(?:join|signup|sign up)\b/i.test(body)
    && /\b(?:referral|upgrade[^\n]{0,60}free|growth plan|rc=)\b/i.test(body)
  const directoryInvitation = !input.existingCase && !asksForSupport
    && /\b(?:submit your (?:tool|saas)|get listed|getting listed)\b/i.test(body)
    && /\b(?:dofollow|backlink)\b/i.test(body)
    && /\b(?:directory|founders|makers)\b/i.test(body)
  const selfGeneratedOperationalAlert = fromEmail === "support@photoview.io"
  const reactionOnlyNotification = /^\s*\[[^\]\r\n]{1,32}\]\s+[^\r\n]+\s+reacted to your message\s*:/i.test(body)
  const commercialPitch = [
    /\b(?:backlinks?|do[ -]?follow|domain rating|seo (?:review|equity)|sponsored (?:post|listing))\b/i,
    /\b(?:launch|list|submit|feature)\b[\s\S]{0,80}\b(?:directory|marketplace|platform|feed|homepage|product page)\b/i,
  ].some((pattern) => pattern.test(body))
    && /\b(?:pricing|\$\d+|one[ -]?time|book (?:a )?call|launch .{0,30}now|submit directly|what you get)\b/i.test(body)
    && /\b(?:founder|sales|partnership|promotion|visibility|buyers?|customers?)\b/i.test(body)
  const unsolicitedDraftListing = /\b(?:launch board|launch directory|product directory|weekly launch)\b/i.test(body)
    && /\b(?:listing|profile)\b[\s\S]{0,120}\b(?:draft|claim(?:ing)?|goes live|approved)\b/i.test(body)
    && /\b(?:followed link|backlink|badge|fast track|free|founder)\b/i.test(body)
  return Boolean(input.isBulkAutomated)
    || selfGeneratedOperationalAlert
    || reactionOnlyNotification
    || founderCommunityInvitation
    || directoryInvitation
    || commercialPitch
    || unsolicitedDraftListing
    || /mailer-daemon|postmaster|delivery status notification|undeliverable|do-not-reply|donotreply|no-reply|noreply/.test(value)
}
