import { getSiteContent } from '@/lib/server/content';
import { ButtonLink, PageHeader, Section, TextLink } from '@/components/site/ui';

export const revalidate = 300;

export default async function AboutPage() {
  const site = await getSiteContent();

  return (
    <>
      <PageHeader
        label="ABOUT"
        title="About"
        intro={
          <>
            {site.role && <p className="font-mono uppercase tracking-wider text-primary">{site.role}</p>}
            {site.tagline && <p className="mt-3">{site.tagline}</p>}
          </>
        }
      />

      <div className="mb-14 flex flex-wrap gap-3">
        {site.links.resume && (
          <ButtonLink href={site.links.resume} variant="primary">
            Download résumé (PDF)
          </ButtonLink>
        )}
        <ButtonLink href="/contact">Contact</ButtonLink>
      </div>

      {site.experience.length > 0 && (
        <Section id="experience" title="Experience">
          <ol className="space-y-8">
            {site.experience.map((item, i) => (
              <li key={i} className="grid gap-1 border-l-2 border-primary/40 pl-5 md:grid-cols-[12rem_1fr] md:gap-6">
                <p className="font-mono text-sm uppercase tracking-wider text-primary/85">{item.period}</p>
                <div>
                  <h3 className="font-space text-xl font-bold">{item.role}</h3>
                  {item.organisation && <p className="text-base text-primary/90">{item.organisation}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {site.skills.length > 0 && (
        <Section id="skills" title="Skills">
          <dl className="grid gap-8 sm:grid-cols-2">
            {site.skills.map((group) => (
              <div key={group.group}>
                <dt className="mb-3 font-mono text-sm uppercase tracking-[0.2em] text-primary/85">{group.group}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <li key={skill} className="border border-primary/30 px-2.5 py-1 font-mono text-sm text-primary">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {site.education.length > 0 && (
        <Section id="education" title="Education">
          <ul className="space-y-6">
            {site.education.map((item, i) => (
              <li key={i} className="grid gap-1 md:grid-cols-[12rem_1fr] md:gap-6">
                <p className="font-mono text-sm uppercase tracking-wider text-primary/85">{item.period}</p>
                <div>
                  <h3 className="font-space text-lg font-bold">{item.qualification}</h3>
                  {item.institution && <p className="text-base text-primary/90">{item.institution}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {site.achievements.length > 0 && (
        <Section id="activities" title="Leadership and activities">
          <ul className="space-y-3">
            {site.achievements.map((item, i) => (
              <li key={`${i}-${item}`} className="flex gap-3 text-base text-primary/95">
                <span aria-hidden="true" className="text-primary/80">
                  ▸
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {site.isFallback && (
        <p className="border border-primary/30 p-4 text-base text-primary/90">
          Profile details are temporarily unavailable. The <TextLink inline href={site.links.resume ?? '/resume.pdf'}>résumé</TextLink> has the full
          history.
        </p>
      )}
    </>
  );
}
