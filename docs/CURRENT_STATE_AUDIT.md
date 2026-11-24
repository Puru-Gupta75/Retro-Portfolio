# Current State Audit: technical baseline for the redesign

> Branch `redesign/amber-os-2`, HEAD `00976eb` ("Review polish: lint figure, hydration marker wording, ..."), audited 2026-11-24.
> Scope: what the code **does today**, as the starting point for a visual and UX redesign of the public site. The admin area is covered only briefly.
> Method: source read file by file; `npm test` (63/63 pass) and `npx tsc --noEmit` (0 errors) run; ESLint run read-only for the lint inventory (42 errors / 16 warnings, exactly at the ratchet ceiling). No build, no server, no e2e run. The e2e figures quoted come from the Phase 7 report.
> Companion docs, referenced rather than repeated: [../AGENTS.md](../AGENTS.md), [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md), [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md), [modernisation/phase-7-local-validation.md](modernisation/phase-7-local-validation.md).

**Doc drift to know about.** Parts of PROJECT_CONTEXT.md §3–§4 and §8–§9 (directory map, `profile/`/`archive/` pages, `useDeviceType`, inner scroll container, terminal-gated admin, "107 lint problems"), AGENTS.md ("lint baseline 107", "brand fonts are not applied (H-07)", "no reduced-motion support (H-09)", "main keeps a transform (H-10)") and DESIGN_SYSTEM.md §2 (`--anomaly-bright/-dim/-dark`, `--crt-glow-color`) and §5 (JS device split) describe the pre-Phase-2 code. Where they differ, this document reflects the source at `00976eb`.

---

## 1. Stack, scripts, tests, deployment

### 1.1 Versions (`package.json`)

| Area | Package | Version |
|---|---|---|
| Framework | `next` | 16.4.6 (exact) |
| UI | `react`, `react-dom` | 19.2.4 (exact) |
| Validation | `zod` | 4.6.6 (exact, now a direct dependency) |
| Data | `firebase-admin` | ^13.8.0 (server-only) |
| GitHub | `@octokit/rest` | ^22.0.1 |
| Email | `resend` | ^6.12.2 |
| Auth | `bcryptjs` | ^3.0.3 (`jose` removed in Phase 5) |
| Analytics | `@vercel/analytics` | ^2.0.1 (declared once now) |
| Styling | `tailwindcss`, `@tailwindcss/postcss` | ^4 |
| Types / lint | `typescript` ^5, `eslint` ^9, `eslint-config-next` 16.4.6 | |
| Testing | `@playwright/test` 1.64.1, `@axe-core/playwright` 4.14.0 | `overrides.playwright-core` 1.64.1 |
| Runtime | `engines.node` | `>=22.18` (CI uses Node 24) |

There is no UI kit, icon library, animation library or state library. `tailwind.config.js` is an intentional empty stub; `postcss.config.js` loads only `@tailwindcss/postcss`.

### 1.2 Scripts

| Script | Command | Notes |
|---|---|---|
| `dev` / `build` / `start` | `next dev` / `next build` / `next start` | Build needs no secrets (lazy clients) |
| `lint` | `eslint` | |
| `lint:ratchet` | `node scripts/lint-ratchet.mjs` | Ceiling `{ errors: 42, warnings: 16 }` at `scripts/lint-ratchet.mjs:11`; fails only if the count grows |
| `test` | `node --test "tests/**/*.test.ts"` | Native type stripping, no test framework |
| `test:e2e` | `playwright test` | `playwright.config.ts`, `testDir: ./e2e` |
| `test:e2e:admin` | `playwright test -c playwright.admin.config.ts` | Firestore emulator (needs Java) |

### 1.3 Test setup

- **Unit (`tests/`, 7 files, 63 tests):** `content.test.ts` (text helpers, `mapSiteContent`, `mapProject`, `selectFeatured`, case-study allow-list, contact parsing, rate limiter), `security.test.ts` (secrets, sync auth, DTO filtering, rules file), `admin.test.ts` (TOTP, sessions, CSRF, admin CSP, case-study schema), `shell.test.ts` (settings normaliser, pre-paint script, nav labels, boot budget), `foundation.test.ts`, `phase6.test.ts`, `gameInput.test.ts`.
  Several unit tests **read source files as text**, so a redesign can break them without changing behaviour: `foundation.test.ts:51-56` requires `--font-space: var(--font-space-grotesk)` and `--font-mono: var(--font-jetbrains-mono)` in `app/globals.css`; `foundation.test.ts:59-64` requires the CSP/header strings in `next.config.ts`; `foundation.test.ts:79-88` requires that `three`, `framer-motion` etc. are **not** dependencies; `shell.test.ts:70-80` pins the nav labels `HOME, WORK, ABOUT, CONTACT, LAB` and the legacy redirects; `shell.test.ts:83-90` pins the boot to ≤ 2.5 s and bans claims such as "ADMIN"/"RAM" in boot text.
- **Public e2e (`e2e/`):** `pages.spec.ts`, `shell.spec.ts`, `a11y.spec.ts`, `helpers.ts`. Runs `next start` on port 3310 against `e2e/fixtures` (`playwright.config.ts:31-42`), projects `desktop` (1440×900) and `mobile` (Pixel 7, 390×844), one worker. Phase 7: 108 pass / 2 skipped (the two Lab-terminal tests skip on mobile).
- **Admin e2e (`e2e-admin/`):** `admin.spec.ts`, `leaderboard.spec.ts`, emulator seed. 17/17 in Phase 7.
- **CI (`.github/workflows/ci.yml`):** `verify` (tsc → lint ratchet → unit → build with no env), `e2e` (build with `CONTENT_FIXTURE_DIR=e2e/fixtures CONTACT_EMAIL=inbox@example.com`, then Playwright Chromium), `e2e-admin` (emulator). Pages are prerendered, so **the build must see the same env as the test server**.

### 1.4 Deployment config

- **No `vercel.json`.** Hosting is Vercel with project-level settings only (no cron in the repo).
- **`next.config.ts`:** `poweredByHeader: false`; permanent redirects from `lib/navigation.ts` `LEGACY_REDIRECTS` (`/archive→/work`, `/profile→/about`, `/uplink→/contact`, `/system→/lab`, exact paths only, `next.config.ts:44-55`); `APP_SURFACE=admin` redirects every public page to `/admin` (`:51-53`); static security headers incl. CSP on everything except `/admin` (`:16-29`, `:56-63`). See §11.1 for the CSP.
- **`proxy.ts`** (Next 16 middleware) matches only `/admin`, `/admin/:path*`, `/api/admin/:path*` (`proxy.ts:56`). It does an optimistic cookie-presence check for admin APIs, sets a per-request nonce CSP + `noindex` + `no-store` on admin pages (`:37-50`), and 404s the admin under `APP_SURFACE=public` (`:25-27`). **Public pages never pass through the proxy**, so they stay static.

---

## 2. Entry points, layouts, routes and data sources

### 2.1 Root layout and template

- `app/layout.tsx` (server component):
  - loads Space Grotesk and JetBrains Mono through `next/font/google`, weights 400/700 only, as CSS variables `--font-space-grotesk` / `--font-jetbrains-mono` (`:11-21`, applied on `<html>` at `:40`);
  - `metadataBase` from `lib/site.ts` `SITE_URL`, title template `%s · Puru Gupta`, OG/Twitter defaults (`:23-30`);
  - `<html suppressHydrationWarning>` because the inline **pre-paint script** `SETTINGS_BOOTSTRAP_SCRIPT` (`:46`) writes `data-*` attributes before hydration;
  - provider tree `ErrorBoundary("ROOT") → SystemProvider → AppShell → children` (`:49-55`), then `<Analytics />` (`:56`).
