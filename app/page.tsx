import Image from 'next/image';
import Link from 'next/link';
import { getProjects, getSiteContent } from '@/lib/server/content';
import { selectFeatured } from '@/lib/content/model';
import { PRIMARY_NAV } from '@/lib/navigation';
import { ButtonLink, ProjectCard, Section, TextLink } from '@/components/site/ui';
import { PersonJsonLd } from '@/components/site/PersonJsonLd';

// Static with periodic refresh; admin saves revalidate immediately.
export const revalidate = 300;

/** The name as 8-bit ASCII, repeated: the hero's backdrop is the owner's name, not noise. */
function binaryOf(text: string, repeat: number): string {
  const bits = [...text].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
  return Array.from({ length: repeat }, () => bits).join(' ');
}

export default async function HomePage() {
  const [site, projects] = await Promise.all([getSiteContent(), getProjects()]);
  const featured = selectFeatured(projects, 3);
  const latestExperience = site.experience.slice(0, 2);
  const skillCount = site.skills.reduce((n, g) => n + g.items.length, 0);

  // Repository activity: each project's last GitHub update (real dates, newest first).
  const activity = projects
    .filter((p) => p.updated)
    .sort((a, b) => (b.updated ?? '').localeCompare(a.updated ?? ''))
    .slice(0, 5);

  // Module shortcuts with real counts (nothing simulated).
  const moduleFacts: Record<string, string> = {
    '/work': `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} · filters · timeline`,
    '/about': [
      site.experience.length > 0 && `${site.experience.length} ${site.experience.length === 1 ? 'role' : 'roles'}`,
      skillCount > 0 && `${skillCount} skills`,
      site.education.length > 0 && 'education',
    ]
      .filter(Boolean)
      .join(' · '),
    '/contact': [site.links.email && 'Email', site.links.linkedin && 'LinkedIn', 'message form'].filter(Boolean).join(' · '),
    '/lab': 'Terminal · games · display settings',
  };
  const modules = PRIMARY_NAV.filter((n) => n.path !== '/');

  return (
    <>
      <PersonJsonLd site={site} />

      {/* ── System entry ── */}
      <section aria-labelledby="hero-name" className="relative mb-20 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="relative space-y-6 py-6">
          <div aria-hidden="true" className="binary-backdrop" data-bits={binaryOf(site.name, 24)} />
          <p aria-hidden="true" className="sys-label relative">
            &gt; SYSTEM_ENTRY {'//'} {site.handle} {'//'} AMBER_OS
          </p>
          <h1 id="hero-name" className="chromatic-strong relative font-space text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-primary sm:text-6xl md:text-7xl">
            {site.name}
            <span aria-hidden="true" className="hero-cursor" />
          </h1>
          {site.role && <p className="relative max-w-2xl font-mono text-base uppercase tracking-[0.14em] text-primary md:text-lg">{site.role}</p>}
          {site.tagline && <p className="prose-text relative md:text-lg">{site.tagline}</p>}

          <div className="relative flex flex-wrap gap-3 pt-2">
            <ButtonLink href="/work" variant="primary">
              View work
            </ButtonLink>
            <ButtonLink href="/contact">Contact me</ButtonLink>
            {site.links.resume && <ButtonLink href={site.links.resume}>Résumé (PDF)</ButtonLink>}
          </div>
          <div className="relative flex flex-wrap gap-x-6 gap-y-3">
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
          <div className="corners p-2" style={{ ['--corner' as string]: '18px' }}>
            <div className="crt-photo relative aspect-square overflow-hidden border border-primary/40">
              <Image
                src="/profile/puru.jpeg"
                alt={`Portrait of ${site.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`}
                fill
                preload
                sizes="(min-width: 1024px) 22rem, (min-width: 768px) 18rem, 20rem"
                className="object-cover"
              />
            </div>
          </div>
          <figcaption aria-hidden="true" className="mt-2 flex justify-between font-mono text-xs uppercase tracking-[0.16em] text-meta">
            <span>ID::{site.handle}</span>
            <span>IMG_01</span>
          </figcaption>
        </figure>
      </section>

      {/* ── Module direct access ── */}
      <Section id="modules" title="Modules">
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {modules.map((m) => (
            <li key={m.path}>
              <Link href={m.path} className="repo-card panel group flex h-full min-h-28 flex-col justify-between gap-4 p-5">
                <span className="flex items-baseline justify-between gap-3 font-mono text-sm font-bold uppercase tracking-[0.2em] text-primary">
                  <span>{m.label}</span>
                  <span aria-hidden="true" className="text-xs font-normal text-meta">
                    [{m.id}]
                  </span>
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-body">{moduleFacts[m.path] ?? m.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Selected work ── */}
      {featured.length > 0 && (
        <Section
          id="featured-work"
          title="Selected work"
          action={
            <TextLink href="/work">
              All work <span aria-hidden="true">→</span>
            </TextLink>
          }
        >
          <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((project) => (
              <li key={project.slug}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* ── Repository activity (real dates) ── */}
        {activity.length > 0 && (
          <Section id="activity" title="Repository activity">
            <ol className="panel space-y-0 p-0 font-mono text-sm">
              {activity.map((p) => (
                <li key={p.slug} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-b border-primary/10 px-4 py-3 last:border-b-0">
                  <time dateTime={p.updated} className="text-meta">
                    {p.updated}
                  </time>
                  <span className="min-w-0">
                    <span aria-hidden="true" className="text-meta">
                      [UPDATE]{' '}
                    </span>
                    <Link href={`/work/${p.slug}`} className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
                      {p.name}
                    </Link>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 font-mono text-xs text-meta">Dates are each repository&apos;s last update on GitHub.</p>
          </Section>
        )}

        {/* ── Experience snapshot ── */}
        {latestExperience.length > 0 && (
          <Section
            id="experience"
            title="Experience"
            action={
              <TextLink href="/about">
                Full profile <span aria-hidden="true">→</span>
              </TextLink>
            }
          >
            <ol className="space-y-6">
              {latestExperience.map((item, i) => (
                <li key={i} className="border-l-2 border-primary/50 pl-5">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-meta">{item.period}</p>
                  <p className="mt-1 font-space text-xl font-bold text-primary">{item.role}</p>
                  {item.organisation && <p className="prose-text text-base">{item.organisation}</p>}
                </li>
              ))}
            </ol>
          </Section>
        )}
      </div>

      {/* ── Skills ── */}
      {site.skills.length > 0 && (
        <Section id="skills" title="Skills">
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.skills.map((group) => (
              <div key={group.group} className="panel p-4">
                <dt className="sys-label mb-3">
                  <span aria-hidden="true">[-] </span>
                  {group.group}
                </dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li key={item} className="chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {/* ── Contact ── */}
      <Section id="contact-strip" title="Get in touch">
        <div className="panel corners flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
          <p className="prose-text md:text-lg">
            {site.links.email ? (
              <>
                The quickest way to reach me is email:{' '}
                <a href={`mailto:${site.links.email}`} className="text-primary underline decoration-primary/50 underline-offset-4 hover:decoration-primary">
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

      <p className="font-mono text-sm text-meta">
        <span aria-hidden="true">&gt; </span>
        Curious how this site works? <TextLink inline href="/lab">Explore the Lab</TextLink>: terminal, games and display settings.
      </p>
    </>
  );
}
