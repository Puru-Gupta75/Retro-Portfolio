import { test } from 'node:test';
import assert from 'node:assert/strict';
import { displayText, slugify, flowSteps, isEmailAddress } from '../lib/text.ts';
import { mapSiteContent, mapProject, selectFeatured, FALLBACK_SITE_CONTENT } from '../lib/content/model.ts';
import { toPublicProjects } from '../lib/server/publicDto.ts';
import { findUnsafeUrls } from '../lib/safeUrl.ts';
import { parseContact, looksAutomated, escapeHtml, MIN_FILL_TIME_MS } from '../lib/contact/schema.ts';
import { checkRateLimit, MemoryRateLimitStore, hashKey } from '../lib/server/rateLimit.ts';

// ── Text helpers ────────────────────────────────────────────────────────────
test('displayText only replaces separators; wording and case are preserved', () => {
  assert.equal(displayText('FULL_STACK_ENGINEER AI/ML'), 'FULL STACK ENGINEER AI/ML');
  assert.equal(displayText('Expres.js'), 'Expres.js', 'owner typos are not silently changed');
  assert.equal(displayText(undefined), '');
});

test('slugify / flowSteps / isEmailAddress', () => {
  assert.equal(slugify('Social-Lens'), 'social-lens');
  assert.equal(slugify('PrepWise - Your Personal Interview Companion'), 'prepwise-your-personal-interview-companion');
  assert.deepEqual(flowSteps('A → B -> C => D'), ['A', 'B', 'C', 'D']);
  assert.ok(isEmailAddress('name@example.com'));
  assert.ok(!isEmailAddress('javascript:alert(1)'));
  assert.ok(!isEmailAddress('name@'));
});

test('admin link validation accepts a bare email (rendered as mailto:)', () => {
  assert.deepEqual(findUnsafeUrls({ commands: [{ cmd: 'EMAIL', url: 'name@example.com' }] }), []);
  assert.deepEqual(findUnsafeUrls({ commands: [{ url: 'javascript:x' }] }), ['$.commands[0].url']);
});

// ── Content mapping ─────────────────────────────────────────────────────────
const config = {
  identity: { systemName: 'SAMPLE_PERSON', profileRole: 'SAMPLE_ROLE', profileTagline: 'A_TAGLINE' },
  skills: { tools: ['Git'], frontend: ['React'], custom_group: ['X'] },
  experience: { entries: [{ year: '2025', role: 'Intern', description: 'Some_Org' }, { year: '', role: '', description: '' }] },
  education: { entries: [{ degree: 'BCA', institution: 'SOME_SCHOOL', year: '2023-2026' }] },
  achievements: { items: ['LEAD @ EVENTS', ''] },
  uplink: {
    commands: [
      { cmd: 'GITHUB', url: 'https://example.com/gh' },
      { cmd: 'LINKEDIN', url: 'javascript:alert(1)' },
      { cmd: 'EMAIL', action: 'COPY', url: 'person@example.com' },
      { cmd: 'RESUME', url: '/resume.pdf' },
    ],
  },
};

test('mapSiteContent maps owner content and drops unsafe links', () => {
  const site = mapSiteContent(config);
  assert.equal(site.name, 'SAMPLE PERSON');
  assert.equal(site.handle, 'SAMPLE_PERSON');
  assert.equal(site.role, 'SAMPLE ROLE');
  assert.equal(site.tagline, 'A TAGLINE');
  assert.deepEqual(site.skills.map((g) => g.group), ['Frontend', 'Tools', 'custom group']);
  assert.equal(site.experience.length, 1, 'empty entries removed');
  assert.deepEqual(site.experience[0], { period: '2025', role: 'Intern', organisation: 'Some Org' });
  assert.deepEqual(site.achievements, ['LEAD @ EVENTS']);
  assert.deepEqual(site.links, { github: 'https://example.com/gh', email: 'person@example.com', resume: '/resume.pdf' });
  assert.equal(site.isFallback, false);
});

test('mapSiteContent survives empty config; fallback content makes no claims', () => {
  const site = mapSiteContent({});
  assert.equal(site.name, 'PURU GUPTA');
  assert.deepEqual(site.experience, []);
  assert.equal(site.links.resume, '/resume.pdf');
  assert.equal(FALLBACK_SITE_CONTENT.isFallback, true);
  assert.equal(FALLBACK_SITE_CONTENT.tagline, '');
});

