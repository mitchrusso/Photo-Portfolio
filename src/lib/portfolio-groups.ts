import { getPrismaClient } from "@/lib/db"
import {
  defaultGalleryPresentationDefaults,
  type GalleryPresentationDefaults,
  getGalleryPresentationMode,
  hasGalleryPresentationUndo,
  normalizeGalleryPresentationDefaults,
  portfolioMatchesPresentationGroup,
  restoreGalleryPresentation,
  withGalleryPresentation,
} from "@/lib/gallery-presentation-defaults"
import { hashGalleryPassword } from "@/lib/gallery-access"

export type PortfolioGroupSummary = {
  canUndoPresentationApply: boolean
  id: string
  name: string
  passwordProtected: boolean
  presentationDefaults: GalleryPresentationDefaults
  twoFactorEnabled: boolean
}

export function assignPortfolioGroupIds<T extends { galleryName?: string }>(
  portfolios: T[],
  groups: Array<Pick<PortfolioGroupSummary, "id" | "name">>,
) {
  const groupIdByName = new Map(groups.map((group) => [group.name.trim(), group.id]))
  return portfolios.map((portfolio) => ({
    ...portfolio,
    portfolioGroupId: portfolio.galleryName?.trim()
      ? groupIdByName.get(portfolio.galleryName.trim())
      : "default",
  }))
}

export async function getWorkspacePortfolioGroups(workspaceId: string): Promise<PortfolioGroupSummary[]> {
  const prisma = getPrismaClient()
  const [workspace, groups, portfolios] = await Promise.all([
    prisma.workspace.findUnique({
      select: {
        defaultGalleryPasswordHash: true,
        defaultGalleryPresentation: true,
        defaultGalleryTwoFactorEnabled: true,
      },
      where: { id: workspaceId },
    }),
    prisma.portfolioGroup.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        passwordHash: true,
        presentation: true,
        twoFactorEnabled: true,
      },
      where: { workspaceId },
    }),
    prisma.gallery.findMany({
      select: { settings: true },
      where: { workspaceId },
    }),
  ])

  const settingsRecords = portfolios.map((portfolio) => (
    portfolio.settings && typeof portfolio.settings === "object" && !Array.isArray(portfolio.settings)
      ? portfolio.settings as Record<string, unknown>
      : {}
  ))

  return [
    {
      canUndoPresentationApply: settingsRecords.some((settings) => !String(settings.galleryName ?? "").trim() && hasGalleryPresentationUndo(settings)),
      id: "default",
      name: "My Gallery",
      passwordProtected: Boolean(workspace?.defaultGalleryPasswordHash),
      presentationDefaults: normalizeGalleryPresentationDefaults(workspace?.defaultGalleryPresentation),
      twoFactorEnabled: Boolean(workspace?.defaultGalleryPasswordHash && workspace.defaultGalleryTwoFactorEnabled),
    },
    ...groups.map((group) => ({
      canUndoPresentationApply: settingsRecords.some((settings) => settings.galleryName === group.name && hasGalleryPresentationUndo(settings)),
      id: group.id,
      name: group.name,
      passwordProtected: Boolean(group.passwordHash),
      presentationDefaults: normalizeGalleryPresentationDefaults(group.presentation),
      twoFactorEnabled: Boolean(group.passwordHash && group.twoFactorEnabled),
    })),
  ]
}

export async function getNewPortfolioPresentationSettings(workspaceId: string, galleryName?: string) {
  const prisma = getPrismaClient()
  const normalizedGalleryName = galleryName?.trim() ?? ""
  const storedDefaults = normalizedGalleryName
    ? (await prisma.portfolioGroup.findFirst({
        select: { presentation: true },
        where: { name: normalizedGalleryName, workspaceId },
      }))?.presentation
    : (await prisma.workspace.findUnique({
        select: { defaultGalleryPresentation: true },
        where: { id: workspaceId },
      }))?.defaultGalleryPresentation
  return withGalleryPresentation(
    normalizedGalleryName ? { galleryName: normalizedGalleryName } : {},
    normalizeGalleryPresentationDefaults(storedDefaults),
    { mode: "inherit" },
  )
}

