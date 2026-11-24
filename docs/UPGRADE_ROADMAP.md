# Upgrade Roadmap

> **Superseded for sequencing (2026-11-14):** the active roadmap is [MODERNISATION_PLAN.md §14](MODERNISATION_PLAN.md#14-prioritised-implementation-roadmap). It folds in the items below by ID. Keep this file as the detailed item list.

> Built from [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) (finding IDs in brackets). The roadmap keeps the existing stack and the amber-terminal identity, and adds no new framework. Each item lists its value, approach, dependencies, complexity (S/M/L) and acceptance criteria. Work top to bottom inside each stage. Stage 0 should ship on its own as soon as possible.

## Current shortcomings in one paragraph

The concept is distinctive and the backend safety model is thoughtful, but:
- **Security:** a dated Next.js with critical advisories, a spoofable sync trigger, possible private-repo exposure, and a debug page that writes to production.
- **Content:** the content a recruiter reads is placeholder or fabricated.
- **Rendering:** content renders only client-side, so crawlers see nothing and a Firestore hiccup blanks the nav.
- **Visual identity:** the brand fonts never load into the UI.
- **Accessibility:** motion, contrast, modals and keyboard use all fall short.
- **Codebase:** about a fifth of it is dead weight.

---

## Stage 0 — Security hotfix (≈ half a day, ship alone)

| # | Item | Approach | Cx | Acceptance |
|---|---|---|---|---|
| 0.1 | Upgrade Next [C-01, M-16] | `next` and `eslint-config-next` → 16.4.6. `npm audit fix` (non-breaking). Rename `middleware.ts` → `proxy.ts` per the Next 16 docs | S | `npm audit` shows no critical/high in `next`; build, lint count not worse; admin APIs still 401 without cookie |
| 0.2 | Close the sync trigger [C-02] | Drop the `x-github-event` path. Use a dedicated `CRON_SECRET` with constant-time compare. Update the external cron | S | `POST /api/sync` with that header → 401; a valid cron run still succeeds |
| 0.3 | Fail-closed secrets [C-04] | One `lib/env.ts` that validates required env with zod on first use and throws if `ADMIN_SYNC_SECRET` is missing or < 32 chars. No fallback string | S | A forged JWT with the old fallback is rejected in every environment |
| 0.4 | Public-only repos and server-side hiding [C-03] | `visibility:'public', affiliation:'owner'`. `/api/projects` filters `isHidden`/`isVisible` server-side. Audit the existing `projects` docs for private repos and delete them | S | API response contains no hidden or private projects |
| 0.5 | Remove `/test-404` [H-01] | Delete the page, and purge the "TestUser*" leaderboard rows | S | `/test-404` → anomaly 404 |
| 0.6 | Lock Firestore rules [M-11] | Deny all client reads and writes. Deploy rules | S | Rules emulator: unauthenticated read of `systemLogs` denied |

## Stage 1 — Foundation

| # | Item | Value | Approach | Deps | Cx | Acceptance |
|---|---|---|---|---|---|---|
| 1.1 | Dependency cleanup [M-01] | Smaller installs, fewer advisories | Remove three/r3f/drei/@types/three, framer-motion, nodemailer(+types). Add `zod`. Dedupe `@vercel/analytics`. Move `@types/*` to dev | 0.1 | S | `npm ls zod` shows a direct dep; no unused deps (`npx depcheck`) |
| 1.2 | Dead code removal [M-02] | Easier ownership | Delete the listed files. Move ideas worth keeping (EasterEggEngine, LabModules) to a `sandbox/` branch, not `main` | owner decision on keepers | S | grep shows no orphan components; build green |
| 1.3 | Build without secrets [H-06] | CI and contributor builds | Lazy `getDb()` / `getOctokit()` | 0.3 | S | `npm run build` passes with an empty env |
| 1.4 | Server-rendered content [H-05] | SEO, first paint, resilience | `lib/content.ts` server functions read Firestore with `unstable_cache` tags. Pages become server components that pass data to client islands. The admin save route calls `revalidateTag`. In-repo fallback for nav and identity | 1.3 | M–L | View-source of `/profile` contains the real name, skills and experience; nav renders with Firestore down |
| 1.5 | Contact hardening [H-03] | Messages actually arrive | zod body schema, check the Resend `error`, env-only recipient, honeypot plus min-time, shared rate limit (Upstash, or a Firestore doc per IP-hour) | 1.1 | S–M | Bad Resend key → client shows a failure; invalid email → 400; 21st message in an hour → 429 across instances |
| 1.6 | Leaderboard integrity [H-02] | Trustworthy scores, bounded data | Per-game max score, shared rate limit, trim to top 50 on write, server error messages hidden | 1.5 (shared limiter) | M | Score above the game max → 400; collection ≤ 50 docs/game |
| 1.7 | Game bug fixes [H-08] | Games actually work | Memory: fire `onGameOver` without self-cancel. Snake: one loop in a ref with full cleanup; queue direction changes. Pong/Runner: delta-time | — | M | Each game reports exactly one score per finish; identical speed at 60/120 Hz |
| 1.8 | Store perf [M-03] | Fewer re-renders | `useSyncExternalStore` with selectors; uptime local to HUD | — | S | React Profiler: idle page commits only the HUD each second |
| 1.9 | Firestore cost [M-05] | Cheaper, no timeouts | Prune via ordered offset queries or a TTL; batched sync writes; concurrency-limited fetches | — | M | A sync of 30 repos finishes well under the function timeout; logging does O(1) reads |
| 1.10 | Error hygiene and headers [M-07, M-10] | Less leakage | Generic client errors; security headers in `next.config.ts`; `poweredByHeader:false`; `GET /api/admin/session` to restore admin UI state | — | S | `curl -I` shows CSP/HSTS/nosniff; a reload on /admin keeps the session |
| 1.11 | Lint to zero + CI | Regression safety | Fix the 79 errors. GitHub Actions: `npm ci && tsc && lint && build` (no secrets needed after 1.3) | 1.3 | M | CI green on PRs |

## Stage 2 — Experience

| # | Item | Approach | Cx | Acceptance |
|---|---|---|---|---|
| 2.1 | Apply the brand fonts [H-07] | Fix the `@theme` font tokens and the body default. Load the 500/600 weights actually used, or remove them | S | Computed `font-family` of h1 starts with Space Grotesk; mono text uses JetBrains Mono |
| 2.2 | Reduced motion [H-09] | One `@media (prefers-reduced-motion: reduce)` block that disables flicker, glitch, flash, pulse and the SVG lens. Expose a "motion" toggle in /system | S | With reduced motion emulated, no infinite animations run |
| 2.3 | Readable type and contrast [H-09] | Raise the minimum to 12 px. Functional text ≥ 70 % opacity. Define `--text-label`/`--text-meta` tokens. Remove the `!important` opacity overrides [M-06] | M | axe/Lighthouse contrast: 0 violations on all pages; hovers work |
| 2.4 | Accessible overlays [H-09, H-10] | Shared `<Overlay>` with portal, role=dialog, labelled heading, Esc, focus trap and return, backdrop close, scroll lock. Fix the `glitch-in` final transform | M | Keyboard-only: open, use and close every overlay; ProjectDetail covers the full viewport above nav/HUD |
| 2.5 | Forms and keyboard [H-03, H-09] | `htmlFor`/`id`, visible radios, `aria-live` terminal output, `focus-visible` styles everywhere. Remove nested link-in-button in ProjectCard | M | Lighthouse a11y ≥ 95 on each page |
| 2.6 | Mobile layout pass [H-10] | Hide the HUD footer and banner < 640; `pb` for the tab bar; check every page at 360/390/414 | S | No fixed element overlaps interactive content at 390 px |
| 2.7 | CRT effect budget [M-04] | Lens filter only on the boot screen and hero (or opt-in); keep overlays CSS-only; measure INP/CLS | M | Scrolling /archive on a mid laptop at ≥ 55 FPS with CRT on |
| 2.8 | Design token completion | Add the DESIGN.md surface tiers and error token; replace raw `green/red/amber-*` and hex | M | grep finds no raw Tailwind palette colours in components |
| 2.9 | Consistent command language [M-12, M-15] | The palette uses the shared command engine. Sync logs pipe fully into the terminal. Messaging about games is consistent. Confirm before wipe. No ambient click sounds | S | `help` output identical in palette and terminal |

## Stage 3 — Portfolio enhancement (needs owner content)

| # | Item | Value | Approach | Cx |
|---|---|---|---|---|
| 3.1 | Replace all placeholder content [H-04] | Credibility, the reason the site exists | Owner supplies facts; update Firestore via the admin UI; rewrite `seedFirestore.mjs` with real or neutral defaults; delete fake metrics (IdentityPanel, SystemSummary, DisplayControl) or make them real | M |
| 3.2 | Project case studies | Shows engineering ability | Extend the project schema with problem, role, architecture (the `systemFlow` field already exists), key decisions, results with real numbers only, and screenshots. A per-project route `/archive/[slug]` (server-rendered, shareable) instead of modal-only | M–L |
| 3.3 | Curated featured projects | Recruiters see the best work first | Featured row on Home and the top of Archive; sync only enriches stars and dates | S |
| 3.4 | Experience timeline with real dates | Clarity | Structured entries (org, title, start/end, bullets, stack); the archive timeline uses real `lastUpdated` years instead of `202X` | S |
| 3.5 | Skills with evidence | Credibility over buzzwords | Link each skill to the projects that use it (derived from `techStack`); drop unsupported skills | M |
| 3.6 | Plain-language "recruiter mode" | Conversion | A visible toggle or `/cv` route: the same data in a calm, printable layout, without boot/CRT, linked from the HUD | M |
| 3.7 | Contact conversion | More messages | Clear email and LinkedIn CTAs above the fold; resume link with file size and date; form success that states where the message went | S |
| 3.8 | Show `activities` data | Live proof of work | A server endpoint for recent public activity; ActivityFeed shows real commits/PRs instead of fake boot lines | S |

## Stage 4 — Advanced

| # | Item | Purpose | Cx |
|---|---|---|---|
| 4.1 | SEO and sharing | `generateMetadata` per page, an OG image per project via `next/og` (after the 0.1 upgrade), sitemap, robots, Person JSON-LD | M |
| 4.2 | Analytics events | Measure what matters: resume downloads, outbound GitHub/LinkedIn, contact submit, game plays (Vercel Analytics custom events, already installed) | S |
| 4.3 | Terminal as a power feature | Tab completion, `open <project>`, `cat resume`, `whoami`, revived easter eggs (from the old EasterEggEngine) wired into the shared engine | M |
| 4.4 | Touch controls for games | Swipe/tap for Snake, Runner, Pong, or hide those on touch devices | M |
| 4.5 | Scheduled sync via Vercel Cron | Removes the external dependency; uses `CRON_SECRET` from 0.2 | S |
| 4.6 | Visual regression and e2e | Playwright smoke tests: nav, archive modal, contact (mocked Resend), 404 mode, admin login | M |

---

## Dependency graph (high level)

```mermaid
flowchart LR
  S0[Stage 0 security] --> D11[1.1 deps] --> D13[1.3 lazy env] --> D14[1.4 SSR content] --> P41[4.1 SEO]
  D13 --> D111[1.11 CI]
  S0 --> D15[1.5 contact] --> D16[1.6 leaderboard]
  D21[2.1 fonts] --> D23[2.3 type & contrast] --> D28[2.8 tokens]
  D24[2.4 overlays] --> P32[3.2 case studies]
  OWNER[(Owner content)] --> P31[3.1 real content] --> P32 & P34[3.4 timeline] & P35[3.5 skills]
```

## Definition of done (every item)
- `npx tsc --noEmit` clean, lint count not higher than before, `npm run build` passes.
- Manually checked at 390 / 820 / 1440 px with keyboard only.
- [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md) updated, and these docs corrected wherever behaviour changed.
