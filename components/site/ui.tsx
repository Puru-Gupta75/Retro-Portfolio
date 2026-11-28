import React from 'react';
import Link from 'next/link';
import type { ProjectView } from '@/lib/content/model';

/**
 * AMBER_OS 2.0 building blocks for the public pages (docs/DESIGN_SYSTEM.md).
 *
 * Voice rule: the system speaks in mono (labels, IDs, metadata, controls); the
 * person speaks in Space Grotesk (names, headings, reading text). Colours come
 * from the solid text tokens (text-primary, text-body, text-meta), all at least
 * 4.5:1 on the page and panel backgrounds. Decoration is aria-hidden.
 */

/** Page header: system path label, display title with RGB split, optional intro. */
export function PageHeader({
  label,
  title,
  intro,
  meta,
}: {
  label: string;
  title: string;
  intro?: React.ReactNode;
  /** Optional facts line under the intro (real values only, e.g. "4 projects"). */
  meta?: React.ReactNode;
}) {
  return (
    <header className="mb-12 max-w-3xl space-y-4">
      <p className="sys-label">
        <span aria-hidden="true">AMBER_OS://</span>
        {label}
      </p>
      <h1 className="chromatic-strong font-space text-4xl font-bold tracking-[-0.03em] text-primary md:text-6xl">
        <span aria-hidden="true" className="mr-3 text-meta">&gt;</span>
        {title}
      </h1>
      {intro && <div className="prose-text md:text-lg">{intro}</div>}
      {meta && <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-[0.18em] text-meta">{meta}</div>}
    </header>
  );
}

/** Page module with a terminal rule heading. `title` is the accessible name. */
export function Section({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mb-20">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id={id} className="rule-heading min-w-0 flex-1 font-mono text-sm font-bold uppercase tracking-[0.25em] text-primary">
          <span>
            <span aria-hidden="true" className="text-meta">&gt; </span>
            {title}
          </span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  variant = 'secondary',
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  external?: boolean;
}) {
  const className = variant === 'primary' ? 'btn btn-primary' : 'btn';
  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
        <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith('/') && !href.endsWith('.pdf')) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

export function TextLink({
  href,
  children,
  external = false,
  inline = false,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  /** Inside running text: stays in the text flow (inline links are exempt from WCAG 2.5.8). */
  inline?: boolean;
}) {
  // Standalone links get inline-flex + min-h-6 to meet the 24 px target size (WCAG 2.5.8).
  const className = inline
    ? 'text-primary underline decoration-primary/50 underline-offset-4 hover:decoration-primary'
    : 'inline-flex min-h-6 items-center py-1 font-mono text-sm uppercase tracking-[0.14em] text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary';
  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
        <span aria-hidden="true"> ↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return href.startsWith('/') && !href.endsWith('.pdf') ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return <li className="chip">{children}</li>;
}

/** "ID: 1234 · CAT: AI" metadata line, shared by cards and case studies. */
export function RepoMeta({ project }: { project: ProjectView }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.16em] text-meta">
      {project.repoId && (
        <span>
          <span aria-hidden="true">ID:</span>
          <span className="sr-only">Repository ID</span> {project.repoId}
        </span>
      )}
      {project.category && (
        <span>
          <span aria-hidden="true">CAT:</span>
          <span className="sr-only">Category</span> {project.category}
        </span>
      )}
      {project.client && <span className="border border-primary/60 px-1.5 py-0.5 text-primary">Client work</span>}
      {project.featured && <span className="border border-primary/60 px-1.5 py-0.5 text-primary">Featured</span>}
    </p>
  );
}

function liveLabel(project: ProjectView): string {
  const n = project.liveLinks.length;
  if (n === 0) return 'No live demo';
  if (n > 1) return `Live: ${n} sites`;
  return project.client ? 'Live site' : 'Live demo';
}

/** Real availability of a project's links: live demo and source code. */
export function Availability({ project }: { project: ProjectView }) {
  return (
    <ul aria-label="Availability" className="flex flex-wrap gap-2">
      <li className={project.liveUrl ? 'status status-ok' : 'status status-idle'}>{liveLabel(project)}</li>
      <li className={project.repoUrl ? 'status status-ok' : 'status status-idle'}>
        {project.repoUrl ? 'Source' : project.client ? 'Source not public' : 'Source not linked'}
      </li>
    </ul>
  );
}

/**
 * Project card. The whole card is clickable through one link (the title), and a
 * stretched pseudo-element extends its hit area. There's no nested interactive
 * content, and the accessible name is the project name.
 */
export function ProjectCard({ project, headingLevel = 3 }: { project: ProjectView; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="repo-card panel corners group relative flex h-full flex-col p-6">
      <div className="mb-4">
        <RepoMeta project={project} />
      </div>
      <Heading className="mb-3 font-space text-2xl font-bold tracking-tight text-primary">
        <Link href={`/work/${project.slug}`} className="after:absolute after:inset-0 after:content-['']">
          {project.name}
        </Link>
      </Heading>
      <p className="prose-text mb-5 line-clamp-4 text-base">{project.summary}</p>
      {project.stack.length > 0 && (
        <ul aria-label="Technologies" className="mb-5 flex flex-wrap gap-2">
          {project.stack.slice(0, 4).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
          {project.stack.length > 4 && <Tag>+{project.stack.length - 4}</Tag>}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-primary/15 pt-4">
        <Availability project={project} />
        <p aria-hidden="true" className="font-mono text-xs uppercase tracking-[0.18em] text-primary group-hover:text-glow">
          [ Open dossier → ]
        </p>
      </div>
    </article>
  );
}
