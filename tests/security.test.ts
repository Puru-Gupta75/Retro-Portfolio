import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SignJWT, jwtVerify } from 'jose';
import { requireSecret, safeEqual, isValidBearer, MissingSecretError } from '../lib/server/secrets.ts';
import { authorizeSyncRequest } from '../lib/server/syncAuth.ts';
import { toPublicProjects, toPublicSiteConfig, findForbiddenKeys } from '../lib/server/publicDto.ts';

const STRONG = 'x'.repeat(40);
const headers = (h: Record<string, string>) => new Headers(h);

// ── Secrets (SEC-04) ────────────────────────────────────────────────────────
test('requireSecret throws when unset, empty or shorter than 32 chars', () => {
  assert.throws(() => requireSecret('S', {}), MissingSecretError);
  assert.throws(() => requireSecret('S', { S: '' }), MissingSecretError);
  assert.throws(() => requireSecret('S', { S: 'short' }), MissingSecretError);
  assert.equal(requireSecret('S', { S: STRONG }), STRONG);
});

test('the old hardcoded fallback key is no longer accepted anywhere in source', () => {
  for (const file of ['proxy.ts', 'lib/admin/auth.ts', 'lib/admin/sessionKey.ts']) {
    assert.ok(!readFileSync(file, 'utf8').includes('fallback-secret-change-me'), file);
  }
  assert.ok(!existsSync('middleware.ts'), 'middleware.ts should be renamed to proxy.ts');
});

test('a token signed with the old fallback string fails verification with a real key', async () => {
  const forged = await new SignJWT({ username: 'attacker' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(new TextEncoder().encode('fallback-secret-change-me'));
  await assert.rejects(jwtVerify(forged, new TextEncoder().encode(STRONG), { algorithms: ['HS256'] }));
});

test('safeEqual / isValidBearer', () => {
  assert.ok(safeEqual('abc', 'abc'));
  assert.ok(!safeEqual('abc', 'abd'));
  assert.ok(!safeEqual('abc', 'abcd'));
  assert.ok(isValidBearer(`Bearer ${STRONG}`, STRONG));
  assert.ok(!isValidBearer(STRONG, STRONG));
  assert.ok(!isValidBearer(`bearer ${STRONG}`, STRONG));
  assert.ok(!isValidBearer(null, STRONG));
  assert.ok(!isValidBearer('Bearer undefined', STRONG));
});

// ── Sync authorisation (SEC-02, SEC-07) ─────────────────────────────────────
test('sync: the x-github-event header alone is rejected', () => {
  const r = authorizeSyncRequest(headers({ 'x-github-event': 'schedule' }), { CRON_SECRET: STRONG });
  assert.deepEqual(r, { ok: false, status: 401, reason: 'unauthorized' });
});

test('sync: a wrong bearer is rejected; the right bearer is accepted', () => {
  assert.equal(authorizeSyncRequest(headers({ authorization: 'Bearer nope' }), { CRON_SECRET: STRONG }).ok, false);
  assert.deepEqual(authorizeSyncRequest(headers({ authorization: `Bearer ${STRONG}` }), { CRON_SECRET: STRONG }), { ok: true });
});

test('sync: refuses everything when CRON_SECRET is missing (no "Bearer undefined")', () => {
  for (const auth of ['Bearer undefined', 'Bearer ', '']) {
    const r = authorizeSyncRequest(headers(auth ? { authorization: auth } : {}), {});
    assert.deepEqual(r, { ok: false, status: 503, reason: 'not-configured' });
  }
});

test('sync: the session secret cannot authorise a sync', () => {
  const env = { CRON_SECRET: STRONG, SESSION_SECRET: 'y'.repeat(40) };
  assert.equal(authorizeSyncRequest(headers({ authorization: `Bearer ${env.SESSION_SECRET}` }), env).ok, false);
});

test('sync route source no longer trusts the x-github-event header', () => {
  assert.ok(!readFileSync('app/api/sync/route.ts', 'utf8').includes('x-github-event'));
  assert.ok(!readFileSync('app/api/admin/sync/route.ts', 'utf8').includes('ADMIN_SYNC_SECRET'));
});

// ── Public DTOs (SEC-03, SEC-05) ────────────────────────────────────────────
const stored = [
  {
    repoId: 'a', name: 'alpha', displayName: 'Alpha', sortOrder: 2, priorityScore: 1,
    isHidden: false, isVisible: true, modifiedBy: 'admin-login', lastModifiedAt: 'ts', syncStatus: 'IDLE',
    showRepoLink: true, url: 'https://github.com/o/alpha', repoUrl: 'https://github.com/o/alpha',
    showWebsiteLink: false, websiteUrl: 'https://alpha.example',
  },
  { repoId: 'h', name: 'hidden-private', isHidden: true, url: 'https://github.com/o/private', showRepoLink: true },
  { repoId: 'v', name: 'not-visible', isVisible: false },
  { repoId: 'b', name: 'beta', sortOrder: 1, priorityScore: 5, showRepoLink: false, url: 'https://github.com/o/beta' },
  { repoId: 'c', name: 'gamma', sortOrder: 1, priorityScore: 9 },
];

test('projects: hidden and not-visible projects never leave the server', () => {
  const out = toPublicProjects(stored);
  const json = JSON.stringify(out);
  assert.deepEqual(out.map((p) => p.repoId), ['c', 'b', 'a']);
  assert.ok(!json.includes('hidden-private'));
  assert.ok(!json.includes('github.com/o/private'));
  assert.ok(!json.includes('not-visible'));
});

test('projects: admin metadata and internal fields are stripped', () => {
  const out = toPublicProjects(stored);
  assert.deepEqual(findForbiddenKeys(out), []);
  assert.ok(!JSON.stringify(out).includes('admin-login'));
});

test('projects: links are only exposed when the admin enabled them', () => {
  const [, beta, alpha] = toPublicProjects(stored);
  assert.equal(beta.url, undefined);
  assert.equal(alpha.url, 'https://github.com/o/alpha');
  assert.equal(alpha.websiteUrl, undefined);
});

test('site-config: modifiedBy / lastModifiedAt are stripped from every section', () => {
  const out = toPublicSiteConfig({
    identity: { systemName: 'AMBER_OS', modifiedBy: 'admin-login', lastModifiedAt: 'ts' },
    skills: { frontend: ['React'], modifiedBy: 'admin-login' },
    labModules: undefined,
  });
  assert.deepEqual(findForbiddenKeys(out), []);
  assert.deepEqual(out.identity, { systemName: 'AMBER_OS' });
  assert.equal(out.labModules, null);
});

// ── Housekeeping (SEC-08, SEC-14, SEC-18) ───────────────────────────────────
test('firestore.rules denies all client access', () => {
  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.ok(!/allow read: if true/.test(rules));
});

test('debug page and machine-specific script are gone', () => {
  assert.ok(!existsSync('app/test-404'));
  assert.ok(!existsSync('check-env.js'));
});

test('sync lists only the owner’s public repositories', () => {
  const src = readFileSync('lib/sync/fetch.ts', 'utf8');
  assert.match(src, /visibility: 'public'/);
  assert.match(src, /affiliation: 'owner'/);
});
