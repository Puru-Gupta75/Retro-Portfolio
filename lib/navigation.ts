/**
 * Primary navigation. Routes belong to the code, not to content, so they are
 * defined here instead of in Firestore (siteConfig/navigation is no longer
 * read). Labels stay in the AMBER_OS style while naming each destination plainly.
 *
 * Legacy routes redirect permanently (see next.config.ts):
 *   /archive → /work · /profile → /about · /uplink → /contact · /system → /lab
 */
export interface NavItem {
  id: string;
  label: string;
  path: string;
  /** Short description for the command palette and tooltips. */
  description: string;
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { id: '01', label: 'HOME', path: '/', description: 'Introduction and selected work' },
  { id: '02', label: 'WORK', path: '/work', description: 'Projects and case studies' },
  { id: '03', label: 'ABOUT', path: '/about', description: 'Experience, skills and education' },
  { id: '04', label: 'CONTACT', path: '/contact', description: 'Email, links and contact form' },
  { id: '05', label: 'LAB', path: '/lab', description: 'Terminal, games and display settings' },
];

export const LEGACY_REDIRECTS: ReadonlyArray<{ source: string; destination: string }> = [
  { source: '/archive', destination: '/work' },
  { source: '/profile', destination: '/about' },
  { source: '/uplink', destination: '/contact' },
  { source: '/system', destination: '/lab' },
];

/** True when `pathname` is `path` or below it (e.g. /work/prepwise is in WORK). */
export function isActivePath(pathname: string, path: string): boolean {
  if (path === '/') return pathname === '/';
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** Page names accepted by `go <page>` (terminal and palette), incl. the old AMBER_OS names. */
const PAGE_ALIASES: Readonly<Record<string, string>> = {
  home: '/',
  work: '/work',
  about: '/about',
  contact: '/contact',
  lab: '/lab',
  archive: '/work',
  profile: '/about',
  uplink: '/contact',
  system: '/lab',
};

export function resolvePageAlias(name: string): string | undefined {
  const key = name.trim().toLowerCase();
  return Object.hasOwn(PAGE_ALIASES, key) ? PAGE_ALIASES[key] : undefined;
}
