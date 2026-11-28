/**
 * Pure helpers for the Work repository view (filters and timeline grouping).
 * Framework-free so they are unit-tested (tests/repository.test.ts).
 */
import type { ProjectView } from './model.ts';

export type RepoView = 'grid' | 'timeline';

/** URL-safe key for a category ("Full Stack" → "full-stack"). Empty for no category. */
export function categoryKey(category: string): string {
  return category
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Projects in a category, keeping their order. `all` (or an empty key) returns everything. */
export function filterProjects(projects: ProjectView[], cat: string): ProjectView[] {
  if (!cat || cat === 'all') return projects;
  return projects.filter((p) => categoryKey(p.category) === cat);
}

/**
 * The date a project sits at on the timeline, and what kind of date it is:
 * the owner-entered build date when set, otherwise the last repository update.
 */
export function timelineDate(p: ProjectView): { date: string; kind: 'built' | 'updated' } | undefined {
  if (p.built) return { date: p.built, kind: 'built' };
  if (p.updated && /^\d{4}-\d{2}/.test(p.updated)) return { date: p.updated, kind: 'updated' };
  return undefined;
}

/**
 * Groups projects by the month of their timeline date (YYYY-MM), newest month
 * first and newest project first within a month. Projects without any date go
 * last, in an "undated" group.
 */
export function groupByMonth(projects: ProjectView[]): Array<{ month: string; projects: ProjectView[] }> {
  const key = (p: ProjectView) => timelineDate(p)?.date ?? '';
  const dated = projects.filter((p) => key(p));
  const undated = projects.filter((p) => !key(p));
  const sorted = [...dated].sort((a, b) => key(b).localeCompare(key(a)));
  const groups: Array<{ month: string; projects: ProjectView[] }> = [];
  for (const p of sorted) {
    const month = key(p).slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.projects.push(p);
    else groups.push({ month, projects: [p] });
  }
  if (undated.length) groups.push({ month: 'undated', projects: undated });
  return groups;
}
