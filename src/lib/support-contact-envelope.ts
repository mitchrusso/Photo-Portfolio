/** Only unwrap PhotoView's authenticated contact-form envelope, never a
 * customer's arbitrary forwarded text or Reply-To on ordinary email. */
export function supportContactSender(input: {
  fromEmail: string
  configuredSenderEmail: string
  replyToEmail: string
  subject: string
  body: string
  authenticationResults: string
}) {
  if (!input.configuredSenderEmail || input.fromEmail !== input.configuredSenderEmail
    || !/^\[PhotoView\.io contact\] /i.test(input.subject)) return null
  if (!/^\s*mx\.google\.com;/i.test(input.authenticationResults)) return null
  const authenticated = input.authenticationResults.split(';').some(part =>
    /\bdkim=pass\b/i.test(part) && /\bheader\.d=photoview\.io(?:\s|$)/i.test(part))
  if (!authenticated) return null
  const match = /^From: ([^\r\n<>]{1,120}) <([^\s<>]+@[^\s<>]+)>\nSubject: [^\n]+\n\n/.exec(input.body)
  if (!match || match[2].toLowerCase() !== input.replyToEmail.toLowerCase()) return null
  return { email: match[2].toLowerCase(), name: match[1].trim() }
}
