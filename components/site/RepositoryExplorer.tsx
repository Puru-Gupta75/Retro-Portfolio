'use client';

import React, { useCallback, useId, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ProjectView } from '@/lib/content/model';
import { ProjectCard, RepoMeta } from '@/components/site/ui';
import { categoryKey, filterProjects, groupByMonth, type RepoView } from '@/lib/content/repository';

/**
 * Work repository: category filter + grid/timeline view over the same data.
 *
 * - Both controls are native radio groups in a fieldset (single choice; APG
 *   radio group, research register R-04). Arrow keys move within a group.
 * - State lives in the URL (`?cat=ai&view=timeline`) with `replace`, so a
 *   filtered view can be shared and reloaded without adding history entries
 *   for each click.
 * - A status region (present from first render) announces the result count.
 * - The timeline is ordered by each repository's last update: the only real
 *   date the data has. It is labelled as such and never presented as a
 *   build or release history.
 */
export function RepositoryExplorer({ projects }: { projects: ProjectView[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const ids = useId();

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of projects) {
      const key = categoryKey(p.category);
      if (key && !seen.has(key)) seen.set(key, p.category);
    }
    return [...seen.entries()].map(([key, label]) => ({
      key,
      label,
      count: projects.filter((p) => categoryKey(p.category) === key).length,
    }));
  }, [projects]);

  const requestedCat = params.get('cat') ?? 'all';
  const cat = requestedCat === 'all' || categories.some((c) => c.key === requestedCat) ? requestedCat : 'all';
  const view: RepoView = params.get('view') === 'timeline' ? 'timeline' : 'grid';

  const visible = useMemo(() => filterProjects(projects, cat), [projects, cat]);

  const update = useCallback(
    (next: { cat?: string; view?: RepoView }) => {
      const q = new URLSearchParams(params.toString());
      const nextCat = next.cat ?? cat;
      const nextView = next.view ?? view;
      if (nextCat === 'all') q.delete('cat');
      else q.set('cat', nextCat);
      if (nextView === 'grid') q.delete('view');
      else q.set('view', nextView);
      const qs = q.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, cat, view, router, pathname],
  );

  const catLabel = cat === 'all' ? 'all categories' : (categories.find((c) => c.key === cat)?.label ?? cat);

  return (
    <div>
      <div className="panel mb-8 flex flex-col gap-6 p-4 md:p-5 lg:flex-row lg:items-end lg:justify-between">
        <fieldset className="min-w-0">
          <legend className="sys-label mb-3">
            <span aria-hidden="true">&gt; </span>Filter by category
          </legend>
          <div className="segmented">
            {[{ key: 'all', label: 'All', count: projects.length }, ...categories].map((c) => (
              <React.Fragment key={c.key}>
                <input
                  type="radio"
                  id={`${ids}-cat-${c.key}`}
                  name={`${ids}-cat`}
                  value={c.key}
                  checked={cat === c.key}
                  onChange={() => update({ cat: c.key })}
                />
                <label htmlFor={`${ids}-cat-${c.key}`}>
                  {c.label}
                  <span className="opacity-80">({c.count})</span>
                </label>
              </React.Fragment>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="sys-label mb-3">
            <span aria-hidden="true">&gt; </span>View
          </legend>
          <div className="segmented">
            {(['grid', 'timeline'] as const).map((v) => (
              <React.Fragment key={v}>
                <input type="radio" id={`${ids}-view-${v}`} name={`${ids}-view`} value={v} checked={view === v} onChange={() => update({ view: v })} />
                <label htmlFor={`${ids}-view-${v}`}>{v === 'grid' ? 'Grid' : 'Timeline'}</label>
              </React.Fragment>
            ))}
          </div>
        </fieldset>
      </div>

      <p role="status" className="mb-6 font-mono text-xs uppercase tracking-[0.16em] text-meta">
        Showing {visible.length} of {projects.length} {projects.length === 1 ? 'project' : 'projects'} · {catLabel} · {view} view
      </p>

      {visible.length === 0 ? (
        <div className="panel p-6">
          <p className="prose-text mb-4">No projects in this category yet.</p>
          <button type="button" className="btn" onClick={() => update({ cat: 'all' })}>
            Show all projects
          </button>
        </div>
      ) : view === 'grid' ? (
        <ProjectGrid projects={visible} />
      ) : (
        <ProjectTimeline projects={visible} />
      )}
    </div>
  );
}

/** Grid of project cards (also the no-JavaScript / Suspense fallback). */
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
      <p className="mb-6 font-mono text-xs text-meta">Ordered by each repository&apos;s last update on GitHub, newest first.</p>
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
                    {p.updated && (
                      <time dateTime={p.updated} className="font-mono text-xs text-meta">
                        Updated {p.updated}
                      </time>
                    )}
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