export async function createWorkspacePortfolioGroup(workspaceId: string, name: string): Promise<PortfolioGroupSummary> {
  const prisma = getPrismaClient()
  const normalizedName = name.trim()
  const [duplicate, lastGroup] = await Promise.all([
    prisma.portfolioGroup.findFirst({
      select: { id: true },
      where: { name: normalizedName, workspaceId },
    }),
    prisma.portfolioGroup.findFirst({
      orderBy: { position: "desc" },
      select: { position: true },
      where: { workspaceId },
    }),
  ])
  if (duplicate) throw new Error("A gallery with that name already exists.")

  return prisma.portfolioGroup.create({
    data: {
      name: normalizedName,
      position: (lastGroup?.position ?? -1) + 1,
      presentation: defaultGalleryPresentationDefaults,
      workspaceId,
    },
    select: {
      id: true,
      name: true,
      passwordHash: true,
      presentation: true,
      twoFactorEnabled: true,
    },
  }).then((group) => ({
    canUndoPresentationApply: false,
    id: group.id,
    name: group.name,
    passwordProtected: Boolean(group.passwordHash),
    presentationDefaults: normalizeGalleryPresentationDefaults(group.presentation),
    twoFactorEnabled: group.twoFactorEnabled,
  }))
}

export async function renameWorkspacePortfolioGroup(
  workspaceId: string,
  groupId: string,
  name: string,
): Promise<{ group: PortfolioGroupSummary; updatedPortfolios: number } | null> {
  const prisma = getPrismaClient()
  const normalizedName = name.trim()
  const existing = await prisma.portfolioGroup.findFirst({
    select: { id: true, name: true },
    where: { id: groupId, workspaceId },
  })
  if (!existing) return null

  const duplicate = await prisma.portfolioGroup.findFirst({
    select: { id: true },
    where: { id: { not: groupId }, name: normalizedName, workspaceId },
  })
  if (duplicate) throw new Error("A gallery with that name already exists.")

  const portfolios = await prisma.gallery.findMany({
    select: { id: true, settings: true },
    where: { workspaceId },
  })
  const matchingPortfolios = portfolios.filter((portfolio) => {
    const settings = portfolio.settings
    return Boolean(
      settings &&
      typeof settings === "object" &&
      !Array.isArray(settings) &&
      (settings as Record<string, unknown>).galleryName === existing.name,
    )
  })

  const group = await prisma.$transaction(async (tx) => {
    const renamed = await tx.portfolioGroup.update({
      data: { name: normalizedName },
      select: {
        id: true,
        name: true,
        passwordHash: true,
        presentation: true,
        twoFactorEnabled: true,
      },
      where: { id: existing.id },
    })

    await Promise.all(matchingPortfolios.map((portfolio) => {
      const settings = portfolio.settings && typeof portfolio.settings === "object" && !Array.isArray(portfolio.settings)
        ? portfolio.settings as Record<string, unknown>
        : {}
      return tx.gallery.update({
        data: { settings: { ...settings, galleryName: normalizedName } },
        where: { id: portfolio.id },
      })
    }))
    return renamed
  })

  return {
    group: {
      canUndoPresentationApply: matchingPortfolios.some((portfolio) => hasGalleryPresentationUndo(portfolio.settings)),
      id: group.id,
      name: group.name,
      passwordProtected: Boolean(group.passwordHash),
      presentationDefaults: normalizeGalleryPresentationDefaults(group.presentation),
      twoFactorEnabled: Boolean(group.passwordHash && group.twoFactorEnabled),
    },
    updatedPortfolios: matchingPortfolios.length,
  }
}

export async function deleteWorkspacePortfolioGroup(
  workspaceId: string,
  groupId: string,
): Promise<{ deleted: PortfolioGroupSummary; portfolioCount: number } | null> {
  const prisma = getPrismaClient()
  const existing = await prisma.portfolioGroup.findFirst({
    select: {
      id: true,
      name: true,
      passwordHash: true,
      presentation: true,
      twoFactorEnabled: true,
    },
    where: { id: groupId, workspaceId },
  })
  if (!existing) return null

  const portfolios = await prisma.gallery.findMany({
    select: { settings: true },
    where: { workspaceId },
  })
  const portfolioCount = portfolios.filter((portfolio) => {
    const settings = portfolio.settings
    return Boolean(
      settings &&
      typeof settings === "object" &&
      !Array.isArray(settings) &&
      (settings as Record<string, unknown>).galleryName === existing.name,
    )
  }).length
  const deleted = {
    canUndoPresentationApply: false,
    id: existing.id,
    name: existing.name,
    passwordProtected: Boolean(existing.passwordHash),
    presentationDefaults: normalizeGalleryPresentationDefaults(existing.presentation),
    twoFactorEnabled: Boolean(existing.passwordHash && existing.twoFactorEnabled),
  }
  if (portfolioCount > 0) return { deleted, portfolioCount }

  await prisma.portfolioGroup.delete({ where: { id: existing.id } })
  return { deleted, portfolioCount: 0 }
}

