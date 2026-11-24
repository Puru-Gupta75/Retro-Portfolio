import { test, expect } from '@playwright/test';
import { ROUTES, asReturningVisitor, infiniteRunningAnimations } from './helpers';

test.describe('shell, navigation and routes', () => {
  test.beforeEach(async ({ page }) => {
    await asReturningVisitor(page);
  });

  for (const route of ROUTES) {
    test(`${route} renders landmarks and one h1`, async ({ page }) => {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
      await expect(page.locator('main#main')).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }

  test('legacy routes redirect permanently', async ({ request }) => {
    for (const [from, to] of [
      ['/archive', '/work'],
      ['/profile', '/about'],
      ['/uplink', '/contact'],
      ['/system', '/lab'],
    ]) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status(), from).toBe(308);
      expect(res.headers()['location'], from).toBe(to);
    }
    // Static files that share a legacy prefix are not redirected.
    const photo = await request.get('/profile/puru.jpeg', { maxRedirects: 0 });
    expect(photo.status()).toBe(200);
  });

  test('current page is marked in the navigation', async ({ page }) => {
    await page.goto('/work');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: /WORK/ })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: /HOME/ })).not.toHaveAttribute('aria-current', 'page');
  });

  test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
    await page.goto('/about');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('single-key shortcuts do not navigate (WCAG 2.1.4)', async ({ page }) => {
    await page.goto('/');
    await page.locator('body').click({ position: { x: 5, y: 300 } });
    await page.keyboard.press('3');
    await page.waitForTimeout(500);
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('display settings: effects toggle applies and persists', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-effects', 'on');
    await page.getByRole('button', { name: 'Display' }).click();
    await page.getByLabel('CRT effects').uncheck();
    await expect(page.locator('html')).toHaveAttribute('data-effects', 'off');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Display' })).toBeFocused();
    await page.reload();
    // Applied by the pre-paint script before hydration.
    await expect(page.locator('html')).toHaveAttribute('data-effects', 'off');
  });

  test('reduced motion: no infinite animations run', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ROUTES) {
      await page.goto(route);
      await page.waitForTimeout(600);
      expect(await infiniteRunningAnimations(page), route).toEqual([]);
    }
  });

  test('site "Reduce motion" setting also stops infinite animations', async ({ page }) => {
    await page.goto('/lab');
    await page.getByLabel('Reduce motion').first().check();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
    await page.goto('/');
    await page.waitForTimeout(600);
    expect(await infiniteRunningAnimations(page)).toEqual([]);
  });

  test('unknown route shows anomaly mode with visible exits', async ({ page }) => {
    const res = await page.goto('/does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: /WORK/ })).toBeVisible();
    await page.getByRole('link', { name: '[ RETURN HOME ]' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { name: 'SYSTEM ANOMALY DETECTED' })).toHaveCount(0);
  });

  test('public APIs never return hidden projects or admin metadata', async ({ request }) => {
    const projects = await (await request.get('/api/projects')).text();
    expect(projects).not.toContain('Hidden Fixture Project');
    expect(projects).not.toContain('modifiedBy');
    expect(projects).not.toContain('fixture-admin');
    const config = await (await request.get('/api/site-config')).text();
    expect(config).not.toContain('modifiedBy');
    expect(config).not.toContain('fixture-admin');
  });

  test('security headers are sent', async ({ request }) => {
    const headers = (await request.get('/')).headers();
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-powered-by']).toBeUndefined();
  });
});

test.describe('first-visit boot', () => {
  test('shows on the home page, has a visible skip, and ends', async ({ page }) => {
    await page.goto('/');
    const boot = page.getByRole('dialog', { name: 'AMBER_OS start-up' });
    await expect(boot).toBeVisible();
    await expect(page.getByRole('button', { name: /Skip/ })).toBeFocused();
    await page.getByRole('button', { name: /Skip/ }).click();
    await expect(boot).toBeHidden({ timeout: 3000 });
    await expect(page.locator('h1')).toBeVisible();
  });

  test('completes on its own within 3 seconds', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('dialog', { name: 'AMBER_OS start-up' })).toBeHidden({ timeout: 3000 });
  });

  test('never shows on a deep link', async ({ page }) => {
    await page.goto('/work');
    await page.waitForTimeout(400);
    await expect(page.getByRole('dialog', { name: 'AMBER_OS start-up' })).toHaveCount(0);
  });

  test('never shows with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForTimeout(400);
    await expect(page.getByRole('dialog', { name: 'AMBER_OS start-up' })).toHaveCount(0);
  });
});
