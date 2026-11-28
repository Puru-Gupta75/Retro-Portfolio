/**
 * Public data transfer objects.
 *
 * Public API routes return ONLY the fields listed here. Anything else stored in
 * Firestore (admin metadata, sync internals, visibility flags, hidden or
 * not-visible projects) never leaves the server. Keep this module free of
 * framework imports so it can be unit-tested with `node --test`.
 */

import { isSafeLinkUrl } from '../safeUrl.ts';

type Doc = Record<string, unknown>;

/** Project fields that the public pages may read. */
const PUBLIC_PROJECT_FIELDS = [
  'repoId',
  'id',
  'name',
  'displayName',
  'description',
  'customDesc',
  'builtDate',
  'longDescription',
  'status',
  'category',
  'tags',
  'topics',
  'language',
  'stars',
  'forks',
  'lastUpdated',
  'isFeatured',
  'techStack',
  'features',
  'systemFlow',
  'sortOrder',
  'showRepoLink',
  'showWebsiteLink',
] as const;

/** Public fields of a published case study. */
const CASE_STUDY_FIELDS = ['problem', 'role', 'timeframe', 'team', 'approach', 'decisions', 'results', 'limitations'] as const;

/** Keys that must never appear in any public response. */
export const FORBIDDEN_PUBLIC_KEYS = [
  'modifiedBy',
  'lastModifiedAt',
  'syncStatus',
  'priorityScore',
  'isHidden',
  'isVisible',
  'createdAt',
  'lastSyncedAt',
  'syncScope',
  'syncScopeChangedAt',
] as const;

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

/**
 * True when a stored project may be shown publicly: not hidden by the admin,
 * not marked invisible, and still in sync scope (its repository is one of the
 * owner's public repos; see lib/sync/scope.ts).
 */
export function isPublicProject(doc: Doc): boolean {
  return doc.isHidden !== true && doc.isVisible !== false && doc.syncScope !== 'out';
}

/** Allow-lists one project. Links are only included when the admin enabled them. */
export function toPublicProject(doc: Doc): Doc {
  const out: Doc = {};
  for (const key of PUBLIC_PROJECT_FIELDS) {
    if (doc[key] !== undefined) out[key] = doc[key];
  }
  // Links are re-validated on the way out, so values stored before the write
  // checks existed can never reach an href as javascript:/data: URLs.
  if (doc.showRepoLink === true) {
    if (isSafeLinkUrl(doc.repoUrl)) out.repoUrl = doc.repoUrl;
    if (isSafeLinkUrl(doc.url)) out.url = doc.url;
  }
  if (doc.showWebsiteLink === true && isSafeLinkUrl(doc.websiteUrl)) {
    out.websiteUrl = doc.websiteUrl;
  }
  // Case studies are admin-authored drafts until published; drafts never leave the server.
  const caseStudy = doc.caseStudy as Doc | undefined;
  if (caseStudy && typeof caseStudy === 'object' && caseStudy.status === 'published') {
    const published: Doc = { status: 'published' };
    for (const key of CASE_STUDY_FIELDS) {
      if (caseStudy[key] !== undefined) published[key] = caseStudy[key];
    }
    out.caseStudy = published;
  }
  return out;
}

/**
 * Filters out non-public projects, orders them (sortOrder ascending, then
 * priority descending, computed server-side) and allow-lists the fields.
 */
export function toPublicProjects(docs: Doc[]): Doc[] {
  return docs
    .filter(isPublicProject)
    .sort((a, b) => num(a.sortOrder) - num(b.sortOrder) || num(b.priorityScore) - num(a.priorityScore))
    .map(toPublicProject);
}

/** Removes admin metadata from each site-config section. */
export function toPublicSiteConfig(sections: Record<string, Doc | null | undefined>): Record<string, Doc | null> {
  const out: Record<string, Doc | null> = {};
  for (const [name, data] of Object.entries(sections)) {
    if (!data) {
      out[name] = null;
      continue;
    }
    const clean: Doc = {};
    for (const [key, value] of Object.entries(data)) {
      if (!(FORBIDDEN_PUBLIC_KEYS as readonly string[]).includes(key)) clean[key] = value;
    }
    out[name] = clean;
  }
  return out;
}

/** Returns every forbidden key found anywhere in a value (used by tests). */
export function findForbiddenKeys(value: unknown, path = '$'): string[] {
  if (Array.isArray(value)) return value.flatMap((v, i) => findForbiddenKeys(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value as Doc).flatMap(([k, v]) => [
      ...((FORBIDDEN_PUBLIC_KEYS as readonly string[]).includes(k) ? [`${path}.${k}`] : []),
      ...findForbiddenKeys(v, `${path}.${k}`),
    ]);
  }
  return [];
}
