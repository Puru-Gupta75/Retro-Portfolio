import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ROUTES, asReturningVisitor } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('automated accessibility (axe, WCAG 2.2 A/AA rules)', () => {
  test.beforeEach(async ({ page }) => {
    await asReturningVisitor(page);
  });

  for (const route of ROUTES) {
    for (const effects of ['on', 'off'] as const) {
      test(`${route} has no WCAG A/AA violations (effects ${effects})`, async ({ page }) => {
        if (effects === 'off') {
          await page.addInitScript(() => {
            try {
              localStorage.setItem('amber_os_v2_settings', JSON.stringify({ effects: false }));
            } catch {
              /* ignore */
            }
          });
        }
        // Reduced motion so axe measures final colours, not mid-animation frames.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(300);

        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        const summary = results.violations.map(
          (v) => `${v.impact} ${v.id}: ${v.help} → ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`,
        );
        expect(summary, summary.join('\n')).toEqual([]);
      });
    }
  }

  test('404 anomaly page has no WCAG A/AA violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/does-not-exist');
    await page.waitForTimeout(500);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const summary = results.violations.map((v) => `${v.impact} ${v.id}: ${v.help} → ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(summary, summary.join('\n')).toEqual([]);
  });
});
