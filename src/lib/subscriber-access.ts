import { getPrismaClient } from "@/lib/db"
import { isPrimarySuperAdminEmail } from "@/lib/admin-access"
import { isInternalSubscriberEmail } from "@/lib/internal-subscriber"

const allowedSubscriptionStatuses = new Set([
  "ACTIVE",
  "TRIALING",
  "PAST_DUE",
  "UNPAID",
  "CANCELED",
])

export type SubscriberAccess = {
  adminPermissions: string[]
  email: string
  id: string
  name: string
  planSlug: string
  role: string
  subscriptionStatus: string
  systemRole: string
  workspaceId: string
  workspaceName: string
  workspaceSlug: string
}

function parseAdminPermissions(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === "string")
}

export async function findSubscriberAccessByEmail(email: string): Promise<SubscriberAccess | null> {
  if (!process.env.DATABASE_URL) return null

  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail) return null

  const prisma = getPrismaClient()
  const user = await prisma.user.findUnique({
    include: {
      memberships: {
        include: {
          workspace: {
            include: {
              subscription: {
                include: {
                  plan: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
    where: {
      email: normalizedEmail,
    },
  })

  if (!user) return null

  const membership = user.memberships.find(({ role, workspace }) => {
    const subscription = workspace.subscription
    const status = subscription?.status
    const workspaceCanLogin = workspace.accessDisabledAt === null || isInternalSubscriberEmail(user.email)
    if (!workspaceCanLogin || role === "CLIENT" || !status) return false

    // A Stripe customer with an incomplete subscription must still be able to
    // repair billing. A pre-Checkout shell with no Stripe customer must not be
    // treated as a PhotoView account.
    return status === "INCOMPLETE"
      ? Boolean(subscription.stripeCustomerId)
      : allowedSubscriptionStatuses.has(status)
  })

  if (!membership?.workspace.subscription) return null

  return {
    adminPermissions: parseAdminPermissions(user.adminPermissions),
    email: user.email,
    id: user.id,
    name: user.name ?? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ?? user.email,
    planSlug: membership.workspace.subscription.plan.slug,
    role: membership.role,
    subscriptionStatus: membership.workspace.subscription.status,
    systemRole: user.systemRole,
    workspaceId: membership.workspace.id,
    workspaceName: membership.workspace.name,
    workspaceSlug: membership.workspace.slug,
  }
}

export async function findLoginAccessByEmail(email: string): Promise<SubscriberAccess | null> {
  const subscriber = await findSubscriberAccessByEmail(email)
  if (subscriber) return subscriber

  if (!process.env.DATABASE_URL) return null

  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail) return null

  const prisma = getPrismaClient()
  const user = await prisma.user.findUnique({
    select: {
      adminPermissions: true,
      email: true,
      firstName: true,
      id: true,
      lastName: true,
      name: true,
      registrationSetup: true,
      systemRole: true,
    },
    where: {
      email: normalizedEmail,
    },
  })

  if (!user) return null

  const registrationSetup = user.registrationSetup && typeof user.registrationSetup === "object" && !Array.isArray(user.registrationSetup)
    ? user.registrationSetup as Record<string, unknown>
    : null
  if (registrationSetup?.status === "PENDING") {
    return {
      adminPermissions: [],
      email: user.email,
      id: user.id,
      name: user.email,
      planSlug: "setup",
      role: "OWNER",
      subscriptionStatus: "SETUP_REQUIRED",
      systemRole: user.systemRole,
      workspaceId: `registration:${user.id}`,
      workspaceName: "Finish PhotoView setup",
      workspaceSlug: "setup",
    }
  }

  if (!["SUPERADMIN", "SUPPORT"].includes(user.systemRole)) return null
  if (user.systemRole === "SUPERADMIN" && !isPrimarySuperAdminEmail(user.email)) return null

  return {
    adminPermissions: parseAdminPermissions(user.adminPermissions),
    email: user.email,
    id: user.id,
    name: user.name ?? (`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email),
    planSlug: "admin",
    role: "admin",
    subscriptionStatus: "ACTIVE",
    systemRole: user.systemRole,
    workspaceId: "admin",
    workspaceName: "PhotoView.io Admin",
    workspaceSlug: "admin",
  }
}
