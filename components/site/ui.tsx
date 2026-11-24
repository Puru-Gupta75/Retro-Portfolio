import React from 'react';
import Link from 'next/link';
import type { ProjectView } from '@/lib/content/model';

/**
 * Shared building blocks for the public pages: the AMBER_OS look (mono labels,
 * amber rules, square panels) with plain, readable content. Text sizes start
 * at 14 px for metadata and 16–18 px for body copy; every text colour used here
 * is at least 4.5:1 on the background.
 */

export function PageHeader({ label, title, intro }: { label: string; title: string; intro?: React.ReactNode }) {
  return (
    <header className="mb-12 max-w-3xl space-y-4">
      <p className="font-mono text-sm uppercase tracking-[0.3em] text-primary/85">
        <span aria-hidden="true">&gt; </span>
        {label}
      </p>
      <h1 className="font-space text-4xl font-bold tracking-[-0.03em] text-glow md:text-6xl">{title}</h1>
      {intro && <div className="text-base leading-relaxed text-primary/90 md:text-lg">{intro}</div>}
    </header>
  );
}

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
    <section aria-labelledby={id} className="mb-16">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-primary/20 pb-3">
        <h2 id={id} className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-primary">
          <span aria-hidden="true">&gt; </span>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const BUTTON_BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 border px-5 font-mono text-sm font-bold uppercase tracking-widest';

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
  const className =
    variant === 'primary'
      ? `${BUTTON_BASE} border-primary bg-primary text-black hover:bg-glow`
      : `${BUTTON_BASE} border-primary/60 text-primary hover:bg-primary/10`;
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
  const className = `${inline ? '' : 'inline-flex min-h-6 items-center py-1 '}font-mono text-sm uppercase tracking-widest text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary`;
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
  return <li className="border border-primary/30 px-2 py-1 font-mono text-xs uppercase tracking-wider text-primary/90">{children}</li>;
}

/**
 * Project card. The whole card is clickable through one link (the title), and a
 * stretched pseudo-element extends its hit area. There's no nested interactive
 * content, and the accessible name is the project name.
 */
export function ProjectCard({ project, headingLevel = 3 }: { project: ProjectView; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="group relative flex h-full flex-col border border-primary/25 bg-surface/40 p-6 transition-colors hover:border-primary/70 hover:bg-primary/5 focus-within:border-primary">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-primary/80">
        {project.category || 'Project'}
        {project.featured && <span className="ml-2 border border-primary/50 px-1.5 py-0.5 text-primary">Featured</span>}
      </p>
      <Heading className="mb-3 font-space text-2xl font-bold tracking-tight">
        <Link href={`/work/${project.slug}`} className="after:absolute after:inset-0 after:content-['']">
          {project.name}
        </Link>
      </Heading>
      <p className="mb-5 line-clamp-4 text-base leading-relaxed text-primary/90">{project.summary}</p>
      {project.stack.length > 0 && (
        <ul aria-label="Technologies" className="mb-5 flex flex-wrap gap-2">
          {project.stack.slice(0, 4).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
          {project.stack.length > 4 && <Tag>+{project.stack.length - 4}</Tag>}
        </ul>
      )}
      <p aria-hidden="true" className="mt-auto font-mono text-sm uppercase tracking-widest text-primary group-hover:text-glow">
        Case study →
      </p>
    </article>
  );
}
