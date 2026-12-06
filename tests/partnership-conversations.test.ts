import assert from "node:assert/strict"
import test from "node:test"
import { groupConversationThreads, type ConversationMessage } from "../src/lib/partnership-crm/conversations.ts"

function message(overrides: Partial<ConversationMessage>): ConversationMessage {
  return {
    direction: "RECEIVED",
    fromEmail: "partner@example.com",
    gmailDate: "2026-12-01T15:00:00.000Z",
    id: "message-1",
    snippet: "Reply",
    subject: "PhotoView partnership",
    threadId: "thread-1",
    toEmails: ["mitch@photoview.io"],
    ...overrides,
  }
}

test("conversation history groups by Gmail thread and orders both threads and messages", () => {
  const threads = groupConversationThreads([
    message({ gmailDate: "2026-12-03T15:00:00.000Z", id: "reply-1", snippet: "Newest reply" }),
    message({ direction: "SENT", fromEmail: "mitch@photoview.io", gmailDate: "2026-12-01T15:00:00.000Z", id: "sent-1", snippet: "Initial note" }),
    message({ gmailDate: "2026-12-02T15:00:00.000Z", id: "other-1", subject: "Second conversation", threadId: "thread-2" }),
  ])

  assert.deepEqual(threads.map((thread) => thread.id), ["thread-1", "thread-2"])
  assert.deepEqual(threads[0].messages.map((item) => item.id), ["sent-1", "reply-1"])
  assert.equal(threads[0].lastMessageAt, "2026-12-03T15:00:00.000Z")
})

test("conversation history supplies a subject for legacy messages without one", () => {
  const [thread] = groupConversationThreads([message({ subject: "" })])
  assert.equal(thread.subject, "(No subject)")
})
