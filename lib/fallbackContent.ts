import type { NavItem } from './useSiteConfig';

/**
 * Neutral in-repo fallbacks, used only when /api/site-config is unavailable
 * (Firestore down or not configured). They keep the site navigable and
 * identifiable. They deliberately contain no profile claims; real content
 * always comes from Firestore. Paths match the current routes; Phase 2 renames
 * them, with redirects.
 */
export const FALLBACK_NAV: NavItem[] = [
  { id: '01', label: 'HOME', path: '/' },
  { id: '02', label: 'PROFILE', path: '/profile' },
  { id: '03', label: 'ARCHIVE', path: '/archive' },
  { id: '04', label: 'UPLINK', path: '/uplink' },
  { id: '05', label: 'SYSTEM', path: '/system' },
];

export const FALLBACK_IDENTITY = {
  systemName: 'PURU_GUPTA',
  systemStatus: 'SYSTEM_ONLINE',
  systemTagline: 'SOFTWARE_DEVELOPER',
  profileRole: 'SOFTWARE_DEVELOPER',
} as const;
