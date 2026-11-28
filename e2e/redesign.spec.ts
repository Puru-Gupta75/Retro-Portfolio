import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { asReturningVisitor, gotoReady } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ page }) => {
  await asReturningVisitor(page);
});

test.describe('work repository', () => {
  test('category filter is a radio group that filters, announces and updates the URL', async ({ page }) => {
    await gotoReady(page, '/work');
    const category = page.getByRole('group', { name: 'Filter by category' });
    const status = page.getByRole('status').filter({ hasText: /Showing/ });
    await expect(category.getByRole('radio', { name: /All/ })).toBeChecked();
    await expect(status).toContainText('Showing 5 of 5 projects');

    await category.locator('label', { hasText: /^AI/ }).click();
    await expect(category.getByRole('radio', { name: /^AI/ })).toBeChecked();
    await expect(page).toHaveURL(/[?&]cat=ai\b/);
    await expect(status).toContainText('Showing 1 of 5 projects');
    await expect(page.getByRole('link', { name: 'Sample Project A', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sample Project B', exact: true })).toHaveCount(0);

    // Arrow keys move within the group (native radio behaviour), and filter
    // changes replace the history entry instead of adding one.
    const historyBefore = await page.evaluate(() => history.length);
    await category.getByRole('radio', { name: /^AI/ }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(category.getByRole('radio', { name: /^DATA/ })).toBeChecked();
    await expect(page).toHaveURL(/[?&]cat=data\b/);
    expect(await page.evaluate(() => history.length)).toBe(historyBefore);

    // Quick successive changes compose (category, then view).
    await page.getByRole('group', { name: 'View' }).locator('label', { hasText: 'Timeline' }).click();
    await expect(page).toHaveURL(/cat=data/);
    await expect(page).toHaveURL(/view=timeline/);

    // The hidden fixture project never appears in any view.
    await expect(page.getByText('Hidden Fixture Project')).toHaveCount(0);
  });

  test('a shared URL restores filter and timeline view; the timeline is ordered by last update', async ({ page }) => {
    await gotoReady(page, '/work?view=timeline');
    await expect(page.getByRole('group', { name: 'View' }).getByRole('radio', { name: 'Timeline' })).toBeChecked();
    await expect(page.getByText(/Ordered by when each project was built/)).toBeVisible();
    // Fixture: project A has a build date (2025-06); B and C only have last updates.
    const months = page.locator('ol > li > h2');
    await expect(months).toHaveText(['March 2026', 'February 2026', 'June 2025', 'No date']);
    await expect(page.getByText('Built 2025-06')).toBeVisible();
    await expect(page.getByText('Last updated 2026-03-01')).toBeVisible();

    await gotoReady(page, '/work?cat=data&view=timeline');
    await expect(page.getByRole('status').filter({ hasText: /Showing/ })).toContainText('Showing 1 of 5');
    await expect(page.getByRole('link', { name: 'Sample Project B', exact: true })).toBeVisible();
  });

  test('an unknown category falls back to all projects', async ({ page }) => {
    await gotoReady(page, '/work?cat=nope');
    await expect(page.getByRole('status').filter({ hasText: /Showing/ })).toContainText('Showing 5 of 5');
  });

  test('timeline view has no WCAG A/AA violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoReady(page, '/work?view=timeline');
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test.describe('about skills', () => {
  test('tree and matrix views; the matrix only marks skills listed in a project stack', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoReady(page, '/about');
    const skills = page.getByRole('region', { name: 'Skills' });
    await expect(skills.getByRole('radio', { name: 'Tree' })).toBeChecked();
    await skills.locator('label', { hasText: 'Matrix' }).click();
    await expect(skills.getByRole('radio', { name: 'Matrix' })).toBeChecked();
    const table = skills.getByRole('table');
    await expect(table).toBeVisible();
    // Fixture projects and both client projects list React; none lists Python.
    await expect(table.getByRole('row', { name: /^React/ }).getByText('Used')).toHaveCount(5);
    await expect(table.getByRole('row', { name: /^Python/ }).getByText('Not listed')).toHaveCount(5);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test.describe('case study dossier', () => {
  test('shows the repository ID and which sections are not written yet', async ({ page }) => {
    await gotoReady(page, '/work/sample-project-1');
    const summary = page.getByRole('complementary', { name: 'Project summary' });
    await expect(summary.getByText('Dossier index')).toBeVisible();
    // Fixture case study has problem and results, but no approach or decisions.
    await expect(summary.getByText(/Results: documented/)).toBeAttached();
    await expect(summary.getByText(/Approach: not written yet/)).toBeAttached();
    await expect(summary.getByText(/Key decisions: not written yet/)).toBeAttached();
  });
});

test.describe('lab', () => {
  test('page commands navigate from the terminal', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the lab terminal is desktop-only');
    await gotoReady(page, '/lab');
    const cmd = page.getByLabel('Terminal command');
    await cmd.fill('about');
    await cmd.press('Enter');
    await expect(page).toHaveURL(/\/about$/);
  });

  test('the command reference lists only real commands, and diagnostics can be paused', async ({ page }) => {
    await gotoReady(page, '/lab');
    await page.getByText(/Command reference/).click();
    for (const name of ['help', 'work', 'about', 'contact', 'lab', 'clear']) {
      await expect(page.locator('details dt', { hasText: new RegExp(`^${name}$`) })).toHaveCount(1);
    }
    const pause = page.getByRole('button', { name: 'Pause readings' });
    await pause.click();
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Paused', { exact: true })).toBeVisible();
  });
});

test.describe('client work', () => {
  test('client projects show live sites, no repository, and a Client work badge', async ({ page }) => {
    await gotoReady(page, '/work');
    const card = page.getByRole('article').filter({ has: page.getByRole('link', { name: 'Astrrra', exact: true }) });
    await expect(card.getByText('Client work', { exact: true })).toBeVisible();
    await expect(card.getByText('Live: 4 sites')).toBeVisible();
    await expect(card.getByText('Source not public')).toBeVisible();

    await gotoReady(page, '/work/astrrra');
    for (const name of ['Corporate site', 'Marketplace', 'Customer account', 'Operations workspace']) {
      const link = page.getByRole('link', { name: new RegExp('^' + name) });
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('href', /^https:\/\/astrrra-[a-z]+\.pages\.dev/);
    }
    await expect(page.getByRole('link', { name: /Source code/ })).toHaveCount(0);
    await expect(page.getByText('Repository ID')).toHaveCount(0);

    await gotoReady(page, '/work/nk-gold');
    await expect(page.getByRole('link', { name: /^Live site/ })).toHaveAttribute('href', 'https://www.nkgoldstrainers.com');
  });

  test('client projects are in the public API and the command palette', async ({ page, request }) => {
    const api = await (await request.get('/api/projects')).json();
    expect(api.map((p: { displayName?: string }) => p.displayName)).toEqual(expect.arrayContaining(['Astrrra', 'N.K. Gold']));
    await gotoReady(page, '/');
    await page.keyboard.press('Control+k');
    await page.getByRole('dialog', { name: 'Command palette' }).getByRole('combobox').fill('gold');
    await expect(page.getByRole('option', { name: /N\.K\. Gold/ })).toBeVisible();
  });
});
