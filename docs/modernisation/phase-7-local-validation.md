# Phase 7: local validation report (2026-11-24)

**Scope.** The full validation checklist ([MODERNISATION_PLAN.md §15.2](../MODERNISATION_PLAN.md#152-acceptance-checklist-each-phase-ticks-its-rows)), run **locally** against a production build (`npm run build` + `next start`) with fixture content (`CONTENT_FIXTURE_DIR=e2e/fixtures`). The admin flows ran against the Firestore emulator (a `demo-` project, so no real Firebase is touched).

**Not done yet:** the plan's preview deployment, production deploy and live verification. Those wait for the owner's go-ahead on deployment (D-1, D-2, D-12).

Branch: `modernise/phase-0-security`, with commits for Phases 0–6 plus the review fixes.

## Results

| Area | Check | Result |
|---|---|---|
| Types / lint / build | `npx tsc --noEmit`; `node scripts/lint-ratchet.mjs`; `npm run build` | Clean. Lint is 42 errors / 17 warnings, at the ceiling and down from 48 / 20 in Phase 5. The build is OK |
| Unit | `npm test` | **60 / 60 pass** |
| Functional + a11y e2e | `PW_CHANNEL=msedge npx playwright test` (desktop and mobile) | **107 / 107 pass**. Covers every route, legacy 308s, case-study deep links, contact success/failure, terminal, palette, wipe confirmation, boot, reduced motion, and axe WCAG 2.2 A/AA (0 violations) |
| Admin e2e | `npx playwright test -c playwright.admin.config.ts` (emulator) | **17 / 17 pass**. Covers sessions, CSRF, lockout, TOTP, revocation, admin nonce CSP, and leaderboard limits |
| Layout | Scripted check of 7 routes × 7 widths (360, 390, 768, 1024, 1366, 1440, 1920) plus 4 variants (Effects off, reduced motion, landscape phone 844×390, 200 % zoom equivalent 640×450) | **0 horizontal overflow** in 67 cases |
| Target size (WCAG 2.5.8) | Every visible link and control not inside running text measured against 24 × 24 px | **0 under 24 px** after fixes. Standalone text links, the display checkboxes and both terminal inputs were 13–20 px tall and were fixed |
| Storage blocked | `localStorage` / `sessionStorage` throw on access | Home and Lab render with no page errors |
| Performance | Throttled mobile (390 × 844, 4× CPU, ~1.6 Mbps, 150 ms RTT), median of 3 PerformanceObserver runs | LCP **988–1184 ms** and CLS **0** on all six routes. Client JS is 246 KB gzip in total across all chunks |
| Security: deps | `npm audit --omit=dev` | **0 critical / 0 high**. 7 moderate, all transitive (firebase-admin → @google-cloud/storage → uuid). Not fixable without a breaking upgrade |
| Security: bundle | Grepped `.next/static` for secret names (`SESSION_SECRET`, `CRON_SECRET`, `TOTP_ENCRYPTION_KEY`, Firebase/Resend/GitHub keys, `private_key`, `BEGIN PRIVATE`, `adminPasswordHash`) and the e2e secret values | **0 matches** |
| Security: headers / DTOs | e2e assertions | CSP `frame-ancestors 'none'`, `nosniff`, no `x-powered-by`. Public APIs never return hidden projects or `modifiedBy`. The admin route gets a single nonce CSP |

Screenshots for every width and variant were saved outside the repo, in `<work>/retro-portfolio-validation/screenshots/`. The per-case data is in `<work>/retro-portfolio-validation/layout-report.json`.

## Not run, and why

| Check | Why | What to do |
|---|---|---|
| Lighthouse | Running `npx lighthouse` was blocked by this environment's permission policy, because it downloads and runs a new package. The PerformanceObserver measurement above covers LCP and CLS | Run Lighthouse in CI or from Chrome DevTools on a preview deploy |
| INP, scrolling fps with Effects on | Need real interaction traces | Chrome Performance panel on a mid-range phone |
| NVDA / VoiceOver | Manual screen-reader pass | Owner or tester; the axe and keyboard e2e are green |
| Text-spacing bookmarklet, real 200 % browser zoom | Manual | Spot check; the 640 px viewport stands in for 200 % zoom |
| Firestore rules | Owner tooling (plan §15.1) | Emulator or Rules Playground before deploy |
| Live redirects, headers, robots/sitemap | Need a deployment | Phase 7 deploy step, after D-12 |