test('mapProject builds a page-ready project', () => {
  const p = mapProject({
    repoId: '1',
    name: 'Social-Lens',
    displayName: 'Social Lens',
    customDesc: 'Dashboard.',
    category: 'DATA',
    techStack: { frontend: ['Tkinter'], backend: ['Python', 'Pandas'], database: ['CSV'], other: ['Python'] },
    features: ['DATA_UPLOAD'],
    systemFlow: 'User -> Upload -> Charts',
    repoUrl: 'https://example.com/r',
    url: 'https://example.com/r',
    websiteUrl: 'javascript:alert(1)',
    isFeatured: true,
    lastUpdated: '2026-04-08T16:12:13Z',
  });
  assert.equal(p.slug, 'social-lens');
  assert.equal(p.name, 'Social Lens');
  assert.deepEqual(p.stack, ['Tkinter', 'Python', 'Pandas', 'CSV'], 'deduplicated');
  assert.deepEqual(p.features, ['DATA UPLOAD']);
  assert.deepEqual(p.flow, ['User', 'Upload', 'Charts']);
  assert.equal(p.liveUrl, undefined, 'unsafe live URL dropped');
  assert.equal(p.updated, '2026-04-08');
  assert.equal(p.caseStudy, undefined);
});

test('selectFeatured puts featured projects first', () => {
  const ps = ['a', 'b', 'c', 'd'].map((n, i) => mapProject({ name: n, isFeatured: i === 2 }));
  assert.deepEqual(selectFeatured(ps, 3).map((p) => p.slug), ['c', 'a', 'b']);
});

test('case studies: drafts never leave the server; published ones are allow-listed', () => {
  const [draft, published] = toPublicProjects([
    { repoId: 'a', name: 'a', sortOrder: 1, caseStudy: { status: 'draft', problem: 'secret draft text' } },
    { repoId: 'b', name: 'b', sortOrder: 2, caseStudy: { status: 'published', problem: 'P', results: ['R'], internalNote: 'x' } },
  ]);
  assert.equal(draft.caseStudy, undefined);
  assert.ok(!JSON.stringify(draft).includes('secret draft text'));
  assert.deepEqual(published.caseStudy, { status: 'published', problem: 'P', results: ['R'] });
  assert.equal(mapProject(published).caseStudy?.problem, 'P');
});

// ── Contact ─────────────────────────────────────────────────────────────────
const valid = { name: 'Sample Visitor', email: 'visitor@example.com', subject: '', message: 'Hello, this is a message.', elapsedMs: 9000 };

test('parseContact accepts a valid message and trims input', () => {
  const r = parseContact({ ...valid, name: '  Sample Visitor  ' });
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.data.name, 'Sample Visitor');
});

test('parseContact returns per-field errors', () => {
  const r = parseContact({ name: '', email: 'nope', message: 'short' });
  assert.ok(!r.ok);
  if (!r.ok) assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'message', 'name']);
  const junk = parseContact('not an object');
  assert.ok(!junk.ok);
  const tooLong = parseContact({ ...valid, message: 'x'.repeat(5001) });
  assert.ok(!tooLong.ok);
});

test('bot detection: honeypot and minimum fill time', () => {
  assert.ok(!looksAutomated({ website: '', elapsedMs: 9000 }));
  assert.ok(looksAutomated({ website: 'http://spam', elapsedMs: 9000 }));
  assert.ok(looksAutomated({ website: '', elapsedMs: MIN_FILL_TIME_MS - 1 }));
});

test('escapeHtml neutralises markup in emails', () => {
  assert.equal(escapeHtml(`<img src=x onerror="a">&'`), '&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');
});

test('rate limiter: fixed window, per key, resets next window; keys are hashed', async () => {
  const store = new MemoryRateLimitStore();
  const now = 1_000_000_000_000;
  const key = hashKey(['contact', '203.0.113.7']);
  assert.ok(!key.includes('203.0.113.7'));
  for (let i = 1; i <= 5; i++) assert.ok((await checkRateLimit(store, key, 5, 3_600_000, now)).allowed);
  const blocked = await checkRateLimit(store, key, 5, 3_600_000, now);
  assert.ok(!blocked.allowed);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.ok((await checkRateLimit(store, hashKey(['contact', 'other']), 5, 3_600_000, now)).allowed, 'other keys unaffected');
  assert.ok((await checkRateLimit(store, key, 5, 3_600_000, now + 3_600_000)).allowed, 'next window resets');
});