export async function updateWorkspacePortfolioGroupProtection(
  workspaceId: string,
  groupId: string,
  input: {
    password?: string
    passwordProtected: boolean
    twoFactorEnabled: boolean
  },
): Promise<PortfolioGroupSummary | null> {
  const prisma = getPrismaClient()
  const password = input.password?.trim() ?? ""

  if (groupId === "default") {
    const [workspace, portfolios] = await Promise.all([
      prisma.workspace.findUnique({
        select: { defaultGalleryPasswordHash: true, defaultGalleryPresentation: true },
        where: { id: workspaceId },
      }),
      prisma.gallery.findMany({ select: { settings: true }, where: { workspaceId } }),
    ])
    if (!workspace) return null

    const passwordHash = input.passwordProtected
      ? password
        ? hashGalleryPassword(password)
        : workspace.defaultGalleryPasswordHash
      : null
    if (input.passwordProtected && !passwordHash) {
      throw new Error("Set a Gallery password before turning on protection.")
    }

    await prisma.workspace.update({
      data: {
        defaultGalleryPasswordHash: passwordHash,
        defaultGalleryTwoFactorEnabled: Boolean(passwordHash && input.twoFactorEnabled),
      },
      where: { id: workspaceId },
    })
    return {
      canUndoPresentationApply: portfolios.some((portfolio) => {
        const settings = portfolio.settings && typeof portfolio.settings === "object" && !Array.isArray(portfolio.settings)
          ? portfolio.settings as Record<string, unknown>
          : {}
        return !String(settings.galleryName ?? "").trim() && hasGalleryPresentationUndo(settings)
      }),
      id: "default",
      name: "My Gallery",
      passwordProtected: Boolean(passwordHash),
      presentationDefaults: normalizeGalleryPresentationDefaults(workspace.defaultGalleryPresentation),
      twoFactorEnabled: Boolean(passwordHash && input.twoFactorEnabled),
    }
  }

  const group = await prisma.portfolioGroup.findFirst({
    select: { id: true, name: true, passwordHash: true, presentation: true },
    where: { id: groupId, workspaceId },
  })
  if (!group) return null

  const passwordHash = input.passwordProtected
    ? password
      ? hashGalleryPassword(password)
      : group.passwordHash
    : null
  if (input.passwordProtected && !passwordHash) {
    throw new Error("Set a Gallery password before turning on protection.")
  }

  const updated = await prisma.portfolioGroup.update({
    data: {
      passwordHash,
      twoFactorEnabled: Boolean(passwordHash && input.twoFactorEnabled),
    },
    select: { id: true, name: true, passwordHash: true, presentation: true, twoFactorEnabled: true },
    where: { id: group.id },
  })
  const portfolios = await prisma.gallery.findMany({ select: { settings: true }, where: { workspaceId } })
  return {
    canUndoPresentationApply: portfolios.some((portfolio) => {
      const settings = portfolio.settings && typeof portfolio.settings === "object" && !Array.isArray(portfolio.settings)
        ? portfolio.settings as Record<string, unknown>
        : {}
      return settings.galleryName === updated.name && hasGalleryPresentationUndo(settings)
    }),
    id: updated.id,
    name: updated.name,
    passwordProtected: Boolean(updated.passwordHash),
    presentationDefaults: normalizeGalleryPresentationDefaults(updated.presentation),
    twoFactorEnabled: Boolean(updated.passwordHash && updated.twoFactorEnabled),
  }
}

function settingsRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

async function presentationGroup(workspaceId: string, groupId: string) {
  const prisma = getPrismaClient()
  if (groupId === "default") {
    const workspace = await prisma.workspace.findUnique({
      select: { defaultGalleryPresentation: true },
      where: { id: workspaceId },
    })
    return workspace ? {
      defaults: normalizeGalleryPresentationDefaults(workspace.defaultGalleryPresentation),
      id: "default",
      name: "My Gallery",
    } : null
  }

  const group = await prisma.portfolioGroup.findFirst({
    select: { id: true, name: true, presentation: true },
    where: { id: groupId, workspaceId },
  })
  return group ? {
    defaults: normalizeGalleryPresentationDefaults(group.presentation),
    id: group.id,
    name: group.name,
  } : null
}

