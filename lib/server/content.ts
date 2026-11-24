import 'server-only';
import { cache } from 'react';
import { loadProjectDocs, loadSiteConfigDocs } from './contentSource';
import { toPublicProjects, toPublicSiteConfig } from './publicDto';
import {
  FALLBACK_SITE_CONTENT,
  mapProject,
  mapSiteContent,
  type ProjectView,
  type SiteContent,
} from '@/lib/content/model';

/**
 * Server-side content for the public pages (rendered on the server, so crawlers
 * and link previews see real content). Everything passes through the public
 * DTOs first. If Firestore is unavailable, pages render neutral built-in
 * values instead of failing. `cache` dedupes reads within one render.
 */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    return mapSiteContent(toPublicSiteConfig(await loadSiteConfigDocs()));
  } catch (error) {
    console.error('[content] site config unavailable; using fallback', error);
    return FALLBACK_SITE_CONTENT;
  }
});

export const getProjects = cache(async (): Promise<ProjectView[]> => {
  try {
    const projects = toPublicProjects(await loadProjectDocs()).map(mapProject);
    // Guard against two projects producing the same slug.
    const seen = new Set<string>();
    return projects.filter((p) => p.slug && p.name && !seen.has(p.slug) && seen.add(p.slug));
  } catch (error) {
    console.error('[content] projects unavailable', error);
    return [];
  }
});

export async function getProjectBySlug(slug: string): Promise<ProjectView | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}
