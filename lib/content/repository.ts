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
 * Groups projects by the month of their last repository update (YYYY-MM),
 * newest month first and newest project first within a month. Projects without
 * a date go last, in an "undated" group.
 */
export function groupByMonth(projects: ProjectView[]): Array<{ month: string; projects: ProjectView[] }> {
  const dated = projects.filter((p) => /^\d{4}-\d{2}/.test(p.updated ?? ''));
  const undated = projects.filter((p) => !/^\d{4}-\d{2}/.test(p.updated ?? ''));
  const sorted = [...dated].sort((a, b) => (b.updated ?? '').localeCompare(a.updated ?? ''));
  const groups: Array<{ month: string; projects: ProjectView[] }> = [];
  for (const p of sorted) {
    const month = (p.updated ?? '').slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.projects.push(p);
    else groups.push({ month, projects: [p] });
  }
  if (undated.length) groups.push({ month: 'undated', projects: undated });
  return groups;
}
