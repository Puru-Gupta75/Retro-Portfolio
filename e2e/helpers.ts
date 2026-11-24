import type { Page } from '@playwright/test';

export const ROUTES = ['/', '/work', '/about', '/contact', '/lab'] as const;

/** Marks the visitor as returning so the first-visit boot screen doesn't show. */
export async function asReturningVisitor(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem('amber_os_visited', 'true');
    } catch {
      /* ignore */
    }
  });
}

/** Running animations that loop forever (WCAG 2.2.2 concern). */
export async function infiniteRunningAnimations(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity)
      .map((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target as Element | null;
        return `${(a as CSSAnimation).animationName ?? 'anim'} on ${target?.tagName.toLowerCase()}.${(target?.className || '').toString().slice(0, 60)}`;
      }),
  );
}

/**
 * Navigates and waits until the app shell has hydrated (AppShell sets
 * `data-hydrated` on <html>). Use before key presses or form submits that
 * need React handlers; under parallel load they can otherwise arrive first.
 */
export async function gotoReady(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForSelector('html[data-hydrated="true"]', { state: 'attached' });
}