- `app/template.tsx` wraps every route in `<div className="page-enter">`, an opacity-only 200 ms fade that remounts per navigation (CSS at `globals.css:410-412`, `fill-mode: backwards` so it never leaves a transform behind; this is the H-10 fix).
- `components/AppShell.tsx` (client) is the real chrome: skip link, `BootScreen` (first visit only), `.app-root` (made `inert` while booting, `:154`), `HUD`, `Navigation`, `CommandPalette` (not in anomaly mode, `:157`), `.crt-lens-target > main#main.app-main` (`:159-160`), anomaly block (heading + three `.anomaly-exit` links/buttons + `AnomalyTerminal`, `:164-194`), a stable `.route-slot` wrapper (`:196`, `mx-auto max-w-6xl` in normal mode), `CrtOverlay`, `CrtLensFilter`, anomaly vignette/flash. `/admin*` short-circuits to a bare skip link + children (`:134-143`). It also sets `html[data-hydrated="true"]` once mounted (`:55`), which the e2e helper `gotoReady` waits for.

### 2.2 Routes

Rendering mode is inferred from the route segment config (no build was run for this audit).

| Route | File | Kind | Rendering | Data source |
|---|---|---|---|---|
| `/` | `app/page.tsx` | Server | Static + ISR `revalidate = 300` (`:8`) | `getSiteContent()`, `getProjects()` → `selectFeatured(…, 3)` |
| `/work` | `app/work/page.tsx` | Server | Static + ISR 300 (`:4`) | `getProjects()` |
| `/work/[slug]` | `app/work/[slug]/page.tsx` | Server | SSG via `generateStaticParams` (`:14-16`), `dynamicParams = true` (`:10`), ISR 300; unknown slug → `notFound()` → anomaly 404 | `getProjects()` / `getProjectBySlug()` |
| `/about` | `app/about/page.tsx` | Server | Static + ISR 300 | `getSiteContent()` |
| `/contact` | `app/contact/page.tsx` | Server page, client form | Static + ISR 300. `formAvailable` reads `process.env.CONTACT_EMAIL` **at prerender time** (`:14`) | `getSiteContent()`; POST `/api/contact` |
| `/lab` | `app/lab/page.tsx` | **Whole page `'use client'`** | Static shell, client-only content | `systemStore`, `SystemContext`; `BuiltWithLink` fetches `/api/projects` client-side |
| `/admin` | `app/admin/page.tsx` | Server | `dynamic = 'force-dynamic'`, nonce CSP | `verifySessionFromCookies()` → `AdminLogin` or `AdminDashboard` |
| 404 | `app/not-found.tsx` | Client, renders `null` | Sets `systemStore` to `ANOMALY`; AppShell renders the anomaly UI | none |
| Route error | `app/error.tsx` | Client | Renders `SystemFallback` with `error.message` | none |
| `/robots.txt` | `app/robots.ts` | Static | disallows `/admin`, `/api/` | `SITE_URL` |
| `/sitemap.xml` | `app/sitemap.ts` | ISR 3600 | `PRIMARY_NAV` + every project (`lastModified` from `updated`) | `getProjects()` |
| OG images | `app/opengraph-image.tsx`, `app/{work,about,contact,lab}/opengraph-image.tsx`, `app/work/[slug]/opengraph-image.tsx` | `next/og` `ImageResponse` | ISR 3600 | `renderOgImage` in `components/site/ogImage.tsx` |

Each section's `layout.tsx` (`app/{work,about,contact,lab}/layout.tsx`) only sets metadata: title, description, canonical, `openGraph` (the e2e test at `pages.spec.ts:142-152` checks these).

### 2.3 Content pipeline

```
Firestore (projects/*, siteConfig/*)   or   CONTENT_FIXTURE_DIR/{projects,site-config}.json
        └─ lib/server/contentSource.ts  loadProjectDocs() / loadSiteConfigDocs()
             └─ lib/server/publicDto.ts toPublicProjects() / toPublicSiteConfig()   (allow-list, visibility filter, sort)
                  └─ lib/content/model.ts mapProject() / mapSiteContent()           (page-ready view models)
                       └─ lib/server/content.ts getProjects() / getSiteContent()     (unstable_cache 60 s, tag "public-content", React cache)
```

- Fixtures are used only when `FIREBASE_SERVICE_ACCOUNT` and `FIRESTORE_EMULATOR_HOST` are unset and `VERCEL_ENV !== 'production'` (`contentSource.ts:16-21`). The fixture is two files: `projects.json` (array of project docs with `repoId`) and `site-config.json` (object keyed by section).
- Fallbacks (`FALLBACK_SITE_CONTENT`, empty project list) apply only when **no** content source is configured (`content.ts:33-38`). With a source configured, errors propagate, so a broken build keeps the previous deployment.
- Admin saves and syncs call `refreshPublicContent()` (`lib/server/revalidate.ts:11-18`): `revalidateTag('public-content')` + `revalidatePath('/', 'layout')`.
- `siteConfig/navigation`, `systemStats` and `labModules` are still loaded (`contentSource.ts:29-39`) but **nothing reads them**. Navigation is code-defined in `lib/navigation.ts:17-23`.

---

## 3. Component map

"Client" means the file starts with `'use client'`. Usage was checked with an import grep across `app/`, `components/`, `lib/`, `hooks/`, `context/`.

### 3.1 Shell and global (`components/`)

| Component | Kind | Purpose | Used by |
|---|---|---|---|
| `AppShell.tsx` | Client | Chrome, boot/anomaly modes, hydration marker | `app/layout.tsx` |
| `HUD.tsx` | Client | Fixed top `<header>` (banner): home link "PURU_GUPTA // AMBER_OS", decorative readouts, **Display** disclosure button with `DisplaySettings` panel (Esc/outside-click close) | AppShell |
| `Navigation.tsx` | Client | One `<nav aria-label="Main">`: bottom tab bar < md, left rail ≥ md (`w-48`), `[01] HOME` labels, `aria-current="page"`, hover/click sounds, "Ctrl+K · command" hint | AppShell |
| `CommandPalette.tsx` | Client | Native modal `<dialog aria-label="Command palette">`, combobox + listbox: pages, projects (fetched from `/api/projects` on first open), display toggles, `go <page>` | AppShell |
| `BootScreen.tsx` | Client | First-visit overlay `role="dialog" aria-label="AMBER_OS start-up"`, Skip button, boot log; ≈ 2.4 s | AppShell |
| `CrtOverlay.tsx` | **Server-compatible** (no directive) | `CrtOverlay` (5 static fixed layers) and `CrtLensFilter` (inline SVG `feTurbulence`/`feDisplacementMap` + RGB split) | AppShell, BootScreen |
| `DisplaySettings.tsx` | Client | Fieldset of 4 native checkboxes: CRT effects, Reduce motion, Lens distortion, Interface sounds | HUD, `/lab` |
| `ErrorBoundary.tsx` | Client | Class boundary + `SystemFallback` (red "RUNTIME FAILURE DETECTED" screen) | `app/layout.tsx`, `app/error.tsx` |
| `AnomalyTerminal.tsx` | Client | Red 404 terminal (`help/status/fix/home/go/play/leaderboard/clear`), hosts games | AppShell (anomaly) |
| `CommandTerminal.tsx` | Client | Lab terminal (`role="log"` output, input labelled "Terminal command" / "Player handle"), hosts games | `/lab` |
| `SystemLogs.tsx` | Client | Session event log from `systemStore.logs` (`aria-live="polite"`) | `/lab` |
| `SystemMetrics.tsx` | Client | "PERFORMANCE_METRICS": FPS, memory, uptime, performance mode selector | `/lab` |
| `SystemActions.tsx` | Client | `[ RESET_SYSTEM ]`, `[ RESTART_BOOT ]`, `[ WIPE_ALL_DATA ]` with inline `role="alertdialog"` confirm | `/lab` |
| `BuiltWithLink.tsx` | Client | "How AMBER_OS was built" link, only if slug `retro-portfolio`/`amber-os` has a published case study | `/lab` |

