export function buildSupportMailboxSearchQuery(email: string, after: Date) {
  const mailbox = email.trim().toLowerCase()
  const afterSeconds = Math.floor(after.getTime() / 1000)
  return `in:anywhere after:${afterSeconds} -from:${mailbox}`
}
