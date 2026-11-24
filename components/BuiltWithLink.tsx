'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { mapProject } from '@/lib/content/model';

/** Slugs this site's own repository can appear under in the project list. */
const SELF_SLUGS = ['retro-portfolio', 'amber-os'];

/**
 * "How AMBER_OS was built": links to this site's own case study, but only when
 * that project is published *with* a published case study, so the link never
 * points at a 404 or a page without the story.
 */
export function BuiltWithLink() {
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/projects')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: unknown) => {
        if (cancelled || !Array.isArray(data)) return;
        const match = data.map((doc) => mapProject(doc as Record<string, unknown>)).find((p) => SELF_SLUGS.includes(p.slug) && p.caseStudy !== undefined);
        if (match) setSlug(match.slug);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!slug) return null;
  return (
    <p className="font-mono text-sm text-primary/90">
      <Link href={`/work/${slug}`} className="inline-flex min-h-6 items-center underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
        How AMBER_OS was built <span aria-hidden="true">&nbsp;→</span>
      </Link>
    </p>
  );
}