**Are the "system" readouts real?**

| Readout | Source | Real? |
|---|---|---|
| HUD `TIME` | `new Date().toLocaleTimeString` every 1 s (`HUD.tsx:34-42`) | Real (the visitor's clock) |
| HUD `SESSION` | `systemStore.getUptime()` = seconds since the JS module loaded (`useSystemStore.ts:44`, `:87-89`) | Real but trivial (page-session timer) |
| HUD `LOC: DELHI_IN` | Hardcoded string (`HUD.tsx:113`) | Static decoration, not a measurement |
| HUD anomaly `TRACE: ERR_xxxxxx` and critical message | `Math.random()` on entering anomaly mode (`HUD.tsx:49-50`) | **Random, fake** (decorative, `aria-hidden`) |
| Lab FPS | `requestAnimationFrame` frame count per second (`SystemMetrics.tsx:30-54`) | Real |
| Lab MEMORY | `navigator.deviceMemory` (`SystemMetrics.tsx:18-20`) | Real where supported (Chromium), else `N/A` |
| Lab UPTIME / MODE / RESOLVED | Session timer; `performanceMode` and `detectPerformance()` (`SystemContext.tsx:35-44`) | Real |
| Lab SYSTEM_LOGS | `logEvent()` calls (navigation, lab online, 404, terminal) | Real session events |
| "SAFE MODE" | `setSafeMode(true)` when FPS < 20 (`SystemMetrics.tsx:42-44`) | Set but **never read** anywhere: dead state |

So HUD, SystemMetrics and SystemLogs are **all used** and mostly honest; the only random values are the anomaly trace id and message.

### 3.2 Public site (`components/site/`)

| Component | Kind | Purpose | Used by |
|---|---|---|---|
| `ui.tsx` | Server | `PageHeader`, `Section` (a `<section aria-labelledby>` with `> TITLE` h2), `ButtonLink` (primary/secondary, external adds ↗ + sr-only "(opens in a new tab)"), `TextLink` (standalone `min-h-6` or `inline`), `Tag`, `ProjectCard` (one stretched link on the title) | all public pages |
| `ContactForm.tsx` | Client | Labelled fields Name / Email / Subject (optional) / Message, honeypot "Website", inline errors, `role="status"` live region, submit disabled until hydrated | `/contact` |
| `CopyButton.tsx` | Client | Clipboard copy with `role="status"` feedback | `/contact` |
| `PersonJsonLd.tsx` | Server | Inline `application/ld+json` Person (name, URL, sameAs) | `/` |
| `ogImage.tsx` | Server | Shared `ImageResponse` card (hex colours inline, generic `monospace` font) | all OG routes |

### 3.3 Games (`components/games/`)

`SnakeGame`, `PongGame`, `RunnerGame` (canvas, keyboard, shared 60 Hz `hooks/useFixedStepLoop.ts`), `MemoryGame` (DOM, pointer, 64 PNGs via raw `<img>`). All client, all imported by both `CommandTerminal` and `AnomalyTerminal`. Each has an `isRed` variant for anomaly mode and an `h2` with the game name (`SNAKE`, `PONG`, `RUNNER`, `MEMORY`). Audio via `lib/gameAudio.ts`; scores via `lib/leaderboard.ts` → `/api/leaderboard`.

### 3.4 Admin (`components/admin/`)

`AdminLogin`, `AdminDashboard` (tabs Overview / Projects & case studies / Site content / Security), `ProjectEditor` (639 lines), `SiteConfigEditor` (518 lines, the only consumer of `lib/useSiteConfig.ts`). All client, all used by `app/admin/page.tsx`. Outside the CRT shell; out of scope for the public redesign.

### 3.5 Dead or unused code and assets

| Item | Evidence | Note |
|---|---|---|
| `lib/errorGenerator.ts` | No importer anywhere | Random "NODE_NOT_FOUND / KERNEL_PANIC" generator; dead |
| `lib/404-SYSTEM-README.md` | Not referenced | Stale feature description |
| `systemStore.safeMode` / `setSafeMode` | Written by `SystemMetrics.tsx:42-44`, never read | Dead state |
| `systemStore.fps` | Written by SystemMetrics and read back only by itself | Could be local state |
| `systemStore.currentGame` | Set by `AnomalyTerminal.tsx:122`, never read (terminals use local state) | Dead state |
| `siteConfig/navigation`, `systemStats`, `labModules` reads | `contentSource.ts:29-39`, ignored by `mapSiteContent` | Wasted reads |
| `identity.pageContent`, `profileStatus`, `systemStatus`, `systemTagline`, `profileSystemId`; `uplink.statusMsgs`, `uplink.errors` | Present in real data, not mapped by `lib/content/model.ts` | Content without a renderer |
| Project `tags`, `topics`, `language`, `stars`, `forks`, `repoId` | Allow-listed in `publicDto.ts:15-38` but not mapped into `ProjectView` | Available for the redesign without a DTO change |
| `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | No reference in `app/`, `components/`, `lib/` | create-next-app leftovers |
| `@keyframes scan` (`globals.css:443-446`) | No `animation: scan` anywhere | Dead CSS |
| CSS hook classes `hud-bar`, `hud-brand`, `hud-button`, `nav-shell`, `nav-link`, `nav-label`, `boot-screen`, `command-palette`, `route-slot` | Present in TSX, **no rule** in `globals.css` | Harmless; useful as redesign hooks |
| `dev.js`, `Data_Backup/` (design brief, 4 mocks, duplicate icon set), `docs.zip`, `firestore-debug.log`, `tsconfig.tsbuildinfo` | Not used by the app | Repo clutter; `dev.js` also costs 3 lint problems |

The components that M-02 called dead (`ASCIIEngine`, `EasterEggEngine`, `LabModules`, `useGameSession`) are gone, and a unit test keeps them gone (`foundation.test.ts:79-82`).

---

## 4. Styling

### 4.1 Tailwind v4 setup

- CSS-first: `app/globals.css:1` `@import "tailwindcss"`, explicit `@source` for `app/**` and `components/**` (`:9-10`).
- `@theme inline` defines **only fonts** (`:15-18`): `--font-space` (Space Grotesk → system sans) and `--font-mono` (JetBrains Mono → system mono). `inline` is needed because the next/font variables live on `<html>`, not `:root`.
- `@theme` defines **five colours and one animation** (`:20-28`): `--color-background #0D0D0D`, `--color-black #000000`, `--color-primary #FFB000`, `--color-glow #FFD580`, `--color-surface #131313`, `--animate-blink`.
- Breakpoints, spacing, radius, type scale and shadows are Tailwind defaults. There are **no** semantic text tokens (muted/secondary), no surface tiers, no spacing or type tokens.

### 4.2 Plain custom properties

| Group | Tokens | Location |
|---|---|---|
| Motion | `--motion-instant 100ms`, `-fast 150`, `-menu 180`, `-dialog 220`, `-page 200`, `-glitch 250`, `-boot-max 2500`; eases `-ease-out/-in/-standard/-steps` | `globals.css:32-43` |
| Shell metrics | `--hud-height 3rem`, `--tabbar-height 3.5rem`, `--rail-width 12rem` | `:45-48` |
| Legacy duplicates | `--background`, `--black`, `--primary`, `--glow` (**#FFB000, conflicts with `--color-glow` #FFD580**), `--surface`, `--glow-strength 3px`, `--scanline-opacity 0.12`, `--crt-scanline-color` | `:53-62` |
| Anomaly | `--anomaly-primary #ef4444`, `--anomaly-glow #f87171`, `--anomaly-crt-scanline` | `:64-66` |

Components mostly bypass the anomaly tokens and use Tailwind `red-300/400/500` directly (AnomalyTerminal has 14 such classes; games, ErrorBoundary, SystemActions, AppShell also). Off-palette `text-yellow-400` remains in `SystemMetrics.tsx:77`. Raw hex appears in the games (canvas drawing) and `ogImage.tsx`.

### 4.3 Global rules that change how utilities behave (important for a redesign)

- **Opacity and alpha remaps with `!important`** (`globals.css:164-180`): `.opacity-10` → 0.3, `.opacity-20` → 0.4, `.opacity-30` → 0.66 … `.opacity-80` → 0.88, and `.text-primary/10` … `/80` → 66–88 % `color-mix`. A class like `text-primary/40` therefore renders at 70 %, not 40 %. This was a contrast stop-gap ("Phase 3 replaces these with semantic text tokens"), and it was never replaced.
- **Square corners everywhere:** `[class*="rounded"]:not(.rounded-full)` and all form controls get `border-radius: 0` (`:102-108`).
- **Global interaction motion:** every button/link/input transitions colour, opacity and transform (`:121-135`); `button:hover` / `a[href]:hover` lift `translateY(-1px)` on hover-capable devices (`:138-143`); `:active` scales to 0.98 and dims (`:145-149`).
- **One focus ring:** `:focus-visible { outline: 2px solid var(--color-glow) !important; outline-offset: 2px !important }` (`:186-189`), red-tinted in anomaly mode; `#main` has no ring (`:215-218`).
- `cursor: pointer` on all interactive elements (`:110-119`); amber `::selection`; placeholders at 62 % (`:156-159`).

### 4.4 Shell layout CSS

`.app-main` pads for the fixed bars: mobile `calc(--hud-height + 2rem) 1rem calc(--tabbar-height + 2.5rem + safe-area)`, ≥ 768 px `… 2.5rem 4rem calc(--rail-width + 2.5rem)` (`:249-259`). `html` sets `scroll-padding-top/bottom` for the fixed HUD and tab bar (`:82-90`). The document scrolls (no inner scroll container). Note: `--rail-width` is 12rem and the nav uses `md:w-48` (also 12rem), but they are two separate sources of truth.

### 4.5 CRT, glitch and effect CSS that exists

| Effect | CSS | Animated? |
|---|---|---|
| CRT layers (`.crt-overlay`, z 90, fixed, `pointer-events:none`): phosphor inset shadow, curvature radial, scanlines (4 px horizontal + 3 px vertical repeating gradients at `--scanline-opacity`), vignette, glass reflection | `:279-313` | No (static) |
| Lens distortion (`filter: url(#crt-lens)` on `.crt-lens-target`) | `:352-356` | No; only `[data-effects=on][data-lens=on]` and ≥ 768 px |
| Glow utilities `.phosphor-glow`, `.text-glow`, `.anomaly-glow`, `.chromatic` (RGB-split text-shadow) | `:487-510` | No |
| Anomaly vignette (z 95) and one 300 ms entry flash (z 9999) | `:371-393` | Flash once |
| Boot exit "CRT power-off" `scaleY` collapse | `:416-425` | Once, 400 ms |
| `red-glitch` skew/translate jitter (`.animate-red-glitch`) | `:431-441` | Once, 250 ms |
| Caret blink (`.boot-cursor`, `.cursor-block::after`, `animate-blink`) | `:396-399`, `:427-429`, `:526-531` | **Infinite** (stopped by reduced motion) |
| `animate-in` helpers: `fade-in`, `slide-in-from-bottom-4`, `slide-in-from-left-2`, `slide-in-from-right`, `zoom-in-95`; `.anim-duration-300`, `.anim-duration-500` (**which is actually 400 ms**, `:463`) | `:450-483` | Once, `fill-mode: backwards` |

The old always-on hero flicker, the invisible flicker layer and the full-screen red flash are gone (see `modernisation/animation-inventory.md`).

Effects off and small screens: `[data-effects='off']` hides the overlay, flash and vignette and strips glow/chromatic text-shadow (`:320-335`); `@media (max-width: 639px)` hides the CRT overlay and glow regardless of setting (`:359-368`); `[data-performance='low']` sets `--glow-strength: 0` and scanlines to 0.06 (`:73-75`, `:315-317`).

### 4.6 The `data-*` attributes on `<html>`

| Attribute | Values | Set by | Consumed by |
|---|---|---|---|
| `data-effects` | `on` / `off` | Pre-paint script, then `applySettingsToDocument` (`lib/settings.ts:71-75`) | CRT/glow CSS (§4.5), lens |
| `data-motion` | `full` / `reduced` | Same | `[data-motion='reduced'] *` collapses animations and transitions to 0.01 ms (`globals.css:238-246`); `AppShell` skips the recovery boot |
| `data-lens` | `on` / `off` | Same | `[data-effects='on'][data-lens='on'] .crt-lens-target` (`globals.css:353`) |
| `data-boot` | `pending` (or absent) | Pre-paint script, only on a first visit to `/` with no reduced motion (`lib/settings.ts:96-98`); removed in `handleBootComplete` | `html[data-boot='pending'] .app-root { visibility: hidden }` + a 4 s CSS fail-safe reveal (`globals.css:341-348`) |
| `data-performance` | `high` / `low` | `SystemContext` effect (`SystemContext.tsx:87-89`): auto = low when `deviceMemory < 4`, width ≤ 1023 px or coarse pointer | glow strength, scanline opacity |
| `data-theme` | `anomaly` (or absent) | `AppShell` while in ANOMALY mode | scanline colour, focus ring colour |
| `data-hydrated` | `true` | `AppShell` mount effect (`AppShell.tsx:55`) | e2e `gotoReady` only |

The OS `prefers-reduced-motion: reduce` always applies through its own media block (`globals.css:226-236`), independent of the site setting. The pre-paint script is an inline string; its SHA-256 is computed at module load for the admin CSP (`lib/server/adminCsp.ts:14`), so editing it is safe for `/admin` as long as it stays one static string.

### 4.7 Shared visual patterns as implemented

- Headings: page h1 `font-space text-4xl md:text-6xl font-bold tracking-[-0.03em] text-glow` (`ui.tsx:19`); home h1 `text-5xl md:text-7xl` (`app/page.tsx:26`); section h2 is **mono, 14 px, bold, uppercase, `tracking-[0.25em]`** with a `> ` prefix (`ui.tsx:39-42`).
- Labels and metadata: `font-mono text-sm uppercase tracking-[0.2em…0.3em] text-primary/85` repeated inline on every page (28 tracking utilities across the public pages and `components/site`).
- Panels: `border border-primary/25…/30` + optional `bg-surface/40`; no tonal surface tiers.
- `/lab` does **not** use `PageHeader`: its h1 is uppercase `> LAB` with `tracking-[-0.04em]` (`app/lab/page.tsx:20`), and its sub-components use `text-xs`, `opacity-80` and `[ BRACKET_CASE ]` labels: the older visual language.

---

## 5. Fonts, images and assets

- **Fonts:** `next/font/google`, self-hosted at build, so CSP `font-src 'self'` holds. Space Grotesk 400/700 (`font-space`, display/headings) and JetBrains Mono 400/700 (`font-mono`, body default via `body { font-family }` at `globals.css:93`). No other weights are used (no `font-semibold`/`font-medium` in `app/` or `components/`). OG images use the generic `monospace` family, not the brand fonts (`ogImage.tsx:20`).
- **`next/image`:** used **once**, for the home portrait (`app/page.tsx:56-63`: `fill`, `priority`, explicit `sizes`). It is the likely LCP element on `/`. `next.config.ts` has no `images` config, so only same-origin images are allowed by default.
- **Raw `<img>`:** `MemoryGame.tsx:244`, `:303` (two `@next/next/no-img-element` warnings).
- **`public/`:** `profile/puru.jpeg` (portrait), `resume.pdf` (linked as `/resume.pdf`), `game-assets/memory/*.png` (64 Streamline Pixel 32×32 icons), five unused default SVGs. App icons: `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`.
- No icon library; glyphs (`>`, `→`, `↗`, `▸`, `[ ]`) are used as icons, always `aria-hidden` where decorative.

---

## 6. State and persistence

| Store | File | Holds | Persistence |
|---|---|---|---|
| `SystemContext` | `context/SystemContext.tsx` | `settings` (effects, motion, lens, audio), `reducedMotion` (setting OR OS, `:102`), `performanceMode` + `actualPerformance`, `isBooting`, `resetSystem` | Settings in localStorage via `lib/settings.ts`; everything else memory |
| `systemStore` | `store/useSystemStore.ts` | Hand-rolled pub/sub: `logs` (≤ 50), `fps`, `safeMode`, `systemMode` (`NORMAL`/`ANOMALY`/`BOOT`), `anomalyRoute`, `currentGame`, `playerName` | Memory only |
| Component state | terminals, palette, HUD, forms | Local | none |

Settings flow: the server and first client render use `DEFAULT_SETTINGS`; the pre-paint script has already applied stored values to `<html>`; `SystemProvider` loads them after mount (`:59-76`) and from then on writes and re-applies on every change (`:78-83`). Storage access is wrapped in `try/catch` throughout.

**localStorage keys:**

| Key | Written by | Read by |
|---|---|---|
| `amber_os_v2_settings` | `writeSettings()` (`lib/settings.ts:62-68`) | `readSettings()`, pre-paint script |
| `amber_os_v1_settings` | nothing (legacy) | `readSettings()` one-time carry-over of the audio flag (`:50-55`) |
| `amber_os_visited` | `AppShell` `markVisited()` on every mount | Pre-paint script (boot gate); e2e `asReturningVisitor` |

`[ WIPE_ALL_DATA ]` calls `localStorage.clear()` and `sessionStorage.clear()` and reloads (`SystemActions.tsx:29-37`). The player handle is held only in `systemStore.playerName`; it is not persisted.

---

## 7. Content model and the real data

### 7.1 View models (`lib/content/model.ts`)

`SiteContent` (`:35-49`): `name` (from `identity.systemName` with `_` → space), `handle`, `role` (`identity.profileRole`), `tagline` (`identity.profileTagline`), `skills: {group, items}[]` (keys `frontend, backend, data, tools`, then any other key), `experience: {period, role, organisation}[]`, `education: {qualification, institution, period}[]`, `achievements: string[]`, `links: {github, linkedin, email, resume}` (parsed from `uplink.commands[]` by `cmd`), `isFallback`.

Field mapping to watch: experience `organisation` is read from the stored `description` field (`:117`), and the period is a free-text `year` string. `displayText()` only replaces underscores (`lib/text.ts:8-11`) and keeps the owner's capitalisation.

`ProjectView` (`:63-77`), built by `mapProject` (`:173-199`):

| ProjectView field | Source field(s) | Rule |
|---|---|---|
| `slug` | `slugify(name)` (the GitHub repo name, not `displayName`), else `repoId` | De-duplicated in `lib/server/content.ts:49-51` |
| `name` | `displayName` → `name` | |
| `summary` | `customDesc` → `description` | |
| `category` | `category` via `displayText` | Free text; no enum is enforced |
| `stackGroups`, `stack` | `techStack.{frontend, backend, database, other}` | `database` is shown as "Data" |
| `features` | `features[]` | |
| `flow` | `systemFlow` split on `→`, `->`, `=>` | Rendered as "Architecture" when ≥ 2 steps |
| `repoUrl` | `repoUrl` → `url` (html_url) | DTO includes them only when `showRepoLink === true` |
| `liveUrl` | `websiteUrl` | DTO includes it only when `showWebsiteLink === true` |
| `featured` | `isFeatured === true` | |
| `updated` | `lastUpdated.slice(0, 10)` | |
| `caseStudy` | `caseStudy` only if `status === 'published'` | `problem, role, timeframe, team, approach, decisions[], results[], limitations` |

**Not mapped, but already public in the DTO:** `repoId`, `id`, `tags`, `topics`, `language`, `stars`, `forks`, `status`, `longDescription`, `sortOrder` (`publicDto.ts:15-38`). **Never public:** `createdAt`, `isHidden`, `isVisible`, `priorityScore`, `syncStatus`, `lastSyncedAt`, `syncScope*`, `modifiedBy`, `lastModifiedAt` (`publicDto.ts:44-55`). Visibility: `isHidden !== true && isVisible !== false && syncScope !== 'out'` (`:66-68`); order: `sortOrder` asc, then `priorityScore` desc (`:101-106`).

`selectFeatured()` puts featured projects first and fills up to 3 with the rest (`:202-204`).

### 7.2 Real public data (`<work>/retro-portfolio-compare/content/`)

A local copy of the production content (2 files, read for this audit; not committed and not to be committed).

**Projects:** 5 documents, **4 public** after the DTO filter (one hackathon repo has `isHidden: true` and no curation at all). Public order as served: PrepWise, Retro-Portfolio (`sortOrder 0`), Cybertwin, Social-Lens (`sortOrder 1`); `priorityScore` is 0 for all.

| Project (slug) | category | tags | techStack (fe/be/db/other) | features | systemFlow steps | lastUpdated | createdAt | isFeatured | Live link public | Repo link public | caseStudy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `prepwise` | AI | 9 | 4/2/1/4 | 11 | 7 | 2026-04-24 | yes (Firestore timestamp) | **true** | **yes** (external https) | yes (`url`) | none |
| `retro-portfolio` | OTHER | 7 | 4/0/1/3 | 8 | 5 | 2026-04-24 | yes (same day as PrepWise) | false | **yes** (this site) | yes (`url`) | none |
| `cybertwin` | FULLSTACK | 8 | 10/4/2/4 | 7 | 8 | 2026-03-27 | absent | false | no `websiteUrl` | **no** (`showRepoLink: false`) | none |
| `social-lens` | DATA | 12 | 6/6/3/5 | 21 | 9 | 2026-04-08 | absent | false | no (`showWebsiteLink: true` but **no `websiteUrl`**) | yes (`url`) | none |

Other facts: every public project has `displayName` and `customDesc` (summary length 234–472 characters); `description` (GitHub) is missing on two; `repoUrl` (manual override) is empty on all, so repo links come from the GitHub `url`; `topics` is empty on all four public projects (only the hidden repo has topics); `language` is set on all four (Python, HTML, JavaScript, TypeScript); `stars` 0–2; `isArchived`, `watchers`, `languages` exist on some docs but are not in the DTO. All 47 public feature strings are written in UPPER_SNAKE_CASE.

**What the data supports:**

| Redesign idea | Supported? | Detail |
|---|---|---|
| Category filters ALL / AI / OTHER / FULLSTACK / DATA | **Technically yes, weak in practice** | All four values exist on public projects, but **exactly one project each**, so every filter except ALL shows a single card. `OTHER` is the portfolio itself. The value is free text (no enum; the `manualFields.ts:17` comment also lists `SYSTEM`); a filter UI should derive its options from the data, not hardcode them |
| Timeline view | **Not reliably** | The only public date is `lastUpdated` = max(push time, latest commit) written by every sync (`lib/sync/transform.ts:28-48`). It is last activity, not when the work happened, and it moves on each push. All four fall within 2026-03-27…2026-04-24. `createdAt` is on two docs only, records Firestore document creation (both the same day), and is explicitly forbidden from public output. No repo creation date is synced. `caseStudy.timeframe` would be the right field, but no case study exists. A timeline needs a new owner-entered date field (manual field + writeGuard + DTO + admin editor) |
| Featured flag | **Yes** | One project (`prepwise`) is featured; home fills the other two slots by order |
| Live / demo badges | **Yes, for 2 of 4** | `prepwise` (external) and `retro-portfolio` (self-link). `social-lens` has the toggle on but no URL, so it correctly shows no badge |
| Source-code badges | **Yes, for 3 of 4** | `cybertwin` has repo links switched off by the owner |
| Repository IDs | **Available, unused** | `repoId` (and `id`, the GitHub numeric id) are in `/api/projects` output but not in `ProjectView`; slugs come from the repo name |
| Tags / topics chips | **Tags yes, topics no** | 7–12 lowercase-hyphenated tags per project, public but unmapped; topics empty |
| Case-study sections (Problem, Approach, Decisions, Results, Limitations, Role/Timeframe/Team) | **No content yet** | No project has a `caseStudy` object, so `/work/[slug]` renders summary, links, features, architecture and technology only; the summary aside shows Category, Stack and Last updated. `BuiltWithLink` stays hidden |
| Architecture diagram | **Yes** | 5–9 step flows on every public project (long step labels, e.g. "UI (React Components + TailwindCSS)"), so a diagram must wrap |

**Site config** (9 sections present):

| Section | Populated fields (counts only) | Used by the site? |
|---|---|---|
| `identity` | `systemName` (UPPER_SNAKE handle), `profileRole` (40 chars, uppercase), `profileTagline` (57 chars, uppercase), plus `profileStatus`, `systemStatus`, `systemTagline`, `profileSystemId`, `pageContent` (title + description for home/profile/archive/uplink/system/admin) | Only `systemName`, `profileRole`, `profileTagline` |
| `skills` | 4 groups: frontend 5, backend 4, data 5, tools 4 (18 items; 2 of them uppercase) | Yes |
| `experience` | **1 entry** (`year`, `role`, `description`); a 3-month period string | Yes; home shows up to 2 |
| `education` | 3 entries (`degree`, `institution`, `year`), all uppercase | Yes |
| `achievements` | 4 items (all uppercase), rendered as "Leadership and activities" | Yes |
| `uplink` | `commands` ×4: GITHUB, LINKEDIN, EMAIL, RESUME (`/resume.pdf`, which exists in `public/`); `statusMsgs` ×5, `errors` ×3 | Only `commands` |
| `navigation` (5 items), `systemStats` (5 stats), `labModules` (3 modules) | populated | **Not used** (still read) |

Consequences for the redesign: almost all owner text is stored UPPERCASE (name, role, tagline, education, achievements, features), so the current "uppercase everywhere" look comes from the **data** as much as from CSS. The site deliberately does not change wording or case (`lib/text.ts:1-5`, AGENTS rule 2). Sentence-case display would need either CSS `text-transform` on owner text (lossy for acronyms such as "AI/ML") or owner-edited content. The experience section has a single entry, so experience-heavy layouts (timelines, multi-role cards) will look sparse.

---

## 8. APIs, integrations, admin

| Route | Methods | Auth | Notes |
|---|---|---|---|
| `/api/projects` | GET | public | `force-dynamic`, **uncached**: every call reads all project docs from Firestore. Called client-side by `CommandPalette` (first open) and `BuiltWithLink` (every `/lab` mount) |
| `/api/site-config` | GET | public | `force-dynamic`, uncached; no public page uses it any more (the admin editor does, via `useSiteConfig`) |
| `/api/contact` | POST | public | zod, honeypot + min fill time, shared Firestore rate limit, Resend; 400/429/502/503 |
| `/api/leaderboard` | GET, POST | public | Top 10 per game; 10 submissions / 10 min / IP; per-game ceilings (`route.ts:15`); trims to 10 |
| `/api/sync` | GET, POST | `Bearer CRON_SECRET` | GitHub → Firestore (`lib/sync/*`), owner's public repos only |
| `/api/admin/*` | login, logout, mfa, overview, projects, project/update, sessions, site-config, sync | server session + CSRF (`requireAdmin`) | Phase 5 |

Integrations: Firestore through `utils/firestore.ts` `getDb()` (lazy; emulator support), Octokit through `utils/github.ts` `getOctokit()` (lazy), Resend (lazy client in `app/api/contact/route.ts:12-15`), Vercel Analytics `<Analytics/>` (same-origin `/_vercel/insights`). Admin: server-checked `/admin` with tabs, TOTP, audit log and nonce CSP; it renders outside the CRT shell, so the public redesign does not touch it (it does share `globals.css`, so global rules such as §4.3 also apply there).

---

## 9. Test coverage and what a redesign will break

### 9.1 Coverage by feature

| Feature | Unit | Public e2e | Axe |
|---|---|---|---|
| Landmarks, single h1, skip link (all 5 routes) | | `shell.spec.ts:9-54` | |
| Legacy redirects, nav `aria-current` | `shell.test.ts:70-80` | `shell.spec.ts:20-41` | |
| Home identity, CTAs, Selected work | `content.test.ts` | `pages.spec.ts:31-41` | yes, effects on/off |
| Work → case study, breadcrumb, architecture, external link | `content.test.ts` | `pages.spec.ts:43-54`, `:154-161` | `/work` only (no axe on `/work/[slug]`) |
| About sections + résumé | | `pages.spec.ts:77-83` | yes |
| Contact form validation, success, failure, API matrix | `content.test.ts` | `pages.spec.ts:85-140` | yes |
| SEO: SSR content, canonical, OG, robots, sitemap | | `pages.spec.ts:22-29`, `:142-170` | |
| Reflow at 320 px | | `pages.spec.ts:172-180` | |
| Display settings, pre-paint persistence, reduced motion (OS and site) | `shell.test.ts:10-68` | `shell.spec.ts:64-99` | |
| 404 anomaly mode, exits, Back | | `pages.spec.ts:56-75`, `shell.spec.ts:101-110` | yes |
| Command palette | | `shell.spec.ts:129-185` | |
| Lab terminal, game, wipe confirm | `phase6.test.ts`, `gameInput.test.ts` | `shell.spec.ts:166-196` | `a11y.spec.ts:290-318` |
| First-visit boot | `shell.test.ts:60-68`, `:83-90` | `shell.spec.ts:199-241` | |
| Public API DTO, security headers | `security.test.ts` | `shell.spec.ts:112-127` | |

Not covered: visual regression (no screenshot tests), the case-study page without a case study (the real-data shape), the HUD Display panel's focus handling beyond Escape, tablet widths (only 1440 and 390 run), and touch behaviour.

### 9.2 Selectors and names the e2e tests depend on

The redesign must keep these, or update the specs in the same change.

**Shell, all routes**
- `getByRole('banner')` (the HUD `<header>`), `getByRole('navigation', { name: 'Main' })`, `locator('main#main')` (id **and** focusable `tabIndex=-1`), exactly **one** `h1` per page.
- `getByRole('link', { name: 'Skip to content' })` (also matched by `/skip to content/i`) as the **first Tab stop** on every route, moving focus to `main#main`.
- Nav links whose names match `/HOME/`, `/WORK/` (regex, so a `[02] WORK` prefix still passes) with `aria-current="page"` on the current section, including `/work/<slug>`.
- `getByRole('button', { name: 'Display' })` (HUD), which opens a panel with `getByLabel('CRT effects')`; Escape returns focus to the button.
- `getByLabel('Reduce motion').first()` on `/lab`.
- `html` attributes: `data-effects` (`on`/`off`, set before DOMContentLoaded), `data-motion="reduced"`, `data-theme="anomaly"` (absent after leaving), `data-hydrated="true"`.
- `.app-root` (class name): `visibility: hidden` at DOMContentLoaded during a pending boot.
- Infinite-animation check: no `iterations === Infinity` animation may be running under reduced motion on any route (`helpers.ts:17-27`).
- localStorage keys `amber_os_visited` and `amber_os_v2_settings` (written by the tests).
- Reflow: no horizontal scroll at 320 px.

**Home (`/`)**
- `heading level 1` named with the site name (fixture `SAMPLE PERSON`); the role as exact text `SAMPLE ROLE`.
- `link 'View work'` → `/work`, `link 'Contact me'` → `/contact` (exact names).
- `region 'Selected work'` (a `<section aria-labelledby>` whose heading text is exactly "Selected work") containing `heading level 3` cards, first = the first featured project.
- Server HTML must contain the name and project names (SSR, no client-only rendering).

**Work and case study**
- Card link named exactly the project name (`link 'Sample Project B'`), navigating to `/work/<slug>`.
- `heading level 1` = project name on the case study; `navigation 'Breadcrumb'` with `link 'Work'` → `/work`.
- `link /Source code/` with `target="_blank"`.
- `region 'Architecture'` containing exactly one `listitem` per flow step (3 in the fixture). Today each arrow sits `aria-hidden` inside its step's `<li>`; separators must not become extra `listitem`s.
- `region 'Problem'`, `complementary 'Project summary'` (the `<aside aria-label>`).
- `<meta property="og:title" content="<project name>">`.

**About**
- `region` named `Experience`, `Skills`, `Education`, `Leadership and activities`.
- `link /Download résumé/` → `/resume.pdf`.

**Contact**
- `link 'sample@example.com'` with a `mailto:` href.
- `button 'Send message'`; `getByLabel('Name' | 'Email' | 'Message', { exact: true })` (so label text must stay exactly these words; "Subject (optional)" and the honeypot "Website" must not collide); `aria-invalid="true"` and focus on the first invalid field; error text `Enter your name.`.
- `role="status"` with `Please fix the highlighted fields.`, `Message sent`, and a failure text containing `could not be sent` plus the fallback email.

**404 / anomaly**
- `heading 'SYSTEM ANOMALY DETECTED'`, HTTP 404, `link '[ RETURN HOME ]'` (exact, brackets included), the Main nav still visible.

**Command palette**
- Ctrl+K opens `dialog 'Command palette'`; `combobox` focused; `option` elements with `aria-selected` and ids matching `aria-activedescendant`; option `/Go to \/work/` for "go work"; Enter navigates; Escape closes and restores focus.

**Lab**
- `getByLabel('Terminal command')`, `getByLabel('Player handle')`, `heading 'SNAKE'`, `button '[ ESC / EXIT ]'` (≥ 24×24 px), `button '[ WIPE_ALL_DATA ]'`, `alertdialog` with focused `button 'Cancel'`, focus returning to the wipe button.

**Boot**
- `dialog 'AMBER_OS start-up'`, `button /Skip/` focused on open; hidden within 4 s; never on deep links or with reduced motion; focus lands on `main#main` after skipping.

**Fixture coupling:** `e2e/fixtures/*.json` defines `sample-project-1` (AI, featured, published case study), `-2` (DATA, draft case study), `-3` (FULLSTACK), `-4` (OTHER, hidden). New UI that depends on fields the fixtures don't have (dates, tags) needs fixture updates; fixtures must stay synthetic.

**Admin e2e** (out of redesign scope, listed for completeness): labels `Username`, `Password`, `6-digit code`, `/Current password/`; buttons `Sign in`, `Sign out`, `Sign out everywhere`, `Set up an authenticator app`, `Confirm and turn on`, `Turn off two-factor sign-in`; headings `Admin sign-in`, `Dashboard`; tabs incl. `Security`; text `Published projects`.

---

## 10. Technical debt that affects the redesign

### 10.1 Lint inventory (42 errors / 16 warnings, exactly at the ceiling)

By rule: `no-explicit-any` 28, `no-unused-vars` 11, `set-state-in-effect` 5, `no-require-imports` 4, `react-hooks/purity` 2, `exhaustive-deps` 2, `no-img-element` 2, `react-hooks/refs` 1, `react-hooks/immutability` 1, `jsx-no-comment-textnodes` 1, `no-location-assign-relative-destination` 1.

| Area | Files (line:rule) | Redesign relevance |
|---|---|---|
| Server / sync / safety (≈ 27) | `lib/safety/writeGuard.ts` (14 × any + 1 unused), `lib/safety/logger.ts` (5 × any), `lib/sync/transformActivity.ts` (4 × any), `lib/sync/store.ts:83`, `lib/safety/errorHandler.ts:19`, `lib/command/engine.ts:50`, `lib/command/types.ts:14`, `lib/command/registry.ts:1` (unused) | None |
| Tooling (6) | `dev.js` (3), `postcss.config.js` (3), `scripts/generate_admin_hash.js` (1) | None (deleting `dev.js` lowers the count) |
| Admin (4) | `ProjectEditor.tsx:262` set-state-in-effect, `:362` comment text node; `SiteConfigEditor.tsx:123`; `app/api/admin/site-config/route.ts:55`; `lib/useSiteConfig.ts:131` | Low |
| **Public UI** (≈ 18) | `CommandPalette.tsx:133` refs, `:138` set-state-in-effect; `CommandTerminal.tsx:5` unused; `ErrorBoundary.tsx:5` unused, `:78` location assign; `hooks/useBootSequence.ts:62` immutability; `MemoryGame.tsx` 90 unused, 108/213 purity, 127/143 set-state-in-effect, 200 exhaustive-deps, 244/303 `<img>`; `PongGame.tsx:129` exhaustive-deps; `lib/gameAudio.ts` 34/57/79 unused | Touching these files forces fixing or preserving their problems; the ratchet fails on any new one |

`app/` pages and `components/site/` have **zero** lint problems, so the public pages can be rebuilt without fighting the ratchet. Lower the ceiling whenever a fix lands (AGENTS checks).

### 10.2 Styling debt

1. **Utility semantics are overridden** (§4.3): `opacity-*` and `text-primary/NN` don't render the value they name, with `!important`. A redesign should introduce semantic text tokens (e.g. primary / secondary / muted at verified contrast), migrate usages, then delete `globals.css:164-180`. Leaving them in place makes Tailwind classes misleading for any new component.
2. **Token gaps and duplicates:** only five colour tokens; `--glow` (#FFB000) vs `--color-glow` (#FFD580); `--primary` etc. duplicated outside `@theme`; anomaly tokens defined but components use raw `red-*`; `--rail-width` vs `md:w-48`; no type, spacing, surface-tier or radius tokens (radius is forced to 0 by a selector hack).
3. **Repeated class strings instead of primitives:** the label style (`font-mono text-sm uppercase tracking-[0.2em…0.3em] text-primary/85`) is inlined across `app/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `app/work/[slug]/page.tsx`; the experience list markup is duplicated between `app/page.tsx:91-101` and `app/about/page.tsx:33-43`; skills render as text on home (`:108-115`) and as chips on about (`:49-64`); `SummaryRow`/`Prose` live inside the case-study page instead of `ui.tsx`.
4. **Two visual languages:** public pages use `components/site/ui.tsx` (14–18 px, `> Title` in title case); the Lab, terminals, games, `SystemFallback` and anomaly UI use the older `[ BRACKET_CASE ]`, `text-xs`, `opacity-80`, `tracking-[0.3em]` style with raw reds. `/lab` has its own header markup.
5. **Uppercase overuse:** `uppercase` + wide tracking on all section headings, labels, buttons (`BUTTON_BASE`, `ui.tsx:50-51`), text links (`ui.tsx:104`), nav, HUD; plus owner data stored in uppercase (§7.2). Long uppercase mono runs at wide tracking (features, role, tagline) are the main readability cost today.
6. **Global interaction side-effects:** the hover lift and active scale apply to **every** link and button, including inline text links and nav items (`globals.css:138-149`). A redesign that wants different motion per component must scope or remove these rules.
7. **CSS dead weight:** `@keyframes scan`, `.anim-duration-500` (= 400 ms), `.scrollbar-red`/`.scrollbar-hide` only for the terminals, `.chromatic` used once.
8. **Hardcoded inline styles:** `CommandTerminal.tsx:212`, `:224` (`minHeight` 380/340), `MemoryGame.tsx:248`, `:307`, `SnakeGame.tsx:203`. Allowed by the CSP, but outside the token system.

### 10.3 Component and data debt

- `/lab` is a full client page; `SystemMetrics`/`SystemLogs`/`SystemActions` keep the old style; dead `safeMode`/`currentGame` store state; `lib/errorGenerator.ts` and the default SVGs are dead.
- `/api/projects` is uncached and fetched client-side twice in normal use (palette, Lab). If a redesign adds client-side project features (filters, search), prefer passing server data down over more client fetches.
- `mapProject` ignores `tags`, `language` and `repoId`; adding them to `ProjectView` is a model change with unit tests (`tests/content.test.ts:71-95`), not a DTO change.
- The HUD brand text "PURU_GUPTA" and "LOC: DELHI_IN" are hardcoded (`HUD.tsx:98`, `:113`), as are `SITE_NAME`, `SITE_DESCRIPTION` and section descriptions in `app/*/layout.tsx`; the OG card footer is hardcoded (`ogImage.tsx:28`).
- `app/error.tsx` shows `error.message` to the visitor through `SystemFallback`.
- Doc drift (see the note at the top).

---

## 11. Risks and constraints for the redesign

### 11.1 Content-Security-Policy on public pages

From `next.config.ts:16-29` (static header on every non-admin path):

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self';
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```
(`'unsafe-eval'` and `ws:`/`wss:` are added only in development.)

| Need | Allowed today? |
|---|---|
| Inline `style=""` / React `style={{}}`, CSS-in-JS injected `<style>` | **Yes** (`style-src 'unsafe-inline'`) |
| Inline `<script>` (pre-paint script, JSON-LD) | **Yes** (`script-src 'unsafe-inline'`). This is deliberate: nonces would force dynamic rendering and lose static pages |
| `eval` / `new Function` (some animation or templating libraries) | **No** in production |
| Fonts from Google Fonts or any CDN | **No**; use `next/font` (self-hosted) or local files |
| External images (GitHub avatars, OpenGraph screenshots, shields.io badges) | **No** (`img-src 'self' data: blob:`); also `next/image` has no `remotePatterns`. Ship images in `public/` or inline SVG/`data:` |
| Third-party scripts, analytics other than Vercel's same-origin endpoint | **No** |
| `fetch()` to other origins from the browser (e.g. the GitHub API) | **No** (`connect-src 'self'`); go through a route handler |
| `<iframe>` embeds (YouTube, CodePen, live demos) | **No** (no `frame-src`, so `default-src 'self'` applies) |
| `<video>`/`<audio>` from other origins | **No** (`media-src 'self'`) |
| Web workers / WASM from blobs | Not explicitly allowed (`worker-src` falls back to `script-src`; `blob:` is not listed) |
| Being framed by other sites | **No** (`frame-ancestors 'none'`, `X-Frame-Options: DENY`) |

Any relaxation must be made in `next.config.ts` and keep `foundation.test.ts:59-64` passing. `/admin` has a stricter nonce policy (`lib/server/adminCsp.ts:16-30`): no inline scripts other than the hashed pre-paint script.

### 11.2 Prerendering and data

- `/`, `/work`, `/work/[slug]`, `/about`, `/contact` are static with ISR. New per-request logic (cookies, headers, `searchParams`, `connection()`) in these pages or the root layout would turn them dynamic and change the performance profile. Filters and view toggles should be client state or static query-free UI.
- `CONTACT_EMAIL` and the content source are read at **build** time for prerendered pages. Visual checks against real content need `CONTENT_FIXTURE_DIR=<work>/retro-portfolio-compare/content` at build time and at `next start`; never commit that data as fixtures.
- The anomaly mode depends on `children` staying in the same position in both modes (`AppShell.tsx:161-196`); restructuring the shell can remount `not-found` and break the mode switch (the Back-button test in `pages.spec.ts:62-75` catches this).
- Overlays inside `main` must not be trapped by transforms: keep entrance animations `fill-mode: backwards` (H-10) or portal overlays.

### 11.3 Motion and accessibility

- Two independent kill-switches must keep working: the OS media query (`globals.css:226-236`) and `[data-motion='reduced']` (`:238-246`). Both force `animation-iteration-count: 1`, so infinite loops are stopped, and e2e asserts no infinite animation runs. JS-driven motion (rAF, canvas, `setInterval` effects) is **not** covered by these CSS rules and must read `useSystem().reducedMotion`.
- The boot overlay must stay ≤ 2.5 s (unit test), skippable, focus-managed, absent on deep links and under reduced motion; the `data-boot` pre-paint gate and 4 s CSS fail-safe must stay in sync with `AppShell`.
- Effects off and < 640 px remove CRT layers; a redesign that adds new effect layers must hook into `[data-effects='off']` and the mobile media query. Effects default **on**; lens defaults **off**.
- axe WCAG 2.2 A/AA runs on all five routes with effects on and off, the 404 and the Lab game states; target size ≥ 24 px (WCAG 2.5.8) is enforced in places; text ≥ 12 px at ≥ 4.5:1 (AGENTS rule 5). Low-opacity amber falls below 4.5:1 quickly (DESIGN_SYSTEM §2), which is the reason for the §4.3 remaps.

### 11.4 Performance budget (Phase 7, local)

- Throttled mobile (390×844, 4× CPU, ~1.6 Mbps, 150 ms RTT): **LCP 988–1184 ms, CLS 0** on all six routes; **246 KB gzip** client JS in total across all chunks. Lighthouse and INP were not run.
- Every page ships the client shell (`AppShell`, `HUD`, `Navigation`, `CommandPalette`, `SystemContext`, sound engine) plus, through `AppShell`, `AnomalyTerminal` and therefore all four games are imported statically on every route (`AppShell.tsx:10` → `AnomalyTerminal` → `games/*`). Lazy-loading the anomaly terminal and the games (`next/dynamic`) is the most obvious JS saving available to the redesign.
- The home LCP is likely the `priority` portrait; any new hero (large type, illustration, canvas) needs to stay within the ~1.2 s figure. Full-viewport SVG filters (lens) and large blurred layers (`backdrop-blur-sm` on the HUD and mobile nav) are the costly effects; the CRT layers are static gradients.
- The redesign should re-measure with the same method (median of 3 PerformanceObserver runs) and record before/after numbers in the changelog.
