'use client';

import React, { useId, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ProjectView } from '@/lib/content/model';
import { ProjectCard, RepoMeta } from '@/components/site/ui';
import { categoryKey, filterProjects, groupByMonth, timelineDate, type RepoView } from '@/lib/content/repository';

/**
 * Work repository: category filter + grid/timeline view over the same data.
 *
 * - Both controls are native radio groups in a fieldset (single choice; APG
 *   radio group, research register R-08 / F-44). Arrow keys move within a group.
 * - State lives in the URL (`?cat=ai&view=timeline`) so a filtered view can be
 *   shared and reloaded. Changes use `history.replaceState`: no server round
 *   trip, the radio updates immediately (Next keeps useSearchParams in sync),
 *   and clicks don't pile up Back-button entries.
 * - A status region (present from first render) announces the result count.
 * - The timeline is ordered by each repository's last update: the only real
 *   date the data has. It is labelled as such, never as a build history.
 * - Before hydration (the Suspense fallback, also the no-JavaScript view) the
 *   same shell renders with the default state, so nothing shifts on load.
 */
export function RepositoryExplorer({ projects }: { projects: ProjectView[] }) {
  const params = useSearchParams();
  const categories = useCategories(projects);

  const requestedCat = params.get('cat') ?? 'all';
  const cat = requestedCat === 'all' || categories.some((c) => c.key === requestedCat) ? requestedCat : 'all';
  const view: RepoView = params.get('view') === 'timeline' ? 'timeline' : 'grid';

  const update = (next: { cat?: string; view?: RepoView }) => {
    // Read the live URL (not the render closure), so quick successive changes compose.
    const q = new URLSearchParams(window.location.search);
    if (next.cat !== undefined) {
      if (next.cat === 'all') q.delete('cat');
      else q.set('cat', next.cat);
    }
    if (next.view !== undefined) {
      if (next.view === 'grid') q.delete('view');
      else q.set('view', next.view);
    }
    const qs = q.toString();
    // State must be null: Next skips syncing calls that carry its own history state.
    window.history.replaceState(null, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
  };

  return <ExplorerView projects={projects} categories={categories} cat={cat} view={view} onChange={update} />;
}

/** Pre-hydration view: identical layout in the default state (All, Grid). */
export function RepositoryExplorerFallback({ projects }: { projects: ProjectView[] }) {
  const categories = useCategories(projects);
  return <ExplorerView projects={projects} categories={categories} cat="all" view="grid" />;
}

type Category = { key: string; label: string; count: number };

function useCategories(projects: ProjectView[]): Category[] {
  return useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of projects) {
      const key = categoryKey(p.category);
      // "all" is reserved for the All option.
      if (key && key !== 'all' && !seen.has(key)) seen.set(key, p.category);
    }
    return [...seen.entries()].map(([key, label]) => ({
      key,
      label,
      count: projects.filter((p) => categoryKey(p.category) === key).length,
    }));
  }, [projects]);
}

function ExplorerView({
  projects,
  categories,
  cat,
  view,
  onChange,
}: {
  projects: ProjectView[];
  categories: Category[];
  cat: string;
  view: RepoView;
  /** Absent before hydration (and without JavaScript): the controls render disabled in their default state. */
  onChange?: (next: { cat?: string; view?: RepoView }) => void;
}) {
  const ids = useId();
  const visible = filterProjects(projects, cat);
  const catLabel = cat === 'all' ? 'all categories' : (categories.find((c) => c.key === cat)?.label ?? cat);
  const radioProps = (checked: boolean, next: { cat?: string; view?: RepoView }) =>
    onChange ? { checked, onChange: () => onChange(next) } : { defaultChecked: checked };

  return (
    <div>
      <div className="panel mb-8 flex flex-col gap-6 p-4 md:p-5 lg:flex-row lg:items-end lg:justify-between">
        <fieldset className="min-w-0" disabled={!onChange}>
          <legend className="sys-label mb-3">
            <span aria-hidden="true">&gt; </span>Filter by category
          </legend>
          <div className="segmented">
            {[{ key: 'all', label: 'All', count: projects.length }, ...categories].map((c) => (
              <React.Fragment key={c.key}>
                <input type="radio" id={`${ids}-cat-${c.key}`} name={`${ids}-cat`} value={c.key} {...radioProps(cat === c.key, { cat: c.key })} />
                <label htmlFor={`${ids}-cat-${c.key}`}>
                  {c.label}{' '}
                  <span className="text-[0.95em]">
                    ({c.count}
                    <span className="sr-only"> {c.count === 1 ? 'project' : 'projects'}</span>)
                  </span>
                </label>
              </React.Fragment>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0" disabled={!onChange}>
          <legend className="sys-label mb-3">
            <span aria-hidden="true">&gt; </span>View
          </legend>
          <div className="segmented">
            {(['grid', 'timeline'] as const).map((v) => (
              <React.Fragment key={v}>
                <input type="radio" id={`${ids}-view-${v}`} name={`${ids}-view`} value={v} {...radioProps(view === v, { view: v })} />
                <label htmlFor={`${ids}-view-${v}`}>{v === 'grid' ? 'Grid' : 'Timeline'}</label>
              </React.Fragment>
            ))}
          </div>
        </fieldset>
      </div>

      <p role="status" className="mb-6 font-mono text-xs uppercase tracking-[0.16em] text-meta">
        Showing {visible.length} of {projects.length} {projects.length === 1 ? 'project' : 'projects'} · {catLabel} · {view} view
      </p>

      {view === 'grid' ? <ProjectGrid projects={visible} /> : <ProjectTimeline projects={visible} />}
    </div>
  );
}

/** Grid of project cards. */
export function ProjectGrid({ projects }: { projects: ProjectView[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <li key={project.slug}>
          <ProjectCard project={project} headingLevel={2} />
        </li>
      ))}
    </ul>
  );
}

function monthLabel(month: string): string {
  if (month === 'undated') return 'No date';
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function ProjectTimeline({ projects }: { projects: ProjectView[] }) {
  const groups = groupByMonth(projects);
  return (
    <div>
      <p className="mb-6 font-mono text-xs text-meta">
        Ordered by when each project was built, newest first. Projects without a build date use their repository&apos;s last update on GitHub, and say so.
      </p>
      <ol className="relative space-y-10 border-l border-primary/30 pl-6 md:pl-8">
        {groups.map((g) => (
          <li key={g.month}>
            <h2 className="sys-label relative mb-4 text-primary">
              <span aria-hidden="true" className="absolute -left-[calc(1.5rem+4.5px)] top-0.5 h-2 w-2 bg-primary md:-left-[calc(2rem+4.5px)]" />
              {monthLabel(g.month)}
            </h2>
            <ol className="space-y-4">
              {g.projects.map((p) => (
                <li key={p.slug} className="repo-card panel relative p-5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <RepoMeta project={p} />
                    <TimelineDate project={p} />
                  </div>
                  <h3 className="mb-2 font-space text-xl font-bold text-primary">
                    <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">
                      {p.name}
                    </Link>
                  </h3>
                  <p className="prose-text line-clamp-2 text-base">{p.summary}</p>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** "Built 2025-06" or "Last updated 2026-04-24": the entry always says which kind of date it shows. */
function TimelineDate({ project }: { project: ProjectView }) {
  const t = timelineDate(project);
  if (!t) return <span className="font-mono text-xs text-meta">No date</span>;
  return (
    <time dateTime={t.date} className="font-mono text-xs text-meta">
      {t.kind === 'built' ? 'Built' : 'Last updated'} {t.date}
    </time>
  );
}