export async function updateWorkspacePortfolioGroupPresentation(
  workspaceId: string,
  groupId: string,
  input: {
    applyToExisting: boolean
    defaults: GalleryPresentationDefaults
  },
) {
  const prisma = getPrismaClient()
  const group = await presentationGroup(workspaceId, groupId)
  if (!group) return null
  const defaults = normalizeGalleryPresentationDefaults(input.defaults)
  const portfolios = await prisma.gallery.findMany({
    select: { id: true, settings: true },
    where: { workspaceId },
  })
  const matching = portfolios.filter((portfolio) => portfolioMatchesPresentationGroup(settingsRecord(portfolio.settings), group.id, group.name))

  await prisma.$transaction(async (tx) => {
    if (group.id === "default") {
      await tx.workspace.update({
        data: { defaultGalleryPresentation: defaults },
        where: { id: workspaceId },
      })
    } else {
      await tx.portfolioGroup.update({
        data: { presentation: defaults },
        where: { id: group.id },
      })
    }

    await Promise.all(matching.map((portfolio) => {
      const settings = settingsRecord(portfolio.settings)
      if (!input.applyToExisting && getGalleryPresentationMode(settings) !== "inherit") return null
      return tx.gallery.update({
        data: {
          settings: withGalleryPresentation(settings, defaults, {
            captureUndo: input.applyToExisting,
            mode: "inherit",
          }),
        },
        where: { id: portfolio.id },
      })
    }))
  })

  return {
    appliedPortfolioCount: input.applyToExisting ? matching.length : matching.filter((portfolio) => getGalleryPresentationMode(portfolio.settings) === "inherit").length,
    defaults,
    groupId: group.id,
  }
}

export async function undoWorkspacePortfolioGroupPresentationApply(workspaceId: string, groupId: string) {
  const prisma = getPrismaClient()
  const group = await presentationGroup(workspaceId, groupId)
  if (!group) return null
  const portfolios = await prisma.gallery.findMany({
    select: { id: true, settings: true },
    where: { workspaceId },
  })
  const restorable = portfolios.flatMap((portfolio) => {
    const settings = settingsRecord(portfolio.settings)
    if (!portfolioMatchesPresentationGroup(settings, group.id, group.name)) return []
    const restored = restoreGalleryPresentation(settings)
    return restored ? [{ id: portfolio.id, settings: restored }] : []
  })

  await prisma.$transaction(restorable.map((portfolio) => prisma.gallery.update({
    data: { settings: portfolio.settings },
    where: { id: portfolio.id },
  })))

  return { restoredPortfolioCount: restorable.length }
}

export async function resetWorkspacePortfolioToGroupPresentation(
  workspaceId: string,
  groupId: string,
  portfolioSlug: string,
) {
  const prisma = getPrismaClient()
  const group = await presentationGroup(workspaceId, groupId)
  if (!group) return null
  const portfolio = await prisma.gallery.findFirst({
    select: { id: true, settings: true },
    where: { slug: portfolioSlug, workspaceId },
  })
  if (!portfolio) return null
  const settings = settingsRecord(portfolio.settings)
  if (!portfolioMatchesPresentationGroup(settings, group.id, group.name)) return null

  await prisma.gallery.update({
    data: {
      settings: withGalleryPresentation(settings, group.defaults, {
        captureUndo: true,
        mode: "inherit",
      }),
    },
    where: { id: portfolio.id },
  })
  return { portfolioSlug }
}

export async function restoreWorkspacePortfolioPresentation(
  workspaceId: string,
  groupId: string,
  portfolioSlug: string,
) {
  const prisma = getPrismaClient()
  const group = await presentationGroup(workspaceId, groupId)
  if (!group) return null
  const portfolio = await prisma.gallery.findFirst({
    select: { id: true, settings: true },
    where: { slug: portfolioSlug, workspaceId },
  })
  if (!portfolio) return null
  const settings = settingsRecord(portfolio.settings)
  if (!portfolioMatchesPresentationGroup(settings, group.id, group.name)) return null
  const restored = restoreGalleryPresentation(settings)
  if (!restored) return { portfolioSlug, restored: false }

  await prisma.gallery.update({
    data: { settings: restored },
    where: { id: portfolio.id },
  })
  return { portfolioSlug, restored: true }
}
