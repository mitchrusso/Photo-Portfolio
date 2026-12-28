export const ARCHIVE_RECOVERY_ARC_PATH = "M 12 78 Q 160 0 308 78"

export function ArchiveRecoveryRoute({ isDark = false }: { isDark?: boolean }) {
  const pathStroke = isDark ? "rgba(216, 168, 79, 0.45)" : "rgba(177, 122, 26, 0.45)"

  return (
    <svg aria-hidden="true" className="h-20 w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 320 96">
      <path d={ARCHIVE_RECOVERY_ARC_PATH} fill="none" stroke={pathStroke} strokeLinecap="round" strokeWidth="2" />
      {[0, -0.62, -1.24].map((delay) => (
        <g className="archive-restore-motion" key={delay}>
          <path d="M -9 -6 L 0 0 L -9 6 M 0 0 H -14" fill="none" stroke="#b17a1a" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          <animateMotion begin={`${delay}s`} dur="1.86s" path={ARCHIVE_RECOVERY_ARC_PATH} repeatCount="indefinite" rotate="auto" />
        </g>
      ))}
      <g className="archive-restore-static">
        <path d="M -9 -6 L 0 0 L -9 6 M 0 0 H -14" fill="none" stroke="#b17a1a" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" transform="translate(160 39)" />
      </g>
    </svg>
  )
}
