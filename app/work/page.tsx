import { Suspense } from 'react';
import { getProjects } from '@/lib/server/content';
import { PageHeader, TextLink } from '@/components/site/ui';
import { RepositoryExplorer, RepositoryExplorerFallback } from '@/components/site/RepositoryExplorer';
import { categoryKey } from '@/lib/content/repository';

export const revalidate = 300;

export default async function WorkPage() {
  const projects = await getProjects();
  const categories = new Set(projects.map((p) => categoryKey(p.category)).filter(Boolean));
  const live = projects.filter((p) => p.liveUrl).length;

  return (
    <>
      <PageHeader
        label="WORK/REPOSITORY"
        title="Work"
        intro={<p>Selected projects. Each one has a dossier with what it does, how it&apos;s built, and links to the code or a live demo.</p>}
        meta={
          projects.length > 0 && (
            <>
              <span>{projects.length} projects</span>
              <span>{categories.size} categories</span>
              <span>{live} with a live demo</span>
            </>
          )
        }
      />

      {projects.length > 0 ? (
        // useSearchParams needs a Suspense boundary on a static page; the
        // fallback (and the no-JavaScript view) is the same shell in its default
        // state (All, Grid), so nothing shifts when the explorer hydrates.
        <Suspense fallback={<RepositoryExplorerFallback projects={projects} />}>
          <RepositoryExplorer projects={projects} />
        </Suspense>
      ) : (
        <p className="panel p-6 prose-text">Projects are temporarily unavailable. Please try again shortly, or see the code on GitHub.</p>
      )}

      <p className="mt-16 font-mono text-sm text-meta">
        <span aria-hidden="true">&gt; </span>
        Experiments and games live in the <TextLink inline href="/lab">Lab</TextLink>.
      </p>
    </>
  );
}
