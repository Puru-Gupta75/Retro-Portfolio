import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { loadProjectDocs, loadSiteConfigDocs } from './contentSource';
import { toPublicProjects, toPublicSiteConfig } from './publicDto';
import {
  FALLBACK_SITE_CONTENT,
  mapProject,
  mapSiteContent,
  type ProjectView,
  type SiteContent,
} from '@/lib/content/model';

/** Cache tag for all public content; admin saves and syncs refresh it. */
export const CONTENT_TAG = 'public-content';

/**
 * Server-side content for the public pages (rendered on the server, so crawlers
 * and link previews see real content). Everything passes through the public
 * DTOs first.
 *
 * Failure policy:
 * - At build time, or with no content source configured, pages render neutral
 *   fallbacks so builds and previews still work.
 * - At request time (ISR regeneration) an error is re-thrown. Next.js then keeps
 *   serving the last good page instead of caching an outage (fallback copy, or
 *   404s on every case study).
 *
 * Reads are cached across requests (tagged CONTENT_TAG, 5 min), so random
 * case-study URLs, OG images and the sitemap don't each re-read Firestore.
 */
function canUseFallback(): boolean {
  const building = process.env.NEXT_PHASE === 'phase-production-build';
  const unconfigured = !process.env.FIREBASE_SERVICE_ACCOUNT && !process.env.CONTENT_FIXTURE_DIR;
  return building || unconfigured;
}

const readSiteContent = unstable_cache(
  async (): Promise<SiteContent> => mapSiteContent(toPublicSiteConfig(await loadSiteConfigDocs())),
  ['site-content'],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

const readProjects = unstable_cache(
  async (): Promise<ProjectView[]> => {
    const projects = toPublicProjects(await loadProjectDocs()).map(mapProject);
    // Guard against two projects producing the same slug, and nameless stubs.
    const seen = new Set<string>();
    return projects.filter((p) => p.slug && p.name && !seen.has(p.slug) && seen.add(p.slug));
  },
  ['projects'],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    return await readSiteContent();
  } catch (error) {
    console.error('[content] site config unavailable', error);
    if (canUseFallback()) return FALLBACK_SITE_CONTENT;
    throw error;
  }
});

export const getProjects = cache(async (): Promise<ProjectView[]> => {
  try {
    return await readProjects();
  } catch (error) {
    console.error('[content] projects unavailable', error);
    if (canUseFallback()) return [];
    throw error;
  }
});

export async function getProjectBySlug(slug: string): Promise<ProjectView | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}
