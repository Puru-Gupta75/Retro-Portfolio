import Image from 'next/image';
import { getProjects, getSiteContent } from '@/lib/server/content';
import { selectFeatured } from '@/lib/content/model';
import { ButtonLink, ProjectCard, Section, TextLink } from '@/components/site/ui';
import { PersonJsonLd } from '@/components/site/PersonJsonLd';

// Static with periodic refresh; admin saves revalidate immediately.
export const revalidate = 300;

export default async function HomePage() {
  const [site, projects] = await Promise.all([getSiteContent(), getProjects()]);
  const featured = selectFeatured(projects, 3);
  const latestExperience = site.experience.slice(0, 2);

  return (
    <>
      <PersonJsonLd site={site} />

      {/* ── Identity ── */}
      <section aria-labelledby="hero-name" className="mb-20 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="space-y-6">
          <p className="font-mono text-sm uppercase tracking-[0.3em] text-primary/85">
            <span aria-hidden="true">&gt; </span>
            {site.handle} {'//'} AMBER_OS
          </p>
          <h1 id="hero-name" className="font-space text-5xl font-bold leading-none tracking-[-0.04em] text-glow md:text-7xl">
            {site.name}
          </h1>
          {site.role && <p className="max-w-2xl font-mono text-lg uppercase tracking-wider text-primary md:text-xl">{site.role}</p>}
          {site.tagline && <p className="max-w-2xl text-base leading-relaxed text-primary/90 md:text-lg">{site.tagline}</p>}

          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink href="/work" variant="primary">
              View work
            </ButtonLink>
            <ButtonLink href="/contact">Contact me</ButtonLink>
            {site.links.resume && <ButtonLink href={site.links.resume}>Résumé (PDF)</ButtonLink>}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {site.links.github && (
              <TextLink href={site.links.github} external>
                GitHub
              </TextLink>
            )}
            {site.links.linkedin && (
              <TextLink href={site.links.linkedin} external>
                LinkedIn
              </TextLink>
            )}
            {site.links.email && <TextLink href={`mailto:${site.links.email}`}>Email</TextLink>}
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-xs md:max-w-none">
          <div className="relative aspect-square overflow-hidden border border-primary/40">
            <Image
              src="/profile/puru.jpeg"
              alt={`Portrait of ${site.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`}
              fill
              priority
              sizes="(min-width: 1024px) 22rem, (min-width: 768px) 18rem, 20rem"
              className="object-cover"
            />
            <span aria-hidden="true" className="absolute bottom-2 right-2 bg-background/80 px-1.5 font-mono text-xs text-primary">
              ID::{site.handle}
            </span>
          </div>
        </figure>
      </section>

      {/* ── Selected work ── */}
      {featured.length > 0 && (
        <Section id="featured-work" title="Selected work" action={<TextLink href="/work">
              All work <span aria-hidden="true">→</span>
            </TextLink>}>
          <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((project) => (
              <li key={project.slug}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ── Experience snapshot ── */}
      {latestExperience.length > 0 && (
        <Section id="experience" title="Experience" action={<TextLink href="/about">
              Full profile <span aria-hidden="true">→</span>
            </TextLink>}>
          <ol className="space-y-6">
            {latestExperience.map((item, i) => (
              <li key={i} className="grid gap-1 border-l-2 border-primary/40 pl-5 md:grid-cols-[12rem_1fr] md:gap-6">
                <p className="font-mono text-sm uppercase tracking-wider text-primary/85">{item.period}</p>
                <div>
                  <p className="font-space text-xl font-bold">{item.role}</p>
                  {item.organisation && <p className="text-base text-primary/90">{item.organisation}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* ── Skills ── */}
      {site.skills.length > 0 && (
        <Section id="skills" title="Skills">
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.skills.map((group) => (
              <div key={group.group}>
                <dt className="mb-2 font-mono text-sm uppercase tracking-[0.2em] text-primary/85">{group.group}</dt>
                <dd className="text-base leading-relaxed text-primary/95">{group.items.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {/* ── Contact ── */}
      <Section id="contact-strip" title="Get in touch">
        <div className="flex flex-col gap-6 border border-primary/30 p-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-base leading-relaxed text-primary/95 md:text-lg">
            {site.links.email ? (
              <>
                The quickest way to reach me is email:{' '}
                <a href={`mailto:${site.links.email}`} className="underline decoration-primary/50 underline-offset-4 hover:decoration-primary">
                  {site.links.email}
                </a>
                .
              </>
            ) : (
              'Send a message through the contact page.'
            )}
          </p>
          <ButtonLink href="/contact" variant="primary">
            Contact
          </ButtonLink>
        </div>
      </Section>

      <p className="font-mono text-sm text-primary/85">
        <span aria-hidden="true">&gt; </span>
        Curious how this site works? <TextLink inline href="/lab">Explore the Lab</TextLink>: terminal, games and display settings.
      </p>
    </>
  );
}
