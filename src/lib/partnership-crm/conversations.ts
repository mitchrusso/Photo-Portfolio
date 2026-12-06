export type ConversationMessage = {
  direction: string
  fromEmail: string
  gmailDate: string
  id: string
  snippet: string
  subject: string
  threadId: string
  toEmails: string[]
}

export type ConversationThread = {
  id: string
  lastMessageAt: string
  messages: ConversationMessage[]
  subject: string
}

export function groupConversationThreads(messages: ConversationMessage[]): ConversationThread[] {
  const grouped = new Map<string, ConversationMessage[]>()

  for (const message of messages) {
    const thread = grouped.get(message.threadId) || []
    thread.push(message)
    grouped.set(message.threadId, thread)
  }

  return [...grouped.entries()]
    .map(([id, threadMessages]) => {
      const sorted = [...threadMessages].sort((left, right) => new Date(left.gmailDate).getTime() - new Date(right.gmailDate).getTime())
      const latest = sorted.at(-1)!
      return {
        id,
        lastMessageAt: latest.gmailDate,
        messages: sorted,
        subject: [...sorted].reverse().find((message) => message.subject.trim())?.subject || "(No subject)",
      }
    })
    .sort((left, right) => new Date(right.lastMessageAt).getTime() - new Date(left.lastMessageAt).getTime())
}
