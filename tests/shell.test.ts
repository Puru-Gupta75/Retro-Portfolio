import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSettings, DEFAULT_SETTINGS, SETTINGS_BOOTSTRAP_SCRIPT, SETTINGS_STORAGE_KEY, VISITED_STORAGE_KEY } from '../lib/settings.ts';
import { isActivePath, PRIMARY_NAV, LEGACY_REDIRECTS } from '../lib/navigation.ts';
import { reconcileSyncScope } from '../lib/sync/scope.ts';
import { toPublicProjects } from '../lib/server/publicDto.ts';
import { BOOT_LOGS, bootDurationMs } from '../hooks/useBootSequence.ts';

// ── Settings ────────────────────────────────────────────────────────────────
test('normalizeSettings: defaults, coercion and unknown values', () => {
  assert.deepEqual(normalizeSettings(undefined), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings('junk'), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings({ effects: false, motion: 'reduced', lens: true, audio: true, extra: 1 }), {
    effects: false,
    motion: 'reduced',
    lens: true,
    audio: true,
  });
  assert.equal(normalizeSettings({ motion: 'fast' }).motion, 'full');
  assert.equal(normalizeSettings({ effects: 'no' }).effects, true);
  assert.equal(DEFAULT_SETTINGS.lens, false, 'lens distortion is opt-in');
  assert.equal(DEFAULT_SETTINGS.effects, true, 'effects default ON per brief');
});

function runBootstrap(
  stored: string | null,
  { throwOnRead = false, visited = true, path = '/', reduce = false }: { throwOnRead?: boolean; visited?: boolean; path?: string; reduce?: boolean } = {},
): Record<string, string> {
  const dataset: Record<string, string> = {};
  const fakeStorage = {
    getItem: (key: string) => {
      if (throwOnRead) throw new Error('blocked');
      if (key === SETTINGS_STORAGE_KEY) return stored;
      if (key === VISITED_STORAGE_KEY) return visited ? 'true' : null;
      return null;
    },
  };
  const fakeMatchMedia = () => ({ matches: reduce });
  // Evaluates the app's own constant script (no external input) with fake globals.
  new Function('document', 'localStorage', 'matchMedia', 'location', SETTINGS_BOOTSTRAP_SCRIPT)(
    { documentElement: { dataset } },
    fakeStorage,
    fakeMatchMedia,
    { pathname: path },
  );
  return dataset;
}

test('pre-paint script applies stored settings and safe defaults', () => {
  assert.deepEqual(runBootstrap(null), { effects: 'on', motion: 'full', lens: 'off' });
  assert.deepEqual(runBootstrap(JSON.stringify({ effects: false, motion: 'reduced', lens: true })), {
    effects: 'off',
    motion: 'reduced',
    lens: 'on',
  });
  assert.deepEqual(runBootstrap('{not json'), { effects: 'on', motion: 'full', lens: 'off' });
  assert.deepEqual(runBootstrap(null, { throwOnRead: true }), { effects: 'on', motion: 'full', lens: 'off' }, 'blocked storage');
});

test('pre-paint script marks boot pending only for a first visit to "/" without reduced motion', () => {
  assert.equal(runBootstrap(null, { visited: false }).boot, 'pending');
  assert.equal(runBootstrap(null, { visited: true }).boot, undefined, 'returning visitor');
  assert.equal(runBootstrap(null, { visited: false, path: '/work' }).boot, undefined, 'deep link');
  assert.equal(runBootstrap(null, { visited: false, reduce: true }).boot, undefined, 'OS reduced motion');
  assert.equal(runBootstrap(JSON.stringify({ motion: 'reduced' }), { visited: false }).boot, undefined, 'site reduced motion');
  assert.equal(runBootstrap(null, { visited: false, throwOnRead: true }).boot, undefined, 'blocked storage never traps');
});

// ── Navigation ──────────────────────────────────────────────────────────────
test('navigation: five labelled destinations and active-path matching', () => {
  assert.deepEqual(PRIMARY_NAV.map((n) => n.label), ['HOME', 'WORK', 'ABOUT', 'CONTACT', 'LAB']);
  assert.ok(isActivePath('/', '/'));
  assert.ok(!isActivePath('/work', '/'));
  assert.ok(isActivePath('/work/prepwise', '/work'));
  assert.ok(!isActivePath('/workshop', '/work'));
  assert.deepEqual(
    LEGACY_REDIRECTS.map((r) => `${r.source}>${r.destination}`),
    ['/archive>/work', '/profile>/about', '/uplink>/contact', '/system>/lab'],
  );
});

// ── Boot ────────────────────────────────────────────────────────────────────
test('boot sequence fits the 2.5 s budget and makes no factual claims', () => {
  assert.ok(bootDurationMs() <= 2500, `boot takes ${bootDurationMs()} ms`);
  const text = BOOT_LOGS.join(' ');
  for (const claim of ['AES', 'biometric', 'ADMIN', 'legacy projects', 'GHz', 'RAM']) {
    assert.ok(!text.includes(claim), claim);
  }
});

// ── Sync scope (SEC-03 review fix) ──────────────────────────────────────────
test('reconcileSyncScope withdraws repos that left the public owner scope', () => {
  const existing = [
    { id: '1' }, // still listed
    { id: '2' }, // no longer listed → out
    { id: '3', syncScope: 'out' }, // already out, still missing → unchanged
    { id: '4', syncScope: 'out' }, // back in scope → in
  ];
  assert.deepEqual(reconcileSyncScope(existing, new Set(['1', '4'])), { markOut: ['2'], markIn: ['4'] });
  assert.deepEqual(reconcileSyncScope([], new Set(['1'])), { markOut: [], markIn: [] });
});

test('public DTO excludes out-of-scope projects and unsafe stored links', () => {
  const out = toPublicProjects([
    { repoId: 'a', name: 'kept', showRepoLink: true, url: 'javascript:alert(1)', repoUrl: 'https://ok.example/r' },
    { repoId: 'b', name: 'withdrawn', syncScope: 'out' },
  ]);
  assert.deepEqual(out.map((p) => p.repoId), ['a']);
  assert.equal(out[0].url, undefined, 'javascript: URL dropped');
  assert.equal(out[0].repoUrl, 'https://ok.example/r');
  assert.equal(out[0].syncScope, undefined);
});
