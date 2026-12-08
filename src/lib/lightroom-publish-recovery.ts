export type LightroomRecoveryCandidate<T> = T & { metadata: unknown }

export function isLightroomManagedMetadata(metadata: unknown): boolean {
  return Boolean(metadata && typeof metadata === "object" && !Array.isArray(metadata)
    && (metadata as Record<string, unknown>).importSource === "lightroom")
}

export function selectUniqueLightroomRecoveryCandidate<T>(
  candidates: Array<LightroomRecoveryCandidate<T>>,
): LightroomRecoveryCandidate<T> | null {
  const managed = candidates.filter((candidate) => isLightroomManagedMetadata(candidate.metadata))
  return managed.length === 1 ? managed[0] : null
}
