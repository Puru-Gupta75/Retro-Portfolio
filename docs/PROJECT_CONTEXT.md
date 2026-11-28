# Project Context — Retro Portfolio ("AMBER_OS")

> Source of truth for how this repository works. Baseline audited on 2026-11-14 at commit `647df8f`; pages and interactions updated for **AMBER_OS 2.0** on 2026-11-24 (branch `redesign/amber-os-2`). Technical baseline for the redesign: [CURRENT_STATE_AUDIT.md](CURRENT_STATE_AUDIT.md). Interactions in detail: [FUNCTIONAL_SPECIFICATION.md](FUNCTIONAL_SPECIFICATION.md).
> Companion docs: [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) · [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · [UPGRADE_ROADMAP.md](UPGRADE_ROADMAP.md) · [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md) · agent rules in [../AGENTS.md](../AGENTS.md).
> The root [README.md](../README.md) is older marketing-style documentation and contains stale statements (see "README drift" at the end).

## 1. Purpose

A personal developer portfolio presented as a simulated 1980s amber-phosphor terminal OS ("AMBER_OS v1.2"). It has five public pages (Home, Profile, Archive, Uplink, System) and a hidden admin runtime. A 404 turns the whole UI into a red "SYSTEM ANOMALY" emergency terminal where visitors can play four mini-games with a shared leaderboard.

Content is not stored in the codebase. Almost every visible string comes from Firestore at runtime. GitHub repositories are synced into Firestore as projects.

## 2. Technology stack (verified against `package.json`, lockfile and imports)

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js **16.4.6** (App Router, Turbopack build) | Admin gate in `proxy.ts` (Next 16 convention) |
| UI | React **19.2.4**, TypeScript 5.9 (`strict: true`) | Nearly every page/component is `'use client'` |
| Styling | Tailwind CSS **v4** via `@tailwindcss/postcss`; CSS-first config in `app/globals.css` (`tailwind.config.js` is an empty stub) | ~840 lines of custom CSS for the CRT effects |
| Fonts | `next/font/google`: Space Grotesk (`font-space`, headings), JetBrains Mono (`font-mono`, body default), 400/700 | Applied via `@theme inline` (fixed in Phase 1) |
| Data | Firebase Admin SDK 13.8 → Firestore, server-side only | No client Firebase SDK. The browser only talks to `/api/*` |
| GitHub | `@octokit/rest` 22 | Sync pipeline |
| Email | `resend` 6.12 | Contact form (Uplink) |
| Auth | `jose` (HS256 JWT cookie) + `bcryptjs` (password hash in Firestore) | Single admin user |
| Validation | `zod` (imported in `lib/safety/validation.ts`) | **Not declared in package.json**; resolves only transitively via `eslint-config-next` |
| Analytics | `@vercel/analytics` | `<Analytics/>` in root layout. **The key is duplicated in package.json** |
| Tooling | ESLint 9 flat config; `node --test` unit tests (`tests/`); lint ratchet (`scripts/lint-ratchet.mjs`); GitHub Actions CI (`.github/workflows/ci.yml`) | No Prettier |
| Package manager | npm (`package-lock.json`) | Node 20+ (verified locally on Node 24) |
| Hosting | Vercel (no `vercel.json` in repo). Live at `portfolio-puru-gupta.vercel.app`; `retro-portfolio-opal-xi.vercel.app` returns 307 to it. No custom domain is known | `firebase.json` only deploys Firestore rules |

## 3. Directory map

```
app/
  layout.tsx            Root: fonts, ErrorBoundary → SystemProvider → AppShell, <Analytics/>
  page.tsx              Home: HeroCore, photo, QuickLinks, ActivityFeed, QuickNav, SystemSummary
  profile/page.tsx      IdentityPanel, SkillTree, ExperienceLog, EducationBlock, Achievements (server component shell)
  archive/page.tsx      Project grid/timeline + FilterBar + ProjectDetail modal (defines FirestoreProject type)
  uplink/page.tsx       Contact: TerminalForm + StatusConsole + QuickCommands
  lab/page.tsx          Lab: DisplaySettings, SystemLogs + CommandTerminal (md+), SystemMetrics, SystemActions
  admin/page.tsx        Login + PROJECTS / SITE editors (client-gated by store flag)
  not-found.tsx         Sets systemMode = ANOMALY; renders null
  error.tsx             Route error boundary → SystemFallback
  api/                  Route handlers (see §6)
components/             ~60 components (flat), plus admin/, games/, system/
context/SystemContext   device, performance mode, audio, CRT toggle, isBooting (localStorage 'amber_os_v1_settings')
store/useSystemStore    Hand-rolled pub/sub singleton: logs, fps, safeMode, uptime, systemMode, admin flags
lib/command/            Terminal command registry + engine + types
lib/sync/               GitHub fetch → transform → score → store
lib/safety/             zod schemas, writeGuard (field ownership), Firestore logger, pruning limits, error wrapper
lib/admin/              JWT session + bcrypt helpers
lib/useSiteConfig.ts    Client hook + module cache for GET /api/site-config
utils/firestore.ts      getDb(): lazy Firebase Admin init (throws on first use if env missing)
utils/github.ts         getOctokit(): lazy Octokit + rate-budget check
lib/server/             secrets (fail-closed), syncAuth, publicDto (public allow-lists)
lib/safeUrl.ts          link-scheme validation + openExternal()
lib/fallbackContent.ts  built-in nav/identity used when site config fails
tests/                  node --test unit tests
hooks/                  useBootSequence, useDeviceType (<640 mobile, <1024 tablet), useGameSession (unused)
scripts/                seedFirestore.mjs (placeholder content!), generate_admin_hash.js
public/                 profile/puru.jpeg, resume.pdf, game-assets/memory/*.png (Streamline Pixel icons), default Next svgs
Data_Backup/            Design brief (DESIGN.md "The Phosphor Ghost"), 4 mock screenshots, duplicate icon set. Not used by the app
dev.js                  Local helper script (duplicates `npm run dev`)
```

## 4. Runtime architecture

```mermaid
flowchart TB
  subgraph Browser
    L[layout.tsx] --> EB[ErrorBoundary ROOT]
    EB --> SP[SystemProvider] --> AS[AppShell]
    AS -->|first visit| BOOT[BootScreen]
    AS -->|NORMAL| SHELL[HUD + Navigation + CommandPalette + page]
    AS -->|ANOMALY| ANOM[HUD red + AnomalyTerminal + games]
    SHELL --> PAGES[Home / Profile / Archive / Uplink / System / Admin]
    STORE[(systemStore pub/sub)] -.subscribe.- AS & SHELL & ANOM
    CACHE[(useSiteConfig module cache)]
  end
  PAGES -->|GET| SC[/api/site-config/]
  PAGES -->|GET| PR[/api/projects/]
  PAGES -->|POST| UP[/api/contact/] --> RS[Resend]
  ANOM & PAGES -->|GET/POST| LB[/api/leaderboard/]
  PAGES -->|admin| ADM[/api/admin/*/] --> MW{proxy JWT}
  ADM -->|POST /api/admin/sync proxies| SYNC[/api/sync/] --> GH[GitHub API]
  SC & PR & LB & ADM & SYNC --> FS[(Firestore via Admin SDK)]
```

### Rendering model
- `app/layout.tsx` is a server component. Everything inside `AppShell` is client-rendered. Pages are statically prerendered as **empty shells**, then fetch all content client-side after hydration. Search engines and link previews see no portfolio content.
- **Device split:** `useDeviceType` defaults to `desktop` during SSR, then corrects after mount. Mobile (<640 px) gets a plain scroll container and a bottom tab bar. Tablet and desktop get `CRTWebGLWrapperSafe` (an SVG `feTurbulence`/`feDisplacementMap` filter over the whole viewport, despite the "WebGL" name) plus `CRTWrapper` (CSS overlay layers) and a left sidebar nav.
- **Boot sequence:** on the first visit (`localStorage.amber_os_visited` absent) a ~6–8 s fake boot log plays. Any key or click skips it.
- **Scroll container:** `body` is `overflow:hidden; height:100vh`. Scrolling happens inside `.crt-content` (or the mobile div). `AppShell` resets `scrollTop` on route change.

### State
| Store | Holds | Persistence |
|---|---|---|
| `systemStore` (module singleton) | logs (50), fps, safeMode, uptime, systemMode, anomalyRoute, currentGame, playerName, admin flags | Memory only. **Admin flags are lost on reload** even though the JWT cookie lives 2 h |
| `SystemContext` | performanceMode (auto/high/low → `data-performance` attr), audioEnabled, crtEnabled, isBooting, device | localStorage `amber_os_v1_settings` |
| `useSiteConfig` cache | merged `siteConfig/*` docs | Module memory, `invalidateSiteConfig()` after admin saves |

Uptime is derived (`systemStore.getUptime()`); there is no global per-second store notification (removed in Phase 1).

### System modes
`NORMAL` → (unknown route) `ANOMALY` → (`fix` succeeds, 30 % chance) `BOOT` → boot screen → hard reload to `/`. In ANOMALY mode `data-theme="anomaly"` turns everything red, navigation is disabled ("UNKNOWN"), and the command palette is unmounted.

## 5. Pages and features

| Route | Purpose | Main components | Data |
|---|---|---|---|
| `/` | System entry (name, role, CTAs, CRT portrait, binary-of-name backdrop), module tiles with real counts, selected work, repository activity (real last-update dates), experience, skills, contact strip (server component, ISR 300 s) | components/site/*, PersonJsonLd | lib/server/content.ts |
| `/work` (was `/archive`, 308) | Synced GitHub projects plus client work from `content/external-projects.json` (no repository; live links only). Repository: category filter and Grid / Timeline view (radio groups, URL `?cat=&view=`, result status); cards with ID, category, featured, stack, live/source availability | RepositoryExplorer, ProjectCard; lib/content/repository.ts | lib/server/content.ts |
| `/work/[slug]` | Shareable case study: summary panel, links, features, architecture, technology, optional published case study, Dossier index (documented vs not written yet), prev/next | app/work/[slug]/page.tsx, opengraph-image | lib/server/content.ts |
| `/about` (was `/profile`, 308) | Profile readout, résumé, experience timeline, skills Tree / Matrix (matrix marks only stack-listed skills), education, activities | SkillArchitecture; lib/content/skills.ts | lib/server/content.ts |
| `/contact` (was `/uplink`, 308) | Visible email + copy, links, accessible form | ContactForm, CopyButton | POST /api/contact |
| `/lab` (was `/system`, 308) | Display settings, command terminal (md+) with a visible command reference, browser diagnostics (each reading names its source; pause control), reset (with confirmation) | DisplaySettings, SystemLogs, CommandTerminal, SystemMetrics, SystemActions | systemStore |
| `/admin` | Server-checked admin (no terminal gate): sign-in (optional TOTP), dashboard tabs Overview / Projects & case studies / Site content / Security; strict nonce CSP; noindex | AdminLogin, AdminDashboard, ProjectEditor, SiteConfigEditor | /api/admin/* (login, logout, sessions, mfa, overview, projects, project/update, site-config, sync) |
| any unknown path | ANOMALY mode: visible exits (home, work, terminal) plus a red terminal with `help/status/fix/home/play/leaderboard/clear` | AnomalyTerminal, games/* | /api/leaderboard |

**Shell (Phase 2):** a skip link, then `HUD` (banner: site link, decorative clock, Display settings), `Navigation` (one `<nav>`: left rail at md+, bottom tab bar below), `main#main`, a fixed non-interactive `CrtOverlay`, and the optional lens filter. The document scrolls; layout is chosen by CSS breakpoints only. Display settings live in `lib/settings.ts`, applied to `<html>` by a pre-paint script.

### Global interactions
- Single-key shortcuts were removed in Phase 2 (WCAG 2.1.4).
- **Ctrl/Cmd+K:** command palette (native modal dialog, APG combobox): pages, projects, display settings, and `go <page>`. It navigates; it does not run terminal commands.
- **Terminal commands** (`lib/command/registry.ts`): `help`, `status` (real session facts only), `fix`, `home`, `work`, `about`, `contact`, `lab`, `go <page>`, `clear|cls`, `play <snake|pong|runner|memory>`, `leaderboard|scores|lb <game>`.
- **Games:** Snake, Pong and Runner (canvas, keyboard only) and Memory (DOM, click/touch). The player enters a handle, then the score is POSTed to `/api/leaderboard`.
- **Audio:** WebAudio synth clicks, hovers and startup sweep (off by default). Games use a separate `GameAudio` class that creates a new `AudioContext` per sound and ignores the global audio toggle.

## 6. API surface

| Method & path | Auth | Behaviour |
|---|---|---|
| GET `/api/site-config` | public | Reads 9 `siteConfig` docs in parallel (identity, navigation, systemStats, skills, experience, education, achievements, uplink, labModules), `force-dynamic`, no caching. `modifiedBy`/`lastModifiedAt` stripped (`lib/server/publicDto.ts`) |
| GET `/api/projects` | public | Allow-listed fields only; hidden and not-visible projects filtered and sorted on the server (`lib/server/publicDto.ts`); repo/site links only when `showRepoLink`/`showWebsiteLink` are true |
| GET/POST `/api/leaderboard` | public | Top 10 per game; POST accepts any score ≤ 9,999,999 and a sanitised name ≤ 20 chars |
| POST `/api/contact` | public | zod validation, honeypot + min fill time, Firestore fixed-window rate limit (hashed IP, 5/h), requires `CONTACT_EMAIL`, checks Resend errors (400/429/502/503) |
| GET/POST `/api/sync` | `Bearer CRON_SECRET` only (503 if unset) | GitHub → Firestore pipeline (`lib/sync/run.ts`); owner's public repos only |
| POST `/api/admin/login` / `logout` | public | bcrypt check against `internal/config`, sets `amber_admin_token` (HttpOnly, SameSite=strict, 2 h) |
| GET `/api/admin/projects` | JWT | All projects |
| PATCH `/api/admin/project/update` | JWT | Whitelisted manual fields (`lib/safety/manualFields.ts`) |
| GET/PATCH `/api/admin/site-config?doc=` | JWT | Only identity/skills/experience/education/achievements/uplink. Merge write, no schema |
| GET/PATCH `/api/admin/profile/update` | JWT | `profile/main`, which is **never read by the public site** |
| GET/POST `/api/admin/sync` | JWT | Last `syncHistory` record / server-side proxy to `/api/sync` with the secret |

`proxy.ts` verifies the JWT for `/api/admin/*` except login/logout, keyed by `SESSION_SECRET` with no fallback. The routes also call `verifySession` (defence in depth).

## 7. Firestore data model

| Collection / doc | Writer | Reader |
|---|---|---|
| `siteConfig/{identity,navigation,systemStats,skills,experience,education,achievements,uplink,labModules}` | seed script, admin (6 of 9 docs) | `/api/site-config` |
| `projects/{repoId}` | sync (GitHub fields), admin (manual fields), seed (3 fake projects if empty) | `/api/projects`, admin |
| `activities/{githubEventId}` | sync (idempotent `create`), pruned to 50/project | **nobody** (no public endpoint) |
| `leaderboards/{game}/scores/*` | `/api/leaderboard` POST | `/api/leaderboard` GET |
| `syncHistory/{sync_ts}` | sync | `/api/admin/sync` GET |
| `systemLogs/*` | `safetyLogger` (pruned to 500) | nobody in-app |
| `profile/main` | admin profile API | nobody public |
| `internal/config` | manual (adminUser, adminPasswordHash) | login |

**Field ownership** (`lib/safety/writeGuard.ts`): sync strips every manual field before writing. The admin API keeps only manual fields. Manual fields: displayName, customDesc, tags, category, isFeatured, isHidden, isVisible, repoUrl, websiteUrl, showRepoLink, showWebsiteLink, techStack, features, systemFlow, sortOrder.

`firestore.rules`: deny all client reads and writes (Phase 0). The app uses only the Admin SDK, which bypasses rules. **The repo file must still be deployed** (`firebase deploy --only firestore:rules`) to take effect.

## 8. Key user journeys

1. **First visit:** layout → AppShell sees no `amber_os_visited` → BootScreen (skippable) → content fades in → each section calls `useSiteConfig()` (one shared fetch) → nav, hero and stats populate. If `/api/site-config` fails, the **navigation is empty** and sections show `...` or stay "LOADING" forever (verified by running the site on unreachable Firestore credentials).
2. **Browse projects:** /archive → fetch /api/projects → filter hidden → cards → click → ProjectDetail overlay (no Esc or backdrop close).
3. **Contact:** /contact → visible email (mailto, copy) or the form → POST /api/contact → explicit sent/failed status (failures are never shown as success; Phase 3).
4. **404 game:** /anything → not-found sets ANOMALY → red terminal → `play snake` → handle prompt → game → score POST → `leaderboard snake`.
5. **Admin:** type `admin` in the /system terminal (or 404 terminal) → store flag → /admin → login → JWT cookie → edit → `invalidateSiteConfig()`. Reloading the page drops the client flag and redirects home.
6. **Sync:** admin → "Sync now" on the admin Overview tab → `POST /api/admin/sync` (session-checked) → `runSync('ADMIN')` in `lib/sync/run.ts`, in-process with no secret forwarded → lists up to 100 of the token owner's **own public** repos (`visibility:'public', affiliation:'owner'`), fetches the latest commit and 10 events for the first 15, upserts projects (**new ones start hidden**), writes history and logs. Scheduled runs use `GET/POST /api/sync` with `Bearer CRON_SECRET`.

## 9. Build, run, deploy

```bash
npm ci
npm run dev      # http://localhost:3000; needs .env.local
npm run lint     # currently 107 problems (79 errors)
npx tsc --noEmit # currently clean
npm run build    # FAILS without GITHUB_TOKEN + FIREBASE_SERVICE_ACCOUNT (modules throw at import during "collect page data")
```

Environment (`.env.local`, never committed): `FIREBASE_SERVICE_ACCOUNT` (single-line JSON), `GITHUB_TOKEN`, `SESSION_SECRET` (JWT signing), `CRON_SECRET` (sync bearer), `RESEND_API_KEY` — see `.env.example`, optional `CONTACT_EMAIL`.

First-time data setup: `node scripts/seedFirestore.mjs` (overwrites all `siteConfig` docs with placeholder content!), then create `internal/config` with a hash from `node scripts/generate_admin_hash.js <password>`.

There is no scheduled sync in the repo. Any scheduler must send `Authorization: Bearer <CRON_SECRET>`; the old `x-github-event` header path was removed in Phase 0.

## 10. Important implementation decisions (keep unless deliberately changing)

- The **terminal-OS identity**: amber phosphor, CRT layers, boot sequence, anomaly 404 mode and the command language are the product's personality.
- **Server-only Firestore access.** The browser never holds Firebase credentials.
- **Field-ownership split** between GitHub sync and admin curation (writeGuard).
- **Hand-rolled pub/sub store** instead of a state library (deliberate per comments).
- **Mobile gets no CRT effects** and a simplified System page.
- Theme is locked to amber, and red is reserved for anomaly/error.

## 11. README drift (README.md statements that are wrong today)

- It says to run `npm install zod`. zod is still undeclared in package.json, and the README step is a workaround, not a fix.
- Its "Key Features" list games inside the normal terminal; the CommandPalette's `play` actually says games are locked, while the /system terminal *does* allow them.
- `lib/404-SYSTEM-README.md` describes easter eggs, tab completion, a nickname/game-over flow, a localStorage leaderboard and a simplified mobile 404. None of these are live; the code for some exists but is never imported.
- It doesn't mention that most site content is placeholder seed data, or that the build needs env vars.
