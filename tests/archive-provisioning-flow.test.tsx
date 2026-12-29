import assert from "node:assert/strict"
import test from "node:test"
import { createArchiveProvisioningCheckout } from "../src/lib/archive-provisioning"

// Exercise the actual activation service against an isolated durable-state fake.
// No Stripe client may be needed for an eligible fresh waiver.
for (const scenario of ["launch", "premier", "paid", "inactive", "invalid-launch"] as const) {
  test(`Archive activation: ${scenario}`, async () => {
    const globals = globalThis as typeof globalThis & { prisma?: unknown }
    const previousPrisma = globals.prisma
    const oldStart = process.env.ARCHIVE_LAUNCH_START_AT
    const oldKey = process.env.STRIPE_SECRET_KEY
    delete process.env.STRIPE_SECRET_KEY
    process.env.ARCHIVE_LAUNCH_START_AT = scenario === "launch" ? new Date().toISOString().replace(/\.\d{3}Z$/, "Z") : scenario === "invalid-launch" ? "incorrect-date" : ""
    let saved: Record<string, unknown> | null = scenario === "paid" ? { status: "ACTIVE" } : null
    let writes = 0
    globals.prisma = {
      subscription: { findUnique: async () => ({
        status: scenario === "inactive" ? "CANCELED" : "ACTIVE",
        plan: { slug: scenario === "premier" ? "premier" : "starter" },
        workspace: { archiveProvisioning: saved, members: [] },
      }) },
      archiveProvisioning: {
        findUnique: async () => saved,
        upsert: async ({ create }: { create: Record<string, unknown> }) => { writes++; saved = create; return saved },
      },
    }
    try {
      const call = () => createArchiveProvisioningCheckout({ appUrl: "https://example.test", workspaceId: "isolated-test-workspace" })
      if (scenario === "inactive" || scenario === "invalid-launch") {
        await assert.rejects(call, scenario === "inactive" ? /Reactivate/ : /No charge was started/ )
        assert.equal(writes, 0)
      } else {
        assert.deepEqual(await call(), { alreadyActive: true, checkoutUrl: null })
        assert.equal(writes, scenario === "paid" ? 0 : 1)
        assert.equal(saved?.status, scenario === "paid" ? "ACTIVE" : "WAIVED")
        if (scenario === "launch") assert.match(String(saved?.waiverReason), /launch offer/)
        const firstWrites = writes
        assert.deepEqual(await call(), { alreadyActive: true, checkoutUrl: null })
        assert.equal(writes, firstWrites, "repeated activation must not rewrite an existing activation")
      }
    } finally {
      globals.prisma = previousPrisma
      if (oldStart === undefined) delete process.env.ARCHIVE_LAUNCH_START_AT
      else process.env.ARCHIVE_LAUNCH_START_AT = oldStart
      if (oldKey === undefined) delete process.env.STRIPE_SECRET_KEY
      else process.env.STRIPE_SECRET_KEY = oldKey
    }
  })
}
