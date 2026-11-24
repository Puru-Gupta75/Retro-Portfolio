import { getProjects } from '@/lib/server/content';
import { PageHeader, ProjectCard, TextLink } from '@/components/site/ui';

export const revalidate = 300;

export default async function WorkPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHeader
        label="WORK"
        title="Work"
        intro={<p>Selected projects. Each one has its own page with what it does, how it&apos;s built, and links to the code or a live demo.</p>}
      />

      {projects.length > 0 ? (
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} headingLevel={2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-primary/30 p-6 text-base text-primary/90">
          Projects are temporarily unavailable. Please try again shortly, or see the code on GitHub.
        </p>
      )}

      <p className="mt-16 font-mono text-sm text-primary/85">
        <span aria-hidden="true">&gt; </span>
        Experiments and games live in the <TextLink inline href="/lab">Lab</TextLink>.
      </p>
    </>
  );
}
