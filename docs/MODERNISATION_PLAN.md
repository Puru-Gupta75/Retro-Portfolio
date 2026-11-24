# AMBER_OS Modernisation — Reconnaissance and Implementation Plan

> **Status:** pre-implementation plan, written 2026-11-14 against `main` @ `647df8f` (working tree: only untracked docs).
> No application code has been changed. Implementation starts only after the owner approves this plan and answers the decisions in §13.
>
> **Inputs** (revalidated, not trusted blindly): [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) · [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) · [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · [UPGRADE_ROADMAP.md](UPGRADE_ROADMAP.md) · [DESIGN_AUDIT_REPORT.md](DESIGN_AUDIT_REPORT.md) · [design-audit/](design-audit/README.md).
>
> **Detailed evidence:**
> - [modernisation/animation-inventory.md](modernisation/animation-inventory.md): every animation, with file, line, timing and a recommendation.
> - [modernisation/security-baseline.md](modernisation/security-baseline.md): revalidated security findings, the auth flow and the API exposure inventory.
> - [modernisation/research-notes.md](modernisation/research-notes.md): official documentation behind each decision, with URLs.
>
> **Evidence tags:** **[RUN]** reproduced · **[LIVE]** observed on the production site · **[CODE]** read in source · **[DOC]** official documentation · **[UNVERIFIED]** needs confirmation.

---

## Contents

1. [Reconnaissance summary](#1-reconnaissance-summary)
2. [Current architecture](#2-current-architecture)
3. [Route and page inventory](#3-route-and-page-inventory)
4. [Component and dependency inventory](#4-component-and-dependency-inventory)
5. [Animation and interaction inventory](#5-animation-and-interaction-inventory)
6. [Security audit, auth flow and public data exposure](#6-security-audit-auth-flow-and-public-data-exposure)
7. [Accessibility audit](#7-accessibility-audit)
8. [Performance bottlenecks](#8-performance-bottlenecks)
9. [Design-system improvement plan](#9-design-system-improvement-plan)
10. [Content and evidence audit](#10-content-and-evidence-audit)
11. [Admin architecture, domain and deployment](#11-admin-architecture-domain-and-deployment)
12. [Target architecture and decisions](#12-target-architecture-and-decisions)
13. [Decisions that need the owner](#13-decisions-that-need-the-owner)
14. [Prioritised implementation roadmap](#14-prioritised-implementation-roadmap)
15. [Testing strategy and acceptance checklist](#15-testing-strategy-and-acceptance-checklist)
16. [Risk register](#16-risk-register)
17. [Documentation maintenance](#17-documentation-maintenance)

---

## 1. Reconnaissance summary

**Repository access:** confirmed. `main` @ `647df8f`, last pushed 2026-05-31. Production is the Vercel deployment of that code; its HTML has been served from cache for ≈ 167 days.

**Top findings** (each is detailed in the section linked):

1. **Live data exposure (Critical/Medium, §6).** The public API returns a hidden project whose repository isn't public, plus the admin login name (`modifiedBy`) on every record. The sync can be triggered by anyone sending one header. `next@16.2.4` has critical published advisories.
2. **Earlier audit revalidated (§6.1).** 11 of 12 security findings are still present, and 1 is partly confirmed. In the earlier docs, H-04 ("placeholder content") is **superseded**: the live content is real but thin. H-10 (trapped overlay) is **confirmed**, with its root cause now found (AN-06). H-09's "focus invisible" is **not reproduced** on Home.
3. **Motion (§5).** There is no reduced-motion support anywhere. A full-viewport SVG filter wraps the app. An invisible flicker layer animates forever. The boot takes 7.4–9.8 s. Several animation classes are undefined and silently do nothing.
4. **Accessibility (§7).** Failures were found against 2.2.2, 2.1.4, 1.4.3, 2.4.11, 4.1.2 and 1.3.1. Screen-reader and 200 % zoom testing is **still to do**.
5. **Content credibility (§10).** The résumé PDF predates the owner's current role. Stack claims conflict with public evidence (PrepWise "TypeScript"; AMBER_OS "Framer Motion"). Cybertwin's authorship can't be confirmed from public data.
6. **No custom domain exists today (§11.1).** The admin split can start on `*.vercel.app` hostnames, and a subdomain waits for the owner.

**Recommended path:**
- **Phase 0 security first**, then **foundation**.
- Then **navigation/accessibility**, the **public portfolio** and **motion**.
- The **admin** is hardened in place, then split into a second Vercel project from the same repo.
- Then **LAB** and **validation** (§14).
- No new framework, no monorepo, no animation library.

---

## 2. Current architecture

The runtime diagram, state table, Firestore data model and API table in [PROJECT_CONTEXT.md §4–7](PROJECT_CONTEXT.md) were re-checked against the code and **are still accurate**. They are not repeated here. Three additions from this pass:

1. **Hosting [LIVE].** Production serves `portfolio-puru-gupta.vercel.app`. A second Vercel-provided hostname, `retro-portfolio-opal-xi.vercel.app` (the GitHub repo's "homepage" field), answers **307 → portfolio-puru-gupta.vercel.app**. So both hostnames belong to one Vercel project with a domain redirect. The homepage HTML is served from Vercel's cache (`Age` ≈ 14.4 M s ≈ 167 days, which is consistent with the last push on 2026-05-31).
2. **Device detection is done three times, in JavaScript [CODE].**
   - `hooks/useDeviceType.ts` uses `window.innerWidth`. The server render assumes `desktop`, and the value is corrected after mount.
   - `context/SystemContext.tsx:70-72` adds user-agent sniffing plus `innerWidth < 1024` for the performance mode.
   - `app/not-found.tsx:11` calls `useDeviceType` again.

   The layout (sidebar vs tab bar, CRT on or off) switches after hydration. This is the likely cause of the mobile layout shift measured in the design audit (CLS 0.17 on Home, throttled mobile).
3. **No CI and no workflow files [CODE].** There is no `.github/` directory in the repo. The external scheduler that calls `/api/sync` is not in this repository. `gh` is not installed on this machine, so the GitHub-side configuration was not inspected.

```mermaid
flowchart LR
  subgraph Vercel["Vercel project (one deployment, two *.vercel.app hostnames)"]
    direction TB
    PUB["Public pages (all 'use client', empty prerendered shells)"]
    ADMINUI["/admin (client-gated by an in-memory flag)"]
    MW{{"middleware.ts: JWT check on /api/admin/*"}}
    API["Route handlers /api/*"]
  end
  Browser((Visitor)) --> PUB -->|fetch after hydration| API
  Owner((Owner)) --> ADMINUI --> MW --> API
  Cron(("External scheduler (not in repo)")) -->|"POST /api/sync"| API
  API --> FS[("Firestore (Admin SDK, full access service account)")]
  API --> GH[(GitHub API)]
  API --> RS[(Resend)]
```

---

## 3. Route and page inventory

| Route | Type | Audience | Status / issue | Target |
|---|---|---|---|---|
| `/` | client page | everyone | Identity line at 10 px; fake telemetry; duplicate nav tiles | `/` rebuilt (W2) |
| `/profile` | client page | recruiters | One thin experience entry, stale content, fake stats | `/about` + redirect |
| `/archive` | client page + modal | hiring managers | Modal trapped in `<main>`, no URL per project, no Esc | `/work` + `/work/[slug]` + redirect |
| `/uplink` | client page | everyone | Unlabelled inputs, AES claims, false "success" on email failure | `/contact` + redirect |
| `/system` | client page | developers | Diagnostics, terminal, games, controls | `/lab` + redirect |
| `/admin` | client page | owner | Reached by typing `admin`; UI state lost on reload | Hardened admin (§11) |
| `/test-404` | client page | nobody | **Debug page live in production [LIVE 200]**, writes fake leaderboard rows | Delete |
| unknown paths | `not-found.tsx` | everyone | Anomaly mode; nav all "UNKNOWN"; command-only exit | Keep + visible exits |
| `/resume.pdf` | static | recruiters | **Last changed 2026-04-24, which predates the owner's current role** | Replace (owner supplies) |
| `/robots.txt`, `/sitemap.xml` | — | crawlers | 404 [LIVE] | `robots.ts`, `sitemap.ts` |
| `/api/*` | route handlers | — | See §6 | Public responses allow-listed |

**Inbound links to legacy routes:** none are discoverable from the repo. The routes may be shared on the résumé, LinkedIn or elsewhere, so **every legacy route gets a permanent redirect** (`/archive` → `/work`, `/profile` → `/about`, `/uplink` → `/contact`, `/system` → `/lab`), defined in `next.config.ts` `redirects()` so they never render the old pages.

---

## 4. Component and dependency inventory

**Components:** 56 files in `components/` (≈ 6,400 lines), plus 3 hooks, 2 contexts, 1 store and 26 `lib/` modules. The full map is in [PROJECT_CONTEXT.md §3](PROJECT_CONTEXT.md). Re-check results:

| Group | Files | Verdict |
|---|---|---|
| Shell | AppShell, HUD, Navigation, CommandPalette, BootScreen, CRTWrapper, CRTWebGLWrapper(+Safe), SystemAlert, ErrorBoundary | Keep and refactor (nav labels, dialog semantics, CRT budget, boot gating) |
| Home | HeroCore, IdentityPanel, ActivityFeed, QuickNav, SystemSummary | HeroCore/IdentityPanel rebuilt; ActivityFeed and SystemSummary removed from Home (fake data) |
| Profile | SkillTree, ExperienceLog, EducationBlock, Achievements | Rebuilt as server components on `/about` |
| Archive | ProjectCard, ProjectDetail, FilterBar | ProjectCard rebuilt (no link-in-button); ProjectDetail becomes the `/work/[slug]` page; FilterBar dropped while there are fewer than 8 projects |
| Contact | TerminalForm, StatusConsole, QuickCommands | TerminalForm rebuilt accessibly; StatusConsole becomes desktop-only decoration beside the form |
| System → Lab | SystemPanel, SystemMetrics, ModuleStatus, SystemLogs, CommandTerminal, AudioControl, DisplayControl, CRTControl, SystemActions, AnomalyTerminal, games/* | Move to `/lab`; settings consolidated into one Display-settings panel |
| Admin | ProjectEditor, SiteConfigEditor (ProfileEditor unused) | Rebuilt in Phase 5 |
| **Dead code** | ASCIIEngine(+Safe), AsciiShaderMaterial, SceneObjects, EasterEggEngine, LabGrid, LabCard, LabModules, LabViewer, GameOverScreen, NicknamePrompt, LeaderboardDisplay, system/SyncStatusBar, system/index.ts, admin/ProfileEditor, hooks/useGameSession | Confirmed still unimported (TECHNICAL_AUDIT M-02). Delete in Phase 1; ideas worth keeping (easter eggs) are noted in the LAB backlog |

**Dependencies** (`package.json`, re-checked):

| Package | Status | Action |
|---|---|---|
| `next` 16.2.4, `eslint-config-next` 16.2.4 | Published critical advisories (see §6) | Upgrade within 16.x in Phase 0 |
| `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` | Imported only by dead code | Remove |
| `framer-motion` | Not imported anywhere | Remove. **No animation library is added**, because CSS transitions/keyframes cover every motion in §5 |
| `nodemailer`, `@types/nodemailer` | Unused; nodemailer carries advisories | Remove |
| `@vercel/analytics` | Key duplicated in `package.json` | Dedupe |
| `zod` | Imported by `lib/safety/validation.ts`, **not declared** | Declare as a direct dependency |
| `@types/bcryptjs` | In `dependencies` | Move to `devDependencies` |
| `jose`, `bcryptjs`, `firebase-admin`, `@octokit/rest`, `resend` | In use | Keep. Auth libraries are re-evaluated in §11.4 |

**Candidate additions (each must be justified when proposed):**
- `@axe-core/playwright` and `@playwright/test` as **dev-only** dependencies, for automated accessibility and e2e checks.
- An OTP library only if TOTP is chosen in §13. Nothing else is planned.

---

## 5. Animation and interaction inventory

Full table: [modernisation/animation-inventory.md](modernisation/animation-inventory.md) has **43 entries (AN-01…AN-43)**. Each gives the file and line, trigger, duration, easing, frequency, properties, cost, accessibility and mobile impact, and a recommendation. It was built from source plus a compile of `app/globals.css` with the repo's own Tailwind; the browser was not run for it.

**Totals:**
- 14 custom `@keyframes`, plus Tailwind's `pulse` and `bounce`.
- 56 `animate-pulse` uses in 34 files.
- 108 `transition*` classes, 74 of which are `transition-all`.
- 6 requestAnimationFrame loops (5 mounted).
- **Recommendations:** Retain 14 · Modify 18 · Remove 7 · Move to LAB 3 · Remove or LAB 1.

### 5.1 Key findings

| # | Finding | Entries | Consequence |
|---|---|---|---|
| F1 | **No reduced-motion handling at all**: no media query, no `motion-safe:`/`motion-reduce:`, no `matchMedia` | all | WCAG 2.2.2 exposure; confirms the live emulation |
| F2 | The **full-viewport SVG lens filter** (`url(#crt-lens)`) wraps the whole app on tablet/desktop. Any animation inside it (including the always-on flicker layer) likely forces whole-screen filter work every frame | AN-33, AN-01 | Biggest performance cost; also the cause of the doubled glyphs seen live. Profiler confirmation is part of Phase 4 |
| F3 | `.crt-flicker` animates opacity on a **transparent layer** at 6.67 Hz: it does nothing visible but keeps repainting | AN-01 | Remove |
| F4 | The `!important` opacity overrides (`globals.css:234-239`) **block** `animate-pulse` at 4 sites and about 8 `hover:opacity-*` effects | AN-16, DS-2 | Visible bugs; fixed by the token work |
| F5 | **Undefined animation classes** do nothing: `slide-in-from-left`, `slide-in-from-top-1/2`, and `animate-[scan…]` (no `@keyframes scan`). `duration-*` next to `animate-in` changes nothing | AN-19, AN-11, AN-14 | Define or delete |
| F6 | The **page transition never runs on route change** (unkeyed `<main>`), and its `forwards` fill leaves a transform that traps `fixed` overlays | AN-06 | Explains the trapped project overlay |
| F7 | **ActivityFeed remounts all 12 rows every 1–4 s** (unstable keys), plus a click sound if audio is on | AN-12 | Infinite auto-updating motion without pause; removed from Home anyway |
| F8 | **Boot is 7.4–9.8 s by code** (live: 9.4 s desktop); skippable by key or click, but there's **no visible skip button and no touch listener** | AN-32 | Phase 2 gating, Phase 4 redesign |
| F9 | **Flash risk:** nothing exceeds 3 flashes/s. Two single large flashes exist: the boot exit's full-screen `invert(1)` (40 ms) and the anomaly red flash (`bg-red-500`, peak opacity 0.8, 300 ms) | AN-05, AN-07 | Not a 2.3.1 failure numerically, but saturated red over the full viewport is the riskiest case. Remove the invert; replace the red flash with a low-intensity vignette; skip both under reduced motion |
| F10 | Pong/Runner move per frame (2× speed on 120 Hz screens); no game pauses when the tab is hidden | AN-34 | LAB fixes |
| F11 | Existing settings: `crtEnabled` toggles only the lens filter (hidden on mobile); `performanceMode=low` stops flicker, glow and scanline intensity; `DisplayControl` is read-only; `safeMode` has no live consumer; `--anim-speed` is unused | §2 of the inventory | Replaced by the one settings model in §9.4 |
| F12 | `framer-motion` is installed but imported nowhere; `three`/R3F only feed an unmounted ASCII engine | AN-38 | Remove the dependencies; no animation library is needed |

### 5.2 Disposition by motion category (brief §7.2)

| Category | Keep | Change | Remove / move |
|---|---|---|---|
| A. Boot | Log style, power-off collapse | ≤ 2.5 s, `/` first visit only, visible SKIP, tap support, none under reduced motion, `scroll-behavior:auto` | Full-screen invert |
| B. Interaction feedback | Base transitions (AN-20), card hover fill, placeholder fade | Tokens; `transition-colors` instead of `transition-all`; underline via `scaleX`; hover effects only under `@media (hover:hover)`; no `filter` on hover | — |
| C. Ambient CRT | Static scanlines, vignette, soft glow | Glow capped; lens filter off on text pages (boot/hero/lab only, opt-in) | Flicker layer, hero flicker, drifting anomaly scanlines |
| D. Content transitions | Dialog pop-in (scale .95→1), drawer slide | Page fade 200 ms keyed by route; entrance 1 s → ≤ 400 ms; exit animations aligned to unmount | Stacked double entrances |
| E. Glitch / anomaly | Command glitch (AN-09), anomaly theme | Red flash → vignette; red pulse animates opacity only | — |
| F. LAB | Games, typewriter alerts, diagnostics | Delta-time games, pause on hidden tab, FPS sampled on demand | Dead Lab modules and ASCII engine are rebuilt in `/lab` only if the owner wants them |

---

## 6. Security audit, auth flow and public data exposure

Full evidence, with file:line references, the authentication sequence diagram and validation steps: [modernisation/security-baseline.md](modernisation/security-baseline.md). The baseline is **read-only**: no POST was sent to production and no exploit was attempted.

### 6.1 Revalidation of earlier findings

Of the 12 security findings in [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md), **11 are still present and 1 is partly confirmed**:
- **Still present:** C-01, C-02, C-03, C-04, H-01, H-02, H-03, H-06, M-07, M-11 and M-13.
- **Partly confirmed:** M-10. HSTS is present live (Vercel default) and `X-Powered-By` is not seen live, but CSP, frame-ancestors, nosniff, Referrer-Policy and Permissions-Policy are missing.

### 6.2 Findings register (security)

| ID | Sev | Finding | Where | Status | Fix (phase) |
|---|---|---|---|---|---|
| SEC-01 | **Critical** | `next@16.2.4` has 33 advisories, including 5 critical RCE and several middleware/proxy bypasses; the fix is `16.4.6` (current `latest`) | `package.json:24,37` | [RUN] | Upgrade within 16.x, `npm audit fix` (P0) |
| SEC-02 | **Critical** | `/api/sync` accepts the header `x-github-event: schedule` alone as authorisation | `app/api/sync/route.ts:24,27` | [CODE] | Dedicated `CRON_SECRET` with constant-time compare, or GitHub OIDC (P0) |
| SEC-03 | **Critical** (live) | The sync lists repos with GitHub's default visibility/affiliation. `/api/projects` returns every doc, including **1 hidden project whose repo is not public**. Project URLs span 3 GitHub owners | `lib/sync/fetch.ts:25-29`, `lib/sync/store.ts:33`, `app/api/projects/route.ts:11-16` | [LIVE] | Public/owner-only listing; server-side filter; allow-listed response DTO; new projects hidden by default; purge non-public docs; downscope the token (P0) |
| SEC-04 | High (conditional) | Hardcoded fallback JWT key; `Bearer undefined` accepted if the env var is unset | `middleware.ts:4-6`, `lib/admin/auth.ts:5-7`, `app/api/sync/route.ts:25` | [CODE] | Fail closed: secret required and ≥ 32 bytes (P0) |
| SEC-05 | Medium (live) | The admin login name is published as `modifiedBy` on all projects and 6 site-config docs | admin write routes → public GET routes | [LIVE] | Strip it from public DTOs; store an opaque actor id (P0) |
| SEC-06 | Medium | Login throttling is per-instance memory; no lockout; no MFA; bcrypt cost 10 | `app/api/admin/login/route.ts:7-24` | [CODE] | Vercel WAF rule on the login path + Firestore account-scoped counter; bcrypt ≥ 12; MFA (P5) |
| SEC-07 | Medium | One secret both signs sessions and authorises the sync; plain `===` compare | `lib/admin/auth.ts:6`, `app/api/sync/route.ts:25` | [CODE] | Separate `SESSION_SECRET` / `CRON_SECRET`; `timingSafeEqual` (P0) |
| SEC-08 | Medium | Firestore rules allow public reads on 5 collections, including `systemLogs` (usernames, stacks) and `activities` (private commit titles) | `firestore.rules:9-34` | [CODE]; deployed rules UNVERIFIED | Deny all client access (P0, owner deploys) |
| SEC-09 | Medium | No CSP, frame-ancestors, nosniff, Referrer-Policy or Permissions-Policy | `next.config.ts` | [LIVE] | Static header CSP on public pages; nonce CSP on admin (P1) |
| SEC-10 | Medium | Leaderboard POST: no auth, no rate limit, unbounded growth | `app/api/leaderboard/route.ts:48-101` | [CODE] | Shared limit, per-game max, trim to top N (P6) |
| SEC-11 | Medium | Contact API always returns success, has no schema and a hardcoded personal fallback recipient | `app/api/uplink/route.ts:51-189` | [CODE] | zod schema, check the Resend error, env-only recipient, honeypot + shared limit (P3) |
| SEC-12 | Low | Logout only clears the cookie; no server-side revocation or rotation | `app/api/admin/logout/route.ts` | [CODE] | Server-side session store (P5) |
| SEC-13 | Low | Raw `error.message` returned to clients by 11 handlers | see baseline | [CODE] | Generic errors; server-only logs (P1) |
| SEC-14 | Low | `/test-404` live and able to write fake scores | `app/test-404/page.tsx` | [LIVE] | Delete (P0) |
| SEC-15 | Low | Admin-entered URLs not scheme-validated; `window.open` without `noopener` | `lib/safety/validation.ts:32-33`, `app/page.tsx:22` | [CODE] | `https:`/`mailto:` allow-list; anchors (P1) |
| SEC-16 | Low | Cookie `Secure` only when `NODE_ENV=production` | `lib/admin/auth.ts:28` | [CODE] | `__Host-` cookie, always Secure (P5) |
| SEC-17 | Low | Build fails without production secrets (import-time init) | `utils/github.ts`, `utils/firestore.ts` | [CODE] | Lazy getters (P1) |
| SEC-18 | Low | Sync proxy forwards the bearer to a `req.url`-derived URL; personal path in `check-env.js`; `.gitignore` misses `.env.production` | see baseline | [CODE] | Call the sync function directly; delete `check-env.js`; `.env*` + `!.env.example` (P0/P1) |

**Secrets in the client bundle:** none found in source. There are no `NEXT_PUBLIC_*` variables, and no client component imports server modules. The six env vars are all read server-side. A built bundle has not been grepped yet; that check is part of Phase 7.

### 6.3 Authentication flow today (summary)

1. `/admin` is a public prerendered page. It shows the login form only after the visitor types `admin` in a terminal, which is obscurity, not access control.
2. Login uses bcrypt (cost 10) against `internal/config` in Firestore, then sets an HS256 JWT (`{username}`, 2 h) in `amber_admin_token`: HttpOnly, SameSite=Strict, Path=/, `Secure` in production only.
3. `middleware.ts` checks the JWT on `/api/admin/*`, **and every admin route re-checks it with `verifySession`**. This per-route check is the right pattern; Next 16's docs say the proxy must not be the only line of defence ([research §4](modernisation/research-notes.md#4-nextjs-16)).
4. Logout clears the cookie only. There is no revocation, idle timeout, rotation or MFA. The admin UI forgets the session on reload.

**Verdict on the current JWT:** keep `jose` and `bcryptjs`, but **replace the stateless JWT with a server-side session**. Today a stolen token cannot be revoked and there is no idle timeout, which falls short of OWASP's session guidance (idle 15–30 min, absolute 4–8 h, rotate on login, revoke on logout). The design is in §11.4.

### 6.4 Public data exposure: what public APIs may return

| Endpoint | Allowed public fields (allow-list) | Removed |
|---|---|---|
| `/api/projects` (and server reads for `/work`) | `slug, displayName, summary, category, techStack, features, links (repo/live, only if show* flags), featured, sortOrder, caseStudy (published only), updatedYear` | `modifiedBy`, `lastModifiedAt`, `syncStatus`, `priorityScore`, `isHidden`, `isVisible`, raw GitHub fields not shown, **every hidden or draft project** |
| `/api/site-config` | the published content fields per section | `modifiedBy`, `lastModifiedAt`, unused sections (`labModules`, `systemStats`) |
| `/api/leaderboard` | `name, score, date` | — |
| Admin data | never via public routes | — |

Enforced with one zod "public DTO" schema per resource, shared by server reads and route handlers, plus an automated test that fails if any forbidden key appears.

---

## 7. Accessibility audit

The detailed live audit (6 viewports, keyboard pass, reduced-motion emulation, contrast maths) is in [DESIGN_AUDIT_REPORT.md §6](DESIGN_AUDIT_REPORT.md). This table consolidates it with the code findings and maps each item to WCAG 2.2. Criteria text is in [research §1](modernisation/research-notes.md#1-wcag-22-success-criteria).

| ID | Finding | WCAG 2.2 | Evidence | Fix | Phase |
|---|---|---|---|---|---|
| A11Y-01 | 13 animations keep running under `prefers-reduced-motion: reduce`; infinite hero flicker; no in-page pause for ambient motion | 2.2.2 (A), 2.3.3 (AAA, extra target) | [LIVE] emulation | Effects/motion settings + reduced-motion precedence (§9.4); no infinite ambient motion | P2 |
| A11Y-02 | No effect exceeds 3 flashes/s, but there are two single full-viewport flashes: a boot `invert(1)` and a saturated red flash | 2.3.1 (A) | [CODE] AN-05, AN-07 | Remove the invert; replace the red flash with a low-intensity vignette; skip both under reduced motion | P2 |
| A11Y-03 | Number keys 1–5 navigate with no modifier | 2.1.4 (A) | [LIVE] pressing "3" opens /archive | Only when the nav has focus, or remove; Ctrl/Cmd+K stays | P2 |
| A11Y-04 | Project overlay: no `role=dialog`, no Esc, focus not moved or restored, clipped inside `<main>` | 2.1.2, 2.4.3, 4.1.2 | [LIVE] | Case-study pages; any remaining dialog uses native `<dialog>` + `showModal()` | P2/P3 |
| A11Y-05 | Contact inputs unlabelled; packet-type radios are `display:none` | 1.3.1, 3.3.2, 4.1.2, 2.1.1 | [LIVE] 3 unlabelled inputs | Labelled fields, visible native radios, inline errors | P3 |
| A11Y-06 | Inactive nav ≈ 2.7:1; metadata at 10–40 % opacity; 101 uses of 8–9 px text | 1.4.3 (AA), 1.4.4 | [LIVE] contrast maths | Text tokens (DS-5/DS-6) | P2 |
| A11Y-07 | Fixed mobile banner overlaps the tab bar; HUD overlaps the 404 H1 | 2.4.11 (AA), 1.4.10 | [LIVE] y784 vs y787 | Remove the banner; reserve space with padding + `scroll-padding` | P2 |
| A11Y-08 | Terminal output has no live region; terminal input unnamed | 4.1.3 (AA), 4.1.2 | [CODE] | `role=log` / `aria-live=polite`, labelled input | P6 |
| A11Y-09 | Command palette has no combobox semantics or focus trap | 4.1.2, 2.4.3 | [CODE] | APG combobox + listbox pattern | P6 |
| A11Y-10 | No skip link; 404 nav labels all read "UNKNOWN" | 2.4.1 (A), 2.4.6 | [LIVE] | Skip link; real labels in anomaly mode | P2 |
| A11Y-11 | Link nested inside a button (ProjectCard) | 4.1.2 | [CODE] | Single interactive element per card | P3 |
| A11Y-12 | Focus visibility | 2.4.7 | [LIVE] all 13 Home tab stops visible (H-09 partly superseded); other pages and inputs not yet checked | One shared `:focus-visible` ring token | P2 |
| A11Y-13 | Touch targets | 2.5.8 (AA, 24 px) | Mobile chips not yet measured | ≥ 44 px for primary controls, ≥ 24 px everywhere | P2 |
| A11Y-14 | 200 % zoom and text-spacing behaviour | 1.4.4, 1.4.10, 1.4.12 | **Not yet tested** | Test in P2; the inner scroll container (`body` overflow hidden) is a known risk | P2 |
| A11Y-15 | Screen-reader behaviour | 1.3.1, 4.1.2 | **Not yet tested** (no NVDA/VoiceOver run in this environment) | NVDA + Edge pass in P7; owner VoiceOver spot check | P7 |
| A11Y-16 | Games are keyboard-only canvas with no text alternative | 2.1.1, 1.1.1 | [CODE] | Lab-only, clearly optional; a description + controls text; pause on blur | P6 |

**Not claimed:** the site is not WCAG 2.2 AA conformant today, and this plan does not claim it will be until Phase 7's automated and manual checks pass.

---

## 8. Performance bottlenecks

**Baseline measured in the design audit** ([DESIGN_AUDIT_REPORT.md §9](DESIGN_AUDIT_REPORT.md)), headless Edge with PerformanceObserver and CDP throttling. Lighthouse crashed out of memory in this environment, so **no Lighthouse scores exist yet**.

| Metric | Desktop | Mobile (4× CPU, throttled network) |
|---|---|---|
| First visit: boot before content | 9.4 s | 11.1 s |
| Return visit FCP / LCP | ≈ 0.54 s / ≈ 0.54 s | ≈ 2.1 s / ≈ 2.4 s |
| CLS (Home) | — | 0.17 (above the 0.1 "good" threshold) |
| JS transferred | ≈ 212 KB | same |
| INP | **not measured** | **not measured** |

| ID | Bottleneck | Evidence | Fix | Phase |
|---|---|---|---|---|
| PERF-01 | Boot sequence gates every first visit to any route | `components/AppShell.tsx:76-88` | ≤ 2.5 s, `/` only, skippable, none under reduced motion | P4 (gating in P2) |
| PERF-02 | Content fetched client-side after hydration; pages are empty shells | PROJECT_CONTEXT §4 | Server components + `use cache` / `cacheTag`; repo fallbacks | P1 |
| PERF-03 | Layout chosen in JS after mount (desktop assumed on the server) | `hooks/useDeviceType.ts`, §2 | CSS breakpoints | P2 |
| PERF-04 | Full-viewport SVG displacement filter on tablet/desktop | `components/CRTWebGLWrapper.tsx` | Off on text pages; at most the boot screen/hero/lab | P4 |
| PERF-05 | Global 1 Hz store notification re-renders every subscriber | `AppShell.tsx`, `store/useSystemStore.ts` | Selector subscriptions; clock local to the HUD | P1 |
| PERF-06 | Fonts preloaded but unused (wasted bytes, then system fallback) | H-07 | Apply them; load only the weights used | P1 |
| PERF-07 | Firestore pruning reads whole collections on every log; sequential sync | M-05 | Ordered/limited queries or TTL; batched writes | P5 |
| PERF-08 | Unused dependencies installed (three/r3f/framer-motion) | M-01 | Remove (no effect on the bundle today; they're tree-shaken, but they cost installs and audit noise) | P1 |
| PERF-09 | Resilience: when `/api/site-config` fails, the nav renders zero links | H-05 [RUN] | In-repo fallback nav and identity | P1 |

**Targets:** LCP ≤ 2.5 s and CLS ≤ 0.1 on throttled mobile, INP ≤ 200 ms. First content within 1 s of navigation (boot excluded). JS not larger than today's ≈ 212 KB.

---

## 9. Design-system improvement plan

[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) documents the intended "Phosphor Ghost" system. [DESIGN_AUDIT_REPORT.md §14](DESIGN_AUDIT_REPORT.md) proposes the type scale, colour tokens and spacing. This plan **extends that one system rather than adding another**.

### 9.1 Inconsistencies to resolve (re-checked in code)

| # | Inconsistency | Evidence | Resolution |
|---|---|---|---|
| DS-1 | Brand fonts loaded but never applied | `globals.css` defines `--font-family-*`; Tailwind v4 reads `--font-*` (TECHNICAL_AUDIT H-07) | Define `--font-display` / `--font-mono` in `@theme`; set the body default |
| DS-2 | `!important` opacity and colour overrides break hover states | `globals.css` ≈ 234–249 (M-06) | Remove; replace with semantic text tokens |
| DS-3 | Two "glow" colours | `--glow` #FFB000 vs `--color-glow` #FFD580 | One `--color-glow` token |
| DS-4 | Raw Tailwind palette colours and hex values in components | `green-*`, `red-*`, `amber-*` usages | Semantic tokens: `success`, `danger` (anomaly only), `warning` |
| DS-5 | Text sizes 8–10 px used for information | 101 occurrences of `text-[8px]`/`text-[9px]` (H-09) | Minimum 12 px for decoration, 14 px for metadata, 16–18 px for body |
| DS-6 | Opacity used as the text-colour scale (`opacity-10…40`) | Contrast down to ≈ 2.7:1 on nav [LIVE] | Explicit text tokens: `text-primary` (≥ 7:1), `text-secondary` (≥ 4.5:1), `text-decorative` (aria-hidden only) |
| DS-7 | Three device-detection mechanisms; layout chosen in JS | §2 | One CSS-breakpoint layout; JS only for capability checks (`matchMedia`) |
| DS-8 | Undefined classes in markup | `slide-in-from-left`, `slide-in-from-top-1/2`, `xs:`, `--primary-rgb` (LOW list) | Define or delete |
| DS-9 | Motion values scattered as literals | §5 | Motion tokens (§9.3) |
| DS-10 | Global `* { cursor: default }` and hidden scrollbars | `globals.css` | Remove; restore native cursors and a thin themed scrollbar |

### 9.2 Token set (one source in `app/globals.css` `@theme`)

| Category | Tokens |
|---|---|
| Colour | `--color-bg` · `--color-surface-1/2/3` · `--color-border` · `--color-text` · `--color-text-secondary` · `--color-accent` · `--color-glow` · `--color-focus` · `--color-success` · `--color-warning` · `--color-danger` (anomaly theme overrides the same names) |
| Type | `--font-display` (Space Grotesk) · `--font-mono` (JetBrains Mono) · sizes `--text-meta` 0.875rem, `--text-body` 1rem–1.125rem, `--text-lead`, `--text-h3`…`--text-display` (fluid `clamp()`) |
| Space | 4 px base: `--space-1…12` |
| Shape | `--radius-0` (default: square terminal panels) · `--radius-sm` (inputs only) · `--border-hair` 1px |
| Effects | `--glow-text-sm/md` (text-shadow, capped) · `--scanline-opacity` · `--crt-vignette` |
| Motion | see §9.3 |
| Breakpoints | Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280); no custom `xs` |
| States | `:focus-visible` ring 2 px `--color-focus` + 2 px offset; `[aria-current=page]`; `:disabled` 60 % with a non-colour cue; `[aria-invalid=true]` border + icon + text |

### 9.3 Motion tokens

These start from the brief's suggested ranges and are adjusted where the evidence in §5 supports it.

| Token | Value | Use |
|---|---|---|
| `--dur-instant` | 100ms | button press feedback |
| `--dur-fast` | 150ms | hover, focus, toggles |
| `--dur-menu` | 180ms | menus, palette open |
| `--dur-dialog` | 220ms | dialog open/close |
| `--dur-page` | 200ms | route content fade |
| `--dur-glitch` | 250ms | one-shot glitch events (max 350 ms) |
| `--boot-max` | 2500ms | whole boot sequence, skippable from frame 1 |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | entering elements |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | exiting elements |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0.2, 1)` | state changes |
| `--ease-steps` | `steps(4, end)` | terminal/cursor/typewriter effects (keeps the retro feel without smooth tweening) |

**Rules:**
- Animate only `transform` and `opacity`, except the CRT layers, which are static or opacity-only.
- No infinite animation outside the boot cursor and a small LIVE indicator. Both stop under reduced motion and when Effects are off.
- Never chain more than 2 sequential animations.
- Glitches are event-triggered only: route change into anomaly mode, or a terminal command.

### 9.4 Effects and motion settings model

| Setting | Default | Controls | Persisted |
|---|---|---|---|
| **Effects** (master) | ON | CRT overlays, glow, glitch events, boot | `localStorage` `amber_os_v2_settings` (try/catch, safe default) |
| CRT overlay | ON (follows master) | scanlines, vignette, noise; **lens distortion off by default on text pages** | same |
| Glitch events | ON (follows master) | anomaly/route glitches | same |
| Interface motion | Full / Reduced | transitions, page fades | same |
| Sound | OFF | UI sounds (existing) | same |

**Precedence:** `prefers-reduced-motion: reduce` forces *Interface motion = Reduced*, *Glitch = off* and *Boot = instant*. A user can still opt CRT **static** layers back on, but never motion. This is implemented as one `data-motion` / `data-effects` attribute on `<html>`, set before paint by a tiny inline script so there's no flash, plus CSS that keys off both the attribute and `@media (prefers-reduced-motion: reduce)`.

---

## 10. Content and evidence audit

Checked only against **public** evidence (live API, public GitHub metadata) and the owner's own general résumé, which is kept outside this repository. **Nothing here has been written into the site.**

| Item | What the site says | Evidence found | Gap / action |
|---|---|---|---|
| Positioning | "FULL_STACK_ENGINEER_WITH_DATA_INTELLIGENCE" | The owner's current résumé positions them as *Software Developer — Backend (Java, Spring Boot) and Full-Stack (React, TypeScript)*. The brief asks for *Software Developer — AI/ML focus* | The AI/ML evidence is project-level only (PrepWise uses Gemini; Social-Lens is data analysis; Cybertwin has an `ml/` folder). **Owner decision** (§13 D-3) |
| Current role | Not shown | The résumé lists a full-time Software Developer role since Jul 2026 | Add via admin content (Firestore), never in tracked files; confidentiality limits apply (§13 D-4) |
| Experience | One "Trainee" entry, no description | The résumé describes the same internship (Jun–Aug 2025) as "Intern", with one bullet | Owner confirms wording |
| Education | "BCA 2023–present" | The résumé says BCA 2023–2026 | Owner confirms whether the degree is complete |
| `/resume.pdf` | Served live (300 KB) | The repo file was last changed 2026-04-24, before the current role | Owner supplies the current PDF |
| PrepWise | Stack: React, **TypeScript**, Tailwind, Firebase, Gemini | GitHub languages: JavaScript + Python (no TypeScript). The résumé says React + Python (Flask) | Stack claim to correct; the case study is feasible (public repo + live demo) |
| Social-Lens | Python/Tkinter/Pandas analytics | Public repo with README (Python, HTML, TeX) | Case study feasible; no live demo, so screenshots are needed |
| Retro-Portfolio (AMBER_OS) | Lists **Framer Motion**; database "Firestore (planned)" | Framer Motion is not imported; Firestore is in production use | Both claims are wrong. The case study is feasible and evidence is abundant (this repo) |
| Cybertwin | Listed with a React 18 / Vite / Express / TypeScript stack | Public repo (in an organisation account) contains only Python (`main.py`, `ml/`, `prepare.py`); its single listed contributor is **not** the owner's account | **Do not present as the owner's work** until the owner confirms their role and which stack is accurate (§13 D-5) |
| Hidden project | Marked hidden in admin | Still returned by the public API; its repository is not public | Must be removed from public responses (§6) |
| `modifiedBy` | n/a | Present on every project and the site config in public API responses | Remove from public responses (§6) |

The brief names three projects to evaluate: **PrepWise, AMBER_OS and Social-Lens**. All three have public repositories and enough evidence for an honest case study. Results sections are written **only** from facts the owner supplies or the repo proves. Otherwise the section is omitted.

---

## 11. Admin architecture, domain and deployment

### 11.1 What could and could not be verified about the domain

| Question | Answer | Evidence |
|---|---|---|
| Custom domain configured? | **None found.** The code has no hardcoded site URL. The only hostnames are `portfolio-puru-gupta.vercel.app` and `retro-portfolio-opal-xi.vercel.app`, which redirects to it | [LIVE] DNS + HTTP |
| DNS provider | `*.vercel.app` is Vercel's own zone. A custom domain's provider can't be identified until the owner names the domain | [LIVE] |
| Subdomain under `*.vercel.app`? | No official doc supports nesting (`admin.<project>.vercel.app`). A separate project can get its *own* `<name>.vercel.app` | [DOC] + UNVERIFIED community statement ([research §5](modernisation/research-notes.md#5-vercel)) |
| Same-site relationship | `vercel.app` is on the Public Suffix List, so two `*.vercel.app` hosts are **cross-site** (good isolation). `admin.example.com` and `www.example.com` on a custom domain are **same-site**, so cookies must be host-only (`__Host-`) and mutations must check Origin and `Sec-Fetch-Site` | [DOC] |
| Vercel plan | Not visible from here. Hobby is assumed. On Hobby: Vercel Authentication is available on all plans; Password Protection and Trusted IPs are not; 1 WAF rate-limit rule; crons at most daily | [DOC], plan UNVERIFIED |
| Vercel project settings, env vars per environment, preview protection | Not inspected (no Vercel access from this machine) | Owner check (§13) |

**No DNS record or domain will be created or changed** without the owner's explicit go-ahead and confirmed ownership.

### 11.2 Options considered

| Option | Description | Benefits | Drawbacks | Security | Complexity | Verdict |
|---|---|---|---|---|---|---|
| **A. Harden in place** | One project; admin at `/admin` in a route group; server-checked sessions | Smallest change; one deploy; no domain needed | Admin login lives on the public hostname; all secrets in one project | Good if §11.4 is done | Low | **Do first (Phase 5a)** |
| **B. Same repo, two Vercel projects** | The same codebase is deployed twice. `APP_SURFACE=public\|admin` makes `proxy.ts` return 404 for the other surface's routes, and a build-time check refuses to start if admin secrets exist on the public surface | Admin on its own hostname (a separate `*.vercel.app` now, `admin.<domain>` later); Vercel Authentication on **all** admin deployments as an extra free wall; admin secrets (session key, admin credential) absent from the public project | Two projects to configure; preview pairs; Firestore IAM is project-wide, so the public surface still needs a read/write service account for the leaderboard and contact submissions | Stronger separation of secrets and login surface | Medium | **Recommended as Phase 5b**, with or without a custom domain |
| C. Monorepo (separate admin app + shared package) | `apps/web`, `apps/admin`, `packages/shared` | Clean code separation | Restructures the repo; tooling changes (workspaces, Turborepo); duplicated config | Same as B | High | **Not justified**: the admin is a handful of screens and shares types/validation that a folder can hold |
| D. Next.js Multi-Zones | Two apps on one host, split by path | Path-based composition | Only useful for path splits on one domain, which we don't need | — | High | Not applicable |
| E. Separate backend service | API server outside Next | — | New infrastructure with no demonstrated need | — | High | Rejected |

### 11.3 Recommended architecture (B, staged)

```mermaid
flowchart LR
  subgraph Repo["One repository (main)"]
    CODE["Next.js app: app/(public) · app/(admin) · lib/server (DAL, DTOs, zod schemas)"]
  end
  CODE -->|"Vercel project 1, APP_SURFACE=public"| PUB["Public site: portfolio-puru-gupta.vercel.app (later www/apex of custom domain)"]
  CODE -->|"Vercel project 2, APP_SURFACE=admin, Vercel Authentication on all deployments"| ADM["Admin: own *.vercel.app now (later admin.custom-domain)"]
  PUB -->|"read-only public DTOs; leaderboard + contact writes"| FS[(Firestore)]
  ADM -->|"DAL verifySession() on every page, route handler and server action"| FS
  CRON(("Vercel Cron daily or GitHub Actions OIDC")) -->|"POST /api/sync with CRON_SECRET / OIDC token"| PUB
  ADM -->|"manual sync: calls the sync function directly"| GH[(GitHub API, fine-grained public-only token)]
  PUB --> GH
```

- **Cron target stays on the public project.** A protected admin project would need a protection-bypass secret for automated callers ([research §5](modernisation/research-notes.md#5-vercel)).
- **The public surface never has** `SESSION_SECRET` or the admin credential hash. Admin routes return 404 there even if the code ships.
- **Previews:** keep Vercel's default deployment protection on previews for both projects. Preview environments get **separate** secret values (Vercel "Secret" env vars), so a preview never shares the production admin login.
- **When a custom domain is confirmed:** attach apex/`www` to project 1 and `admin.` to project 2 (a CNAME at the registrar, per Vercel docs). Keep the session cookie host-only (`__Host-`). Enrol passkeys **only after** the final admin hostname is fixed, because a WebAuthn credential is bound to its domain (RP ID).

### 11.4 Authentication and session design

| Concern | Design |
|---|---|
| Session | An opaque random session id (32 bytes) in cookie `__Host-amber_admin` (Secure, HttpOnly, SameSite=Strict, Path=/, no Domain). The server-side record is `adminSessions/{sha256(id)}` with `createdAt`, `lastSeenAt`, `expiresAt`, `idleExpiresAt`, `mfa`, and hashed UA/IP for audit |
| Timeouts | Idle 30 min (sliding), absolute 8 h; `expiresAt` checked in code (a Firestore TTL is only clean-up, because it can lag up to 24 h) |
| Rotation / revocation | New id on login and after MFA. Logout deletes the record. "Sign out everywhere" deletes all records. A password change revokes all |
| Verification | `server-only` `lib/server/dal.ts` `verifySession()`, called in **every** admin page, route handler and server action. `proxy.ts` keeps only an optimistic cookie-presence redirect |
| CSRF | SameSite=Strict, plus Origin = Host and `Sec-Fetch-Site: same-origin` on every admin mutation, plus JSON content-type enforcement on route handlers. Server Actions already compare Origin with Host |
| Login protection | Vercel WAF rate-limit rule on the login path, a Firestore per-account failure counter with exponential backoff, generic errors, bcrypt cost ≥ 12, bcrypt run even for unknown users (already done) |
| MFA | **Recommended:** passkey (WebAuthn via `@simplewebauthn/server` + `/browser`) with TOTP as recovery. Fallback option: TOTP only. Decision D-8 |
| Library vs custom | Keep custom (`jose` is no longer needed for sessions; `bcryptjs` stays). Lucia is deprecated, and Auth.js/Better Auth bring multi-user features this single-admin site doesn't need and have no first-party Firestore adapter (UNVERIFIED). Revisit only if more admins are needed |
| Secrets | `SESSION_SECRET` (if any signed values remain), `CRON_SECRET` (separate), `ADMIN_PASSWORD_HASH` stays in Firestore `internal/config`. All required at start-up; no fallbacks |
| Sync authorisation | **Recommended:** Vercel Cron (daily on Hobby) with `Authorization: Bearer CRON_SECRET` compared via `timingSafeEqual`. Alternative: GitHub Actions OIDC verified with `jose` against GitHub's JWKS, pinning `iss`, `aud`, `repository_id`, `ref` and `workflow`. Never request headers alone. Sync stays idempotent because crons can be delayed or duplicated |
| Token | Fine-grained GitHub token: owner's public repos only, read-only metadata/contents, with an expiry. Listing uses `visibility:'public', affiliation:'owner'` as a second guard |

### 11.5 Admin dashboard scope

| Section | Phase | Notes |
|---|---|---|
| Dashboard | 5 | Real counts only: projects (published/draft/hidden), last sync result, unread contact submissions, last 10 audit events. No invented "health" metrics |
| Projects & case studies | 5 | Edit manual fields + case-study sections; `draft`/`published` status; featured; order; **preview** = the real `/work/[slug]` page rendered from the draft, admin-only |
| Profile & experience | 5 | One schema per section (zod, shared with public DTOs); résumé link |
| Contact submissions | 5 | Only if D-7 approves storing them: `contactSubmissions` (deny-all rules), statuses new/reviewed/archived, retention limit, never returned by public APIs |
| GitHub sync | 5 | Status, history (existing `syncHistory`), manual trigger, readable error messages |
| Media | **Deferred** | Recommended start: screenshots committed under `public/work/<slug>/` (no upload surface). An upload manager (Vercel Blob or Firebase Storage, type/size/magic-byte checks) is added only if D-9 asks for it |
| Settings | 5 | Public content toggles; integration status (configured yes/no, never the values) |
| Audit log | 5 | `auditLog` collection: actor id (not the username), action, target, timestamp, hashed IP, result. Never passwords, tokens, session ids or message bodies |

### 11.6 Admin security tests (Phase 5 exit criteria)

Run against **local and preview** deployments, never production:
- unauthenticated page and API access → 401/redirect;
- invalid credentials, generic error;
- expired, idle-expired and revoked sessions rejected;
- direct API requests without the cookie;
- CSRF (foreign Origin, missing `Sec-Fetch-Site`, `text/plain` body) rejected;
- rate limit and backoff enforced;
- unauthorised update and delete denied;
- public DTO leak test (no forbidden keys);
- admin routes return 404 on the public surface;
- preview protection on;
- sync rejected without a valid secret/OIDC token;
- upload validation, if uploads exist.

---

## 12. Target architecture and decisions

| Decision | Options considered | Choice | Reason |
|---|---|---|---|
| Rendering | (a) keep client fetching; (b) server components + cache; (c) fully static content in repo | **(b)**: server components read Firestore through `lib/server/content.ts` with `use cache` + `cacheTag`; admin saves call `revalidateTag(tag, { expire: 0 })`. Small client islands handle the shell, settings, terminal and games | SEO/OG, first paint, resilience. Next 16 replaces `unstable_cache` with `use cache` ([research §4](modernisation/research-notes.md#4-nextjs-16)) |
| Failure mode | — | In-repo **neutral** fallback for nav, name, role line, links and résumé, used when Firestore is unreachable | The portfolio stays usable if dynamic services fail |
| Routes | Keep the old names / rename | `/`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/lab`, anomaly 404; permanent redirects from `/archive`, `/profile`, `/uplink`, `/system` | Brief §3; clear labels; old links keep working |
| Layout | JS device detection / CSS | CSS breakpoints only; desktop left rail, mobile bottom tab bar with labels and safe-area padding | Removes the hydration layout shift; one code path |
| Motion | Add a library / CSS only | **CSS only**, plus tokens (§9.3) and the settings model (§9.4) | Every motion in §5 is transform/opacity; framer-motion is already unused |
| Effects default | ON / OFF | **ON** (brief), with reduced-motion precedence; lens distortion off on text pages | Keeps the identity without blurring reading text |
| Dialogs | Custom / native | Native `<dialog>` + `showModal()` wrapper (focus, Esc and inertness come built in); command palette uses the APG combobox pattern | WAI-ARIA APG; less custom focus code |
| Validation | Ad hoc / zod | zod schemas in `lib/schemas/` shared by admin forms, admin routes and public DTOs | One source of truth; already partly used |
| CSP | Nonce everywhere / static header | Static header CSP on public pages (they stay static); nonce CSP on admin (already dynamic) | A nonce CSP forces dynamic rendering site-wide ([research §4](modernisation/research-notes.md#4-nextjs-16)) |
| Rate limiting | Upstash (new service) / Vercel WAF + Firestore counters | **Vercel WAF rule (login) + Firestore fixed-window counters** for contact and leaderboard | No new vendor; Hobby allows 1 WAF rate-limit rule |
| Tests | Jest/Vitest / Node built-in | `node --test` for unit tests (no new dependency); `@playwright/test` + `@axe-core/playwright` (dev-only) for e2e and accessibility | Minimal new dependencies, each one justified |
| Admin | see §11.2 | A now, then B | §11 |

---

## 13. Decisions that need the owner

Only questions the repository cannot answer are listed. Where a default is given, work proceeds with it unless the owner says otherwise.

| # | Decision | Why it can't be inferred | Recommended default |
|---|---|---|---|
| D-1 | **Approve Phase 0 (security)**, including the **production actions** it needs: deploying, deleting the hidden/non-owned project docs and their `activities` from Firestore, deploying deny-all Firestore rules, and downscoping `GITHUB_TOKEN` | Production data and deploys need explicit approval | Approve; the owner runs or confirms each production step |
| D-2 | **Custom domain:** do you own one, and who is the DNS provider? | Not visible from the repo or DNS | Until answered: Option A, then B on `*.vercel.app` hostnames |
| D-3 | **Positioning line.** The brief says "Software Developer — AI/ML focus"; the current résumé says "Backend (Java, Spring Boot) and Full-Stack (React, TypeScript)", and AI/ML evidence is project-level only | A claim the owner must stand behind | "Software Developer — backend & full-stack, building AI-powered products", or the brief's wording if you prefer |
| D-4 | **Current role on the site:** employer name, title, and what may be said publicly (no confidential details) | Confidentiality is the owner's call. This content would live only in Firestore, never in tracked files | Title + "full-time, since Jul 2026" + 2–3 public-safe bullets you approve |
| D-5 | **Cybertwin:** what was your role? The public repo is Python-only and its single contributor is another account, while the site lists a React/Express stack. Also: confirm deletion of the hidden project's public data | Authorship can't be verified from public data | Hide Cybertwin until confirmed; feature PrepWise, AMBER_OS and Social-Lens |
| D-6 | **Sync scheduler:** where does the current external cron live, and may it be replaced by a daily Vercel Cron (or GitHub Actions OIDC)? | Not in this repo | Daily Vercel Cron + manual admin trigger |
| D-7 | **Contact:** show your email address publicly? Store submissions in Firestore for an admin inbox (with a retention period, e.g. 180 days)? Verify a sending domain in Resend (needs a custom domain), or keep the Resend test sender? | Privacy and provider choices | Show the email; store submissions for 180 days; keep the test sender until a domain exists |
| D-8 | **Admin MFA:** passkey + TOTP recovery / TOTP only / password only for now | Device and recovery preference | Passkey + TOTP. Enrol passkeys only once the admin hostname is final |
| D-9 | **Media:** screenshots committed in the repo, or an upload manager (needs Vercel Blob or Firebase Storage)? | Adds a storage service | Repo-committed screenshots |
| D-10 | **Games and leaderboard:** keep public score submission (rate-limited, capped), or local-only scores? | Product choice | Keep, with limits |
| D-11 | **Fresh résumé PDF and verified content** (education status, internship wording, project results you can stand behind) | Only the owner has them | Supply when Phase 3 starts; Phases 0–2 don't need them |
| D-12 | **Deploy authority:** pushes to `main` deploy to production. Should each phase end with me opening a branch for you to merge, or may I push to `main` after you approve each phase report? | Outward-facing action | Branch per phase; you merge |
| D-13 | **Repo housekeeping:** commit the ≈ 10 MB of design-audit screenshots? `docs.zip` (10.7 MB, untracked, created today) — keep out of git? | Repo-size preference | Commit `annotated/` + `d1440_*` + `m390_*` only; add `docs.zip` to `.gitignore` |

---

## 14. Prioritised implementation roadmap

This replaces the stage ordering in [UPGRADE_ROADMAP.md](UPGRADE_ROADMAP.md). Its items are folded in by ID. Every phase ships on its own branch, as small reviewable commits, and is **not complete until its exit criteria pass**.

### Phase 0 — Security baseline (≈ 1 day of work, plus owner production steps)

| # | Item | Fixes | Exit criteria |
|---|---|---|---|
| 0.1 | `next` and `eslint-config-next` → 16.4.6; `npm audit fix` (non-breaking only); `middleware.ts` → `proxy.ts`; remove nodemailer | SEC-01, M-16 | `npm audit --omit=dev`: no `next` entries, no critical; build and `tsc` pass; lint count not higher |
| 0.2 | Sync authorisation: delete the header path; `CRON_SECRET` + `timingSafeEqual`; 401 when unset; admin sync calls the function directly | SEC-02, SEC-07, SEC-18 | Unit test: header-only request → 401; valid secret → 200 (local) |
| 0.3 | Fail-closed secrets (`lib/server/env.ts`, zod, ≥ 32 bytes, no fallback); separate session secret | SEC-04 | Test: missing secret throws; a token signed with the old fallback → 401 |
| 0.4 | Public DTO allow-lists for projects and site-config; server-side hidden/draft filter; `modifiedBy` stripped; sync lists `visibility:'public', affiliation:'owner'`; new projects hidden by default | SEC-03, SEC-05 | Automated leak test: no forbidden keys, no hidden items; **live** check after deploy |
| 0.5 | Delete `/test-404` and `check-env.js`; `.gitignore` `.env*` with `!.env.example` | SEC-14, SEC-18 | Live `/test-404` → 404 |
| 0.6 | Deny-all `firestore.rules` | SEC-08 | Rules emulator test (or Rules Playground); owner deploys |
| 0.7 | **Owner production steps (D-1):** deploy; purge non-public project and activity docs; rotate `ADMIN_SYNC_SECRET` (it may have been exposed through reuse); downscope the GitHub token; set new env vars (as Vercel Secret type) for Production and Preview separately; update the scheduler | — | Live API shows only public projects; old token revoked |

### Phase 1 — Architecture and foundation

| # | Item | Fixes |
|---|---|---|
| 1.1 | Dependency cleanup (three/R3F/drei, framer-motion, @types moves, declare zod, dedupe analytics) | M-01 |
| 1.2 | Dead-code removal (list in §4) | M-02 |
| 1.3 | Lazy server clients; the build works with an empty env | SEC-17, H-06 |
| 1.4 | `lib/server/` DAL: `content.ts` (cached reads + fallbacks), `dto.ts`, `env.ts`; `lib/schemas/` zod content models, including the **case-study schema** (§10 sections, `status: draft\|published`) | H-05 |
| 1.5 | Design tokens + fonts (DS-1…DS-10) and motion tokens (§9.3), no visual redesign yet | H-07, M-06 |
| 1.6 | Store selectors; HUD-local clock | M-03 |
| 1.7 | Security headers (public static CSP); generic errors; URL scheme validation | SEC-09, SEC-13, SEC-15 |
| 1.8 | CI: GitHub Actions running `npm ci`, `tsc`, lint, `node --test` and build (no secrets) | M-09 (lint to zero is tracked here) |

**Exit:**
- builds with an empty env;
- CI green;
- computed fonts are Space Grotesk / JetBrains Mono;
- no visual regressions beyond the font fix (screenshot diff at 1440 and 390);
- `curl -I` shows the headers.

### Phase 2 — Navigation and accessibility foundations

- **Shell:**
  - new route structure with redirects;
  - CSS-only layout;
  - left-rail nav with visible labels and `aria-current`;
  - mobile bottom tab bar (labels, safe-area, ≥ 44 px);
  - skip link and landmarks;
  - per-page `<h1>` and titles.
- **Keyboard and settings:**
  - number-key shortcuts removed or scoped;
  - focus ring token;
  - reduced-motion + Effects settings model (§9.4) with the pre-paint script;
  - boot gating (`/` first visit only, skippable, none under reduced motion);
  - flash removals (F9);
  - fixed-overlay fixes (A11Y-07).
- Contrast and type tokens applied site-wide (A11Y-06).
- **Exit:** axe shows 0 serious/critical issues on all public routes, at 390 and 1440, with Effects on and off; a keyboard-only run of every route; 200 % zoom with no horizontal scroll at 1280; reduced-motion emulation shows no infinite animations.

### Phase 3 — Public portfolio

Home (W2), Work (W3), case studies `/work/[slug]` (W4), About (W5), Contact (W6), and 404 exits (W8), following the [wireframes](design-audit/wireframes.md).
- **Metadata:** `generateMetadata`, an OG image per case study, `sitemap.ts`, `robots.ts`, Person JSON-LD.
- **Contact hardening:** SEC-11, plus optional storage (D-7).
- **Content:** entered through the existing admin by the owner, or by me from facts the owner supplies (D-3, D-4, D-5, D-11). The three case studies (PrepWise, AMBER_OS, Social-Lens) are drafted from repo evidence and marked `draft` until the owner approves them.
- **Exit:**
  - view-source contains the real content;
  - every page works with Firestore down (fallback);
  - each case-study URL loads directly and has OG tags;
  - contact errors show correctly (forced Resend failure);
  - Lighthouse run on a machine or CI that can complete it.

### Phase 4 — Motion and immersive experience

- **Boot:** a ≤ 2.5 s redesign.
- **CRT budget:** the lens filter only where opt-in or on non-text views; flicker layer removed.
- **Transitions:** route transitions keyed by path; dialog transitions; tokenised durations everywhere (AN-11…AN-30); one-shot glitch events.
- **Exit:**
  - Performance-panel profile before and after: scrolling `/work` at 1440 with Effects on holds ≥ 55 fps on the test machine;
  - no long tasks over 50 ms caused by decoration;
  - throttled-mobile CLS ≤ 0.1.

### Phase 5 — Admin application

- **5a (Option A):** route group, server-side sessions (§11.4), DAL checks everywhere, the real login page (no terminal gate), MFA (D-8), and the dashboard sections in §11.5. Also an audit log, sync management, Firestore pruning fixes (PERF-07), and the WAF rule (owner configures it in Vercel).
- **5b (Option B):** a second Vercel project with `APP_SURFACE`, a secret-separation start-up check, and Vercel Authentication. Domain attachment happens only after D-2.
- **Exit:** every test in §11.6 passes on local and preview.

### Phase 6 — LAB

- **Moves:** the terminal, games, diagnostics and display settings move to `/lab`.
- **Shared command engine:** the command palette uses the shared command engine (APG combobox), and `admin` is removed from public commands.
- **Games:** delta-time movement, pause on hidden tab, and touch controls (or touch-disabled games hidden).
- **Leaderboard and terminal:** leaderboard limits (SEC-10); the terminal gets `role=log`.
- "How AMBER_OS was built" links to its case study.

### Phase 7 — Validation and release

Run the full checklist in §15 against a preview deployment. Then do a production deploy (per D-12), followed by live verification of the redirects, headers, API DTOs and robots/sitemap. Report what passed and what didn't.

### Dependency graph

```mermaid
flowchart LR
  P0[P0 security] --> P1[P1 foundation]
  P1 --> P2[P2 nav and a11y]
  P1 --> P5a[P5a admin hardening]
  P2 --> P3[P3 public portfolio]
  P2 --> P4[P4 motion]
  P3 --> P6[P6 lab]
  P4 --> P6
  P5a --> P5b[P5b split deployment]
  D2[(D-2 domain)] -.-> P5b
  OWNER[(Owner content D-3 D-4 D-5 D-11)] -.-> P3
  P3 & P4 & P5b & P6 --> P7[P7 validation and release]
```

Phase 5a can run in parallel with Phases 2–4 if wanted, because it touches different files.

---

## 15. Testing strategy and acceptance checklist

### 15.1 Tooling

| Layer | Tool | New dependency? |
|---|---|---|
| Types, lint, build | `tsc`, ESLint, `next build` | No |
| Unit (auth, DTOs, schemas, rate limiting, sync auth) | `node --test` with type stripping | No |
| E2E, responsive screenshots, keyboard flows | `@playwright/test` | Yes, dev only |
| Automated accessibility | `@axe-core/playwright` | Yes, dev only |
| Performance | Lighthouse (CI or a machine with enough memory; it ran out of memory here) and Chrome Performance-panel traces; PerformanceObserver scripts for LCP/CLS/INP | No (run via `npx`) |
| Firestore rules | Firebase emulator or Rules Playground | Owner tooling |
| Screen reader | NVDA + Edge (manual); owner VoiceOver spot check | — |

Tests that touch the network use local servers or preview deployments. **Nothing is tested destructively against production.** No result is reported unless the command actually ran, and the output is quoted in the phase report.

### 15.2 Acceptance checklist (each phase ticks its rows)

| Area | Check |
|---|---|
| Functional | Every public route returns 200; legacy routes give a 308 to the new ones; `/work/[slug]` loads directly; contact success and failure states; résumé link; terminal commands; settings persist across reloads (and the page works when storage is blocked); admin CRUD as authorised; error and empty states |
| Accessibility | Keyboard-only pass of every route; visible focus; skip link; dialog focus in, Esc and focus restore; axe 0 serious/critical; contrast tokens ≥ 4.5:1 (text) and ≥ 3:1 (UI); 200 % zoom with no horizontal scroll; text-spacing bookmarklet; reduced-motion emulation; ≥ 24 px targets everywhere and ≥ 44 px primary; NVDA pass |
| Security | §11.6 list; public DTO leak test; `npm audit --omit=dev` with no critical/high in direct dependencies; built client bundle grepped for secret names and values; headers present; `/test-404` gone; sync rejects header-only requests |
| Performance | Before/after table: LCP, CLS, INP, JS KB, boot time, fps while scrolling with Effects on; Firestore-down behaviour |
| Visual | Screenshots at 360, 390, 768, 1024, 1366, 1440 and 1920; Effects on and off; reduced motion; anomaly mode; portrait and landscape on mobile |

---

## 16. Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Private repo data already cached or indexed (search engines, archive services) before Phase 0 | Medium | High | Ship Phase 0 first; purge the docs; the owner can check search results for the hidden project's name |
| R-02 | The Next 16.2 → 16.4 upgrade changes behaviour (`proxy` rename, caching APIs) | Medium | Medium | Separate commit; build plus a smoke test of every route and admin login on a preview |
| R-03 | The external cron breaks when the header path is removed | High (by design) | Low | D-6: switch to Vercel Cron in the same release; sync stays manually triggerable |
| R-04 | Rotating secrets logs the owner out, or breaks the scheduler | Medium | Low | Planned rotation step in 0.7 with a checklist |
| R-05 | Server rendering exposes Firestore latency and outages on page loads | Medium | Medium | `use cache` + tags; neutral fallbacks; timeouts |
| R-06 | Redirects break existing deep links or bookmarks | Low | Medium | Permanent redirects for every legacy route; tested in Phase 7 |
| R-07 | Toning down effects dilutes the identity | Medium | Medium | Effects default ON; the immersive parts are preserved in boot/hero/lab; owner reviews screenshots at each phase |
| R-08 | Content claims that can't be verified (positioning, Cybertwin, results) | High today | High | D-3/D-5; case studies stay `draft` until approved; results only from evidence |
| R-09 | Confidential employer information reaches the site or repo | Low | High | Employer content only via admin/Firestore, approved by the owner; nothing in tracked files; pre-commit hooks already block certain names |
| R-10 | Two Vercel projects drift in configuration (Option B) | Medium | Medium | A start-up check of required and forbidden env vars per surface; a documented setup checklist |
| R-11 | Passkeys enrolled on a temporary hostname become invalid after the domain move | Medium | Low | Enrol only after D-2 is settled; TOTP as recovery |
| R-12 | Hobby limits (1 WAF rate rule, daily cron) are insufficient | Low | Low | Firestore counters as a second layer; daily sync is enough for a portfolio |
| R-13 | Lighthouse can't run in this environment | High | Low | Use CI or another machine; meanwhile use PerformanceObserver traces, documented as such |
| R-14 | Large docs and assets bloat the repo | Medium | Low | D-13 |
| R-15 | Merging to `main` deploys to production unexpectedly | Medium | High | D-12: branch per phase; the owner merges |

---

## 17. Documentation maintenance

During implementation, the docs listed below are updated in the **same change** as the code they describe. Each phase ends with a short engineering report appended to [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md), recording:
- what changed and why;
- the files affected;
- dependencies added or removed;
- the tests run, with their real output;
- outstanding issues;
- rollback steps.

| Doc | Updated when |
|---|---|
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | Routes, architecture, data model or env vars change |
| [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) | A finding is fixed (status + commit) or a new one is found |
| [UPGRADE_ROADMAP.md](UPGRADE_ROADMAP.md) | It now points to §14 of this plan as the active roadmap; items are ticked there |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Tokens, components or motion rules change |
| [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md) | Every phase |
| This plan | Decisions are recorded in §13 as they are made |
