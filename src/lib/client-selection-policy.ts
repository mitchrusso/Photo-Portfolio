import { z } from "zod"

export const clientSelectionInput = z.discriminatedUnion("action", [
  z.object({ action: z.literal("complete") }).strict(),
  z.object({ action: z.literal("start"), name: z.string().trim().min(1).max(80) }).strict(),
  z.object({ action: z.literal("save"), photoId: z.string().min(1).max(200), decision: z.boolean().nullable(), comment: z.string().trim().max(2000), version: z.string().datetime().nullable() }).strict(),
])
export function selectionStatus(value: boolean | null) {
  return value === true ? "Selected" : value === false ? "Not selected" : "Not reviewed"
}
export function selectionAccessAllowed(input: {
  enabled: boolean; archived: boolean; hidden?: boolean; privacy: string;
  parentUnlocked: boolean; portfolioUnlocked: boolean; shareAllowed: boolean;
}) {
  if (!input.enabled || input.archived || input.hidden || !input.parentUnlocked) return false
  if (input.privacy === "PRIVATE" || input.privacy === "CLIENT_PORTAL") return false
  if (input.privacy === "UNLISTED" && !input.shareAllowed) return false
  if (input.privacy === "PASSWORD" && !input.portfolioUnlocked) return false
  return true
}
