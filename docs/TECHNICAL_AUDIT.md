# Technical Audit — Retro Portfolio

> Baseline audit, 2026-11-14, commit `647df8f` (`main`, clean tree). The audit changed no application code.
> **Evidence tags:** **[RUN]** reproduced by running the code locally · **[CODE]** read in source, not executed · **[SUSPECTED]** inferred, needs confirmation.
> Severity: CRITICAL (security / data exposure / broken prod), HIGH, MEDIUM, LOW. Complexity: S (<2 h), M (half day to 2 days), L (more).
>
> **Revalidated later on 2026-11-14:** see [modernisation/security-baseline.md](modernisation/security-baseline.md) and [MODERNISATION_PLAN.md §6](MODERNISATION_PLAN.md#6-security-audit-auth-flow-and-public-data-exposure).
> - C-01–C-04, H-01–H-03, H-06, M-07, M-11 and M-13 are still present. M-10 is partial: HSTS is present live.
> - C-03 is now **confirmed live**: a hidden project with a non-public repository is served by `/api/projects`.
> - **H-04 is superseded.** The live Firestore content is real (owner-entered) but thin; the placeholder text exists only in the seed script.
> - H-09's "focus invisible" was not reproduced on Home.
> - H-10's overlay trap is confirmed; its root cause is the `glitch-in` `forwards` transform on `<main>`.
> - New findings are SEC-05 (admin login name in `modifiedBy`), SEC-06, SEC-07 and SEC-12.
>
> **Phase 0 (branch `modernise/phase-0-security`, not yet deployed)** fixes the following in code: C-01, C-02, C-03 (code side), C-04, H-01, M-11 (rules file), M-16, SEC-05 and SEC-07. M-07 is fixed only for the public `site-config` and admin `sync` routes. See [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md). A fix counts as live only after the steps in [the release checklist](modernisation/phase-0-release-checklist.md) are done.
>
> **Phase 1 (same branch)** fixes M-01, M-02, H-06, H-07, M-03, M-10 (headers), M-13 and SEC-13 (generic errors), plus the empty-navigation part of H-05. Server rendering (the rest of H-05) moves to Phase 3. See [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md).

## 0. What was verified and how

| Check | Result |
|---|---|
| `npm ci` | OK (Node 24.20) |
| `npx tsc --noEmit` | **Clean** [RUN] |
| `npx eslint .` | **107 problems: 79 errors, 28 warnings** [RUN]. 47 `no-explicit-any`, 21 unused vars, 14 `react-hooks/set-state-in-effect`, 5 exhaustive-deps, 4 `react-hooks/immutability`, 4 `no-require-imports`, 3 `react-hooks/purity`, 3 `jsx-no-comment-textnodes`, 2 `react-hooks/refs`, 2 `no-img-element`, 1 `prefer-const`, 1 `no-children-prop` |
| `npm run build` with no env | **Fails**: "Missing GITHUB_TOKEN" while collecting page data for `/api/sync` [RUN] |
| `npm run build` with throwaway dummy env | **Succeeds**. 20 routes; client JS ≈ 526 KB raw / ≈ 250 KB gzip across all chunks; Three.js not bundled [RUN] |
| `npm audit` | **40 vulnerabilities (2 critical, 15 high, 20 moderate, 3 low)** [RUN] |
| Production server, headless Edge at 390 / 820 / 1440 px | Rendered with unreachable Firestore (dummy credentials). Real content was **not** visible, so content-dependent visuals are reviewed from source only [RUN] |
| Tests | None exist |

**Not inspected:** the live deployment (URL not in the repo), the real Firestore data, the Vercel project settings, and any GitHub Actions cron that calls `/api/sync`.

---

## 1. CRITICAL

### C-01 · Next.js 16.2.4 has published critical advisories [RUN]
- **Evidence:** `npm audit` lists 33 advisories against `next@16.2.4`. They include unauthenticated RCE in the Image Optimization API (GHSA-2xp9-vwfh-vxw4, GHSA-2464-fhr4-w9xw), RCE on Windows-hosted servers, several **Middleware/Proxy bypasses** (GHSA-492v-c6pp-mqqv, GHSA-267c-6grr-h53f, GHSA-6gpp-xcg3-4w24) and SSRF in image optimisation. The site uses `next/image` (`app/page.tsx`, `components/IdentityPanel.tsx`) and relies on middleware for `/api/admin/*`.
- **Fix:** bump `next` and `eslint-config-next` to **16.4.6**, inside the current `^16` major. Run `npm audit fix` for transitive issues. Re-run build and lint. **Complexity S. Impact: very high.**

### C-02 · Anyone can trigger the GitHub sync with a spoofed header [RUN]
- **Evidence:** `app/api/sync/route.ts` treats `x-github-event: schedule` as authorised. Locally, `POST /api/sync` with that header got past auth (429 "budget exhausted" from the dummy token, not 401). With a real token it runs the full pipeline: up to 100 repos, 30+ GitHub calls, hundreds of Firestore reads and writes.
- **Why it matters:** cost and quota abuse, function time, log flooding, and it republishes repo data on demand (see C-03).
- **Fix:** remove the header path. Have the cron send `Authorization: Bearer <CRON_SECRET>` (a separate secret from the JWT key), or use Vercel Cron with `CRON_SECRET`. Compare with `crypto.timingSafeEqual`. **S.**

### C-03 · The sync can publish private or third-party repositories, and "hidden" projects are public via the API [CODE]
- **Evidence:**
  - `lib/sync/fetch.ts` calls `octokit.repos.listForAuthenticatedUser({per_page:100})`. Its default visibility is *all* and its default affiliation is owner + collaborator + organization_member.
  - Every repo is stored in `projects` with `isHidden:false` by default (`lib/sync/store.ts`).
  - `GET /api/projects` returns **every** doc, including `isHidden: true`; hiding happens only in the browser (`app/archive/page.tsx`).
  - Commit messages go into `activities`, which `firestore.rules` makes publicly readable.
- **Condition:** this is real only if `GITHUB_TOKEN` can see private or org repos. Whether it does is unknown, so **confirm the token's scopes**.
- **Fix:** list with `visibility:'public', affiliation:'owner'` (or `listForUser(username)`). Filter `isHidden`/`isVisible` **on the server**. Consider making new projects opt-in (`isHidden:true` by default). **S.**

### C-04 · Missing secret silently falls back to a hardcoded signing key [RUN, conditional]
- **Evidence:** `middleware.ts` and `lib/admin/auth.ts` use `process.env.ADMIN_SYNC_SECRET || 'fallback-secret-change-me'`. With the variable unset, a JWT forged with that public string **passed both middleware and `verifySession`** locally. `Authorization: Bearer undefined` also passed `/api/sync` auth.
- **Condition:** production probably sets the variable, so this is critical *if* any environment (preview deployments!) lacks it.
- **Fix:** fail closed by throwing at startup if the secret is missing or shorter than 32 bytes. Use separate secrets for JWT signing and the cron. **S.**

---

## 2. HIGH

### H-01 · Debug page `/test-404` ships to production and writes junk to the real leaderboard [RUN]
`app/test-404/page.tsx` returns 200 in a production build. Its button POSTs five fake scores ("TestUser1"…) to `/api/leaderboard`. **Fix:** delete it, or gate it on `process.env.NODE_ENV !== 'production'` with `notFound()`. **S.**

### H-02 · Leaderboard is unauthenticated and accepts any score [CODE]
`POST /api/leaderboard` accepts any number up to 9,999,999 from anyone, with no rate limit. The scores collection grows without bound because only the top 10 are read. Scores are computed in the browser. **Fix:** a per-IP rate limit (shared store, e.g. Upstash or a Firestore counter), a per-game plausible maximum, keeping only the top N per game (trim on write), and optionally a server-issued signed session token per game start. Perfect anti-cheat is out of scope for a portfolio. **M.**

### H-03 · Contact form says "success" when the email failed; weak validation [RUN]
- With an invalid Resend key, `POST /api/uplink` returned **200 `{"success":true}`**. Resend v6 returns `{ data, error }` rather than throwing, and the route ignores `error`.
- Malformed JSON gives an unhandled 500. There is no email-format check, no length limits, and the raw `node` value is used as `replyTo`.
- The rate limit is an in-memory `Map`, which doesn't survive or share across serverless instances.
- The fallback recipient is a personal address hardcoded in source.
- The client (`components/TerminalForm.tsx`) has unassociated labels and the packet-type radios are `display:none`, so they can't be reached by keyboard.
- **Fix:** zod-validate the body (email, max lengths), check the Resend `error`, return proper status codes, move the recipient to env only, and use a shared rate limit or a honeypot plus a time check. Fix the form's accessibility. **S–M.**

### H-04 · The site's content is placeholder or fabricated [CODE]
- `scripts/seedFirestore.mjs` (the only content source in the repo) seeds:
  - fictional employers ("NEPTUNE_CORP", "CYBER_SEC", "DATA_STREAM");
  - a fictional degree and institutions ("TECH_INSTITUTE_OF_DELHI", "QUANTUM_ACADEMY");
  - unverifiable achievements ("1ST_PLACE @ GLOBAL_SYSTEMS_HACKATHON", "DEPLOYED_42_OPEN_SOURCE_MODULES");
  - three fake projects ("Neural Resonance", "Shadow Registry", "Vortex DB");
  - wrong social links (`github.com/PuruGupta`, while the repo owner is `Puru-Gupta75`) and `puru@system.local`.
- Components also hardcode fake metrics, for example IdentityPanel "Latency 0.02ms / Uptime 99.99%" and SystemSummary "LOAD_FACTOR 75%".
- DisplayControl makes false claims: "contrast 21:1", and "P1 amber" (P1 phosphor is green).
- **The live Firestore data was not inspected.** If production still shows the seed values, this is the single biggest credibility problem for a recruiter. **Owner input required** (see §6).

### H-05 · Content is invisible to crawlers and fragile at runtime [RUN]
- Every page is a prerendered empty shell that fetches content after hydration (`useSiteConfig`, `fetch('/api/projects')`). Search engines and social previews get no name, projects or skills.
- Metadata is a single title, "PURU GUPTA", plus a description. There is no Open Graph image, sitemap, robots file or JSON-LD.
- When `/api/site-config` failed (verified), **the navigation rendered zero links on every viewport**, the hero showed `...`, and the skills panel stays on "LOADING" forever. The `error` value from `useSiteConfig` is never read.
- **Fix:** read site config and projects in server components, using `unstable_cache`/`revalidateTag` with revalidation on admin save. Keep in-repo fallbacks for nav and identity. Add `generateMetadata`, OG image, sitemap and robots. **M–L.**

### H-06 · The build hard-depends on secrets [RUN]
`utils/github.ts` throws at import, and `utils/firestore.ts` runs `JSON.parse(undefined!)` at import. So `next build` fails without production secrets (no CI and no contributor builds). **Fix:** lazy-initialise the clients inside a getter that throws when first used. **S.**

### H-07 · The brand fonts are never applied [RUN]
- `app/globals.css` declares `--font-family-space` / `--font-family-mono`, but Tailwind v4 reads the `--font-*` namespace.
- Computed styles in Edge: body and `h1` use `ui-sans-serif, system-ui…`, and `.font-mono` uses `ui-monospace…`.
- Space Grotesk and JetBrains Mono are downloaded (preloaded woff2) but never used. Every `font-space` class does nothing.
- Only weights 400/700 are loaded, yet semibold and extrabold are used.
- **Fix:** in `@theme`, use `--font-space: var(--font-space-grotesk), sans-serif; --font-mono: var(--font-jetbrains-mono), monospace;` and set a body default. **S. Visual impact: large.**

### H-08 · Game bugs that break the leaderboard [CODE]
- **MemoryGame never reports a score.** The game-over effect lists `gameState` as a dependency, so its cleanup clears its own 800 ms timer (`components/games/MemoryGame.tsx` ≈131–144).
- **SnakeGame leaks a game loop on every food eaten.** The effect re-runs when `score` changes, and the cleanup cancels the rAF but not the pending `setTimeout`, so loops pile up. The snake speeds up, and stale loops can submit duplicate or lower scores (≈37–43, 144–147).
- Pong and Runner speed depend on the display's frame rate (no delta time), so 120 Hz screens run them twice as fast.
- No touch controls for Snake, Pong or Runner, yet mobile 404s still offer them.
- CommandTerminal prints "ENTRY COMMITTED" even when the save failed.
- **M.**

### H-09 · Accessibility fails basic WCAG checks [RUN + CODE]
- **Zero `prefers-reduced-motion` rules** (verified in computed stylesheets). An infinite 0.15 s flicker on the hero `h1`, a full-screen red flash, and glitch transitions all run regardless.
- **Modal problems:** ProjectDetail has no `role="dialog"`, no Esc handler, no focus trap or return, and no backdrop close. CommandPalette and SystemAlert have no focus trap.
- **Text size and contrast:** 101 occurrences of `text-[8px]`/`text-[9px]`, often at `opacity-10…40`, fail contrast and readability.
- **Invalid markup:** a link nested inside a button in ProjectCard.
- **Forms:** unassociated labels across the forms (Uplink, admin, terminals). The terminal input has no accessible name and output has no `aria-live`.
- Inputs use `outline-none` and many buttons define no `focus-visible` style, so keyboard focus is often invisible [CODE, needs a keyboard pass on real data].
- Global key handlers take over the 1–N number keys and Ctrl/Cmd+K (the browser's search shortcut).
- **M.**

### H-10 · Fixed layers overlap content; modal is trapped inside `main` [RUN + SUSPECTED]
- **Mobile [RUN]:** the fixed HUD footer labels and the fixed "SECURE TERMINAL CONNECTION" banner draw **on top of** the Uplink form fields at 390 px (screenshot). The bottom tab bar also covers content because `main` has only `mb-24`.
- **Desktop [RUN + SUSPECTED]:** `main.page-transition-enter` keeps `transform: matrix(1,0,0,1,0,0)` after its `forwards` animation (verified). A transformed ancestor becomes the containing block for `position:fixed` children, so ProjectDetail (`fixed inset-0 z-150`) is likely sized to `main` and painted beneath the nav and HUD. Confirm with real project data.
- **Fix:** end the keyframe with `transform:none` (or drop `forwards`), and render modals in a portal to `document.body`. On mobile, hide the HUD footer and banner and pad content above the tab bar. **S.**

---

## 3. MEDIUM

| ID | Finding | Evidence | Fix | Cx |
|---|---|---|---|---|
| M-01 | **Dependency hygiene.** `three`, `@react-three/*`, `@types/three`, `framer-motion`, `nodemailer` (+types) are unused; nodemailer 8.0.5 carries high advisories. `@vercel/analytics` key duplicated. `zod` used but undeclared (works only via eslint-config-next, a devDependency). `@types/*` in `dependencies`. | grep [RUN], package.json | Remove unused, add `zod`, move types to devDeps, dedupe | S |
| M-02 | **Dead code (~1,600 lines).** ASCIIEngine(+Safe), AsciiShaderMaterial, SceneObjects, EasterEggEngine, LabGrid/LabCard/LabModules/LabViewer, GameOverScreen, NicknamePrompt, LeaderboardDisplay, system/SyncStatusBar + index.ts, admin/ProfileEditor, hooks/useGameSession, three SiteConfigEditor sub-editors, `runDynamicBatch`, `deleteSession`, `validateProfile`, `PROJECT_GITHUB_FIELDS`, `await_score_handle` branch, `Data_Backup/` (duplicate 5 MB of PNGs) | grep [RUN] | Delete or move to a `sandbox` branch. Decide per item (some are good ideas, e.g. easter eggs) | S |
| M-03 | **Global 1 Hz re-render.** `tickUptime()` every second notifies every store subscriber | `AppShell.tsx`, `useSystemStore.ts` | Use selector-based subscriptions (`useSyncExternalStore` + selector) or keep uptime local to HUD | S |
| M-04 | **Full-viewport SVG displacement filter** on tablet/desktop (`CRTWebGLWrapper.tsx`) forces filter re-rasterisation of the whole page on every paint/scroll and softens text. Plus 6 stacked overlay layers and infinite flicker | code | Profile in DevTools. Make the lens effect opt-in or limited to the hero/boot screen. Respect reduced motion | M |
| M-05 | **Firestore cost and timeouts.** `safetyLogger.log` triggers `pruneLogs()`, which reads the *entire* `systemLogs` collection on every log. `pruneActivities` reads the entire `activities` collection per project. Sync is fully sequential (100 repos × get + write) inside one request | `lib/safety/*`, `app/api/sync/route.ts` | Prune with `orderBy().offset(N)` queries or a TTL policy. Batch writes. Parallelise with a concurrency limit | M |
| M-06 | **`!important` overrides break hovers.** `.opacity-10…80` and `.text-primary/10…80` are redefined with `!important` in `globals.css` (≈234–249), so `hover:opacity-100` / `hover:text-primary` on those elements do nothing | code | Remove the overrides and fix the specific case they were added for | S |
| M-07 | **Admin session UX and leakage.** Client admin flags live in memory, so a refresh logs out the UI while the cookie stays valid. The admin entry is hidden behind a terminal command (obscurity is fine, but not security). Many routes return `error.message` to clients (Firestore internals leaked, verified) | `admin/page.tsx`, routes | Add a `GET /api/admin/session` to hydrate state. Return generic errors and log details server-side | S |
| M-08 | **Admin cannot edit everything.** navigation/systemStats/labModules have editors that aren't mounted, and the API whitelist excludes them. `profile/main` (social links, resume URL) is editable via API but never displayed. `PATCH /api/admin/site-config` writes arbitrary shapes with no schema | `SiteConfigEditor.tsx`, route | One zod schema per doc, shared by client and server. Decide whether `profile/main` replaces `uplink.commands` | M |
| M-09 | **Lint errors (79).** Mostly `any`, plus React Compiler rules (`set-state-in-effect`, `refs`, `purity` from `Math.random()` in render) | [RUN] | Fix while touching files. Add `lint` to CI | M |
| M-10 | **No security headers.** No CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy`; `X-Powered-By: Next.js` present | curl [RUN] | `headers()` in `next.config.ts`, `poweredByHeader:false` | S |
| M-11 | **Over-broad Firestore rules.** Public read on `systemLogs` (contain admin usernames and error stacks), `syncHistory`, `activities`, `profile`. The app never uses client reads | `firestore.rules` | Deny all client access (`allow read, write: if false`) since everything goes through Admin SDK | S |
| M-12 | **Terminal feedback gaps.** The `sync` command triggers a real sync but only the last log line shows while SYNCING. Results and errors never print. Leaderboard "FETCHING" printed twice | `CommandTerminal.tsx` ≈62–67, 166 | Pipe all SyncContext logs and statuses | S |
| M-13 | **Unsafe external opens.** `window.open(url,'_blank')` without `noopener` (`app/page.tsx` QuickLinks, `QuickCommands.tsx`). Admin-entered URLs not scheme-validated (`javascript:` possible in hrefs) | code | Use `<a target=_blank rel="noopener noreferrer">` and validate `https:`/`mailto:` | S |
| M-14 | **Inconsistent visibility and scoring.** Archive filters only `isHidden`, ActivityFeed also `isVisible`. `transformRepo` is always called with `isFeatured=false`, so the featured boost never applies. Seeded projects lack `repoId` until read | code | Single server-side visibility rule. Pass the stored `isFeatured` into scoring | S |
| M-15 | **Hostile defaults.** SystemActions "WIPE_ALL_DATA" clears *all* origin storage and reloads without confirmation. ActivityFeed calls `sounds.playClick()` every 1–4 s forever (when audio is on). CommandPalette `play` says games are locked while the /system terminal allows them | code | Confirm dialog. No ambient sounds. Consistent messaging | S |
| M-16 | **Deprecated `middleware.ts`** convention in Next 16 (build warning) | build [RUN] | Rename to `proxy.ts` during the Next upgrade | S |

## 4. LOW

- `check-env.js` hardcodes an absolute path from another machine. `dev.js` duplicates `npm run dev`. `next.config.ts` has an empty `experimental` block. The default Next SVGs in `public/` are unused.
- `CRTWebGLWrapper` is named WebGL but is an SVG filter, and the comment admits it.
- `CommandPalette` regenerates a random ID on every keystroke. `uid()` keys can collide. Index keys are used in several lists. ActivityFeed keys remount every tick.
- Undefined classes: `slide-in-from-left`, `slide-in-from-top-1/2`, the `xs:` variant, and `--primary-rgb`. `--glow` (#FFB000) conflicts with `--color-glow` (#FFD580).
- Global `* {cursor:default}` / `span {cursor:text}`, and scrollbars hidden everywhere (no visual scroll affordance).
- `SystemMetrics` forces safe mode when FPS < 20, so a background tab can trip it.
- Uncleared timeouts in several components (AnomalyTerminal, MemoryGame, QuickCommands, useBootSequence `finish`, LabModules interval).
- The login route `.trim()`s the password, so a password with edge whitespace can never match.
- The "Archive" timeline shows a literal `202X` and the repo id instead of dates.
- No LICENSE file, though the README shows an MIT badge.
- `GameAudio` creates a new `AudioContext` per sound and ignores the global audio toggle.

## 5. Strengths worth keeping

- Clear **server-only data access**. Admin writes are whitelisted and protected by both middleware and per-route checks. Cookies are HttpOnly with SameSite=strict.
- **Ownership-aware sync** (writeGuard), idempotent activity inserts, rate-budget check, sync history audit trail.
- HTML-escaping in the email template. The leaderboard name is sanitised.
- Error boundaries with graceful fallbacks around risky visual layers.
- `strict` TypeScript with zero type errors. A well-factored command registry/engine that is easy to extend.
- The boot sequence is cleanly implemented (refs, cleanup, skippable, `aria-live`).
- A distinctive, coherent concept. It just isn't executed accessibly yet.

## 6. Requires owner confirmation

1. The live URL, and whether production Firestore still holds the seed content (H-04).
2. `GITHUB_TOKEN` scopes and whether any private or org repos already appear in `projects` (C-03).
3. Whether a GitHub Actions cron calls `/api/sync` (C-02), and where it lives.
4. Whether every Vercel environment (including Preview) sets `ADMIN_SYNC_SECRET` (C-04).
5. Real profile facts: current role and employer, education, internships, achievements, the projects to feature, and correct GitHub, LinkedIn and email.
6. Whether the games, anomaly mode and boot sequence should stay as-is, be trimmed, or become opt-in.
