import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ADMIN_PASSWORD, ADMIN_USER, listDocs, seedAdmin, setDoc } from './seed';
import { hotp, base32Decode } from '../lib/server/totp';

const COOKIE = '__Host-amber_admin';
let ipCounter = 10;
/** A distinct client IP per test keeps the per-IP login limit independent between tests. */
const freshIp = () => ({ 'x-real-ip': `192.0.2.${ipCounter++}` });

async function apiLogin(request: APIRequestContext, base: string, extra: Record<string, unknown> = {}, headers = freshIp()) {
  return request.post('/api/admin/login', {
    headers: { ...headers, origin: base, 'content-type': 'application/json' },
    data: { username: ADMIN_USER, password: ADMIN_PASSWORD, ...extra },
  });
}

async function uiLogin(page: Page) {
  await page.goto('/admin');
  await page.getByLabel('Username').fill(ADMIN_USER);
  await page.getByLabel('Password').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders(freshIp());
});

test.describe('unauthenticated', () => {
  test('admin page shows sign-in; admin APIs refuse', async ({ page, request }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Admin sign-in' })).toBeVisible();
    expect((await request.get('/api/admin/projects')).status()).toBe(401);
    expect((await request.get('/api/admin/overview')).status()).toBe(401);
    // A made-up cookie passes the optimistic proxy but fails the server-side check.
    const forged = await request.get('/api/admin/projects', { headers: { cookie: `${COOKIE}=${'A'.repeat(43)}` } });
    expect(forged.status()).toBe(401);
    const patch = await request.patch('/api/admin/project/update', { data: { id: '101', updates: { isHidden: true } } });
    expect(patch.status()).toBe(401);
  });

  test('wrong credentials get a generic error; login CSRF is refused', async ({ request, baseURL }) => {
    const wrong = await request.post('/api/admin/login', {
      headers: { ...freshIp(), origin: baseURL!, 'content-type': 'application/json' },
      data: { username: ADMIN_USER, password: 'nope' },
    });
    expect(wrong.status()).toBe(401);
    expect(await wrong.json()).toEqual({ error: 'Invalid credentials.' });
    const unknown = await request.post('/api/admin/login', {
      headers: { ...freshIp(), origin: baseURL!, 'content-type': 'application/json' },
      data: { username: 'someone-else', password: 'nope' },
    });
    // Same response for an unknown user: no account enumeration.
    expect(await unknown.json()).toEqual({ error: 'Invalid credentials.' });
    const crossSite = await request.post('/api/admin/login', {
      headers: { ...freshIp(), origin: 'https://evil.example', 'content-type': 'application/json' },
      data: { username: ADMIN_USER, password: ADMIN_PASSWORD },
    });
    expect(crossSite.status()).toBe(403);
  });

  test('per-account lockout after repeated failures (429 with Retry-After)', async ({ request, baseURL }) => {
    await setDoc('internal/config', { adminUser: 'lockout-user', adminPasswordHash: 'x', totpEnabled: false, totpLastStep: -1 });
    let last = 0;
    let retryAfter: string | undefined;
    for (let i = 0; i < 6; i++) {
      const res = await request.post('/api/admin/login', {
        headers: { ...freshIp(), origin: baseURL!, 'content-type': 'application/json' },
        data: { username: 'lockout-user', password: `wrong-${i}` },
      });
      last = res.status();
      retryAfter = res.headers()['retry-after'];
    }
    // 5 failures lock the account; the 6th attempt is refused.
    expect(last).toBe(429);
    expect(Number(retryAfter)).toBeGreaterThan(0);
    await seedAdmin();
  });
});

