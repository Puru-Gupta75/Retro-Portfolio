# AMBER_OS redesign: comparative audit (old live site vs new local site)

Status: analysis only. No application code was changed for this document.

| | Baseline A: old live site | Baseline B: new local site |
|---|---|---|
| Code | commit `647df8f` (live at portfolio-puru-gupta.vercel.app) | `HEAD` of `redesign/amber-os-2` (same tip as `modernise/phase-0-security`) |
| Routes | `/`, `/archive`, `/profile`, `/uplink`, `/system`, 404 | `/`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/lab`, 404 |
| Rendering | Client-rendered, content fetched in the browser; everything scrolls inside a fixed CRT frame | Server-rendered (ISR, `revalidate = 300`); the document scrolls |
| Screenshots | `<work>/retro-portfolio-compare/live/*` (clipped to one viewport, because the old page scrolls inside a fixed frame) | `<work>/retro-portfolio-compare/local/*` (full page) |

Both sets of screenshots use the same real content (files `01-home`, `02-work`, `03-about`, `04-contact`, `05-lab`, `06-case-study` (local only), `07-not-found`, each `_desktop` 1440×900 and `_mobile` 390×844).

**Related documents (not repeated here):** [DESIGN_AUDIT_REPORT.md](DESIGN_AUDIT_REPORT.md) (the earlier audit of the old site), [modernisation/animation-inventory.md](modernisation/animation-inventory.md) (AN-01…AN-43, every old animation), [PROJECT_CHANGELOG.md](PROJECT_CHANGELOG.md) (phases 0–7, what changed and why), [design-audit/ia-and-journeys.md](design-audit/ia-and-journeys.md) (IA and journeys).

**Reference conventions.** Old code is cited as `path@647df8f:line` (read with `git show 647df8f:<path>`). New code is cited as `path:line` at the current `HEAD`. "Dead" means the code exists but nothing renders it.

**Verdicts.** RESTORE = bring back as it was. REDESIGN = bring back the idea, changed (honest data, accessible, lighter). REMOVE = do not bring back (reason given). KEEP = new behaviour that stays.

---

## 0. Summary

1. **The redesign kept the IA and fixed the substance, but it lost most of the surface identity.** The new site has the same palette tokens, the same scanline gradients and the same glow utilities, but they are used on far fewer elements, and the strongest identity cues are gone: full-screen RGB chromatic aberration (now opt-in and off), the curved screen bezel, the four-corner HUD, photo scanline/tint/bracket treatment, card hover inversion, snake-case terminal headings, footer metadata lines, the binary backdrop and the page glitch-in.
2. **Several things the brief asks to "restore" never existed in the old public UI.** The old Archive card had no featured indicator and no tech tags (`components/ProjectCard.tsx@647df8f:11-70`); `isFeatured` was only used for sorting (`lib/sync/scoring.ts@647df8f:21`). The Tree/Matrix toggle on the old skill tree had no click handler (`components/SkillTree.tsx@647df8f:42-43`). The old timeline showed a hard-coded `202X` instead of a date (`app/archive/page.tsx@647df8f:164`). These are new work, not restoration.
3. **Most old "system" numbers were not real.** FPS and device memory on `/system` were real browser readings; the clock was real; "UPTIME" was a real session timer with a misleading name. Latency `0.02ms`, uptime `99.99%`, `LOAD_FACTOR: 75%`, the hardware summary, module availability, display specs, the uplink encryption log and the activity-feed timestamps were hard-coded, random or owner-typed fiction (section 10).
4. **The real data supports filters and a timeline, with limits.** 4 visible projects, each in a different category (AI, OTHER, FULLSTACK, DATA), one featured, two with a live demo, three with a public source link, and a real `lastUpdated` date on each (last GitHub activity, not a start date). See section 9.

---

## 1. Global shell (applies to every page)

### Old (647df8f)

| Feature | Evidence | Notes |
|---|---|---|
| Fixed CRT frame: whole app inside `.crt-frame > .crt-screen`, content scrolls in `.crt-content` | `components/CRTWrapper.tsx@647df8f:10-36`; `app/globals.css@647df8f:694-828` | Curved screen via `border-radius: 2% / 3%` and `clip-path: ellipse(99.5% 99% at 50% 50%)` (`globals.css@647df8f:715-716`) |
| Full-viewport SVG lens: barrel distortion + RGB channel split | `components/CRTWebGLWrapper.tsx@647df8f:35-36` (scale 3.0 / dx 1.6 desktop; 2.2 / 1.2 tablet; 1.0 / 0.8 low-perf), `:45-82`, applied at `:89` | On by default (`context/SystemContext.tsx@647df8f:40`), desktop and tablet; the red/blue fringing is visible in every live desktop screenshot |
| Four-corner HUD: `SYS_VER: 1.2.0` / `LOC: DELHI_IN` (top-left), `TIME` / `UPTIME` (top-right), `STATUS: ACTIVE // PHOSPHOR_AMBER` (bottom-left), `MODULES: CORE, UI, DATA, GLITCH` (bottom-right) | `components/HUD.tsx@647df8f:90-112` | Fixed, `pointer-events-none`, 10 px, 60% opacity. On mobile it overlaps content (`<work>/retro-portfolio-compare/live/01-home_mobile.png`) |
| Bottom-centre tag `[ SECURE TERMINAL CONNECTION // AMBER_OS_v1.2 ]` | `components/AppShell.tsx@647df8f:176-181` | Decorative |
| Numbered left rail `[01] HOME … [05] SYSTEM`, labels from Firestore `navigation` | `components/Navigation.tsx@647df8f:122-175` | Active item: amber block, black text, `phosphor-glow`, `scale-110` (`:155-158`); hover underline sweep (`:164-166`); hover/click sounds (`:133-139`) |
| Digit shortcuts 1–5 and the hint `PRESS [1-5] TO NAVIGATE` | `Navigation.tsx@647df8f:44-66`, `:172-174` | Single-key shortcuts, no way to turn them off (WCAG 2.1.4) |
| Mobile bottom tab bar | `Navigation.tsx@647df8f:76-119` | No CRT layers on mobile (`AppShell.tsx@647df8f:205-211`) |
| Page entrance `glitch-in` (translate + skew) on `<main>` | `AppShell.tsx@647df8f:162`; keyframes `globals.css@647df8f:87-102` | Ran on first load only (AN-06) |
| Per-page `animate-in slide-in-from-bottom-4 anim-duration-1000` | e.g. `app/page.tsx@647df8f:45` | 1 s (AN-11) |
| Boot sequence, about 7–10 s, numbered lines `000…`, fictional hardware log | `components/BootScreen.tsx@647df8f:30-111`; `hooks/useBootSequence.ts@647df8f:3-31` | First visit only; exit with `glitch-exit` including a full-screen `invert(1)` (AN-05) |
| Command palette with a random `ID:` regenerated on every render | `components/CommandPalette.tsx@647df8f:110` | |
| Footer metadata line per page, e.g. `_ _ _ TERMINAL_SESSION_ACTIVE // ROOT_ENVIRONMENT_READY _ _ _` | `app/page.tsx@647df8f:123-125`, `app/archive/page.tsx@647df8f:190-192`, `app/profile/page.tsx@647df8f:69-71`, `app/uplink/page.tsx@647df8f:93-95`, `app/system/page.tsx@647df8f:97-99` | Decorative; 9 px at 10–20% opacity |

### New (HEAD)

| Feature | Evidence |
|---|---|
| Document scroll, `app-main` padded for fixed bars | `app/globals.css:249-259`; `components/AppShell.tsx:154-205` |
| Fixed, non-animated CRT overlay (glow, curvature, scanlines, vignette, reflection), hidden < 640 px and when effects are off | `components/CrtOverlay.tsx:12-20`; `app/globals.css:278-335`, `:358-368` |
| Lens filter: same SVG technique, fixed `scale="2.2"`, `dx` ±1.2, **off by default**, main content only, md+ | `components/CrtOverlay.tsx:27-43`; `app/globals.css:350-356`; `lib/settings.ts:28-31` |
| One top HUD bar: brand link, `LOC: DELHI_IN`, `TIME`, `SESSION`, Display settings | `components/HUD.tsx:89-141` |
| Rail/tab bar from code, `[01]…[05]` ids (desktop), active amber block with `phosphor-glow`, `Ctrl+K · command` hint | `components/Navigation.tsx:43-93`; `lib/navigation.ts:17-23` |
| No digit shortcuts (by design, `Navigation.tsx:16`) | |
| Route fade 200 ms (opacity only) on every navigation | `app/template.tsx:6-8`; `app/globals.css:410-412` |
| Boot ≈ 2.4 s, 7 lines, exit is a scaleY collapse with no inversion | `hooks/useBootSequence.ts:7-26`; `app/globals.css:416-425` |
| Display settings: CRT effects, Reduce motion, Lens, Sounds | `components/DisplaySettings.tsx`; `lib/settings.ts:28-31` |
| Legacy redirects `/archive → /work`, `/profile → /about`, `/uplink → /contact`, `/system → /lab` | `lib/navigation.ts:25-30` |

### Improved / regressed / lost

- **Improved:** native scrolling, zoom and find-in-page; no fixed HUD over content on mobile; skip link; visible focus ring (`app/globals.css:186-189`); reduced-motion support (`:226-246`); settings applied before first paint; boot cut from 7–10 s to 2.4 s with a skip.
- **Regressed / lost identity:** curved screen bezel (no `.crt-screen` clip in the new CSS); chromatic aberration off by default; four-corner HUD collapsed into one bar; bottom-centre tag gone; nav hover underline and active `scale-110` gone; page `glitch-in` replaced by a plain fade; footer metadata lines gone; boot line numbers gone (`components/BootScreen.tsx:1-67` has no counter column).

### Verdicts

| Item | Verdict | Reason / direction |
|---|---|---|
| CRT overlay (scanlines, vignette, curvature, reflection, inner glow) | KEEP | Same gradients as old, now fixed and non-animated |
| Curved screen bezel | REDESIGN | Bring back as a fixed, `pointer-events:none` frame (rounded inner mask/vignette) on md+ only; do not clip the scrolling document |
| Full-screen chromatic aberration | REDESIGN | Default: cheap `.chromatic`-style text-shadow on display headings and the active nav block only. Keep the full SVG lens opt-in (it softens body text and was the largest paint cost, AN-33) |
| Four-corner HUD | REDESIGN | Keep the top bar; on lg+ add bottom-corner status lines with honest values (section 10). No overlap on mobile |
| `SYS_VER: 1.2.0`, `MODULES: CORE, UI, DATA, GLITCH` | REDESIGN | Allowed as labelled decoration, or replace with real build data (package version or commit short SHA at build time) |
| Bottom-centre `[ SECURE TERMINAL CONNECTION … ]` | REMOVE | Claims a security property the site does not provide |
| Nav `[NN]` ids, active block | KEEP | Already present |
| Nav hover underline sweep | RESTORE | Use `transform: scaleX()` instead of `width` (AN-26) |
| Active nav `scale-110` | REMOVE | Shifts layout of the label; the amber block is enough |
| Digit shortcuts 1–5 | REDESIGN | Only with a modifier (Alt+1…5) or a setting that can turn them off (WCAG 2.1.4); show the hint only on md+ |
| Page `glitch-in` | REDESIGN | ≤250 ms one-shot (small translate + 2–3 stepped opacity frames, no skew on body text), effects on and motion full only; otherwise the current fade |
| Footer metadata lines | REDESIGN | Bring back, ≥ 4.5:1 or `aria-hidden` decoration, with honest text (e.g. `END_OF_INDEX // 04 RECORDS`) |
| Boot line numbers `000…` | RESTORE | Pure decoration, `aria-hidden` |
| Old fictional boot log (131072MB RAM, 42 legacy projects, AI core…) | REMOVE | Fiction presented as system facts (section 10) |

---

## 2. Home `/`

Screens: `<work>/retro-portfolio-compare/live/01-home_desktop.png` vs `<work>/retro-portfolio-compare/local/01-home_desktop.png`.

### Old features (code)

| Feature | Evidence | Behaviour, incl. what screenshots don't show |
|---|---|---|
| Hero core: `:: SYSTEM_ONLINE` pulse, giant `PURU_GUPTA` (`text-8xl`, `text-glow animate-flicker`), tagline between two hairlines | `components/HeroCore.tsx@647df8f:18-32` | `SYSTEM_ONLINE` is `identity.systemStatus` from Firestore (owner-typed). Flicker is a 3% opacity change at 6.67 Hz (AN-02) |
| Binary backdrop `10101010101010101` at 3% opacity, `10vw` | `HeroCore.tsx@647df8f:13-15` | Visible behind the name in the live screenshot |
| Four anchor dots at the hero corners | `HeroCore.tsx@647df8f:36-39` | |
| Portrait with amber `mix-blend-color` tint, 2/4 px scanlines, radial vignette, `SCAN_ACTIVE` and `ID::PURU_GUPTA` labels, four corner brackets, hover border glow | `app/page.tsx@647df8f:54-98` (tint `:66`, scanlines `:69-75`, vignette `:78-84`, labels `:87-88`, brackets `:91-94`, hover `:97`) | |
| Quick links GITHUB / LINKEDIN / EMAIL / RESUME as terminal buttons; EMAIL copies to clipboard and shows `COPIED!` for 2 s | `app/page.tsx@647df8f:11-41` | Data: `uplink.commands` in Firestore |
| `> SYSTEM_ACTIVITY_FEED` with `● LIVE` | `components/ActivityFeed.tsx@647df8f:130-169` | See below: not activity |
| `> MODULE_DIRECT_ACCESS`: tiles per nav item except Home, `[ ACCESS_0x02 ]` on the right | `components/QuickNav.tsx@647df8f:10-31` | Hover: border to 40%, `text-glow` on label, id fades in |
| `> HARDWARE_SUMMARY`: 5 owner-typed stats + a fake 75% load bar | `components/SystemSummary.tsx@647df8f:8-31` | `LOAD_FACTOR: 75%` and `w-3/4` are hard-coded (`:29-31`) |
| Footer `_ _ _ TERMINAL_SESSION_ACTIVE // ROOT_ENVIRONMENT_READY _ _ _` | `app/page.tsx@647df8f:123-125` | |

**Activity feed: data source and behaviour** (`components/ActivityFeed.tsx@647df8f`)

- Source priority (`:74-85`): (1) an admin override list `uplink.activityLogs` (not present in the real data: `site-config.json` has no `activityLogs`); (2) lines **built from project names, descriptions and skill lists** (`:18-51`): `[PROJECT] NAME`, `[INFO] first 57 chars of description`, `[SKILL:FRONTEND] React · Next.js…`; (3) three boot placeholders while loading (`:9-13`).
- Timestamps are **the moment each line is displayed** (`new Date()`, `:91-98`), not when anything happened.
- Cadence is **random**: a new line every 1–4 s forever (`:108-117`), keeps the last 12, plays a click sound each time if audio is on (`:114`), and re-animates all rows on each tick (AN-12).
- `● LIVE` badge (`:136`) and a blinking `cursor-block` (`:166`).
- Verdict: the words are real data, but the "feed", "LIVE" and timestamps are **simulated**.

### New features (HEAD)

| Feature | Evidence |
|---|---|
| Prompt label `> PURU_GUPTA // AMBER_OS`, name `PURU GUPTA` (`text-7xl`, `text-glow`), role, tagline | `app/page.tsx:22-30` |
| Primary actions View work / Contact me / Résumé (PDF); GitHub, LinkedIn, Email links | `app/page.tsx:32-51` |
| Plain portrait with `ID::PURU_GUPTA` label (no tint, scanlines, brackets) | `app/page.tsx:54-68` |
| `> SELECTED WORK`: 3 cards, featured first | `app/page.tsx:72-84`; `lib/content/model.ts:202-204` |
| `> EXPERIENCE` (latest 2), `> SKILLS` (groups), `> GET IN TOUCH` strip, Lab pointer | `app/page.tsx:87-144` |
| Person JSON-LD | `app/page.tsx:17` |

### Improved / regressed / disappeared / lost identity

- **Improved:** a recruiter gets name, role, actions, real projects and experience without waiting for client fetches; links are real links; email is visible text.
- **Disappeared functionality:** activity feed; module direct access; quick-link copy of the email (moved to Contact as `CopyButton`); hardware summary.
- **Lost identity:** binary backdrop; hero anchor dots; `:: SYSTEM_ONLINE` line; snake-case name `PURU_GUPTA` as the display heading (now spaced `PURU GUPTA`); portrait CRT treatment; footer line; dense two-column "console" composition.

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| Hero name with `text-glow` | KEEP | Optionally render the handle `PURU_GUPTA` as the display line and the plain name in the `h1` accessible text |
| `animate-flicker` on the name | REDESIGN | One-shot "power-on" flicker (3–4 stepped opacity frames, < 300 ms) on first paint; none under reduced motion |
| Binary backdrop | RESTORE | `aria-hidden`, ≤ 4% opacity, hidden < 640 px |
| Hero anchor dots / corner brackets | RESTORE | Decorative pseudo-elements |
| `:: SYSTEM_ONLINE` | REDESIGN | Keep the line, but make it a real status: e.g. `:: CONTENT_SYNCED 2026-04-24` (latest `lastUpdated`) or `:: OPEN_TO_WORK` only if the owner states it |
| Portrait tint, scanlines, vignette, `SCAN_ACTIVE`, brackets, hover glow | RESTORE | Exact CSS at `app/page.tsx@647df8f:66-97`; `SCAN_ACTIVE` as decoration only (`aria-hidden`) |
| Quick links as terminal buttons with copy | REDESIGN | Keep the new ButtonLink/TextLink semantics; style a compact `[ GITHUB ] [ LINKEDIN ] [ EMAIL ⧉ ]` row; email copy must announce "Copied" in a live region |
| System activity feed | REDESIGN | Real, timestamped events only (section 9.4). No random cadence, no `LIVE` unless data is fetched live; stable keys; one entry animation; pause/stop under reduced motion |
| Module direct access | REDESIGN | Build from `PRIMARY_NAV` (`lib/navigation.ts:17-23`) with its descriptions, `[ ACCESS_0x02 ]` ids, and real counts (e.g. WORK · 04 projects; LAB · 4 games) |
| Hardware summary + `LOAD_FACTOR: 75%` | REMOVE as-is | Fiction. Replace with a derived **SYSTEM_SUMMARY** (projects 04, categories 04, live demos 02, skills 18, last update) (section 9) |
| Selected work, experience, skills, contact strip | KEEP | Restyle with the restored card and heading treatments |

---

## 3. Work `/work` vs Archive `/archive`

Screens: `<work>/retro-portfolio-compare/live/02-work_desktop.png` vs `<work>/retro-portfolio-compare/local/02-work_desktop.png`.

### Old features (code)

| Feature | Evidence | Behaviour |
|---|---|---|
| Header `> ARCHIVE` + owner description | `app/archive/page.tsx@647df8f:96-103` | Description from `identity.pageContent.archive` |
| Client fetch of `/api/projects`, hidden ones removed, sort by `sortOrder` asc then `priorityScore` desc | `app/archive/page.tsx@647df8f:59-75` | Loading text `FETCHING PROJECT REGISTRY...` (`:136-139`) |
| **Category filters** `> REPOSITORY_FILTER` `[ALL] [AI] [OTHER] [FULLSTACK] [DATA]` | `components/FilterBar.tsx@647df8f:11-35`; categories derived from data `app/archive/page.tsx@647df8f:78-81`; filtering `:83-86` | The list is `ALL` + the **distinct non-empty `category` values in sorted-project order**, so the order is incidental. Active: amber fill, black text, `phosphor-glow`. Not a radio group or tablist (no `aria-pressed`) |
| **View mode** `ViewMode: [ GRID ] [ TIMELINE ]` | `app/archive/page.tsx@647df8f:113-133` | Plain buttons, no pressed state for assistive tech |
| Grid of cards, empty state `> NO_DATA_MATCHES_FILTER_QUERY` | `:141-155` | |
| **Timeline** view: left rule, square node per project that lights on hover, `202X // 0x{id}`, name (hover `text-glow`), one-line description | `:157-178` | `202X` is a **hard-coded placeholder**, not a date. `0x` is prefixed to a **decimal** repo id (`0x1214148792`), which is not hex. Name is a clickable `h3` with no button/link role |
| **Card**: whole card is a `<button>`; corner dots; `ID: {repoId}`; status chip; title with `text-glow`; 2-line description; `CAT: {category}`; `↗ LIVE` link; `[ ACCESS_SYSTEM ]` | `components/ProjectCard.tsx@647df8f:11-70` | **Hover inverts the card**: amber fill, black text (`:20`, `group-hover:text-black` throughout). `↗ LIVE` only when `showWebsiteLink && websiteUrl` (`:52-62`); it is an `<a>` nested in a `<button>` (invalid nesting). Status chip never shows with the real data (`status` is absent on all projects). **No featured indicator, no tech tags** |
| **Detail drawer** (right side, 4xl, `slide-in-from-right`) | `components/ProjectDetail.tsx@647df8f:16-163` | `[ RETURN_TO_ARCHIVE ]` and `[X]`; title `text-glow animate-flicker`; `STATUS` / `CATEGORY`; `> SYSTEM_OVERVIEW`; `> CORE_FEATURES` with pulsing dots; `> SYSTEM_FLOW_ARCHITECTURE` as a vertical chain with `↓`; `LIVE_DEMO` and `VIEW_SOURCE_CODE` gated by `showWebsiteLink`/`showRepoLink`; `> STACK_TRACE` as a file tree (`frontend/ ├── React`); footer `DATA_PACKET_END // SYNC_COMPLETED // (C) AMBER_SYSTEMS`. No `role="dialog"`, no Escape handler, no URL (cannot be linked or shared) |
| Footer `_ _ _ END_OF_PROJECT_INDEX // DATA_VALIDATED _ _ _` | `:190-192` | |

### New features (HEAD)

| Feature | Evidence |
|---|---|
| `PageHeader` `> WORK` / `Work` / plain intro | `app/work/page.tsx:11-15`; `components/site/ui.tsx:12-23` |
| Server-rendered grid of all public projects, same sort (server-side) | `app/work/page.tsx:17-24`; `lib/server/publicDto.ts:101-106` |
| Card: category label, **Featured badge**, title link (stretched hit area), 4-line summary, **up to 4 stack tags + "+N"**, `Case study →` | `components/site/ui.tsx:134-160` |
| Error state when no projects | `app/work/page.tsx:25-29` |
| No filters, no view modes, no ids, no live/source availability on the card | |

### Improved / regressed / disappeared / lost identity

- **Improved:** every project has a URL; valid link semantics; featured and stack visible at a glance; no client fetch delay; works with JS off.
- **Disappeared functionality:** category filters; GRID/TIMELINE switch; timeline; per-card live link; repository ID; in-page detail drawer (replaced by case-study pages, which is better).
- **Lost identity:** `> ARCHIVE` terminal header with description; `> REPOSITORY_FILTER` bracketed chips; `ViewMode:` control; card hover inversion; card corner dots; `ID:`/`CAT:` metadata row; `[ ACCESS_SYSTEM ]`; footer line.

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| Category filters ALL/AI/OTHER/FULLSTACK/DATA | REDESIGN | Real `<button aria-pressed>` group (or links to `/work?category=ai` so a filter is shareable and works without JS). Fixed canonical order from the admin list (`components/admin/ProjectEditor.tsx:97`) filtered to categories present. Show counts `[AI·1]`. Keep the old chip look |
| GRID / TIMELINE switch | REDESIGN | `aria-pressed` buttons; remember choice per visitor (try/catch storage) |
| Timeline | REDESIGN | Real dates from `lastUpdated`, labelled `LAST_ACTIVITY`; sorted newest first; each entry a real link to `/work/[slug]`. Use case-study `timeframe` when published (none are yet) |
| `202X` placeholder | REMOVE | Fake date |
| `0x{decimal id}` | REMOVE | Misleading; if a hex id is wanted, convert for real (e.g. 1214148792 → `0x485E70B8`) |
| Repository ID on card | RESTORE | `repoId` is already in the public DTO (`lib/server/publicDto.ts:16`) but dropped by `mapProject` (`lib/content/model.ts:63-77`); add it to `ProjectView` |
| Category metadata row `CAT:` | RESTORE | New card already shows category; restyle as `CAT: AI` |
| Featured indicator | KEEP | New behaviour (old public UI never showed it) |
| Tech tags | KEEP (new) | Already on the card from `techStack`. Optionally switch to owner `tags` (section 9) |
| Live / source availability | REDESIGN | Card shows `LIVE ●` / `SRC ●` availability as text, not nested links (the card is one stretched link); the actual links stay on the case study |
| Card hover inversion | RESTORE | `hover:bg-primary` + black text (contrast ≈ 10.6:1); `transition-colors`; `@media (hover:hover)` |
| Card corner dots, `[ ACCESS_SYSTEM ]` | RESTORE | Decorative; `aria-hidden` |
| Status chip | REMOVE until data exists | `status` is absent on every project |
| Detail drawer | REMOVE | Replaced by case-study pages (section 6). Its visual devices move there |
| Footer line | REDESIGN | e.g. `_ _ _ END_OF_PROJECT_INDEX // 04 RECORDS _ _ _` (derived) |

---

## 4. About `/about` vs Profile `/profile`

Screens: `<work>/retro-portfolio-compare/live/03-about_desktop.png` vs `<work>/retro-portfolio-compare/local/03-about_desktop.png`.

### Old features (code)

| Feature | Evidence | Behaviour |
|---|---|---|
| Header `> PROFILE` / `BIOMETRIC AND PROFESSIONAL PROFILE // SYSTEM_CORE_DATA` | `app/profile/page.tsx@647df8f:12-17` | |
| Identity panel: CRT portrait (tint, scanlines, vignette, `SCAN_ACTIVE`, `0x{profileSystemId}`, brackets, hover glow); role as large glowing heading; `SYSTEM_ID: USER_772090 // ACTIVE_NODE`; italic tagline quote with left amber rule | `components/IdentityPanel.tsx@647df8f:14-75` | `profileSystemId`, `profileStatus` are owner-typed Firestore strings |
| Stats `Latency 0.02ms`, `Uptime 99.99%`, `Location DELHI_IN` | `IdentityPanel.tsx@647df8f:77-90` | Hard-coded |
| **`> SKILL_ARCHITECTURE_TREE`** with `Tree` / `Matrix` buttons | `components/SkillTree.tsx@647df8f:35-84` | `[+]/[-]` disclosure per group (`:52-65`), frontend and backend open by default (`:8`), children as `├── React` in a 2–3 column grid that slides in (`:67-77`); hover `text-glow`. **`Tree` and `Matrix` have no `onClick`** (`:42-43`): decorative. Disclosure buttons have no `aria-expanded` |
| `> EXPERIENCE_TIMELINE_LOGS`: left rule, square nodes, `[year]`, role, description | `components/ExperienceLog.tsx@647df8f:19-49` | Fake `LOAD_MORE...` pulse at the end (`:45-47`) |
| `> EDUCATIONAL_FOUNDATION`: tinted panels, year, degree, institution | `components/EducationBlock.tsx@647df8f:19-37` | |
| `> ACHIEVEMENTS_&_LEADERSHIP`: `[1] … [4]` numbered list, hover left border + glow | `components/Achievements.tsx@647df8f:19-34` | |
| `:: MODULE_AVAILABILITY`: `HIRE_CONTRACT [ READY ]`, `MNET_ACCESS [ ACTIVE ]` (green), `KERNEL_VER 1.2.0_STABLE` | `app/profile/page.tsx@647df8f:48-64` | Hard-coded |
| Footer `_ _ _ HUMAN_INTERFACE_SYSTEM_HANDSHAKE_COMPLETE // SYNC_SUCCESS _ _ _` | `:69-71` | |

### New features (HEAD)

| Feature | Evidence |
|---|---|
| `> ABOUT` / `About`, role and tagline (de-snake-cased) | `app/about/page.tsx:11-20` |
| Résumé download + Contact | `:22-29` |
| `> EXPERIENCE` timeline with period column | `:31-45` |
| `> SKILLS` as bordered chips per group | `:47-66` |
| `> EDUCATION` list | `:68-82` |
| `> LEADERSHIP AND ACTIVITIES` with `▸` | `:84-97` |
| Fallback notice when Firestore is unavailable | `:99-104` |

### Improved / regressed / disappeared / lost identity

- **Improved:** readable mixed text; résumé is one click; no fake stats; skills fully visible without clicking; semantic lists and headings.
- **Disappeared functionality:** skill tree expand/collapse; portrait on the About page; availability panel (fake).
- **Lost identity:** CRT portrait; `SYSTEM_ID` metadata line; quote block; tree glyphs `├──` and `[+]/[-]`; square timeline nodes; `[n]` numbering; education panels; snake-case section names (`SKILL_ARCHITECTURE_TREE`, `EXPERIENCE_TIMELINE_LOGS`); footer line.

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| Skill tree with `[+]/[-]` and `├──` | REDESIGN | `button aria-expanded aria-controls`; all groups open by default (recruiters should not have to click); glyphs `aria-hidden` |
| Tree / Matrix toggle | REDESIGN (new) | Matrix = skills × projects derived from each project's `techStack` (real data; needs name normalisation, e.g. "React 18.2.0" → React). Toggle as `aria-pressed` |
| Experience timeline square nodes, `[period]` | RESTORE | Visual only; keep the new semantic `<ol>` |
| `LOAD_MORE...` | REMOVE | Nothing to load |
| Education panels | RESTORE | Tinted panel style from `EducationBlock.tsx@647df8f:26` |
| Achievements `[1]…[n]` numbering + hover rule | RESTORE | Use an `<ol>` with a styled counter |
| CRT portrait | REDESIGN | Reuse the Home portrait component (one treatment, two places) or omit here to avoid repetition |
| `SYSTEM_ID: USER_772090 // ACTIVE_NODE` | REDESIGN | Metadata line with real values (handle, location, current role) or owner decision; `USER_772090` has no meaning |
| Quote block for tagline | RESTORE | Left amber rule, tinted background, not italic (legibility) |
| Latency / Uptime / Location stats | REMOVE (latency, uptime) | Fake. Location may stay as a plain fact |
| `MODULE_AVAILABILITY` (`HIRE_CONTRACT READY`…) | REMOVE as-is | Hard-coded; restore only as a real, owner-maintained availability field |
| Snake-case section names | REDESIGN | Show the terminal identifier as a small label above a plain heading, e.g. `SKILL_ARCHITECTURE_TREE` (aria-hidden) + `Skills` (h2) |

---

## 5. Contact `/contact` vs Uplink `/uplink`

Screens: `<work>/retro-portfolio-compare/live/04-contact_desktop.png` vs `<work>/retro-portfolio-compare/local/04-contact_desktop.png`.

### Old features (code)

| Feature | Evidence | Behaviour |
|---|---|---|
| Header `> UPLINK` + `EXTERNAL COMMUNICATION CHANNELS :: ESTABLISHING SECURE DATA HANDSHAKE.` | `app/uplink/page.tsx@647df8f:67-74` | |
| `> TRANSMISSION_PACKET_INIT` form: `SOURCE_ID >` (forced uppercase), `TARGET_NODE >` (email), `PACKET_TYPE >` (HIRING / COLLABORATION / GENERAL as custom square radios), `PACKET_RAW_DATA >`, `[ INITIATE_UPLINK_TRANSMISSION ]` | `components/TerminalForm.tsx@647df8f:31-103` | Labels are not associated with inputs (`<label>` without `htmlFor`, `:40`, `:51`, `:64`, `:84`); radios are `className="hidden"` (`:74`) so not keyboard-reachable |
| `> SYSTEM_TRANSMISSION_CONSOLE`: idle `IDLE_STATE // AWAITING_PACKET_INIT`, block cursor | `components/StatusConsole.tsx@647df8f:19-39` | |
| Submit sequence | `app/uplink/page.tsx@647df8f:29-62` | Prints 4 scripted lines at fixed 600 ms intervals **before** the request (`:34-37`), including `[SEC] ENCRYPTING_VIA_AES_256` and `[NET] UPLOADING_TO_ORBITAL_NODE`; then really POSTs to `/api/uplink` (`:40-44`; sent by email through Resend); success adds a **random** `PACKET_ID` (`:51`); failure prints a **random** error from a list (`:56`), not the real one |
| `> QUICK_ACCESS_NODES`: GITHUB / LINKEDIN / EMAIL (copy) / RESUME tiles with labels `OPEN_G_HUB_PROFILE`, `LINK_TO_PROFESSIONAL_NODE`, `COPY_CONTACT_STRING`, `FETCH_IDENTITY_DOC` | `components/QuickCommands.tsx@647df8f:24-47` | Email address itself never visible |
| Footer `SECURE_LINE_NOMINAL // ENCRYPTION_ACTIVE // 2048_BIT_KEY` | `app/uplink/page.tsx@647df8f:93-95` | False claims |

### New features (HEAD)

| Feature | Evidence |
|---|---|
| `> CONTACT` / `Contact` / plain intro | `app/contact/page.tsx:18-22` |
| `> DIRECT`: visible email, `Copy address`, LinkedIn, GitHub, Résumé | `:25-60` |
| `> SEND A MESSAGE`: labelled fields, honeypot, character counter, disabled until hydrated, polite live region for status | `components/site/ContactForm.tsx:26-31`, `:110-195`, `:201-211` |
| Form only shown when a recipient is configured | `app/contact/page.tsx:14`, `:63-81` |

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| Real form submission | KEEP | New form is accessible and honest |
| Terminal field labels (`SOURCE_ID >` …) | REDESIGN | Keep plain labels; add the terminal identifier as a secondary, `aria-hidden` prefix (`NAME // SOURCE_ID`) |
| Packet type HIRING / COLLABORATION / GENERAL | REDESIGN | Restore as a real `<fieldset>` radio group (visible, keyboard-reachable) that pre-fills the subject |
| Transmission console | REDESIGN | Show **real** request states only: `VALIDATING → SENDING → 200 OK` or the server's actual error message; timestamps are real; mirror the live region text |
| Scripted pre-send delay (4 × 600 ms) | REMOVE | Adds 2.4 s of fake latency before a real request |
| `ENCRYPTING_VIA_AES_256`, `ORBITAL_NODE`, `2048_BIT_KEY`, `ENCRYPTION_ACTIVE`, random `PACKET_ID`, random error | REMOVE | False or random claims |
| Quick access tiles | REDESIGN | Restyle the Direct links as `[ GITHUB ]`-style tiles with the old secondary labels; the email address stays visible |
| `> UPLINK` naming | REDESIGN | Small `UPLINK` identifier above the plain `Contact` heading |

---

## 6. Case studies `/work/[slug]` (new) vs Archive detail drawer (old)

Screens: `<work>/retro-portfolio-compare/local/06-case-study_desktop.png` (no live equivalent: the old drawer is not reachable by URL).

### Old (drawer, `components/ProjectDetail.tsx@647df8f`)

Terminal section headings (`> SYSTEM_OVERVIEW`, `> CORE_FEATURES`, `> SYSTEM_FLOW_ARCHITECTURE`, `> STACK_TRACE`), pulsing feature dots (`:74`), vertical flow chain with `↓` (`:89-98`), stack as a file tree `frontend/ ├── item` (`:136-150`), `STATUS:` / `CATEGORY:` chips (`:31-40`), `[ RETURN_TO_ARCHIVE ]` / `[X]`, footer `DATA_PACKET_END // SYNC_COMPLETED // (C) AMBER_SYSTEMS` (`:158-160`).

### New (`app/work/[slug]/page.tsx`)

Breadcrumb (`:43-55`), `> CATEGORY` label (`:59-64`), `h1` with `text-glow` (`:65`), Live demo / Source code buttons gated by the DTO (`:67-78`), sticky summary aside (Role, Timeframe, Team, Category, Stack, Last updated) (`:81-92`), What it does (`:108-121`), Architecture as a wrapped horizontal chain (`:123-138`), Technology as grouped tags (`:140-157`), Key decisions / Results / Limitations when a case study is published (`:159-187`), previous / contact / next (`:190-210`), per-project metadata and OG image.

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| Case-study pages, breadcrumbs, prev/next, summary aside | KEEP | Major improvement: shareable, indexable |
| `STACK_TRACE` file-tree rendering | REDESIGN | Offer it as the visual for the Technology section (`frontend/` + `├──` glyphs `aria-hidden`, real `<ul>` underneath) |
| Vertical flow chain with `↓` | REDESIGN | Use vertical on mobile, horizontal on desktop; boxes keep the bordered terminal style |
| `STATUS:` chip | REMOVE until data exists | `status` absent on all projects |
| Repository ID + `CAT:` in the summary aside | RESTORE | Add `REPO_ID` (real `repoId`) and keep Category |
| Pulsing feature dots | REMOVE | Infinite decorative motion (AN-16) |
| Snake-case section identifiers | REDESIGN | Small `SYSTEM_OVERVIEW` label + plain heading, as on About |
| Footer `DATA_PACKET_END // …` | REDESIGN | Honest variant, e.g. `END_OF_RECORD // LAST_ACTIVITY 2026-03-27` |

---

## 7. Lab `/lab` vs System `/system`

Screens: `<work>/retro-portfolio-compare/live/05-lab_desktop.png` vs `<work>/retro-portfolio-compare/local/05-lab_desktop.png`.

### Old features (code)

| Feature | Evidence | Real or not |
|---|---|---|
| Section rules `── SYNC_ENGINE ─────`, `── ENGINE_CORE ──`, `── RUNTIME_INTERFACE ──`, `── HARDWARE_CONTROLS ──` | `app/system/page.tsx@647df8f:44-46`, `:54-56`, `:67-69`, `:80-82` | Visual identity |
| `SYNC_ENGINE` bar: status, `OP_STREAM`, `LAST_HANDSHAKE`, `[ FORCE_SYNC ]` | `components/system/SystemPanel.tsx@647df8f:6-89` | Real sync data, **but only loaded for a signed-in admin** (`context/SyncContext.tsx@647df8f:55-56`); public visitors always see `IDLE`, `Awaiting telemetry...`, `-------` and a disabled button |
| `> PERFORMANCE_METRICS`: FPS, MEMORY, UPTIME, MODE, RESOLVED + AUTO/HIGH/LOW | `components/SystemMetrics.tsx@647df8f:11-110` | FPS: real rAF count (`:25-49`). MEMORY: real `navigator.deviceMemory` (coarse, browser-rounded; `N/A` where unsupported) (`:14-16`). UPTIME: seconds since the app mounted (`store/useSystemStore.ts@647df8f:23`, `:95-98`; ticked in `components/AppShell.tsx@647df8f:34-37`), i.e. a **session timer** labelled uptime. MODE/RESOLVED: real setting and heuristic (`context/SystemContext.tsx@647df8f:63-79`) |
| `> MODULE_STATUS` `MOD-01 … MOD-06` with ACTIVE/READY/STANDBY and "STATES REFLECT LIVE SYSTEM CONTEXT" | `components/ModuleStatus.tsx@647df8f:17-61` | 3 of 6 derived from settings (`:21-23`); 3 hard-coded `ACTIVE` (`:24-26`); `ASCII_ENGINE` refers to a component that is never mounted |
| `> SYSTEM_LOGS` (real local event log, 50 cap) + `> COMMAND_TERMINAL` (games, leaderboard) | `components/SystemLogs.tsx@647df8f:19-73`; `app/system/page.tsx@647df8f:65-75` | Real events (navigation, mode changes) with real timestamps. Desktop only |
| `> AUDIO_HANDSHAKE`, `> DISPLAY_SPECTRUM`, `> HARDWARE_DISTORTION` | `components/AudioControl.tsx@647df8f:9-30`; `components/DisplayControl.tsx@647df8f:7-39`; `components/CRTControl.tsx@647df8f:6-31` | Audio and CRT toggles real. Display spectrum is a **fictional spec sheet** (`2700K`, `12ms`, `CONTRAST_RATIO 21:1`; the real amber/background ratio is about 10.6:1) |
| `> SYSTEM_OPERATIONS` RESET / RESTART_BOOT / WIPE_ALL_DATA | `components/SystemActions.tsx@647df8f:6-47` | Real |
| Lab modules (Sentiment node, Flux visualizer, Kernel stress) | `components/LabModules.tsx@647df8f`, `LabGrid.tsx`, `LabViewer.tsx` | **Never mounted** (AN-39); random output |

### New features (HEAD)

`> LAB` header with honest intro (`app/lab/page.tsx:19-26`), Display settings (`:28-35`), Terminal + System logs on md+ with a mobile notice (`:37-46`), "Diagnostics (live readings from your browser)" with the same FPS / MEMORY / UPTIME / MODE / RESOLVED panel (`:48-53`; `components/SystemMetrics.tsx:16-21`, `:29-54`, `:56-63`), System operations (`:55-57`). Uptime is now derived from a session start time (`store/useSystemStore.ts:44`, `:87-88`).

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| FPS, MEMORY, MODE, RESOLVED | KEEP | Real; section already labelled as browser readings |
| `UPTIME` label | REDESIGN | Rename to `SESSION` (it is the visitor's session time), matching the HUD (`components/HUD.tsx:115`) |
| Section rules `── NAME ────` | RESTORE | Decorative `aria-hidden` rule around a real `h2` |
| Sync engine bar | REDESIGN | Public read-only version showing the real last successful sync time and item count (needs a small public, non-sensitive endpoint), or REMOVE from the public page |
| Module status | REDESIGN | Only rows that reflect real state (effects, lens, sound, motion, terminal ready) |
| Display spectrum spec sheet | REMOVE | False figures |
| Lab modules with random output | REMOVE | Random, never shipped |
| System logs, terminal, games, operations | KEEP | |

---

## 8. 404 (anomaly mode)

Screens: `<work>/retro-portfolio-compare/live/07-not-found_desktop.png` vs `<work>/retro-portfolio-compare/local/07-not-found_desktop.png`.

### Old

`app/not-found.tsx@647df8f:9-28` switches the shell into ANOMALY: red theme variables (`app/globals.css@647df8f:123-140`); HUD shows random `TRACE_ID`, route, `STATUS: FAILURE`, `ERR_CLK`, a random critical message (`components/HUD.tsx@647df8f:12-25`, `:63-86`); nav labels become `UNKNOWN` and links are disabled with `> ACCESS DENIED` (`components/Navigation.tsx@647df8f:68-74`, `:85-92`, `:126`); full-screen red flash (`components/AppShell.tsx@647df8f:184-186`, AN-07); drifting red scanlines and red vignette (`:189-194`; `globals.css@647df8f:389-422`); pulsing heading (AN-08); emergency terminal with games, random noise lines (`components/AnomalyTerminal.tsx@647df8f:85-90`) and a `fix` command that succeeds 30% of the time, then reboots (`:164-169`).

### New

Same mode, but nav links keep their labels and work (`components/Navigation.tsx:16-18`), explicit exits `[ RETURN HOME ] [ VIEW WORK ] [ USE THE TERMINAL ↓ ]` (`components/AppShell.tsx:164-194`), soft red vignette pulse instead of the flash (`app/globals.css:371-393`), no drifting scanlines, anomaly HUD values in the top bar (`components/HUD.tsx:105-110`), mode resets on leaving (`app/not-found.tsx:22-26`).

### Verdicts

| Item | Verdict | Direction |
|---|---|---|
| Red anomaly theme, terminal, games, `fix` reboot | KEEP | Fiction is fine on an error page; it is clearly a game |
| Exit links, working nav | KEEP | |
| `UNKNOWN` nav labels / disabled links | REMOVE | Traps the visitor |
| Full-screen red flash | REMOVE | Saturated red flash risk (AN-07); vignette pulse kept |
| Random `TRACE_ID`, critical message | KEEP | Decorative on a 404, acceptable |
| `animate-red-glitch` on commands | KEEP | Already kept (`app/globals.css:431-441`) |
| Static red scanlines (no drift) | RESTORE | Use the anomaly scanline colour already in `--anomaly-crt-scanline` (`app/globals.css:66`, `:69-71`) |

---

## 9. Data behind the Archive filters and timeline

### 9.1 Fields the old Archive read

From `FirestoreProject` (`app/archive/page.tsx@647df8f:9-46`), the Archive and its components used:

| Field | Used for | Where |
|---|---|---|
| `repoId` (fallback `id`) | Card `ID:`, timeline `0x{id}`, selection | `components/ProjectCard.tsx@647df8f:12`, `:27`; `app/archive/page.tsx@647df8f:159`, `:164` |
| `displayName` / `name` | Title | `ProjectCard.tsx@647df8f:13` |
| `customDesc` / `description` (`longDescription` in the drawer) | Summary | `ProjectCard.tsx@647df8f:14`; `ProjectDetail.tsx@647df8f:13` |
| `category` | Filter list (derived) and `CAT:` | `app/archive/page.tsx@647df8f:78-86`; `ProjectCard.tsx@647df8f:49` |
| `isHidden` | Excluded | `app/archive/page.tsx@647df8f:65` |
| `sortOrder`, `priorityScore` | Ordering | `:66-70`; score = stars × 1.5 + recency penalty + 50 if featured, floored at 0 (`lib/sync/scoring.ts@647df8f:5-28`) |
| `status` | Status chip | `ProjectCard.tsx@647df8f:28-35` |
| `showWebsiteLink`, `websiteUrl` | `↗ LIVE`, `LIVE_DEMO` | `ProjectCard.tsx@647df8f:52`; `ProjectDetail.tsx@647df8f:108` |
| `showRepoLink`, `repoUrl` / `url` | `VIEW_SOURCE_CODE` | `ProjectDetail.tsx@647df8f:118` |
| `features`, `systemFlow`, `techStack` | Drawer sections | `ProjectDetail.tsx@647df8f:66-152` |
| **Not used publicly:** `isFeatured` (only in the score), `tags`, `topics`, `language`, `stars`, `forks`, `lastUpdated` | | Declared in the type (`:15-27`) but never rendered |

How categories were derived: `new Set(projects.map(p => p.category).filter(Boolean))` over the visible, sorted list, prefixed with `ALL` (`app/archive/page.tsx@647df8f:78-81`). Category values are chosen by the owner in the admin from `['', 'FULLSTACK', 'AI', 'DATA', 'SYSTEM', 'TOOL', 'OTHER']` (`components/admin/ProjectEditor.tsx@647df8f:83`, unchanged at `components/admin/ProjectEditor.tsx:97`). `lastUpdated` is `max(pushed_at, latest commit date)` from GitHub (`lib/sync/transform.ts@647df8f:13`, `:28-31`, `:48`); there is no creation date or GitHub `homepage` field in the sync.

### 9.2 What the real public data contains

Source: `<work>/retro-portfolio-compare/content/projects.json` (5 documents; one is `isHidden: true`, so 4 are public).

| Project (`displayName`) | `repoId` | `category` | `isFeatured` | `lastUpdated` | Live demo (`showWebsiteLink` + `websiteUrl`) | Source link (`showRepoLink` + `url`) | `features` | `techStack` items (fe/be/db/other) | `systemFlow` | `tags` | `language` | `stars` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PrepWise - Your Personal Interview Companion | 1214148792 | AI | **true** | 2026-04-24 | yes | yes | 11 | 4/2/1/4 | yes | 9 | JavaScript | 0 |
| Retro-Portfolio | 1219438933 | OTHER | false | 2026-04-24 | yes | yes | 8 | 4/0/1/3 | yes | 7 | TypeScript | 0 |
| Cybertwin | 1179170557 | FULLSTACK | false | 2026-03-27 | no (`""`) | **no** (`showRepoLink: false`) | 7 | 10/4/2/4 | yes | 8 | Python | 0 |
| Social-Lens | 1203621190 | DATA | false | 2026-04-08 | no (flag on, URL empty) | yes | 21 | 6/6/3/5 | yes | 12 | HTML | 2 |
| *(hidden)* hackindia-spark-6-… | 1196822539 | *(empty)* | false | 2026-03-31 | n/a | n/a | 0 | 0 | no | 0 | null | 0 |

Not populated on any visible project: `status` (absent), `repoUrl` (empty string; `url` is used), `topics` (empty), `longDescription` (absent), `caseStudy` (absent, so no published case study), `homepage` / `liveUrl` (do not exist as stored fields; `liveUrl` is the new view-model name for `websiteUrl`, `lib/content/model.ts:181`). `priorityScore` is 0 on every document, so ordering is by `sortOrder` (PrepWise 0, Retro-Portfolio 0, Cybertwin 1, Social-Lens 1).

### 9.3 What this supports

- **Filters:** exactly `ALL / AI / OTHER / FULLSTACK / DATA`, matching the live screenshot, but **each category has one project**, so a filter always shows one card. Show counts and keep the control compact; hide it automatically when fewer than 2 categories exist.
- **Timeline:** real dates for all 4, but they are **last activity** dates (they move on every push and sync), all in March–April 2026. Label them `LAST_ACTIVITY`. For a true project timeline, use the case-study `timeframe` field (`lib/content/model.ts:55`) once the owner publishes case studies.
- **Featured:** one project (PrepWise). Already shown by the new card.
- **Tech tags:** `techStack` (shown now) and owner `tags` (lower-case topical keywords, 7–12 per project). `tags` passes the public DTO (`lib/server/publicDto.ts:25`) but is dropped by `mapProject`. `topics` is empty for visible projects.
- **Live / source availability:** live demo for 2 (PrepWise, Retro-Portfolio); source for 3 (not Cybertwin). Note the hidden-link case: Social-Lens has `showWebsiteLink: true` but no URL, so it correctly shows no demo.
- **Project IDs:** real `repoId` for all 4 (already public in the DTO).
- **Do not use:** `language` (GitHub's guess contradicts the stack: Cybertwin "Python" vs a React/TypeScript stack; Social-Lens "HTML" vs Python/Tkinter); `stars` (0, 2, 0, 0); `priorityScore` (all 0 and not public).

### 9.4 Real sources for a "system activity feed"

The old feed had no event source (section 2). Real options, in order of effort:

1. **Derived from project data (available now):** one line per project from `lastUpdated`, e.g. `2026-04-24 [SYNC] PREPWISE // LAST_ACTIVITY`. Real dates, no ticking.
2. **GitHub activity already synced by the admin:** the sync stores commit, PR, issue and release events with real timestamps, messages and URLs in an `activities` collection (`lib/sync/transformActivity.ts`, `lib/sync/store.ts:83-101`, pruning in `lib/safety/limits.ts:13-29`). It is not exposed publicly in either version, and its contents were not part of the data examined here, so whether it is populated is **unverified**. It would need a public allow-list DTO (repo name, type, first line of message, timestamp, URL) limited to in-scope public repos.
3. **The visitor's own session events** (already real in `SystemLogs`): navigation and settings changes with real local times. Honest, but not about the owner's work.

---

## 10. Honesty audit: every metric and status in the old site

Classes: **REAL** = measured in the browser/server at the moment shown. **DERIVED** = computed from stored data. **SIMULATED** = presented as live or measured but generated (random, scripted, or the time of display). **DECORATIVE** = static text that only sets the mood (some of it states false facts, noted).

| Item | Where (647df8f) | Class | Notes | Verdict for redesign |
|---|---|---|---|---|
| HUD `TIME` | `components/HUD.tsx@647df8f:28-34`, `:99` | REAL | Visitor's local clock | KEEP (exists) |
| HUD `UPTIME` | `HUD.tsx@647df8f:100`; `store/useSystemStore.ts@647df8f:95-98`; `AppShell.tsx@647df8f:34-37` | REAL but mislabelled | Seconds since the page loaded, not system uptime | KEEP as `SESSION` (done in `components/HUD.tsx:115`) |
| HUD `SYS_VER: 1.2.0` | `HUD.tsx@647df8f:94` | DECORATIVE | Hard-coded | REDESIGN (real build version) or label as decoration |
| HUD `LOC: DELHI_IN` | `HUD.tsx@647df8f:95` | DECORATIVE (true fact) | Owner location | KEEP |
| HUD `STATUS: ACTIVE // PHOSPHOR_AMBER`, `MODULES: CORE, UI, DATA, GLITCH` | `HUD.tsx@647df8f:105`, `:109` | DECORATIVE | | REDESIGN with real state (effects on/off, motion) or keep as flavour |
| Bottom tag `SECURE TERMINAL CONNECTION` | `AppShell.tsx@647df8f:179` | DECORATIVE (false claim) | | REMOVE |
| `:: SYSTEM_ONLINE` | `components/HeroCore.tsx@647df8f:19` | DECORATIVE | Owner-typed `identity.systemStatus` | REDESIGN (real status) |
| `SCAN_ACTIVE` on portraits | `app/page.tsx@647df8f:87`; `IdentityPanel.tsx@647df8f:50` | DECORATIVE | Nothing scans | RESTORE as `aria-hidden` decoration |
| `ID::PURU_GUPTA`, `0xUSER_772090`, `SYSTEM_ID: USER_772090 // ACTIVE_NODE` | `app/page.tsx@647df8f:88`; `IdentityPanel.tsx@647df8f:52`, `:69` | DECORATIVE | Owner-typed strings; `0x` before a non-hex value | REDESIGN with real identifiers |
| Activity feed lines | `components/ActivityFeed.tsx@647df8f:18-51` | DERIVED | From projects and skills | REDESIGN (section 9.4) |
| Activity feed timestamps | `ActivityFeed.tsx@647df8f:91-98` | SIMULATED | Time of display | REMOVE |
| Activity feed cadence and `● LIVE` | `ActivityFeed.tsx@647df8f:108-117`, `:136` | SIMULATED | Random 1–4 s; nothing is live | REMOVE |
| Hardware summary `MODULES 06_ACTIVE`, `STATUS OPERATIONAL`, `SECURITY LEVEL_4`, `SYNC STABLE`, `NODES 01_LOCAL` | `components/SystemSummary.tsx@647df8f:8`; values in `site-config.json` `systemStats` | DECORATIVE (presented as status) | Owner-typed, never updated | REMOVE; replace with DERIVED summary |
| `LOAD_FACTOR: 75%` + 75% bar | `SystemSummary.tsx@647df8f:29-31` | SIMULATED | Hard-coded | REMOVE |
| `Latency 0.02ms`, `Uptime 99.99%` | `components/IdentityPanel.tsx@647df8f:80`, `:84` | SIMULATED | Hard-coded | REMOVE |
| `Location DELHI_IN` | `IdentityPanel.tsx@647df8f:88` | DECORATIVE (true fact) | | KEEP as plain fact |
| `HIRE_CONTRACT [ READY ]`, `MNET_ACCESS [ ACTIVE ]`, `KERNEL_VER 1.2.0_STABLE` | `app/profile/page.tsx@647df8f:50-62` | SIMULATED (green status lights) | Hard-coded | REMOVE; real availability only if owner maintains it |
| `LOAD_MORE...` | `components/ExperienceLog.tsx@647df8f:45-47` | SIMULATED | Nothing loads | REMOVE |
| Skill `Tree` / `Matrix` buttons | `components/SkillTree.tsx@647df8f:42-43` | DECORATIVE (looks interactive) | No handler | REDESIGN as real toggle |
| Archive timeline `202X` | `app/archive/page.tsx@647df8f:164` | DECORATIVE (looks like data) | | REMOVE; use real `lastUpdated` |
| Archive `ID:` | `ProjectCard.tsx@647df8f:27` | REAL (stored) | GitHub repo id | RESTORE |
| `FETCHING PROJECT REGISTRY...` | `app/archive/page.tsx@647df8f:137` | REAL (loading state) | | n/a (server-rendered now) |
| Footers `DATA_VALIDATED`, `SYNC_COMPLETED`, `SYNC_SUCCESS`, `ALL_MODULES_NOMINAL`, `HANDSHAKE_COMPLETE` | `app/archive/page.tsx@647df8f:191`; `ProjectDetail.tsx@647df8f:159`; `app/profile/page.tsx@647df8f:70`; `app/system/page.tsx@647df8f:98` | DECORATIVE (status claims) | Always shown regardless of state | REDESIGN with derived values |
| Uplink status lines incl. `ENCRYPTING_VIA_AES_256`, `UPLOADING_TO_ORBITAL_NODE` | `app/uplink/page.tsx@647df8f:13-19`, `:34-37` | SIMULATED (false claims) | Scripted, 600 ms each, before the real request | REMOVE |
| Uplink `PACKET_ID` | `app/uplink/page.tsx@647df8f:51` | SIMULATED | `Math.random()` | REMOVE (or show a real server message id if the API returns one) |
| Uplink error line | `app/uplink/page.tsx@647df8f:56` | SIMULATED | Random from a list, hides the real error | REMOVE |
| Uplink `[OK] TRANSMISSION_PROTOCOL_SUCCESS` | `app/uplink/page.tsx@647df8f:50` | REAL | Shown only after `res.ok` | REDESIGN (keep, with real status) |
| `SECURE_LINE_NOMINAL // ENCRYPTION_ACTIVE // 2048_BIT_KEY` | `app/uplink/page.tsx@647df8f:94` | DECORATIVE (false claim) | | REMOVE |
| `/system` FPS | `components/SystemMetrics.tsx@647df8f:25-49` | REAL | rAF frames per second | KEEP |
| `/system` MEMORY | `SystemMetrics.tsx@647df8f:14-16` | REAL (coarse) | `navigator.deviceMemory`, browser-rounded, Chromium only | KEEP; label "approx., browser-reported" |
| `/system` UPTIME | `SystemMetrics.tsx@647df8f:52-55` | REAL but mislabelled | Session time | KEEP as `SESSION` |
| `/system` MODE / RESOLVED | `SystemMetrics.tsx@647df8f:83-84`; `context/SystemContext.tsx@647df8f:63-79` | REAL / DERIVED | Setting and heuristic | KEEP |
| `MODULE_STATUS` rows | `components/ModuleStatus.tsx@647df8f:20-27`, `:57-59` | 3 DERIVED, 3 DECORATIVE | Footnote claims all are live | REDESIGN (real rows only) |
| `DISPLAY_SPECTRUM` (2700K, 12ms, 21:1…) | `components/DisplayControl.tsx@647df8f:8-15` | DECORATIVE (false) | Real contrast is about 10.6:1 | REMOVE |
| `SYNC_ENGINE` status / handshake | `components/system/SystemPanel.tsx@647df8f:7`, `:47-57`; `context/SyncContext.tsx@647df8f:55-56` | REAL for admin; always `IDLE` for the public | | REDESIGN or REMOVE (section 7) |
| `SYSTEM_LOGS` | `components/SystemLogs.tsx@647df8f:19-73` | REAL | Local events | KEEP |
| Terminal `status`: `STATUS NOMINAL`, `UPTIME nS`, `MEMORY NOMINAL` | `lib/command/registry.ts@647df8f:28-46` | UPTIME REAL (session); others DECORATIVE | Still present: `lib/command/registry.ts:41-45` | REDESIGN: report real FPS/deviceMemory/settings |
| Boot log (CPU 7.8GHz, 131072MB RAM, 42 legacy projects, AI core, LEVEL_4 ADMIN, `ACCESS_GRANTED: 0x0FE42A`) | `hooks/useBootSequence.ts@647df8f:3-31` | DECORATIVE (false facts) | | REMOVE (new log already replaced it, `hooks/useBootSequence.ts:7-14`) |
| Command palette `ID:` | `components/CommandPalette.tsx@647df8f:110` | SIMULATED | Random on each render | REMOVE |
| 404 `TRACE_ID`, critical message, `ERR_CLK` | `components/HUD.tsx@647df8f:17-25`, `:68-83` | SIMULATED / REAL (clock) | Fiction inside an error-page game | KEEP |
| 404 noise lines, `fix` 30% success | `components/AnomalyTerminal.tsx@647df8f:85-90`, `:164-169` | SIMULATED | Game mechanics | KEEP |

**Rule for the redesign:** any FPS, memory, uptime/session, network or sync value must be a real browser or server reading. Anything else that looks like telemetry is either derived from stored data (and says what it is) or is labelled as decoration/`SIMULATED`, and decoration is `aria-hidden`.

---

## 11. Visual identity inventory (old techniques and their status in the new code)

Status key: **Same** = same values and used similarly. **Exists, unused** = defined in new CSS but no element uses it. **Toned down** = present but weaker or on fewer elements. **Missing** = not in the new code.

| # | Technique | Old source (copy from) | Exact values | New status | Recommendation |
|---|---|---|---|---|---|
| 1 | Colour tokens | `app/globals.css@647df8f:12-19`, `:106-112` | `--color-primary #FFB000`, `--color-glow #FFD580`, `--color-background #0D0D0D`, `--color-surface #131313`, `--glow #FFB000` | **Same** (`app/globals.css:20-26`, `:53-58`) | KEEP |
| 2 | Anomaly palette | `globals.css@647df8f:124-140` | `#ef4444`, `#f87171`, `#fca5a5`, `#dc2626`; CRT overrides | **Toned down** (`app/globals.css:64-71`, glow/curvature overrides dropped) | KEEP |
| 3 | Typography | `app/layout.tsx@647df8f:10-20`; tokens `globals.css@647df8f:21-22` | Space Grotesk 400/700, JetBrains Mono 400/700 loaded, **but `--font-family-*` is not read by Tailwind v4, so the old site rendered system sans/mono** (TECHNICAL_AUDIT H-07) | Fixed: fonts now applied (`app/globals.css:15-18`, `:93`) | KEEP the real fonts. Recreate the old texture with uppercase snake-case labels and wide tracking, not with system fonts |
| 4 | Text glow `.text-glow`, `.phosphor-glow` | `globals.css@647df8f:312-323`; `--glow-strength: 3px` `:114` | `0 0 3px var(--glow), 0 0 4.5px rgba(255,176,0,.15/.2)` | **Toned down**: same values (`app/globals.css:487-497`), used on h1s, active nav, FPS, boot only; off < 640 px | REDESIGN: also apply to card titles on hover, active filter chip, section identifiers, achievement hover (old usage: `ProjectCard.tsx@647df8f:39`, `FilterBar.tsx@647df8f:26`, `SkillTree.tsx@647df8f:59`, `Achievements.tsx@647df8f:28`) |
| 5 | Chromatic aberration (full screen) | `components/CRTWebGLWrapper.tsx@647df8f:45-82` | `feOffset` R `+1.6px` / B `−1.6px` desktop, `feDisplacementMap scale 3.0`; default on | **Toned down**: same filter (`components/CrtOverlay.tsx:27-43`, dx 1.2, scale 2.2), **off by default** (`lib/settings.ts:31`) | Keep opt-in |
| 6 | Chromatic aberration (text) `.chromatic` | `globals.css@647df8f:677-682` (defined, unused in old) | `0.5px 0 rgba(255,0,0,.5), -0.5px 0 rgba(0,0,255,.5), 0 0 4px rgba(255,176,0,.4)` | **Exists, unused** (`app/globals.css:505-510`) | REDESIGN: make this the default "subtle RGB aberration" on display headings, hero name and the active nav block; disabled by effects-off (already, `:326-331`) |
| 7 | Scanlines + aperture grille | `globals.css@647df8f:741-758`, high-perf variant `:782-793` | Rows: 1 px `rgba(0,0,0,.12)` every 4 px; columns: 1 px `rgba(0,0,0,.04)` every 3 px; layer opacity `.12` | **Same** (`app/globals.css:300-305`), now a fixed overlay | KEEP; consider the `.08` grille variant on md+ |
| 8 | Phosphor inner glow, curvature darkening, vignette, glass reflection | `globals.css@647df8f:720-738`, `:796-816` | `inset 0 0 80px rgba(0,0,0,.35)`; radial `transparent 60% → rgba(0,0,0,.18)`; vignette `55% → .22`; reflection `135deg rgba(255,255,255,.025)` | **Same** (`app/globals.css:292-313`) | KEEP |
| 9 | Curved screen bezel | `globals.css@647df8f:706-717` | `border-radius: 2% / 3%; clip-path: ellipse(99.5% 99% at 50% 50%)` on a black frame | **Missing** | REDESIGN as a fixed decorative frame layer (no clipping of scrollable content), md+ |
| 10 | Flicker | `globals.css@647df8f:31-43` (`flicker 0.15s infinite`), `.crt-flicker` `:761-769`, `animate-flicker` on hero/drawer titles | opacity .97 → 1 → .98 | **Removed** (AN-01, AN-02) | REDESIGN as one-shot power-on flicker on page headings; never infinite |
| 11 | Page glitch-in | `globals.css@647df8f:87-102`, `:287-289` | 0.3 s: opacity 0 → .5 → 1, translateY 5px → −2px → 0, skewX 10° → −5° → 0 | **Replaced** by a 200 ms fade (`app/globals.css:410-412`); `--motion-glitch: 250ms` token exists unused for pages (`:38`) | REDESIGN (section 1) |
| 12 | Boot power-off collapse | `globals.css@647df8f:59-85` | scaleY → 0.01 → 0 (+ invert at 10%) | **Same minus invert** (`app/globals.css:416-425`) | KEEP |
| 13 | Red glitch | `globals.css@647df8f:463-495` | ±2 px, ±1° skew, 0.3 s | **Same**, 250 ms (`app/globals.css:431-441`) | KEEP; candidate for a subtle amber variant on terminal command echo |
| 14 | Block cursor blink | `globals.css@647df8f:45-57`, `.cursor-block` `:684-689` | `█`, 1 s `step-end` | Blink used in terminal and boot (`components/CommandTerminal.tsx:289`, `components/BootScreen.tsx:55`); **`.cursor-block` exists, unused** (`app/globals.css:526-531`) | RESTORE on prompts (hero label, feed, console), stop under reduced motion |
| 15 | Corner brackets | `app/page.tsx@647df8f:91-94`; `IdentityPanel.tsx@647df8f:56-59` | 12 px (`w-3 h-3`) L-shapes, 1 px, `primary/50`, inset 4 px | **Missing** | RESTORE as a reusable `.corner-brackets` utility (pseudo-elements) for portrait, hero, summary aside |
| 16 | Anchor dots | `HeroCore.tsx@647df8f:36-39`; `ProjectCard.tsx@647df8f:23-24` | 4 px squares, `primary/40` (hero) / `primary` (cards) | **Missing** | RESTORE |
| 17 | Photo CRT treatment | `app/page.tsx@647df8f:66-97` | `bg-primary/10 mix-blend-color`; scanlines `transparent 2px, rgba(0,0,0,.4) 2px→4px` at 25%; vignette `transparent 40% → rgba(0,0,0,.75)`; hover border `primary/60` | **Missing** (plain image, `app/page.tsx:54-68`) | RESTORE |
| 18 | Binary backdrop | `HeroCore.tsx@647df8f:13-15` | `10101010101010101`, `text-[10vw]`, 3% opacity | **Missing** | RESTORE (`aria-hidden`) |
| 19 | Card hover inversion | `ProjectCard.tsx@647df8f:20`, children `group-hover:text-black` | `hover:bg-primary`, black text, title glow removed | **Missing** (new hover: `border-primary/70 bg-primary/5`, `components/site/ui.tsx:137`) | RESTORE |
| 20 | Terminal section headings | e.g. `FilterBar.tsx@647df8f:14-16`, `QuickNav.tsx@647df8f:14-16` | `> SNAKE_CASE_NAME`, 10 px mono, `tracking-[0.3em]`, 40% opacity, rule below | **Toned down**: `> Plain words`, 14 px bold (`components/site/ui.tsx:38-42`) | REDESIGN: identifier label (snake case, `aria-hidden`) + plain heading; keep ≥ 4.5:1 for real text |
| 21 | Rule headings `── NAME ──────` | `app/system/page.tsx@647df8f:44-46` | Box-drawing characters, 10 px, 30% opacity | **Missing** | RESTORE on Lab and section breaks |
| 22 | Repository identifiers / system metadata | `ProjectCard.tsx@647df8f:27`, `:48-50`; `QuickNav.tsx@647df8f:29`; `IdentityPanel.tsx@647df8f:69` | `ID: 1214148792`, `CAT: AI`, `[ ACCESS_0x02 ]`, `SYSTEM_ID:` | **Missing** (only `ID::PURU_GUPTA` on the photo) | RESTORE with real values |
| 23 | Numbered nav + digit hint | `Navigation.tsx@647df8f:127`, `:172-174` | `[01]`; `PRESS [1-5] TO NAVIGATE` | Ids **same** (`components/Navigation.tsx:74-76`); hint replaced by Ctrl+K | REDESIGN (section 1) |
| 24 | Status indicators `● / ○ / ◌` and `● LIVE` | `ModuleStatus.tsx@647df8f:10-15`; `ActivityFeed.tsx@647df8f:136` | `●` ACTIVE glow, `○` READY 60%, `◌` STANDBY 25% | **Missing** | RESTORE the glyph system, bound to real states only |
| 25 | Footer metadata lines | see section 1 | `_ _ _ A // B _ _ _`, 9 px, `tracking-[0.4em]` | **Missing** | REDESIGN with honest text |
| 26 | Interface sounds | `lib/soundEngine.ts` (both versions) | hover / click / startup | **Same** (opt-in) | KEEP |
| 27 | Opacity hierarchy | `globals.css@647df8f:234-249` | `.opacity-40` → .52, `text-primary/40` → 54% | **Flattened**: floors raised to .66–.88 and 66–88% (`app/globals.css:164-180`) | REDESIGN: 3 text tokens (100% / 85% / 72%, all ≥ 4.5:1) plus decoration-only tokens at 15–40% for rules, brackets, backdrops; this restores depth without failing contrast |
| 28 | `scan` keyframes | none in old (AN-19 bug) | translateX −100% → 300% | **Exists, unused** (`app/globals.css:443-446`) | Use for a one-shot scan sweep on the hero portrait or remove |

---

## 12. Prioritised restoration list

**P1: identity that is cheap, honest and expected by the brief**

1. Default subtle RGB aberration via `.chromatic` on display headings, the hero name and the active nav block (`app/globals.css:505-510`); full lens stays opt-in.
2. Work filters `ALL / AI / OTHER / FULLSTACK / DATA` (`aria-pressed` or query links, counts, canonical order) and GRID / TIMELINE with real `LAST_ACTIVITY` dates. Copy the look from `components/FilterBar.tsx@647df8f:19-31` and `app/archive/page.tsx@647df8f:113-133`, `:157-178`.
3. Card restyle: `ID: {repoId}`, `CAT:`, corner dots, `LIVE ●` / `SRC ●` availability, `[ ACCESS_SYSTEM ]`, hover inversion (`components/ProjectCard.tsx@647df8f:20-65`); keep Featured and tags. Add `repoId` (and optionally `tags`) to `ProjectView`.
4. Portrait CRT treatment and corner brackets (`app/page.tsx@647df8f:66-97`), hero binary backdrop and anchor dots (`components/HeroCore.tsx@647df8f:13-15`, `:36-39`).
5. Terminal identifiers on section headings (`> SKILL_ARCHITECTURE_TREE` style label + plain heading) across Home, Work, About, Contact, case studies.
6. Home `MODULE_DIRECT_ACCESS` from `PRIMARY_NAV` with real counts (`components/QuickNav.tsx@647df8f:14-31`).
7. Honesty fixes that cost nothing: rename Lab `UPTIME` to `SESSION`; terminal `status` reports real readings.

**P2: richer restorations needing small data or component work**

8. Home `SYSTEM_ACTIVITY_FEED` from real dated events (section 9.4, option 1 now, option 2 after a public DTO), no random cadence, `● LIVE` only if fetched live.
9. Derived `SYSTEM_SUMMARY` replacing the hardware summary (projects 04, categories 04, live demos 02, skills 18, last activity 2026-04-24).
10. About `SKILL_ARCHITECTURE_TREE` with accessible `[+]/[-]` disclosure and a real Tree/Matrix toggle (matrix from project `techStack`).
11. Contact transmission console with real request states, packet-type radio group, terminal-styled quick-access tiles.
12. Four-corner HUD on lg+ with honest values; nav hover underline (scaleX); Alt+digit shortcuts.
13. Page transition: short glitch-in under effects on and motion full; one-shot heading flicker.
14. Opacity tokens that restore depth (section 11 #27); block cursor on prompts; `● ○ ◌` status glyphs bound to real states; rule headings and footer metadata lines.

**P3: polish and optional**

15. Curved screen bezel frame (md+).
16. Case-study `STACK_TRACE` tree rendering, vertical flow on mobile, `END_OF_RECORD` footer.
17. Achievements `[n]` numbering, education panels, quote block for the tagline, experience square nodes.
18. Public read-only sync status on the Lab, or remove the sync bar permanently.
19. Static red scanlines in anomaly mode; amber variant of the red glitch for terminal echo.
20. Use the unused `scan` keyframes for a one-shot portrait sweep, or delete them.

**Do not restore:** `LOAD_FACTOR`, latency/uptime stats, `MODULE_AVAILABILITY`, `DISPLAY_SPECTRUM`, scripted uplink log and AES/2048-bit claims, random `PACKET_ID` and errors, `202X`, fake `0x` ids, `LOAD_MORE...`, random palette `ID`, infinite flicker layer, full-screen red flash, `UNKNOWN` nav lock on 404, single-key shortcuts without a modifier, the old fictional boot log, never-mounted Lab modules.
