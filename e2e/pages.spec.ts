import { test, expect } from '@playwright/test';
import { ROUTES, asReturningVisitor } from './helpers';

test.beforeEach(async ({ page }) => {
  await asReturningVisitor(page);
});

test('every route renders without console errors (incl. hydration mismatches)', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    // The Vercel Analytics script only exists on Vercel deployments.
    if (m.type() === 'error' && !/_vercel\/insights|Failed to load resource/.test(m.text())) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  for (const route of [...ROUTES, '/work/sample-project-1']) {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
  }
  expect(errors).toEqual([]);
});

test('server HTML contains real content (crawlable without JavaScript)', async ({ request }) => {
  const home = await (await request.get('/')).text();
  expect(home).toContain('SAMPLE PERSON');
  expect(home).toContain('Sample Project A');
  const caseStudy = await (await request.get('/work/sample-project-1')).text();
  expect(caseStudy).toContain('A sample project description');
  expect(caseStudy).toContain('<meta property="og:title" content="Sample Project A"');
});

test('home: identity, calls to action and selected work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'SAMPLE PERSON' })).toBeVisible();
  await expect(page.getByText('SAMPLE ROLE', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '/work');
  await expect(page.getByRole('link', { name: 'Contact me' })).toHaveAttribute('href', '/contact');
  const featured = page.getByRole('region', { name: 'Selected work' });
  await expect(featured.getByRole('heading', { level: 3 }).first()).toHaveText('Sample Project A');
  // The hidden fixture project never appears.
  await expect(page.getByText('Hidden Fixture Project')).toHaveCount(0);
});

test('work → case study is a shareable page with breadcrumb and links', async ({ page }) => {
  await page.goto('/work');
  await page.getByRole('link', { name: 'Sample Project B' }).click();
  await expect(page).toHaveURL(/\/work\/sample-project-2$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sample Project B' })).toBeVisible();
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/work');
  await expect(page.getByRole('link', { name: /Source code/ })).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('region', { name: 'Architecture' }).getByRole('listitem')).toHaveCount(3);
  // Nav marks WORK as current on a case-study page.
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /WORK/ })).toHaveAttribute('aria-current', 'page');
});

test('unknown case study is a 404 in anomaly mode', async ({ page }) => {
  const res = await page.goto('/work/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toBeVisible();
});

test('anomaly mode ends via the nav link and via Back', async ({ page }) => {
  await page.goto('/about');
  await page.goto('/nope-route');
  await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /WORK/ }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'anomaly');
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toHaveCount(0);
});

test('about: experience, skills, education, activities, résumé', async ({ page }) => {
  await page.goto('/about');
  for (const name of ['Experience', 'Skills', 'Education', 'Leadership and activities']) {
    await expect(page.getByRole('region', { name })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: /Download résumé/ })).toHaveAttribute('href', '/resume.pdf');
});

test.describe('contact', () => {
  test('email is visible and the form validates with focus on the first error', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('link', { name: 'sample@example.com' })).toHaveAttribute('href', 'mailto:sample@example.com');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
    await expect(page.getByLabel('Name', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Enter your name.')).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Please fix the highlighted fields.' })).toBeVisible();
  });

  const fill = async (page: import('@playwright/test').Page) => {
    await page.getByLabel('Name', { exact: true }).fill('Sample Visitor');
    await page.getByLabel('Email', { exact: true }).fill('visitor@example.com');
    await page.getByLabel('Message', { exact: true }).fill('Hello, this is a test message.');
  };

  test('success state is announced', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 200, json: { ok: true } }));
    await page.goto('/contact');
    await fill(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Message sent' })).toBeVisible();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  });

  test('a server failure is shown as a failure, never as success', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 502, json: { error: 'The message could not be sent.' } }));
    await page.goto('/contact');
    await fill(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    const status = page.getByRole('status').filter({ hasText: 'could not be sent' });
    await expect(status).toBeVisible();
    await expect(status).toContainText('sample@example.com');
    await expect(page.getByText('Message sent')).toHaveCount(0);
  });

  test('API: invalid → 400 with field errors; bot → silent 200; unconfigured → 503', async ({ request }) => {
    const bad = await request.post('/api/contact', { data: { name: '', email: 'x', message: 'hi' } });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).fields).toHaveProperty('email');
    const malformed = await request.post('/api/contact', { data: '{not json', headers: { 'content-type': 'application/json' } });
    expect(malformed.status()).toBe(400);
    const valid = { name: 'Sample Visitor', email: 'visitor@example.com', message: 'Hello, this is a test message.', elapsedMs: 9000 };
    const bot = await request.post('/api/contact', { data: { ...valid, website: 'spam.example' } });
    expect(bot.status()).toBe(200);
    // The e2e server has no RESEND_API_KEY / CONTACT_EMAIL.
    const unconfigured = await request.post('/api/contact', { data: valid });
    expect(unconfigured.status()).toBe(503);
  });
});

test('robots.txt and sitemap.xml', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /admin');
  expect(robots).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/work/sample-project-1');
  expect(sitemap).not.toContain('sample-project-4');
});

test('reflow: no horizontal scrolling at 320 CSS px (WCAG 1.4.10)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const route of [...ROUTES, '/work/sample-project-1']) {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});
