import { NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import {
  deleteWorkspacePortfolioGroup,
  getWorkspacePortfolioGroups,
  renameWorkspacePortfolioGroup,
  resetWorkspacePortfolioToGroupPresentation,
  restoreWorkspacePortfolioPresentation,
  undoWorkspacePortfolioGroupPresentationApply,
  updateWorkspacePortfolioGroupPresentation,
  updateWorkspacePortfolioGroupProtection,
} from "@/lib/portfolio-groups"
import { getWorkspacePortfolioGalleries } from "@/lib/portfolio-persistence"
import { getSubscriptionWriteBlock } from "@/lib/subscription-api"

type PortfolioGroupRouteProps = {
  params: Promise<{ groupId: string }>
}

const renameGroupSchema = z.object({
  name: z.string().trim().min(1).max(80),
})
const protectionSchema = z.object({
  password: z.string().max(300).optional(),
  passwordProtected: z.boolean(),
  twoFactorEnabled: z.boolean(),
})
const presentationDefaultsSchema = z.object({
  captionAlignment: z.enum(["left", "center", "right"]),
  captionSize: z.enum(["small", "medium", "large"]),
  photoLabelFields: z.array(z.enum(["caption", "title", "file-name"])).max(3),
  portfolioOpenMode: z.enum(["viewer", "thumbnail-grid"]),
  viewerThumbnailSize: z.enum(["small", "medium", "large"]),
})
const presentationActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save-presentation"),
    applyToExisting: z.boolean(),
    defaults: presentationDefaultsSchema,
  }),
  z.object({ action: z.literal("undo-presentation-apply") }),
  z.object({ action: z.literal("reset-portfolio"), portfolioSlug: z.string().trim().min(1).max(200) }),
  z.object({ action: z.literal("restore-portfolio"), portfolioSlug: z.string().trim().min(1).max(200) }),
])

export async function PATCH(request: Request, { params }: PortfolioGroupRouteProps) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const writeBlock = await getSubscriptionWriteBlock(session.user.workspaceId)
  if (writeBlock) return writeBlock

  const body = await request.json().catch(() => null)
  const presentationAction = presentationActionSchema.safeParse(body)
  if (presentationAction.success) {
    const groupId = (await params).groupId
    let result: Record<string, unknown> | null = null
    if (presentationAction.data.action === "save-presentation") {
      result = await updateWorkspacePortfolioGroupPresentation(session.user.workspaceId, groupId, {
        applyToExisting: presentationAction.data.applyToExisting,
        defaults: presentationAction.data.defaults,
      })
    } else if (presentationAction.data.action === "undo-presentation-apply") {
      result = await undoWorkspacePortfolioGroupPresentationApply(session.user.workspaceId, groupId)
    } else if (presentationAction.data.action === "reset-portfolio") {
      result = await resetWorkspacePortfolioToGroupPresentation(
        session.user.workspaceId,
        groupId,
        presentationAction.data.portfolioSlug,
      )
    } else {
      result = await restoreWorkspacePortfolioPresentation(
        session.user.workspaceId,
        groupId,
        presentationAction.data.portfolioSlug,
      )
    }
    if (!result) return NextResponse.json({ error: "Gallery or portfolio not found" }, { status: 404 })
    const [groups, galleries] = await Promise.all([
      getWorkspacePortfolioGroups(session.user.workspaceId),
      getWorkspacePortfolioGalleries(session.user.workspaceId),
    ])
    return NextResponse.json({ ...result, galleries, groups })
  }

  const protection = protectionSchema.safeParse(body)
  if (protection.success) {
    if (
      protection.data.passwordProtected &&
      protection.data.password &&
      protection.data.password.trim().length < 8
    ) {
      return NextResponse.json({ error: "Use at least 8 characters for a new Gallery password." }, { status: 400 })
    }
    try {
      const group = await updateWorkspacePortfolioGroupProtection(
        session.user.workspaceId,
        (await params).groupId,
        protection.data,
      )
      if (!group) return NextResponse.json({ error: "Gallery not found" }, { status: 404 })
      return NextResponse.json({ group })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update Gallery protection"
      return NextResponse.json({ error: message }, { status: 400 })
    }
  }

  const parsed = renameGroupSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Enter a gallery name of 80 characters or fewer." }, { status: 400 })

  try {
    const result = await renameWorkspacePortfolioGroup(
      session.user.workspaceId,
      (await params).groupId,
      parsed.data.name,
    )
    if (!result) return NextResponse.json({ error: "Gallery not found" }, { status: 404 })
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not rename gallery"
    return NextResponse.json({ error: message }, { status: 409 })
  }
}

export async function DELETE(_request: Request, { params }: PortfolioGroupRouteProps) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const writeBlock = await getSubscriptionWriteBlock(session.user.workspaceId)
  if (writeBlock) return writeBlock

  const result = await deleteWorkspacePortfolioGroup(session.user.workspaceId, (await params).groupId)
  if (!result) return NextResponse.json({ error: "Gallery not found" }, { status: 404 })
  if (result.portfolioCount > 0) {
    return NextResponse.json({
      error: `Move or delete the ${result.portfolioCount} portfolio${result.portfolioCount === 1 ? "" : "s"} inside this gallery first. No portfolios or photos were changed.`,
      portfolioCount: result.portfolioCount,
    }, { status: 409 })
  }
  return NextResponse.json({ deleted: result.deleted, ok: true })
}
