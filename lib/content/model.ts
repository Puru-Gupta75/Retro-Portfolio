/**
 * Page-ready content model, mapped from the public DTOs (lib/server/publicDto.ts).
 * Pure and framework-free (unit-tested). Nothing here invents content: every
 * field comes from owner-entered data, and missing data simply renders nothing.
 */
import { displayText, slugify, flowSteps, isEmailAddress } from '../text.ts';
import { isSafeLinkUrl } from '../safeUrl.ts';

type Doc = Record<string, unknown>;

export interface ContactLinks {
  github?: string;
  linkedin?: string;
  email?: string;
  resume?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  organisation: string;
}

export interface EducationItem {
  qualification: string;
  institution: string;
  period: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface SiteContent {
  /** Human-readable name ("PURU GUPTA"). */
  name: string;
  /** Terminal-style handle ("PURU_GUPTA"). */
  handle: string;
  role: string;
  tagline: string;
  skills: SkillGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
  achievements: string[];
  links: ContactLinks;
  /** True when Firestore was unavailable and built-in neutral values are shown. */
  isFallback: boolean;
}

/** Optional, admin-authored case study. Only `status: 'published'` reaches the site. */
export interface CaseStudy {
  problem?: string;
  role?: string;
  timeframe?: string;
  team?: string;
  approach?: string;
  decisions?: string[];
  results?: string[];
  limitations?: string;
}

export interface ProjectView {
  slug: string;
  name: string;
  summary: string;
  category: string;
  stack: string[];
  stackGroups: SkillGroup[];
  features: string[];
  flow: string[];
  repoUrl?: string;
  liveUrl?: string;
  /** Every live address, labelled ("Corporate site", "Live site"). The first one is `liveUrl`. */
  liveLinks: Array<{ label: string; url: string }>;
  /** Client work without a public repository (content/external-projects.json). */
  client: boolean;
  featured: boolean;
  /** Last repository activity (YYYY-MM-DD), from the GitHub sync. Not a creation or release date. */
  updated?: string;
  /** When the owner built it ("YYYY-MM" or "YYYY-MM-DD"), admin-entered. Preferred by the timeline. */
  built?: string;
  /** GitHub repository ID, shown as the project identifier. */
  repoId?: string;
  /** Owner-curated topic tags (display text). */
  tags: string[];
  caseStudy?: CaseStudy;
}

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const asDoc = (value: unknown): Doc => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Doc) : {});
const str = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const strings = (value: unknown): string[] => asArray(value).map(str).filter(Boolean);

const SKILL_GROUP_LABELS: Record<string, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  data: 'Data',
  tools: 'Tools',
};

export const FALLBACK_SITE_CONTENT: SiteContent = {
  name: 'PURU GUPTA',
  handle: 'PURU_GUPTA',
  // Neutral: the positioning line is the owner's decision (D-3).
  role: '',
  tagline: '',
  skills: [],
  experience: [],
  education: [],
  achievements: [],
  links: { resume: '/resume.pdf' },
  isFallback: true,
};

export function mapSiteContent(config: Record<string, Doc | null | undefined>): SiteContent {
  const identity = asDoc(config.identity);
  const handle = str(identity.systemName) || FALLBACK_SITE_CONTENT.handle;

  const skillsDoc = asDoc(config.skills);
  const orderedKeys = ['frontend', 'backend', 'data', 'tools', ...Object.keys(skillsDoc).filter((k) => !(k in SKILL_GROUP_LABELS))];
  const skills = orderedKeys
    .map((key) => ({ group: SKILL_GROUP_LABELS[key] ?? displayText(key), items: strings(skillsDoc[key]) }))
    .filter((g) => g.items.length > 0);

  const experience = asArray(asDoc(config.experience).entries)
    .map(asDoc)
    .map((e) => ({ period: str(e.year), role: displayText(e.role), organisation: displayText(e.description) }))
    .filter((e) => e.role || e.organisation);

  const education = asArray(asDoc(config.education).entries)
    .map(asDoc)
    .map((e) => ({ qualification: displayText(e.degree), institution: displayText(e.institution), period: displayText(e.year) }))
    .filter((e) => e.qualification || e.institution);

  const achievements = strings(asDoc(config.achievements).items).map(displayText);

  const links: ContactLinks = {};
  for (const command of asArray(asDoc(config.uplink).commands).map(asDoc)) {
    const kind = str(command.cmd).toUpperCase();
    const url = str(command.url);
    const value = str(command.value);
    if (kind === 'EMAIL') {
      const email = [url.replace(/^mailto:/i, ''), value.replace(/^mailto:/i, '')].find(isEmailAddress);
      if (email) links.email = email;
    } else if (isSafeLinkUrl(url)) {
      if (kind === 'GITHUB') links.github = url;
      else if (kind === 'LINKEDIN') links.linkedin = url;
      else if (kind === 'RESUME') links.resume = url;
    }
  }
  if (!links.resume) links.resume = '/resume.pdf';

  return {
    name: displayText(handle),
    handle,
    role: displayText(identity.profileRole),
    tagline: displayText(identity.profileTagline),
    skills,
    experience,
    education,
    achievements,
    links,
    isFallback: false,
  };
}

