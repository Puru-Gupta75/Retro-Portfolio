import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { loadProjectDocs, loadSiteConfigDocs } from './contentSource';
import { toPublicProjects, toPublicSiteConfig } from './publicDto';
import { EXTERNAL_PROJECT_DOCS } from '@/lib/content/external';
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
 * - With no content source configured, pages render neutral fallbacks so builds
 *   and previews still work.
 * - With a source configured, errors are re-thrown: a failing build keeps the
 *   previous deployment live, and a failing ISR regeneration keeps the last good
 *   page, instead of caching an outage (fallback copy, or 404s on every case study).
 *
 * Reads are cached across requests (tagged CONTENT_TAG, 60 s, below the pages'
 * 5-minute ISR window so direct Firestore edits show within about 6 minutes), so random
 * case-study URLs, OG images and the sitemap don't each re-read Firestore.
 */
function canUseFallback(): boolean {
  // Only when no content source is configured (CI builds, local previews). With a
  // source configured, an error fails the build (so Vercel keeps the previous
  // deployment) or keeps the stale ISR page; it never bakes in placeholder copy.
  return !process.env.FIREBASE_SERVICE_ACCOUNT && !process.env.FIRESTORE_EMULATOR_HOST && !process.env.CONTENT_FIXTURE_DIR;
}

const readSiteContent = unstable_cache(
  async (): Promise<SiteContent> => mapSiteContent(toPublicSiteConfig(await loadSiteConfigDocs())),
  ['site-content'],
  { tags: [CONTENT_TAG], revalidate: 60 },
);

const readProjects = unstable_cache(
  async (): Promise<ProjectView[]> => {
    // Synced projects first, then client work without a public repository.
    const projects = [...toPublicProjects(await loadProjectDocs()), ...EXTERNAL_PROJECT_DOCS].map(mapProject);
    // Guard against two projects producing the same slug, and nameless stubs.
    const seen = new Set<string>();
    return projects.filter((p) => p.slug && p.name && !seen.has(p.slug) && seen.add(p.slug));
  },
  ['projects'],
  { tags: [CONTENT_TAG], revalidate: 60 },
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
