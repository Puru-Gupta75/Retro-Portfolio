# Phase 7: local validation report (2026-11-24)

**Scope.** The full validation checklist ([MODERNISATION_PLAN.md §15.2](../MODERNISATION_PLAN.md#152-acceptance-checklist-each-phase-ticks-its-rows)), run **locally** against a production build (`npm run build` + `next start`) with fixture content (`CONTENT_FIXTURE_DIR=e2e/fixtures`). The admin flows ran against the Firestore emulator (a `demo-` project, so no real Firebase is touched).

**Not done yet:** the plan's preview deployment, production deploy and live verification. Those wait for the owner's go-ahead on deployment (D-1, D-2, D-12).

Branch: `modernise/phase-0-security`, with commits for Phases 0–6 plus the review fixes.

## Results

| Area | Check | Result |
|---|---|---|
| Types / lint / build | `npx tsc --noEmit`; `node scripts/lint-ratchet.mjs`; `npm run build` | Clean. Lint is 42 errors / 16 warnings, at the ceiling and down from 48 / 20 in Phase 5. The build is OK |
| Unit | `npm test` | **63 / 63 pass** |
| Functional + a11y e2e | `PW_CHANNEL=msedge npx playwright test` (desktop and mobile) | **108 pass, 2 skipped** (desktop-only Lab tests on mobile). Covers every route, legacy 308s, case-study deep links, contact success/failure, terminal, palette, wipe confirmation, boot, reduced motion, and axe WCAG 2.2 A/AA (0 violations) on each route's default state plus the Lab handle prompt and running-game view |
| Admin e2e | `npx playwright test -c playwright.admin.config.ts` (emulator) | **17 / 17 pass**. Covers sessions, CSRF, lockout, TOTP, revocation, admin nonce CSP, and leaderboard limits |
| Layout | Scripted check of 7 routes × 7 widths (360, 390, 768, 1024, 1366, 1440, 1920) plus 4 variants (Effects off, reduced motion, landscape phone 844×390, 200 % zoom equivalent 640×450) | **0 horizontal overflow** in 67 cases |
| Target size (WCAG 2.5.8) | Every visible link and control not inside running text, **in each route's default state**, measured against 24 × 24 px. The Lab game view's Exit button is asserted ≥ 24 px by e2e | **0 under 24 px** after fixes. Standalone text links, the display checkboxes, both terminal inputs and the game Exit button were 13–20 px tall and were fixed |
| Storage blocked | `localStorage` / `sessionStorage` throw on access | Home and Lab render with no page errors |
| Boot time | e2e: first-visit boot ends on its own within the 2.4 s budget; never shows on deep links or with reduced motion | Pass. Before/after: 9.4–11.1 s → ≤ 2.4 s (Phase 4 table in [PROJECT_CHANGELOG.md](../PROJECT_CHANGELOG.md)) |
| Anomaly mode | `/does-not-exist` screenshotted at all 7 widths; e2e checks its exits and axe | Pass, 0 overflow |
| Performance | Throttled mobile (390 × 844, 4× CPU, ~1.6 Mbps, 150 ms RTT), median of 3 PerformanceObserver runs | LCP **988–1184 ms** and CLS **0** on all six routes. Client JS is 246 KB gzip in total across all chunks. The Phase 4 before/after table is in [PROJECT_CHANGELOG.md](../PROJECT_CHANGELOG.md) |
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
| ≥ 44 px primary targets | Only the 24 px floor was measured. The contact submit is 44 px tall by class (`min-h-11`); others were not checked | Measure primary actions on the preview deploy |
| Firestore-down behaviour | Needs a real Firestore to fail; fixtures bypass it | Block Firestore on a preview, or stop the emulator mid-session, and check public pages and the admin error states |
| Firestore rules | Owner tooling (plan §15.1) | Emulator or Rules Playground before deploy |
| Live redirects, headers, robots/sitemap | Need a deployment | Phase 7 deploy step, after D-12 |

## Final pre-merge review fixes

A whole-branch review (no Critical findings) asked for these before merge. All are done:

- `.env.example` now documents `TOTP_ENCRYPTION_KEY` (needed for 2FA, with the recovery steps), `SITE_URL` and `APP_SURFACE`. It also corrects what `SESSION_SECRET` does: it keys the rate-limit buckets, and sessions don't use it.
- The Lab game header, its Exit button and the handle hint failed contrast (about 1.4–1.8:1) and target size. They now use 70–85 % amber and a 24 px Exit button. A new axe e2e covers the handle prompt and the running game.
- Snake, Pong and Runner report their final score from a ref, so a point scored in the same frame as the game ending is never lost. Snake's loop dependencies include `theme`.
- New unit tests cover `isModalOpen` (including the `:modal` fallback) and `shouldIgnoreGameKey`.
- **Bug found while re-running the suite:** closing the palette with Escape could leave focus on `<body>` (11 of 16 runs under load). If the project list arrived between Escape and the dialog's async `close` event, the open effect ran again and reopened the dialog. Opening now reacts to `open` only, and the fetch has its own effect (retried after a failure). The same probe then returned focus correctly in 16 of 16 runs.
- Interactive e2e tests wait for a hydration marker (`html[data-hydrated]`, set by `AppShell`) before pressing keys or submitting forms.
- The lint warning ceiling is lowered to 16.
- **Test setup note:** build with `CONTACT_EMAIL=inbox@example.com` as well as `CONTENT_FIXTURE_DIR=e2e/fixtures`. The contact page is prerendered, so without it the form renders as unavailable and the contact tests fail.