function mapCaseStudy(value: unknown): CaseStudy | undefined {
  const doc = asDoc(value);
  if (doc.status !== 'published') return undefined;
  const cs: CaseStudy = {
    problem: str(doc.problem) || undefined,
    role: str(doc.role) || undefined,
    timeframe: str(doc.timeframe) || undefined,
    team: str(doc.team) || undefined,
    approach: str(doc.approach) || undefined,
    decisions: strings(doc.decisions),
    results: strings(doc.results),
    limitations: str(doc.limitations) || undefined,
  };
  return cs;
}

export function mapProject(doc: Doc): ProjectView {
  const name = str(doc.displayName) || str(doc.name);
  const techStack = asDoc(doc.techStack);
  const stackGroups = ['frontend', 'backend', 'database', 'other']
    .map((key) => ({ group: key === 'database' ? 'Data' : (SKILL_GROUP_LABELS[key] ?? 'Other'), items: strings(techStack[key]) }))
    .filter((g) => g.items.length > 0);
  const stack = [...new Set(stackGroups.flatMap((g) => g.items))];
  const repoUrl = [doc.repoUrl, doc.url].find(isSafeLinkUrl) as string | undefined;
  const client = doc.client === true;
  const liveLinks = asArray(doc.liveLinks)
    .map(asDoc)
    .map((l) => ({ label: str(l.label), url: str(l.url) }))
    .filter((l) => l.label && isSafeLinkUrl(l.url));
  if (liveLinks.length === 0 && isSafeLinkUrl(doc.websiteUrl)) liveLinks.push({ label: 'Live demo', url: doc.websiteUrl as string });
  const liveUrl = liveLinks[0]?.url;
  const updated = str(doc.lastUpdated).slice(0, 10) || undefined;

  return {
    slug: slugify(str(doc.name) || name) || slugify(str(doc.repoId)),
    name,
    summary: str(doc.customDesc) || str(doc.description),
    category: displayText(doc.category),
    stack,
    stackGroups,
    features: strings(doc.features).map(displayText),
    flow: flowSteps(doc.systemFlow).map(displayText),
    repoUrl,
    liveUrl,
    liveLinks,
    client,
    featured: doc.isFeatured === true,
    updated,
    built: isBuiltDate(str(doc.builtDate)) ? str(doc.builtDate) : undefined,
    repoId: str(doc.repoId) || (typeof doc.repoId === 'number' ? String(doc.repoId) : undefined) || undefined,
    tags: [...new Set(strings(doc.tags).map(displayText))],
    caseStudy: mapCaseStudy(doc.caseStudy),
  };
}

/** A real calendar month or day: "YYYY-MM" or "YYYY-MM-DD" (years 1990–2099). */
export function isBuiltDate(value: string): boolean {
  const m = /^(199\d|20\d\d)-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.exec(value);
  if (!m) return false;
  if (!m[3]) return true;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCMonth() === Number(m[2]) - 1;
}

/** Featured projects first (in their existing order), up to `limit`. */
export function selectFeatured(projects: ProjectView[], limit = 3): ProjectView[] {
  return [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)].slice(0, limit);
}
