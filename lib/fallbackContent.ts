/**
 * Neutral in-repo fallback identity, used only when /api/site-config is
 * unavailable (Firestore down or not configured), so the hero never shows an
 * endless "...". It contains no profile claims; real content always comes from
 * Firestore. Navigation is code-defined in lib/navigation.ts.
 */
export const FALLBACK_IDENTITY = {
  systemName: 'PURU_GUPTA',
  systemStatus: 'SYSTEM_ONLINE',
  systemTagline: 'SOFTWARE_DEVELOPER',
  profileRole: 'SOFTWARE_DEVELOPER',
} as const;
