import { test, expect } from '@playwright/test';
import { ROUTES, asReturningVisitor, gotoReady, infiniteRunningAnimations } from './helpers';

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

  for (const route of ROUTES) {
    test(`skip link is the first tab stop on ${route} and moves focus to main`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(page.locator('main#main')).toBeFocused();
    });
  }

  test('single-key shortcuts do not navigate (WCAG 2.1.4)', async ({ page }) => {
    await page.goto('/');
    await page.locator('main#main').focus();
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
    // Prove the pre-paint script applies it: read the attribute at DOMContentLoaded,
    // before React has hydrated.
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { __effectsAtDcl?: string }).__effectsAtDcl = document.documentElement.dataset.effects;
      });
    });
    await page.reload();
    expect(await page.evaluate(() => (window as unknown as { __effectsAtDcl?: string }).__effectsAtDcl)).toBe('off');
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

  test('command palette: Ctrl+K opens a combobox, arrows choose, Enter navigates', async ({ page }) => {
    await gotoReady(page, '/');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(dialog).toBeVisible();
    const box = dialog.getByRole('combobox');
    await expect(box).toBeFocused();
    await box.fill('contact');
    const options = dialog.getByRole('option');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    const activeId = await box.getAttribute('aria-activedescendant');
    expect(activeId).toBeTruthy();
    expect(await options.first().getAttribute('id')).toBe(activeId);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/contact$/);
    await expect(dialog).toBeHidden();
  });

  test('command palette: Escape closes and returns focus; "go work" command', async ({ page }) => {
    await gotoReady(page, '/');
    const skip = page.getByRole('link', { name: /skip to content/i });
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(skip).toBeFocused();

    await page.keyboard.press('Control+k');
    await dialog.getByRole('combobox').fill('go work');
    await expect(dialog.getByRole('option', { name: /Go to \/work/ })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/work$/);
  });

  test('a running game does not swallow keys typed into the palette', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the lab terminal is desktop-only');
    await gotoReady(page, '/lab');
    const cmd = page.getByLabel('Terminal command');
    await cmd.fill('play snake');
    await cmd.press('Enter');
    const handle = page.getByLabel('Player handle');
    await handle.fill('TESTER');
    await handle.press('Enter');
    await expect(page.getByRole('heading', { name: 'SNAKE' })).toBeVisible();

    await page.keyboard.press('Control+k');
    const box = page.getByRole('dialog', { name: 'Command palette' }).getByRole('combobox');
    await expect(box).toBeFocused();
    await page.keyboard.type('go work');
    await expect(box).toHaveValue('go work');
    // Escape closes the palette only; the game is still running.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: 'SNAKE' })).toBeVisible();
  });

  test('wipe all data asks for confirmation first', async ({ page }) => {
    await gotoReady(page, '/lab');
    await page.getByRole('button', { name: '[ WIPE_ALL_DATA ]' }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible();
    await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(confirm).toHaveCount(0);
    await expect(page.getByRole('button', { name: '[ WIPE_ALL_DATA ]' })).toBeFocused();
  });
});

test.describe('first-visit boot', () => {
  test('page content is hidden before paint while the boot is pending', async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const root = document.querySelector('.app-root');
        (window as unknown as { __rootVisibility?: string }).__rootVisibility = root ? getComputedStyle(root).visibility : 'missing';
      });
    });
    await page.goto('/');
    expect(await page.evaluate(() => (window as unknown as { __rootVisibility?: string }).__rootVisibility)).toBe('hidden');
    await page.getByRole('button', { name: /Skip/ }).click();
    await expect(page.locator('.app-root')).toBeVisible();
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('shows on the home page, has a visible skip, and ends', async ({ page }) => {
    await page.goto('/');
    const boot = page.getByRole('dialog', { name: 'AMBER_OS start-up' });
    await expect(boot).toBeVisible();
    await expect(page.getByRole('button', { name: /Skip/ })).toBeFocused();
    await page.getByRole('button', { name: /Skip/ }).click();
    await expect(boot).toBeHidden({ timeout: 3000 });
    await expect(page.locator('h1')).toBeVisible();
  });

  test('completes on its own (2.4 s budget plus hydration)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('dialog', { name: 'AMBER_OS start-up' })).toBeHidden({ timeout: 4000 });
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
