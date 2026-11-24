import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  base32Decode,
  base32Encode,
  hotp,
  verifyTotp,
  encryptSecret,
  decryptSecret,
  generateTotpSecret,
  otpauthUri,
} from '../lib/server/totp.ts';
import {
  evaluateSession,
  newSessionRecord,
  needsTouch,
  sessionDocId,
  newSessionId,
  isWellFormedSessionId,
  IDLE_TIMEOUT_MS,
  ABSOLUTE_TIMEOUT_MS,
  TOUCH_INTERVAL_MS,
} from '../lib/server/session.ts';
import { checkSameOriginJson } from '../lib/server/csrf.ts';
import { adminCsp, BOOTSTRAP_SCRIPT_HASH } from '../lib/server/adminCsp.ts';
import { CaseStudyInputSchema } from '../lib/content/caseStudySchema.ts';

// ── TOTP (RFC 6238 Appendix B vectors, SHA-1, 8 digits) ─────────────────────
const RFC_SECRET = Buffer.from('12345678901234567890', 'ascii');

test('HOTP/TOTP match the RFC 6238 test vectors', () => {
  const vectors: Array<[number, string]> = [
    [59, '94287082'],
    [1111111109, '07081804'],
    [1111111111, '14050471'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
  ];
  for (const [t, expected] of vectors) assert.equal(hotp(RFC_SECRET, Math.floor(t / 30), 8), expected, `t=${t}`);
});

test('base32 round-trips and decodes the RFC secret', () => {
  assert.equal(base32Encode(RFC_SECRET), 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  assert.deepEqual(base32Decode('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'), RFC_SECRET);
  const secret = generateTotpSecret();
  assert.equal(base32Encode(base32Decode(secret)), secret);
});

test('verifyTotp: accepts ±1 step, rejects replays, wrong and malformed codes', () => {
  const now = 1_700_000_000_000;
  const step = Math.floor(now / 1000 / 30);
  const current = hotp(RFC_SECRET, step);
  assert.equal(verifyTotp(RFC_SECRET, current, { nowMs: now }), step);
  assert.equal(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step - 1), { nowMs: now }), step - 1, 'previous step (clock drift)');
  assert.equal(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, step - 2), { nowMs: now }), null, 'outside the window');
  assert.equal(verifyTotp(RFC_SECRET, current, { nowMs: now, lastUsedStep: step }), null, 'replay of a used step');
  assert.equal(verifyTotp(RFC_SECRET, '000000', { nowMs: now }) === step && current !== '000000', false);
  assert.equal(verifyTotp(RFC_SECRET, '12345', { nowMs: now }), null);
  assert.equal(verifyTotp(RFC_SECRET, 'abcdef', { nowMs: now }), null);
});

test('TOTP secrets are encrypted at rest and tamper-evident', () => {
  const key = 'k'.repeat(40);
  const sealed = encryptSecret('JBSWY3DPEHPK3PXP', key);
  assert.ok(!sealed.includes('JBSWY3DPEHPK3PXP'));
  assert.equal(decryptSecret(sealed, key), 'JBSWY3DPEHPK3PXP');
  assert.throws(() => decryptSecret(sealed, 'x'.repeat(40)), 'wrong key');
  const [iv, tag, data] = sealed.split('.');
  assert.throws(() => decryptSecret([iv, tag, data.slice(0, -2) + 'AA'].join('.'), key), 'tampered ciphertext');
  assert.match(otpauthUri('ABC', 'owner'), /^otpauth:\/\/totp\/AMBER_OS%20Admin%3Aowner\?secret=ABC&/);
});

