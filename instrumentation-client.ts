import { analytics } from "@heycatch/sdk"

const heyCatchProjectId = process.env.NEXT_PUBLIC_HEYCATCH_PROJECT_ID?.trim()

if (heyCatchProjectId) {
  analytics.init({
    projectKey: heyCatchProjectId,
    install: {
      agent: "codex",
      framework: "nextjs",
      frameworkVersion: "16",
    },
    optOutCapturingByDefault: true,
  })
}
