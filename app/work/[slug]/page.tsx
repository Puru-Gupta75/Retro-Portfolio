import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjectBySlug, getProjects } from '@/lib/server/content';
import { ButtonLink, Section, Tag, TextLink } from '@/components/site/ui';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/site';

export const revalidate = 300;
// Projects added after the build are rendered on first request.
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Not found' };
  const description = project.summary.slice(0, 200) || SITE_DESCRIPTION;
  return {
    title: project.name,
    description,
    alternates: { canonical: `${SITE_URL}/work/${project.slug}` },
    openGraph: { title: project.name, description, url: `${SITE_URL}/work/${project.slug}`, type: 'article', siteName: SITE_NAME },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const previous = index > 0 ? projects[index - 1] : undefined;
  const next = index < projects.length - 1 ? projects[index + 1] : undefined;
  const cs = project.caseStudy;

  return (
    <article>
      <nav aria-label="Breadcrumb" className="mb-8 font-mono text-sm uppercase tracking-widest">
        <ol className="flex flex-wrap gap-2 text-primary/85">
          <li>
            <Link href="/work" className="underline decoration-primary/40 underline-offset-4 hover:text-primary">
              Work
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-primary">
            {project.name}
          </li>
        </ol>
      </nav>

      <header className="mb-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          {project.category && (
            <p className="font-mono text-sm uppercase tracking-[0.3em] text-primary/85">
              <span aria-hidden="true">&gt; </span>
              {project.category}
            </p>
          )}
          <h1 className="font-space text-4xl font-bold tracking-[-0.03em] text-glow md:text-6xl">{project.name}</h1>
          <p className="max-w-3xl text-base leading-relaxed text-primary/95 md:text-lg">{project.summary}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            {project.liveUrl && (
              <ButtonLink href={project.liveUrl} variant="primary" external>
                Live demo
              </ButtonLink>
            )}
            {project.repoUrl && (
              <ButtonLink href={project.repoUrl} external>
                Source code
              </ButtonLink>
            )}
          </div>
        </div>

        {(cs?.role || cs?.timeframe || cs?.team || project.category || project.stack.length > 0 || project.updated) && (
        <aside aria-label="Project summary" className="h-fit border border-primary/30 p-5 lg:sticky lg:top-20">
          <dl className="space-y-4 text-base">
            {cs?.role && <SummaryRow term="Role">{cs.role}</SummaryRow>}
            {cs?.timeframe && <SummaryRow term="Timeframe">{cs.timeframe}</SummaryRow>}
            {cs?.team && <SummaryRow term="Team">{cs.team}</SummaryRow>}
            {project.category && <SummaryRow term="Category">{project.category}</SummaryRow>}
            {project.stack.length > 0 && <SummaryRow term="Stack">{project.stack.slice(0, 8).join(', ')}</SummaryRow>}
            {project.updated && <SummaryRow term="Last updated">{project.updated}</SummaryRow>}
          </dl>
        </aside>
        )}
      </header>

      <div className="max-w-3xl">
        {cs?.problem && (
          <Section id="problem" title="Problem">
            <Prose text={cs.problem} />
          </Section>
        )}

        {cs?.approach && (
          <Section id="approach" title="Approach">
            <Prose text={cs.approach} />
          </Section>
        )}

        {project.features.length > 0 && (
          <Section id="features" title="What it does">
            <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {project.features.map((feature, i) => (
                <li key={`${i}-${feature}`} className="flex gap-3 text-base text-primary/95">
                  <span aria-hidden="true" className="text-primary/80">
                    ▸
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {project.flow.length > 1 && (
          <Section id="architecture" title="Architecture">
            <ol aria-label="Request flow" className="flex flex-wrap items-center gap-2">
              {project.flow.map((step, i) => (
                <li key={`${step}-${i}`} className="flex items-center gap-2">
                  <span className="border border-primary/40 px-3 py-2 font-mono text-sm text-primary">{step}</span>
                  {i < project.flow.length - 1 && (
                    <span aria-hidden="true" className="text-primary/80">
                      →
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </Section>
        )}

        {project.stackGroups.length > 0 && (
          <Section id="stack" title="Technology">
            <dl className="grid gap-6 sm:grid-cols-2">
              {project.stackGroups.map((group) => (
                <div key={group.group}>
                  <dt className="mb-2 font-mono text-sm uppercase tracking-[0.2em] text-primary/85">{group.group}</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <Tag key={item}>{item}</Tag>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        {cs?.decisions && cs.decisions.length > 0 && (
          <Section id="decisions" title="Key decisions">
            <ul className="space-y-3">
              {cs.decisions.map((d, i) => (
                <li key={`${i}-${d}`} className="text-base leading-relaxed text-primary/95">
                  {d}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {cs?.results && cs.results.length > 0 && (
          <Section id="results" title="Results">
            <ul className="space-y-3">
              {cs.results.map((r, i) => (
                <li key={`${i}-${r}`} className="text-base leading-relaxed text-primary/95">
                  {r}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {cs?.limitations && (
          <Section id="limitations" title="Limitations and next steps">
            <Prose text={cs.limitations} />
          </Section>
        )}
      </div>

      <nav aria-label="More projects" className="mt-16 flex flex-col gap-4 border-t border-primary/20 pt-8 sm:flex-row sm:justify-between">
        {previous ? (
          <TextLink href={`/work/${previous.slug}`}>
            <span aria-hidden="true">← </span>
            <span className="sr-only">Previous project: </span>
            {previous.name}
          </TextLink>
        ) : (
          <span />
        )}
        <TextLink href="/contact">Contact me about this project</TextLink>
        {next ? (
          <TextLink href={`/work/${next.slug}`}>
            <span className="sr-only">Next project: </span>
            {next.name}
            <span aria-hidden="true"> →</span>
          </TextLink>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}

function SummaryRow({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-sm uppercase tracking-[0.2em] text-primary/85">{term}</dt>
      <dd className="text-primary">{children}</dd>
    </div>
  );
}

function Prose({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-primary/95 md:text-lg">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </div>
  );
}