// ── Sessions ────────────────────────────────────────────────────────────────
test('sessions: idle and absolute timeouts, touch interval', () => {
  const t0 = 1_000_000;
  const rec = newSessionRecord(t0, false);
  assert.equal(evaluateSession(rec, t0 + 1000), 'valid');
  assert.equal(evaluateSession(rec, t0 + IDLE_TIMEOUT_MS), 'idle-expired');
  const active = { ...rec, lastSeenAt: t0 + ABSOLUTE_TIMEOUT_MS - 1000 };
  assert.equal(evaluateSession(active, t0 + ABSOLUTE_TIMEOUT_MS), 'expired', 'absolute limit even when active');
  assert.equal(needsTouch(rec, t0 + TOUCH_INTERVAL_MS - 1), false);
  assert.equal(needsTouch(rec, t0 + TOUCH_INTERVAL_MS), true);
});

test('session ids: random, well-formed, stored only as a hash', () => {
  const a = newSessionId();
  const b = newSessionId();
  assert.notEqual(a, b);
  assert.ok(isWellFormedSessionId(a));
  assert.ok(!isWellFormedSessionId('short'));
  assert.ok(!isWellFormedSessionId(undefined));
  assert.ok(!isWellFormedSessionId('a'.repeat(42) + '!'));
  assert.match(sessionDocId(a), /^[0-9a-f]{64}$/);
  assert.notEqual(sessionDocId(a), a);
});

// ── CSRF ────────────────────────────────────────────────────────────────────
const H = (h: Record<string, string>) => new Headers(h);
const url = 'https://site.example/api/admin/project/update';

test('CSRF: same-origin JSON mutations pass; everything else is refused', () => {
  const good = H({ origin: 'https://site.example', host: 'site.example', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' });
  assert.deepEqual(checkSameOriginJson('PATCH', good, url), { ok: true });
  assert.deepEqual(checkSameOriginJson('GET', H({}), url), { ok: true }, 'safe methods');
  const foreign = H({ origin: 'https://evil.example', host: 'site.example', 'content-type': 'application/json' });
  assert.equal(checkSameOriginJson('POST', foreign, url).ok, false);
  const sibling = H({ origin: 'https://site.example', host: 'site.example', 'sec-fetch-site': 'same-site', 'content-type': 'application/json' });
  assert.equal(checkSameOriginJson('POST', sibling, url).ok, false, 'same-site (sibling subdomain) is not enough');
  const form = H({ origin: 'https://site.example', host: 'site.example', 'content-type': 'text/plain' });
  assert.deepEqual(checkSameOriginJson('POST', form, url), { ok: false, reason: 'content-type' });
  const noOrigin = H({ host: 'site.example', 'content-type': 'application/json' });
  assert.equal(checkSameOriginJson('POST', noOrigin, url).ok, false, 'no Origin and no Fetch Metadata');
});

// ── Admin CSP ───────────────────────────────────────────────────────────────
test('admin CSP: nonce, hash for the pre-paint script, no unsafe-inline scripts', () => {
  const csp = adminCsp('abc123');
  const scriptSrc = csp.split('; ').find((d) => d.startsWith('script-src'))!;
  assert.ok(scriptSrc.includes("'nonce-abc123'"));
  assert.ok(scriptSrc.includes(BOOTSTRAP_SCRIPT_HASH));
  assert.ok(!scriptSrc.includes("'unsafe-inline'"));
  assert.ok(csp.includes("frame-ancestors 'none'"));
});

// ── Case study input ────────────────────────────────────────────────────────
test('case study input: status required, unknown keys and oversize input rejected', () => {
  assert.ok(CaseStudyInputSchema.safeParse({ status: 'draft' }).success);
  assert.ok(CaseStudyInputSchema.safeParse({ status: 'published', problem: 'P', decisions: ['a', 'b'] }).success);
  assert.ok(!CaseStudyInputSchema.safeParse({ problem: 'no status' }).success);
  assert.ok(!CaseStudyInputSchema.safeParse({ status: 'live' }).success);
  assert.ok(!CaseStudyInputSchema.safeParse({ status: 'draft', injected: true }).success);
  assert.ok(!CaseStudyInputSchema.safeParse({ status: 'draft', problem: 'x'.repeat(3001) }).success);
  assert.ok(!CaseStudyInputSchema.safeParse({ status: 'draft', results: Array(11).fill('r') }).success);
});
