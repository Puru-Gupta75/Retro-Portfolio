import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { isSafeLinkUrl, findUnsafeUrls } from '../lib/safeUrl.ts';

// ── URL safety (SEC-15) ─────────────────────────────────────────────────────
test('isSafeLinkUrl accepts https, http, mailto and same-site paths', () => {
  for (const ok of ['https://github.com/x', 'http://example.com', 'mailto:a@b.c', '/resume.pdf', ' https://x.dev ']) {
    assert.ok(isSafeLinkUrl(ok), ok);
  }
});

test('isSafeLinkUrl rejects script, data, protocol-relative and junk', () => {
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'data:text/html,x', '//evil.example', '/\\evil.example', 'vbscript:x', '', 'not a url', 42, null]) {
    assert.ok(!isSafeLinkUrl(bad), String(bad));
  }
});

test('findUnsafeUrls checks only URL-like keys, recursively', () => {
  const payload = {
    repoUrl: 'https://github.com/o/r',
    websiteUrl: '',
    commands: [
      { cmd: 'EMAIL', action: 'COPY', value: 'javascript:not-a-url-key' },
      { cmd: 'GH', url: 'javascript:alert(1)' },
    ],
    nested: { href: 'data:text/html,x' },
  };
  assert.deepEqual(findUnsafeUrls(payload), ['$.commands[1].url', '$.nested.href']);
});

// ── Build without secrets (H-06 / SEC-17) ───────────────────────────────────
test('server clients are initialised lazily, not at import time', () => {
  const fs = readFileSync('utils/firestore.ts', 'utf8');
  const gh = readFileSync('utils/github.ts', 'utf8');
  assert.match(fs, /export function getDb\(\)/);
  assert.ok(!/^export const db\b/m.test(fs));
  assert.match(gh, /export function getOctokit\(\)/);
  assert.ok(!/^if \(!process\.env\.GITHUB_TOKEN\)/m.test(gh));
  assert.ok(!/^const resend = new Resend/m.test(readFileSync('app/api/contact/route.ts', 'utf8')));
});

// ── Store (M-03) ────────────────────────────────────────────────────────────
test('uptime is derived, so the store no longer notifies every second', () => {
  const store = readFileSync('store/useSystemStore.ts', 'utf8');
  assert.ok(!store.includes('tickUptime'));
  assert.ok(!readFileSync('components/AppShell.tsx', 'utf8').includes('tickUptime'));
});

// ── Fonts (H-07) ────────────────────────────────────────────────────────────
test('fonts use the Tailwind v4 --font-* namespace', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  assert.match(css, /--font-space:\s*var\(--font-space-grotesk\)/);
  assert.match(css, /--font-mono:\s*var\(--font-jetbrains-mono\)/);
  assert.ok(!css.includes('--font-family-space'));
});

// ── Headers (SEC-09) and errors (SEC-13) ────────────────────────────────────
test('security headers are configured', () => {
  const cfg = readFileSync('next.config.ts', 'utf8');
  for (const h of ['Content-Security-Policy', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', "frame-ancestors 'none'", 'poweredByHeader: false']) {
    assert.ok(cfg.includes(h), h);
  }
});

test('no API route returns raw error messages to clients', () => {
  const routes = (readdirSync('app/api', { recursive: true }) as string[])
    .map((f) => `app/api/${f}`.split('\\').join('/'))
    .filter((f) => f.endsWith('route.ts'));
  assert.ok(routes.length >= 10, `found ${routes.length} routes`);
  for (const r of routes) {
    const src = readFileSync(r, 'utf8');
    assert.ok(!/message:\s*(error|err|e)\.message/.test(src), r);
    assert.ok(!/details?:\s*(error|err|e)\.message/.test(src), r);
  }
});

// ── Dead code and dependencies (M-01, M-02) ─────────────────────────────────
test('dead components are removed and unused heavy dependencies are gone', () => {
  for (const f of ['components/ASCIIEngine.tsx', 'components/EasterEggEngine.tsx', 'components/LabModules.tsx', 'hooks/useGameSession.ts']) {
    assert.ok(!existsSync(f), f);
  }
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  for (const dep of ['three', '@react-three/fiber', '@react-three/drei', 'framer-motion', 'nodemailer']) {
    assert.equal(pkg.dependencies[dep], undefined, dep);
  }
  assert.ok(pkg.dependencies.zod, 'zod must be a direct dependency');
});