test.describe('signed in', () => {
  test.beforeAll(async () => {
    await seedAdmin();
  });

  test('successful sign-ins never lock the account', async ({ request, baseURL }) => {
    for (let i = 0; i < 7; i++) expect((await apiLogin(request, baseURL!)).status()).toBe(200);
  });

  test('session cookie is __Host-, HttpOnly, Secure, SameSite=Strict', async ({ page, context }) => {
    await uiLogin(page);
    const cookie = (await context.cookies()).find((c) => c.name === COOKIE);
    expect(cookie).toBeTruthy();
    expect(cookie!.httpOnly).toBe(true);
    expect(cookie!.secure).toBe(true);
    expect(cookie!.sameSite).toBe('Strict');
    expect(cookie!.path).toBe('/');
    // Only a hash of the id is stored server-side.
    const sessions = await listDocs('adminSessions');
    expect(sessions.some((s) => s.name.endsWith(cookie!.value))).toBe(false);
  });

  test('dashboard shows real figures, no admin metadata leaks publicly', async ({ page, request }) => {
    await uiLogin(page);
    await expect(page.getByText('Published projects')).toBeVisible();
    const overview = await page.request.get('/api/admin/overview');
    const data = await overview.json();
    expect(data.projects.published).toBe(1);
    expect(data.projects.hidden).toBe(1);
    expect(data.audit.some((a: { action: string; result: string }) => a.action === 'login' && a.result === 'success')).toBe(true);
    const publicApi = await (await request.get('/api/projects')).text();
    expect(publicApi).not.toContain('Hidden Fixture');
    expect(publicApi).not.toContain('modifiedBy');
  });

  test('CSRF: foreign Origin and non-JSON mutations are refused even with a session', async ({ page, baseURL }) => {
    await uiLogin(page);
    const foreign = await page.request.patch('/api/admin/project/update', {
      headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
      data: { id: '101', updates: { isHidden: true } },
    });
    expect(foreign.status()).toBe(403);
    const textPlain = await page.request.patch('/api/admin/project/update', {
      headers: { origin: baseURL!, 'content-type': 'text/plain' },
      data: JSON.stringify({ id: '101', updates: { isHidden: true } }),
    });
    expect(textPlain.status()).toBe(403);
  });

  test('publishing a case study updates the public page; drafts stay private', async ({ page, request, baseURL }) => {
    await uiLogin(page);
    const headers = { origin: baseURL!, 'content-type': 'application/json' };
    const draft = await page.request.patch('/api/admin/project/update', {
      headers,
      data: { id: '101', updates: { caseStudy: { status: 'draft', problem: 'Draft text that must stay private.' } } },
    });
    expect(draft.status()).toBe(200);
    expect(await (await request.get('/work/admin-fixture-project')).text()).not.toContain('Draft text that must stay private');

    const invalid = await page.request.patch('/api/admin/project/update', { headers, data: { id: '101', updates: { caseStudy: { status: 'live' } } } });
    expect(invalid.status()).toBe(400);

    const publish = await page.request.patch('/api/admin/project/update', {
      headers,
      data: { id: '101', updates: { caseStudy: { status: 'published', problem: 'Published problem statement.', results: ['Verified result.'] } } },
    });
    expect(publish.status()).toBe(200);
    await expect.poll(async () => (await request.get('/work/admin-fixture-project')).text(), { timeout: 15_000 }).toContain('Published problem statement.');

    const unsafe = await page.request.patch('/api/admin/project/update', { headers, data: { id: '101', updates: { websiteUrl: 'javascript:alert(1)' } } });
    expect(unsafe.status()).toBe(400);
  });

  test('built date: validated on save and shown on the public dossier', async ({ page, request, baseURL }) => {
    await uiLogin(page);
    const headers = { origin: baseURL!, 'content-type': 'application/json' };
    for (const bad of ['2025-13', 'June 2025', '2023-02-29', 2025]) {
      const res = await page.request.patch('/api/admin/project/update', { headers, data: { id: '101', updates: { builtDate: bad } } });
      expect(res.status(), String(bad)).toBe(400);
    }
    const ok = await page.request.patch('/api/admin/project/update', { headers, data: { id: '101', updates: { builtDate: '2024-11' } } });
    expect(ok.status()).toBe(200);
    await expect.poll(async () => (await request.get('/work/admin-fixture-project')).text(), { timeout: 15_000 }).toContain('2024-11');
    // Empty clears it.
    const clear = await page.request.patch('/api/admin/project/update', { headers, data: { id: '101', updates: { builtDate: '' } } });
    expect(clear.status()).toBe(200);
  });

  test('logout revokes the session server-side (a copied cookie stops working)', async ({ page, request, baseURL }) => {
    await uiLogin(page);
    const value = (await page.context().cookies()).find((c) => c.name === COOKIE)!.value;
    const copied = { cookie: `${COOKIE}=${value}` };
    expect((await request.get('/api/admin/projects', { headers: copied })).status()).toBe(200);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Admin sign-in' })).toBeVisible();
    expect((await request.get('/api/admin/projects', { headers: copied })).status()).toBe(401);
    void baseURL;
  });

  test('idle sessions expire server-side', async ({ page, request }) => {
    await uiLogin(page);
    const value = (await page.context().cookies()).find((c) => c.name === COOKIE)!.value;
    // Age every session record past the 30-minute idle limit.
    for (const s of await listDocs('adminSessions')) {
      const path = s.name.split('/documents/')[1];
      await setDoc(path, {
        actor: 'owner',
        createdAt: Date.now() - 60 * 60 * 1000,
        lastSeenAt: Date.now() - 31 * 60 * 1000,
        expiresAt: Date.now() + 60 * 60 * 1000,
        mfa: false,
      });
    }
    expect((await request.get('/api/admin/projects', { headers: { cookie: `${COOKIE}=${value}` } })).status()).toBe(401);
  });

  test('a malformed session record (no expiry fields) is never valid', async ({ page, request }) => {
    await uiLogin(page);
    const value = (await page.context().cookies()).find((c) => c.name === COOKIE)!.value;
    for (const s of await listDocs('adminSessions')) {
      // Overwrite with only lastSeenAt: the shape a resurrecting merge-write would leave.
      const path = s.name.split('/documents/')[1];
      await fetch(`http://127.0.0.1:8181/v1/projects/demo-amber-os/databases/(default)/documents/${path}`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { lastSeenAt: { integerValue: String(Date.now()) } } }),
      });
    }
    expect((await request.get('/api/admin/projects', { headers: { cookie: `${COOKIE}=${value}` } })).status()).toBe(401);
  });

  test('sign out everywhere revokes all sessions', async ({ browser, baseURL }) => {
    const a = await browser.newContext({ baseURL, extraHTTPHeaders: freshIp() });
    const b = await browser.newContext({ baseURL, extraHTTPHeaders: freshIp() });
    const pageA = await a.newPage();
    const pageB = await b.newPage();
    await uiLogin(pageA);
    await uiLogin(pageB);
    await pageA.getByRole('tab', { name: 'Security' }).click();
    await pageA.getByRole('button', { name: 'Sign out everywhere' }).click();
    await expect(pageA.getByRole('heading', { name: 'Admin sign-in' })).toBeVisible();
    expect((await pageB.request.get('/api/admin/projects')).status()).toBe(401);
    await a.close();
    await b.close();
  });

  test('two-factor: set up, required at sign-in, codes cannot be replayed', async ({ page, request, baseURL }) => {
    await seedAdmin();
    await uiLogin(page);
    await page.getByRole('tab', { name: 'Security' }).click();
    // Without the current password, no two-factor change is possible.
    await page.getByRole('button', { name: 'Set up an authenticator app' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'current password' })).toBeVisible();
    await page.getByLabel(/Current password/).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Set up an authenticator app' }).click();
    const secretText = (await page.locator('p.break-all.font-mono').first().textContent())!.replace(/\s+/g, '');
    const secret = base32Decode(secretText);
    const step = Math.floor(Date.now() / 1000 / 30);
    await page.getByLabel(/Current password/).fill(ADMIN_PASSWORD);
    await page.getByLabel('6-digit code').fill(hotp(secret, step));
    await page.getByRole('button', { name: 'Confirm and turn on' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Two-factor sign-in is now on.' })).toBeVisible();

    // Password alone is no longer enough.
    const noCode = await apiLogin(request, baseURL!);
    expect(noCode.status()).toBe(401);
    expect((await noCode.json()).mfaRequired).toBe(true);
    // The step used during enabling is spent; use the next one (allowed within ±1).
    const next = hotp(secret, step + 1);
    const ok = await apiLogin(request, baseURL!, { code: next });
    expect(ok.status()).toBe(200);
    const replay = await apiLogin(request, baseURL!, { code: next });
    expect(replay.status()).toBe(401);

    // Turning it off needs the password AND a fresh code. Every code in the ±1 window
    // has been used (and replays are refused), so wait for a new 30-second step.
    test.setTimeout(150_000);
    await expect.poll(() => Math.floor(Date.now() / 1000 / 30), { timeout: 70_000, intervals: [1000] }).toBeGreaterThanOrEqual(step + 2);
    const later = hotp(secret, Math.floor(Date.now() / 1000 / 30));
    await page.reload(); // this page's session was rotated when 2FA was enabled
    await page.getByRole('tab', { name: 'Security' }).click();
    await page.getByLabel(/Current password/).fill(ADMIN_PASSWORD);
    await page.getByLabel('6-digit code').fill('000000');
    await page.getByRole('button', { name: 'Turn off two-factor sign-in' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'not valid' })).toBeVisible();
    await page.getByLabel(/Current password/).fill(ADMIN_PASSWORD);
    await page.getByLabel('6-digit code').fill(later);
    await page.getByRole('button', { name: 'Turn off two-factor sign-in' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Two-factor sign-in is now off.' })).toBeVisible();
    await seedAdmin();
  });

  test('admin pages: strict nonce CSP, noindex, no CSP violations, no WCAG A/AA violations', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (m) => {
      if (/Content Security Policy|Refused to (execute|load)/i.test(m.text()) && !/_vercel\/insights/.test(m.text())) violations.push(m.text());
    });
    const res = await page.goto('/admin');
    const cspHeaders = (await res!.headersArray()).filter((h) => h.name.toLowerCase() === 'content-security-policy');
    expect(cspHeaders).toHaveLength(1); // only the strict admin policy, not the public one too
    const csp = cspHeaders[0].value;
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'sha256-/);
    const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src'))!;
    expect(scriptSrc).not.toContain("'unsafe-inline'");
    expect(res!.headers()['x-robots-tag']).toContain('noindex');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const loginScan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(loginScan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    await uiLogin(page);
    for (const tab of ['Overview', 'Projects & case studies', 'Site content', 'Security']) {
      await page.getByRole('tab', { name: tab }).click();
      await page.waitForTimeout(400);
      const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(scan.violations.map((v) => `${tab} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    }
    expect(violations).toEqual([]);
  });
});
