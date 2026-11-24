import Image from 'next/image';
import { getProjects, getSiteContent } from '@/lib/server/content';
import { ButtonLink, PageHeader, Section, TextLink } from '@/components/site/ui';
import { SkillArchitecture } from '@/components/site/SkillArchitecture';

export const revalidate = 300;

export default async function AboutPage() {
  const [site, projects] = await Promise.all([getSiteContent(), getProjects()]);
  const skillCount = site.skills.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <PageHeader label="ABOUT/PROFILE" title="About" />

      {/* ── Profile readout ── */}
      <section aria-label="Profile summary" className="mb-16 grid gap-8 md:grid-cols-[12rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="corners h-fit w-full max-w-56 self-start p-1.5" style={{ ['--corner' as string]: '14px' }}>
          <div className="crt-photo relative aspect-square overflow-hidden border border-primary/40">
            <Image src="/profile/puru.jpeg" alt="" fill preload sizes="14rem" className="object-cover" />
          </div>
        </div>
        <div className="space-y-4">
          {site.role && <p className="font-space text-2xl font-bold leading-tight text-primary md:text-3xl">{site.role}</p>}
          {site.tagline && <p className="prose-text">{site.tagline}</p>}
          <dl className="grid max-w-xl grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1 font-mono text-sm">
            <dt className="uppercase tracking-[0.16em] text-meta">Name</dt>
            <dd className="text-body">{site.name}</dd>
            {site.experience[0] && (
              <>
                <dt className="uppercase tracking-[0.16em] text-meta">Latest role</dt>
                <dd className="text-body">
                  {site.experience[0].role}
                  {site.experience[0].organisation && ` · ${site.experience[0].organisation}`}
                </dd>
              </>
            )}
            {site.education[0] && (
              <>
                <dt className="uppercase tracking-[0.16em] text-meta">Education</dt>
                <dd className="text-body">{site.education[0].qualification}</dd>
              </>
            )}
            <dt className="uppercase tracking-[0.16em] text-meta">Skills</dt>
            <dd className="text-body">
              {skillCount} across {site.skills.length} areas
            </dd>
          </dl>
          <div className="flex flex-wrap gap-3 pt-2">
            {site.links.resume && (
              <ButtonLink href={site.links.resume} variant="primary">
                Download résumé (PDF)
              </ButtonLink>
            )}
            <ButtonLink href="/contact">Contact</ButtonLink>
          </div>
        </div>
      </section>

      {site.experience.length > 0 && (
        <Section id="experience" title="Experience">
          <ol className="relative space-y-8 border-l border-primary/30 pl-6">
            {site.experience.map((item, i) => (
              <li key={i} className="relative">
                <span aria-hidden="true" className="absolute -left-[calc(1.5rem+4.5px)] top-1.5 h-2 w-2 bg-primary" />
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-meta">{item.period}</p>
                <h3 className="mt-1 font-space text-xl font-bold text-primary">{item.role}</h3>
                {item.organisation && <p className="prose-text text-base">{item.organisation}</p>}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {site.skills.length > 0 && (
        <Section id="skills" title="Skills">
          <SkillArchitecture skills={site.skills} projects={projects.map((p) => ({ name: p.name, slug: p.slug, stack: p.stack }))} />
        </Section>
      )}

      {site.education.length > 0 && (
        <Section id="education" title="Education">
          <ul className="grid gap-4 md:grid-cols-2">
            {site.education.map((item, i) => (
              <li key={i} className="panel p-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-meta">
                  <span aria-hidden="true">[{String(i + 1).padStart(2, '0')}] </span>
                  {item.period}
                </p>
                <h3 className="mt-2 font-space text-lg font-bold text-primary">{item.qualification}</h3>
                {item.institution && <p className="prose-text text-base">{item.institution}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {site.achievements.length > 0 && (
        <Section id="activities" title="Leadership and activities">
          <ol className="space-y-3">
            {site.achievements.map((item, i) => (
              <li key={`${i}-${item}`} className="flex gap-4">
                <span aria-hidden="true" className="font-mono text-sm text-meta">
                  [{String(i + 1).padStart(2, '0')}]
                </span>
                <span className="prose-text text-base">{item}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {site.isFallback && (
        <p className="panel p-4 prose-text text-base">
          Profile details are temporarily unavailable. The <TextLink inline href={site.links.resume ?? '/resume.pdf'}>résumé</TextLink> has the full
          history.
        </p>
      )}
    </>
  );
}
