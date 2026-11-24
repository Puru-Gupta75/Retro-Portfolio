# AMBER_OS — Design, UX, HCI and Recruiter-Experience Audit

> **Status:** decision document. **No application code, styling, data or deployment was changed.**
> **Date:** 2026-11-14 · **Live site:** https://portfolio-puru-gupta.vercel.app/ · **Repository:** `main` @ `647df8f`
> **Supporting material:** [design-audit/](design-audit/README.md)
> - 62 screenshots across 6 viewports, plus 4 annotated captures
> - information architecture and user journeys
> - wireframes
> - research briefs: [audience](design-audit/research/audience-research.md) and [benchmarks](design-audit/research/competitive-benchmarks.md)
>
> **Related docs:** [PROJECT_CONTEXT](PROJECT_CONTEXT.md) · [TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) · [DESIGN_SYSTEM](DESIGN_SYSTEM.md) · [UPGRADE_ROADMAP](UPGRADE_ROADMAP.md)

## Evidence conventions used throughout

| Tag | Meaning |
|---|---|
| **[LIVE]** | Observed or measured on the deployed site with headless Edge (Playwright). Method in §19 |
| **[CODE]** | Read in source at the cited file:line. Not executed |
| **[R n]** | Audience/HCI research, numbered as in [audience-research.md](design-audit/research/audience-research.md). Each is typed there as research (R), convention (C) or practitioner opinion (P) |
| **[B: site]** | Competitive reference, as in [competitive-benchmarks.md](design-audit/research/competitive-benchmarks.md) |
| **Recommendation** | The audit team's judgement. Kept separate from evidence |

Not done in this audit: no user testing, no recruiter interviews, no screen-reader session, no Safari/Firefox or real-device testing, and **no Lighthouse scores** (Lighthouse ran out of memory in this environment, so §7.4 uses direct browser performance measurements instead). See §19.

---

## 1. Executive summary

### Overall assessment
AMBER_OS has a **distinctive, coherent concept and real engineering underneath it**: a CMS-backed Next.js app with a GitHub sync, an admin with field ownership, a command engine and games. As a *portfolio*, it currently **makes visitors work too hard to learn the three things a hiring audience needs**: who you are and at what level, what you have built and what *you* did on it, and how to contact you.

The terminal fiction is not the problem. The problem is that the fiction is applied **to the content itself**:
- names and degrees are rendered as `SNAKE_CASE` identifiers;
- the role is a 10 px tagline;
- section headings are 10 px letter-spaced labels;
- decorative system telemetry gets as much space as real work.

### Current strengths
- Instantly memorable identity, consistent across every page, including email and 404.
- A well-treated photo.
- A one-click résumé and GitHub/LinkedIn links on Home.
- Keyboard focus is visible on nav and buttons.
- The mobile layout drops the CRT effects and uses a sensible bottom tab bar.
- Projects have live demos.
- The 404 anomaly mode is genuinely delightful.

### Most significant weaknesses (all verified)
1. **The first visit is gated by a 9.4 s boot sequence** on desktop and 11.1 s on throttled mobile, on *any* entry route [LIVE].
2. **Desktop text is visibly degraded** by a full-page SVG lens / chromatic-aberration filter [LIVE screenshots].
3. **Identity and level are not stated in plain language.** The role line is 10 px, and there is no location, availability or current position [LIVE].
4. **Projects have no case-study content**: no problem, role, decisions or results. The project view is a clipped, non-shareable overlay that ignores Esc [LIVE].
5. **Accessibility failures:**
   - reduced-motion is ignored (13 animations still run) [LIVE];
   - single-key shortcuts navigate (WCAG 2.1.4) [LIVE];
   - the contact form has no programmatic labels [LIVE];
   - large amounts of 9–10 px text [LIVE].
6. **Credibility noise**: invented telemetry (latency 0.02 ms, uptime 99.99 %, "LOAD_FACTOR 75 %", "ENCRYPTING_VIA_AES_256") is presented next to real facts [LIVE].
7. **Privacy/security, outside design but found during this audit and urgent:** the public API returns a *hidden* project whose GitHub repository is not public, and the admin username [LIVE]. See §7.1.

### Biggest opportunity
The real content (internship, hackathon leadership, PrepWise, Social-Lens, *and AMBER_OS itself*) is stronger than the presentation lets it be. Credibility rises, and the identity survives, if the site:
- keeps the terminal identity as the **frame**;
- presents **content in plain, readable language and conventional structures**;
- turns the terminal OS into a documented case study ("How AMBER_OS was built").

### Recommended direction
**Model C, Hybrid** (weighted score 89/100 vs 84 Dual, 81 Conventional, 44 Terminal-first; §9).
- Keep the amber CRT identity, the HUD, `> TITLE` headings, the 404 anomaly mode and the terminal.
- Give recruiters a plain-language first screen, visible labelled navigation, shareable case-study pages and a one-tap contact path.
- Move diagnostics, games and the terminal to a **LAB** section.
- Add an **EFFECTS ON/OFF** control that doubles as the "recruiter view".

---

## 2. Project and audience understanding

### 2.1 Concept
"AMBER_OS — The Phosphor Ghost" is a late-1980s amber-phosphor terminal OS fiction:
- a boot log, a HUD with clock and uptime, numbered navigation `[01]…[05]`, a command palette and terminal;
- CRT overlays (scanlines, curvature, flicker, vignette, lens);
- a red "SYSTEM ANOMALY" mode on unknown routes, with four mini-games and a leaderboard.

Content (identity, skills, experience, education, achievements, links, projects) is stored in Firestore and editable through a hidden admin ([PROJECT_CONTEXT](PROJECT_CONTEXT.md)).

### 2.2 Current live content (as served by `/api/site-config` and `/api/projects` on 2026-11-14) [LIVE]

| Area | Live content | Observation |
|---|---|---|
| Identity | `PURU_GUPTA`; tagline `FULL_STACK_ENGINEER_WITH_DATA_INTELLIGENCE`; profile role `FULL_STACK_ENGINEER AI/ML DATA_ANALYTICS` | Real, owner-edited. Two different role strings |
| Experience | 1 entry: "Trainee", Jun–Aug 2025; description = organisation name only (CFEES, DRDO, New Delhi) | No responsibilities, stack or outcomes |
| Education | BCA (2023–present); Senior Secondary 2023; Secondary 2021 | Institution names rendered in SNAKE_CASE |
| Skills | Frontend 5, Backend 4, Data 5, Tools 4 | Typos: "Expres.js", "FLask", "RESTFul APIs", "MYSQL". Data/Tools collapsed by default |
| Achievements | Hackathon team lead @ "MUTLIPLE_EVENTS" (typo), event manager, NSS and UBA volunteer | Typo; no dates or outcomes |
| Projects | 4 visible: PrepWise (featured), Retro-Portfolio, Cybertwin, Social-Lens. **1 hidden but still returned by the public API** | No problem / role / outcome fields |
| Links | GitHub, LinkedIn, email (copy only), résumé PDF (300 KB) | LinkedIn slug starts with "-": verify it resolves |

> **Correction to the earlier [TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) H-04.** That finding assumed production still showed the seed placeholder content. **It does not.** Live content is real and owner-entered; the seed script remains placeholder only. Remaining content issues are completeness and typos, not fabrication.

### 2.3 Audiences, goals and evaluation criteria

| Audience | Context | Primary goals | What they evaluate first | Evidence |
|---|---|---|---|---|
| **Recruiter / talent acquisition** | Non-technical, time-boxed, often arrives from LinkedIn or email on mobile | Confirm role, level, location and availability; get the résumé; know how to contact | Name, role, titles, companies, technologies, location; a short first pass (a vendor study reports ~7 s on résumés: weak evidence) | [R1][R2][R3][R4] |
| **Technical hiring manager** | Technical, reads 1–2 projects deeply, opens GitHub | Judge depth, ownership and judgement | Problem, own role, decisions/trade-offs, impact, runnable code; 2–5 curated projects; scannable | [R5][R6][R4][R8][R33] |
| **Engineering lead / senior dev (interviewer)** | Technical, looks for talking points | Prepare the interview, verify claims | Architecture, code quality, explained decisions | [R8][R6] |
| **Peer / curious developer** | Explores for fun | Enjoy the craft, learn how it works | Interactions, source, build write-up | [B: Comeau, Bruno Simon] |

**Early-career calibration:**
- The owner is early-career: a current BCA student with one listed internship.
- For early-career candidates, **projects and internships carry more weight** than for seniors [R4], and small employers value portfolios more (80 % vs 66 %) [R3].
- Employers of new graduates look for evidence of **problem-solving and teamwork** [R9, verify before quoting].
- Senior-style expectations (large-scale impact metrics, leadership of teams) should **not** be applied. Honest scope, clear role and visible learning are the right bar.

**Evaluation criteria used in this audit** (derived from the above):
1. Time to understand identity and level.
2. Findability of the résumé and contact.
3. Ability to judge one project's depth and ownership.
4. Readability.
5. Accessibility (WCAG 2.2 AA).
6. Mobile usability.
7. Credibility (nothing fake or broken).
8. Preservation of the distinctive identity.

---

## 3. Current experience audit

### 3.1 Page-by-page

#### Boot sequence (first visit, any route)
- **Observed [LIVE]:**
  - A full-screen log of 27 lines. Real content appears after **9,409 ms** (desktop, unthrottled) and **11,149 ms** (390 px, 4× CPU, ~1.6 Mbps).
  - "PRESS ANY KEY TO SKIP" is shown and works [CODE `hooks/useBootSequence.ts`].
  - It plays once per browser (`localStorage`), on **whatever route the visitor lands on** [CODE `components/AppShell.tsx:76-88`], so a recruiter opening a shared deep link also gets it.
- **Problems:**
  - It exceeds the 10 s attention limit on mobile [R13]. Animations should not block content [R20].
  - Several lines read like claims ("Found 42 legacy projects", "131072MB RAM") [CODE `hooks/useBootSequence.ts:7,19`].
  - It never shows the name or role, which is the one thing a recruiter needs from it.
- **Value:** strong first impression for peers; sets the tone.
- **Verdict:** keep, but shorten to ≤ 2.5 s, end on the identity sentence, show "ESC skip" from frame 1, and skip it on deep links and under reduced motion (pattern: [B: Henry Heffernan] shows ESC-to-skip on screen).

#### Home `/` (annotated: [A1](design-audit/annotated/A1_home_desktop_1440.png))

| Element | Placement | Observed [LIVE] | Assessment |
|---|---|---|---|
| Name | Hero, cols 1–8 | `PURU_GUPTA` at 96 px / 48 px mobile, flickering (`animate-flicker`, 0.15 s infinite) [CODE `HeroCore.tsx:22`] over "1010…" numerals | Strong, but the underscore slug and constant flicker reduce clarity |
| Role | Under name | `FULL_STACK_ENGINEER_WITH_DATA_INTELLIGENCE`, **10 px**, 1 px tracking, between rules | **The most important sentence on the site is the smallest text in the hero** |
| Photo | Right column | Amber-tinted, scanlines, corner brackets | Good; humanises the site; keep |
| Links | Under photo | GITHUB · LINKEDIN · EMAIL · RESUME as four equal 16 px chips | Present (good), but no primary action. EMAIL silently copies to clipboard; the address is never visible (`app/page.tsx:16-24`) |
| Activity feed | Lower left | Project blurbs labelled `[PROJECT]`/`[INFO]`, timestamped "now" (`ActivityFeed.tsx:93`), truncated "…", "● LIVE" badge | Presents decoration as live data; no evidence value |
| Module tiles | Lower right | PROFILE / ARCHIVE / UPLINK / SYSTEM tiles | Duplicates the sidebar nav |
| Hardware summary | Bottom | MODULES 06_ACTIVE, SECURITY LEVEL_4…, "LOAD_FACTOR 75 %" (hardcoded, `SystemSummary.tsx:31`) | Pure fiction occupying evidence space |

**What should attract attention:**
1. **First:** name and a plain role sentence.
2. **Second:** "Résumé" and "Email" actions, plus 2–3 featured projects.
3. **Third:** experience snapshot and secondary links.
4. **Secondary:** HUD, photo treatment, system flavour.

**Currently competing:** the flickering name, the HUD in four corners, the duplicated nav, and three decorative panels.

#### Profile `/profile`
- **Observed [LIVE]:**
  - The H1 "> PROFILE" sits at 60 px, and the role restates at 36 px in SNAKE_CASE.
  - The fake stats "LATENCY 0.02ms · UPTIME 99.99% · LOCATION DELHI_IN" (`IdentityPanel.tsx:80,84`) and "SYSTEM_ID: USER_772090" carry no meaning for a recruiter.
  - A skills tree has Data and Tools collapsed (`[+]`). The "TREE / MATRIX" buttons do nothing [CODE].
  - One experience entry. Education cards use SNAKE_CASE institution names.
  - Achievements have a typo.
  - "MODULE_AVAILABILITY: HIRE_CONTRACT [READY]" (`app/profile/page.tsx:52`) is the only availability signal, and it is cryptic.
- **Layout:**
  - A 3:2 split puts skills and experience in the left column, education and achievements in the right.
  - At 1440 px the experience section sits below the fold under the skills tree. Experience matters more than skills for screening [R4], so the order should be reversed.
- **Recommendation:** become `/about`.
  - Plain summary → experience → skills (all expanded) → education → leadership.
  - Mixed-case names, and no fake stats.

#### Archive `/archive` (annotated: [A2](design-audit/annotated/A2_archive_modal_desktop_1440.png))
- **Observed [LIVE]:**
  - Filter chips ALL / AI / OTHER / FULLSTACK / DATA for 4 projects.
  - A GRID/TIMELINE toggle; the timeline prints the literal "202X".
  - 2-column cards with a numeric repo `ID:`, a title, a 2-line description and `CAT:`.
  - "↗ LIVE" is a 24 px-high target (flagged below 24 px by the target-size check).
  - `[ ACCESS_SYSTEM ]` opens the detail overlay.
- **Detail overlay [LIVE]:**
  - Rendered at x=368, y=144, 904×844 inside a 1440×900 viewport: it is **trapped inside `<main>`** (the earlier [TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) H-10 suspicion is now confirmed). It runs past the bottom edge, and the sidebar and HUD remain on top.
  - It has no `role="dialog"`. Focus stays on the card button. **Esc does not close it.**
  - Content: overview paragraph, 8–21 SNAKE_CASE "CORE_FEATURES" chips, and a "STACK_TRACE" list.
  - **No problem, role, decisions, results or limitations.**
  - CTA emphasis is inverted: VIEW_SOURCE_CODE is the filled primary, LIVE_DEMO the outline (`ProjectDetail.tsx:115,125`).
- **Recommendation:** `/work` index plus shareable `/work/[slug]` case studies (§11).

#### Uplink `/uplink` (annotated: [A3](design-audit/annotated/A3_uplink_mobile_390.png))
- **Observed [LIVE]:**
  - The form has fields "SOURCE_ID", "TARGET_NODE" (email), "PACKET_TYPE" (custom checkbox-looking radios: HIRING / COLLABORATION / GENERAL) and "PACKET_RAW_DATA", plus a full-width amber "[ INITIATE_UPLINK_TRANSMISSION ]".
  - A decorative "SYSTEM_TRANSMISSION_CONSOLE" sits beside the form on desktop and **above it on mobile**, so mobile users scroll past an empty box to reach the inputs.
  - Labels are not programmatically associated (3 unlabeled inputs) [LIVE]. The radio inputs are `className="hidden"` [CODE `TerminalForm.tsx:74`].
  - The status log claims "ENCRYPTING_VIA_AES_256" and "2048_BIT_KEY" (`app/uplink/page.tsx:16,94`): false security statements on a contact form.
  - Success is reported even when the email provider fails ([TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) H-03).
  - The form was **not submitted** during this audit, to avoid sending real email.
- **Recommendation:**
  - Rename to Contact, keeping `// UPLINK` as flavour.
  - Make the visible email + copy + mailto the primary route, and the form secondary.
  - Use plain labels with terminal styling.
  - Drop the encryption theatre.

#### System `/system`
- **Observed [LIVE]:** 118 text nodes on desktop, **109 of them below 12 px**. It holds the admin sync panel, FPS/memory, logs, the command terminal (desktop/tablet only), audio/display/CRT controls and "WIPE_ALL_DATA".
- **Value:** showcases craft for peers; no recruiter value.
- **Recommendation:** rename it to **LAB**, add the build case study and the clickable command chips, and keep the controls.

#### 404 anomaly (annotated: [A4](design-audit/annotated/A4_404_mobile_390.png))
- **Observed [LIVE]:**
  - Red theme with "SYSTEM ANOMALY DETECTED".
  - All five nav items become "UNKNOWN" and are disabled, so the only exit is typing `home` or `fix` (30 % success) [CODE].
  - On mobile the HUD trace text **overprints the H1**.
  - The HTTP status is a correct 404 [LIVE].
- **Value:** memorable; it is the best-loved kind of portfolio easter egg.
- **Recommendation:** keep, but add visible "[ RETURN HOME ] [ VIEW WORK ]" buttons and fix the mobile overlap.

### 3.2 Navigation and information architecture
Current and proposed maps: [ia-and-journeys.md](design-audit/ia-and-journeys.md).

**Findings:**
- **Labels:**
  - HOME and PROFILE are clear.
  - ARCHIVE is understandable but implies "old".
  - **UPLINK (contact) and SYSTEM (diagnostics) require learning the fiction.**
  - Command lines and unlabelled shortcuts are recall-based, hidden navigation. Hidden navigation is less used and slower on desktop (≈31 s vs 23–26 s to find) [R14][R16].
- **Discoverability:**
  - "PRESS [1-5] TO NAVIGATE" is 9 px at about 20 % opacity.
  - Ctrl/Cmd+K is not advertised anywhere visible.
  - The admin entry is deliberately hidden (fine).
- **Redundancy:** the Home tiles duplicate the nav, and the photo appears large on both Home and Profile.
- **Depth:** a project's details are 2 interactions deep and have no URL, so they can't be shared or bookmarked.
- **Model:** today's model is hybrid already (visible nav plus optional terminal), which is good. The labels and content structure are what need to change, not the existence of the terminal.

### 3.3 Interaction model
- **Pointer:** works everywhere.
- **Keyboard:** Tab order on Home is logical (nav → link chips → tiles), with visible focus on all 13 stops [LIVE]. However:
  - the number keys 1–5 navigate globally [LIVE: pressing "3" opened /archive], failing **WCAG 2.1.4** (no off switch, not focus-scoped) [R24];
  - the overlay doesn't take focus and ignores Esc [LIVE].
- **Touch:** the tab bar has 56 px targets (good). The canvas games have no touch controls [CODE].
- **Feedback:**
  - EMAIL copy shows "COPIED!" for 2 s (good) but announces nothing to screen readers.
  - The contact log is animated fiction that delays the real result by about 2.4 s [CODE `app/uplink/page.tsx:34-37`].

### 3.4 Mobile experience
**Strengths [LIVE]:**
- No CRT filter, so text is far crisper than on desktop.
- A bottom tab bar with large targets.
- No horizontal overflow at 360/390 px.
- The System page is simplified.

**Problems [LIVE]:**
- A fixed "[ SECURE TERMINAL CONNECTION … ]" banner (y=784) and the HUD footer **overprint content just above the tab bar** (y=787). This is a WCAG 2.4.11 risk for focused elements [R25].
- On the 404 page, the HUD overprints the H1.
- Nav labels are 10 px.
- On mobile Home the photo takes about 300 px before the first project content.
- Layout shift on returning-visit Home is **CLS 0.17** (throttled mobile), above the 0.1 "good" threshold.
- The contact console is placed before the form.

---

## 4. Visual design audit

### 4.1 Layout and grid
- **Desktop:**
  - Content column is `max-w-6xl` (1152 px) offset by a 224 px left padding for the fixed sidebar.
  - At 1440 px the content starts at x≈368, and the left 340 px hold only the vertically centred nav and the HUD corners.
  - At 1920 px the composition floats with large empty side bands ([d1920 screenshots](design-audit/screenshots/)).
  - The hero uses a 2/3 + 1/3 split. Lower sections switch to 1/2 + 1/2, then full width, so there's no consistent column rhythm.
- **Spacing:** large vertical gaps (`space-y-12…24`, `pt-24` footers) next to cramped micro-labels.
  - On Profile, a 96 px gap separates sections while entries inside them use 8–12 px.
  - Rhythm is inconsistent rather than intentional.
- **Proportions:** decorative elements occupy roughly half of the Home viewport area below the hero (the feed, tiles and hardware strip).
- **Recommendation:**
  - A 12-column grid, max 1120–1200 px.
  - A sidebar of 200 px at ≥ 1280 px and a top bar from 768 to 1279 px.
  - A 4 px-based spacing scale (§12).

### 4.2 Hierarchy and density
- **Contrast is created almost entirely through size extremes:** 96 px names against 9–10 px labels, with no middle tier.
  - Section headings (`> SYSTEM_ACTIVITY_FEED`, `> REPOSITORY_FILTER`) are **10 px, uppercase, 3 px tracking** [LIVE].
  - So the page has a giant H1 and then a floor of near-identical small text.
  - Readers scan headings first [R15]; here the headings are the hardest text to read.
- **Density:** desktop System is extreme (109 of 118 text nodes under 12 px). Elsewhere, density is low but the information value per square inch is lower still.

### 4.3 Typography [LIVE + CODE]

| Item | Observed |
|---|---|
| Families | **Space Grotesk and JetBrains Mono are downloaded but never applied.** Computed families are the system `ui-sans-serif` (headings) and `ui-monospace` (body); on Windows that's Segoe UI / Consolas. Cause: `--font-family-*` tokens are not read by Tailwind v4 ([TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) H-07) |
| Sizes (desktop) | Hero 96 px · page H1 60 px · profile role 36 px · section labels 10 px · HUD 10 px · nav 16 px · project description 11–12 px · footer meta 9 px |
| Sizes (390 px) | Hero 48 px · page H1 36 px · **role 36 px (same as the H1: flat hierarchy)** · nav 10 px |
| Case | Nearly all labels, headings and much content are UPPERCASE and/or SNAKE_CASE (e.g. `JAGANNATH_INTERNATIONAL_MANAGEMENT_SCHOOL, VASANT_KUNJ`). Evidence on all-caps is mixed and size-dependent [R21]; the safe position is caps for short labels only |
| Tracking | Labels use 0.3–0.5 em tracking, which lengthens words and slows recognition |
| Line length | Paragraphs are short. The modal overview runs about 60ch at 16 px mono (acceptable) |
| Effects | Text glow plus, on desktop, the SVG chromatic-aberration filter produce visible double edges on every glyph ([d1440 screenshots](design-audit/screenshots/)). No research quantifies glow or halation [R: unverified], but the doubling is directly visible |

### 4.4 Colour
- **One hue**, `#FFB000`, on `#0D0D0D`, with hierarchy made through opacity.
  - Full amber gives ≈ 10.6:1 (passes AAA).
  - Inactive nav at 42 % alpha gives **≈ 2.7:1 (fails 1.4.3)** [LIVE + calculation].
  - Project descriptions at 63 % give ≈ 4.7:1 before overlays (marginal pass).
  - Many meta labels sit at 20–40 % (≈ 1.5–2.6:1).
- **Off-system colours:**
  - green `[ READY ]`/`[ ACTIVE ]` (Tailwind green-500);
  - red only for anomaly and errors;
  - a pale amber `#FFD580` used for headings (`rgb(255,213,128)`), which is undocumented as a role.
- **Assessment:**
  - The identity depends on amber, so it should stay dominant.
  - But a single hue with opacity tiers cannot separate *interactive vs static*, *data vs decoration*, or *status*, which forces everything into size and opacity.
  - Dark backgrounds also make small text harder to read for most people [R18].
- **Recommendation:**
  - Use a warm off-white for long-form reading text.
  - Use solid (not alpha) amber tiers with guaranteed contrast.
  - Introduce one restrained phosphor green for "success/available" and keep red for anomaly and errors (token proposal in §12).

### 4.5 Components

| Component | Observed | Assessment |
|---|---|---|
| Sidebar nav | `[01] LABEL`; active = solid amber block, black text | Strong, characterful; keep. Inactive contrast too low; shortcut hint unreadable |
| Mobile tab bar | 5 labels, 10 px, active dot | Keep; raise labels to 12 px |
| Link chips (Home) | 4 identical bordered chips | No primary action; EMAIL behaviour invisible. Promote Résumé/Email to buttons |
| Filter chips | `[ALL]` amber block | Fine pattern; unnecessary at 4 projects |
| Project card | Whole card is a `<button>` containing an `<a>` ↗ LIVE (nested interactive, [CODE `ProjectCard.tsx`]) | Restructure: card links to the case study; secondary links separate |
| Overlay/modal | Trapped in `<main>`, no Esc/role/focus [LIVE] | Replace with a page; if kept, render via portal with dialog semantics |
| Inputs | Bordered, 16 px placeholder in SNAKE_CASE | Labels must be associated; placeholders aren't labels |
| Radios | Visually custom, actual inputs `display:none` | Keyboard-inaccessible: must fix |
| Status chips `[ READY ]` | Green, 10 px | Keep the idea, but tie it to real state |
| Terminal | Prompt, history, typed output | Keep in LAB, plus clickable command chips |
| Loading states | "FETCHING PROJECT REGISTRY…", "LOADING SKILL TREE…" | On-brand. The skill-tree loader never resolves on error [CODE] |
| Empty/error states | `useSiteConfig` errors never surfaced. With a Firestore outage the nav is empty (verified locally in the earlier audit) | Need in-repo fallbacks |

### 4.6 Design-system consistency
Implemented tokens are minimal: primary, glow, background, surface, black. The documented intent in `Data_Backup/design/DESIGN.md` (surface tiers, on-colours, error colour, no 1 px borders) is largely unimplemented, and 1 px amber borders are the dominant separator ([DESIGN_SYSTEM](DESIGN_SYSTEM.md)). The single biggest system fix is the font token bug, which silently undermines the type intent site-wide.

### 4.7 Motion inventory and classification

| Animation | Where | Duration / frequency | Purpose | Delays user? | Reduced-motion respected? [LIVE] | Class | Recommendation |
|---|---|---|---|---|---|---|---|
| Boot log | First visit | ≈ 9.4–11.1 s | Tone, identity | **Yes** | No | Valuable but optional | ≤ 2.5 s, skippable, identity line, not on deep links, off under reduce |
| Hero name flicker | Home h1 | 0.15 s, infinite | "Live phosphor" | No, but distracting | **No** | Harmful as implemented (constant motion > 5 s with no pause control: WCAG 2.2.2 [R27]) | Event-only flicker (on load or hover, ≤ 300 ms) |
| SVG lens / chromatic aberration | Whole page ≥ 640 px | Static filter, every paint | CRT realism | Degrades legibility | **No** | Harmful to reading | Limit to boot/hero or opt-in via Effects |
| Scanlines / vignette / curvature overlays | Whole page ≥ 640 px | Static (CSS) | Texture | No | Partly (perf mode) | Decorative, worth keeping | Keep, subtle; off in Effects-off |
| CRT flicker layer | Whole page | Infinite | Texture | No | **No** | Decorative | Off under reduce |
| Page enter "glitch-in" | Route change | 0.3 s | Transition | Minor | **No** | Decorative | Fade 150–200 ms; none under reduce. Also leaves a transform that traps overlays |
| Slide-in sections | Content | 0.5–1 s | Entrance | Minor | **No** | Decorative | ≤ 300 ms or none [R17] |
| Activity feed ticker | Home | New line every 1–4 s, forever; click sound if audio on | Fake "live" feel | Distracting | No | Unnecessary | Remove, or show real data statically |
| Cursor blink | Terminal, boot | 1 s | Affordance | No | No | Essential (in terminal) | Keep; static under reduce |
| Red flash on anomaly | 404 entry | 300 ms full-screen red | Alarm | Brief | No | Valuable, risky | Keep once, single flash (≤ 3 flashes/s rule [R23]); none under reduce |
| Hover lift (brightness + translateY) | All buttons/links | Instant | Feedback | No | n/a | Essential feedback | Keep; add equal focus styles |

---

## 5. Recruiter experience audit

| Question a recruiter asks | Can they answer it today? | Time / steps [LIVE] | Recommendation |
|---|---|---|---|
| Who is this, what role, what level? | Partly. Name yes; role is 10 px SNAKE_CASE; level (student, intern) only on Profile | ≈ 9.4 s boot + reading, or 0.5 s for returning visitors | One plain sentence under the name: role, focus, location, availability |
| Where is the CV? | Yes: the RESUME chip on Home and Uplink | 1 click (new tab) | Make it a primary button, plus a "Résumé" item in the nav footer |
| What experience? | Only on Profile, below the skills tree; 1 entry with no description | 2+ steps | Experience snapshot on Home; full entries with bullets on About |
| What has he built? | 4 projects in Archive; no featured work on Home | 2 steps | 3 featured case-study cards on Home |
| What did *he* do on each project? | **No.** No role field anywhere; Cybertwin lives in a team organisation's GitHub, so ownership is ambiguous | n/a | A role line on every card and case study |
| How to contact? | Email is copy-only (address never shown); LinkedIn and GitHub chips; a form labelled "UPLINK" | 1–3 steps | Visible address, mailto, copy, and a "Contact" nav label |
| Is this current? | No dates on projects; one 2025 internship; no current status | n/a | "Last updated" and a status line ("Open to … from …") [B: Emil Kowalski "Today", Henry Heffernan meta] |
| Link preview when shared | Title "PURU GUPTA", description "High-fidelity 1980s CRT hardware simulation portfolio.", **no OG image or tags** [LIVE] | n/a | Professional OG text (role, focus, availability) [B: Henry Heffernan][R35] |

**Technical credibility:**
- **Positive:** live demos for PrepWise and Retro-Portfolio; detailed stacks; AMBER_OS itself is impressive.
- **Undermining it:**
  - Fake telemetry, presented in the same visual voice as real facts.
  - Typos in skill names.
  - Encryption claims on the contact form.
  - The modal bugs, visible to any technical reviewer. Practitioners note that a broken or over-engineered portfolio can count against a candidate [R7].
- **The biggest unused asset:** the site's own architecture (GitHub sync with field ownership, command engine, CRT pipeline). Written up as a case study, it is exactly the "explain your decisions" evidence hiring managers ask for [R5][R6][B: Josh Comeau].

---

## 6. HCI and usability audit (heuristic, evidence-tagged)

| Principle | Finding | Evidence |
|---|---|---|
| Visibility of system status | Fake "live" status (activity feed, uptime, LOAD_FACTOR, LIVE badge) erodes trust in real status messages; the form result is delayed behind a scripted log | [LIVE][CODE] |
| Match with the real world | OS jargon for core tasks: UPLINK, PACKET_RAW_DATA, TARGET_NODE, SOURCE_ID. Fine for the fiction, costly for a recruiter | [LIVE] |
| Recognition over recall | Terminal and palette commands must be recalled; the palette is undiscoverable; the 404 exit is command-only | [R14][LIVE] |
| User control and freedom | Boot skip exists (good). No Esc on the overlay. No global effects/motion control outside /system (desktop only) | [LIVE][CODE] |
| Consistency | CommandPalette's `play` says games are locked while the terminal allows them [CODE]. Two role strings. CTA emphasis inverted | [CODE][LIVE] |
| Error prevention / recovery | The form shows success on provider failure; unknown terminal commands get a generic error with no suggestion (3.3.3) | [CODE][R23] |
| Aesthetic and minimalist design | Decorative panels and the HUD compete with evidence; 4 HUD corners on every page | [LIVE] |
| Cognitive load | Readers must decode SNAKE_CASE, all-caps, wide tracking and tiny labels simultaneously | [LIVE][R15][R21] |
| Affordances | Cards look like containers but are buttons. The `[ ACCESS_SYSTEM ]` label doesn't say "open project". "↗ LIVE" is small | [LIVE] |
| Feedback | Copy-email shows "COPIED!" (good) with no live region | [CODE] |

### 6.1 Accessibility (WCAG 2.2 AA) — verified status

| SC | Status | Evidence |
|---|---|---|
| 1.4.3 Contrast | **Fail** | Inactive nav ≈ 2.7:1; 20–40 % meta labels ≈ 1.5–2.6:1 [LIVE + calc] |
| 1.4.4 / 1.4.10 Resize / Reflow | Not tested at 200 %/400 % zoom; no horizontal overflow at 360 px [LIVE] | Partially verified |
| 1.4.12 Text spacing | Not tested | — |
| 2.1.1 Keyboard | **Fail**: custom radios hidden (`TerminalForm.tsx:74`); canvas games keyboard-only (OK) | [CODE] |
| 2.1.4 Character key shortcuts | **Fail**: "3" navigates globally, with no off switch | [LIVE][R24] |
| 2.2.2 Pause, stop, hide | **Likely fail**: infinite hero flicker and the feed ticker have no pause | [LIVE][R27] |
| 2.3.1 Three flashes | Probably passes (a single 300 ms red flash); not measured with a flash analyser | Unverified |
| 2.4.3 Focus order | Pass on Home | [LIVE] |
| 2.4.7 Focus visible | Pass on Home's 13 stops | [LIVE] |
| 2.4.11 Focus not obscured | **Risk** on mobile (fixed banner and HUD over content) | [LIVE][R25] |
| 2.5.8 Target size | "↗ LIVE" and the skills toggles flagged under 24 px | [LIVE] |
| 3.3.1 / 3.3.3 Errors | Contact form errors are partly cosmetic; terminal errors give no suggestion | [CODE] |
| 4.1.2 Name, role, value | **Fail**: 3 unlabelled form fields; the overlay has no dialog role; nested button > link | [LIVE][CODE] |
| 4.1.3 Status messages | **Fail**: copy, form and terminal output have no live regions (except boot/system logs) | [CODE] |
| Motion preference | **Fail**: 13 animations still run under `prefers-reduced-motion: reduce` (including flicker, glitch-in, pulse, slide-ins) | [LIVE] |
| Screen reader | Not tested with NVDA/VoiceOver. SNAKE_CASE headings will be read as run-together tokens (expected, untested) | Untested |

---

## 7. Technical design findings (design/UX-relevant only)

### 7.1 Found during this audit and urgent (privacy/security) [LIVE]
- **Hidden project exposure.** `GET /api/projects` returns 5 projects, including **1 with `isHidden: true`**. Its GitHub URL returns 404 to anonymous users, so it is a private or team repository. Its name, URL and description are public through the API.
  - Confirms [TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) C-03 in production.
  - The repository name is deliberately not reproduced here.
- **Admin username exposure.** `GET /api/site-config` returns `modifiedBy` on several docs, revealing the admin login name. That halves the guessing work for the login endpoint.
  - New finding; add to TECHNICAL_AUDIT.
- **Debug page live.** `/test-404` responds 200 in production (TECHNICAL_AUDIT H-01, confirmed).
- **Headers:** HSTS is present (via the host). No CSP.

These belong to the technical roadmap's Stage 0 and should precede any design work.

### 7.2 Design-implementation discrepancies

| Intent (docs / DESIGN.md) | Reality [LIVE] |
|---|---|
| Space Grotesk headings, JetBrains Mono body | System fonts |
| "No 1 px borders; separate with tone and ASCII" | 1 px amber borders everywhere |
| Flicker only for high-priority alerts | Infinite flicker on the hero name |
| AAA amber-on-black contrast | Achieved only at 100 % opacity; most secondary text is below AA |
| Surface tiers | Not implemented |
| [DESIGN_SYSTEM](DESIGN_SYSTEM.md) H-10 "overlay likely trapped" | **Confirmed** |
| [TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) H-09 "focus often invisible" | **Not confirmed on Home**: all 13 Tab stops showed a focus indicator. Re-check other pages |
| [TECHNICAL_AUDIT](TECHNICAL_AUDIT.md) H-04 "placeholder content" | **Superseded**: live content is real |

### 7.3 Responsive

| Viewport | Key issues [LIVE] |
|---|---|
| 1920 | Composition floats; large empty side bands; the HUD is far from the content |
| 1440 / 1366 | Lens filter blur; the hero takes the full first viewport, so projects and experience are not visible above the fold; the overlay is clipped |
| 768 | Still uses the sidebar plus CRT (the "tablet" device class); the content column narrows to about 470 px beside the nav |
| 390 / 360 | Overprinting near the tab bar; 10 px nav labels; the photo pushes evidence down; the decorative console sits above the form; the 404 HUD overlaps the H1 |

### 7.4 Performance and perceived performance [LIVE, measured 2026-11-14]
- **Method:** Playwright + Edge with the PerformanceObserver APIs.
- **Profiles:** unthrottled desktop (1440 px), and a "mobile-throttled" profile (390 px, 4× CPU slowdown, ~1.6 Mbps down / 150 ms RTT via the Chrome DevTools Protocol).
- These are single runs, not Lighthouse lab scores.

| Profile | Route | FCP | LCP | CLS | TBT* | Real content visible |
|---|---|---|---|---|---|---|
| Desktop | `/` first visit | 532 ms | 3,604 ms | 0.027 | 0 | **9,427 ms** (boot) |
| Desktop | `/` returning | 540 ms | 540 ms | 0.015 | 0 | 515 ms |
| Desktop | `/archive` | 440 ms | 440 ms | 0 | 0 | 847 ms |
| Mobile-throttled | `/` first visit | 2,012 ms | 2,956 ms | 0.068 | 160 ms | **11,149 ms** |
| Mobile-throttled | `/` returning | 2,152 ms | 2,388 ms | **0.17** | 141 ms | 2,198 ms |
| Mobile-throttled | `/archive` | 2,108 ms | 2,544 ms | 0.004 | 117 ms | 2,536 ms |

\*TBT here is the sum of long-task excess over 50 ms during load, measured in-page.

- **Page weight:** ≈ 212 KB of JS transferred and ≈ 300–326 KB total per page.
- **Content fetching:** two client-side API calls (`site-config` ≈ 330–500 ms, `projects` ≈ 350–410 ms) **after** hydration. The server HTML contains no role, project or experience text [LIVE], so there is no content in the first paint, and crawlers and link unfurlers see only the title [R31][R35].
- **Assessment:** raw performance is fine. **Perceived performance is dominated by the boot and the client-side content fetch.** The lens filter's rendering cost on low-end GPUs was not measured.

---

## 8. Competitive benchmarking

The full per-site analysis (16 references, fetched 2026-11-14) is in [competitive-benchmarks.md](design-audit/research/competitive-benchmarks.md). Limitation: pages were fetched as HTML/JS text, so animation and mobile behaviour of the references were *not* inspected.

### 8.1 Comparison matrix (condensed)

| Site | Category | Name + role up front | Nav model | Case studies | Contact / CV visible | Immersive layer optional | Transferable pattern |
|---|---|---|---|---|---|---|---|
| brittanychiang.com | Exceptional / balance | Yes | Anchor nav | No (cards + metrics) | CV yes, no email | n/a | Dated experience with tags |
| joshwcomeau.com | Creative / case study | Name only | Top nav + search | Build write-up | Contact page | Sound opt-out | "How I built this", with trade-offs |
| maximeheckel.com | Creative engineering | Yes | Top nav, CV in footer | Partly ("Read study") | CV + email (gated) | n/i | Label what each link opens |
| rauno.me | Unusual identity | One sentence | Inline links | No | Copy-email | n/i | Archive old versions |
| jhey.dev | Creative / experimental | Yes (role, employer) | Minimal | No | Email in nav | n/i | Build hash as a craft signal |
| paco.me | Minimal | Yes | Sections | One-liners | Email | n/a | "Name: what it is" index |
| emilkowal.ski | Minimal | Yes | Sections | One-liners | Socials | n/a | "Today" status line |
| tobiasahlin.com | Minimal / balance | Tagline | Top nav | Role stated | Email | n/a | Separate Work (roles) vs Projects |
| kentcdodds.com | Exceptional | Yes + 3 CTAs | Top nav, sitemap | No | Email, call; résumé in footer | n/a | Intent-based CTAs |
| bruno-simon.com | Immersive 3D | Yes, in a panel | In-world | No | Discord | No plain route | Controls help; "I'm stuck!" escape |
| daedalOS (dustinbrett.com) | OS emulation | **No** (OS name in title) | Desktop | n/i | n/i | Not found | Counter-example: identity hidden |
| henryheffernan.com | Retro OS in 3D | Meta/OG yes | 3D room → OS windows | Dated roles + projects | CV in-OS + form | ESC skips boot | Professional OG text; skip key shown |
| terminal.satnaing.dev | Terminal | Meta; `whoami` | Typed commands + Tab | No | `email` cmd | **`gui` → plain site** | Terminal as one project + exit to GUI |
| rebeccamdeprey.com | Case study | Yes | Header + filters | **Yes: role, problem, solution, implementation, results** | "Start a conversation" | n/a | Full case-study skeleton, honest metrics |
| samwho.dev | Unusual identity | Persona | Verb sections | No | Newsletter, /ping | n/a | Consistent playful grammar |
| wattenberger.com | Unusual / creative | Yes | Section lists | One-liners | None | n/a | Separate shipped work from experiments |

n/i = not inspected; n/a = not applicable.

### 8.2 Patterns that raise credibility without going generic
1. **An identity sentence in plain text first, even on immersive sites.** Bruno Simon: "…I'm a creative developer… This is my portfolio."
2. **Professional metadata.** Henry Heffernan's OG text states role and job-seeking status.
3. **A role → problem → decisions → result skeleton per project.** Only Rebecca Deprey does it fully; it's the gap AMBER_OS can beat.
4. **Label what each link opens** (Maxime Heckel's "View" vs "Read study").
5. **Write up the site's own build** (Josh Comeau, Bruno Simon).
6. **Dated, scannable experience** (Brittany Chiang, Henry Heffernan).
7. **A current-status line** (Emil Kowalski, Paco Coursey).
8. **Low-friction contact with visible feedback** (Rauno's copy-email, Henry's "Company (optional)" field).
9. **Résumé one click from a predictable place** (Brittany, Maxime, Kent).
10. **Escape hatches expressed in the fiction's own language:** ESC on the BIOS screen, a `gui` command, "I'm stuck!".
11. **Separate shipped work from play** (Wattenberger, Tobias Ahlin).
12. **No OS/terminal reference places a résumé before the immersive layer.** That is a gap AMBER_OS can fill with a single always-visible "RESUME ↓".

### 8.3 Failure modes to avoid (observed in the immersive set)
- Empty server HTML.
- Identity hidden behind the OS name.
- Hard WebGL gates.
- Desktop-only experiences.
- Visibly broken live services.
- `user-select:none`.
- Stale year or version labels.
- Tag-only projects.
- Assumed command literacy.

AMBER_OS currently exhibits four of these: empty server HTML, assumed command literacy (404), tag-heavy projects, and fake "live" data in place of real.

---

## 9. Alternative experience models

**Weights**, chosen to reflect the stated objective (credibility and contactability first, identity preserved):

| Criterion | Weight |
|---|---|
| Recruiter usability | 20 |
| Hiring-manager usability | 15 |
| Professional credibility | 15 |
| Discoverability | 10 |
| Accessibility | 10 |
| Mobile usability | 8 |
| Creative differentiation | 8 |
| Consistency with existing identity | 6 |
| Implementation complexity (5 = least work) | 4 |
| Maintenance cost (5 = cheapest) | 2 |
| Performance | 2 |

Scores run 1–5 and are the audit team's judgement, informed by §2–§8.

| Criterion (weight) | A Terminal-first (today) | B Conventional | C Hybrid | D Dual experience |
|---|---|---|---|---|
| Recruiter usability (20) | 1 | 5 | 5 | 5 |
| Hiring-manager usability (15) | 2 | 4 | 5 | 4 |
| Credibility (15) | 2 | 4 | 5 | 4 |
| Discoverability (10) | 1 | 5 | 4 | 4 |
| Accessibility (10) | 1 | 5 | 4 | 4 |
| Mobile (8) | 2 | 5 | 4 | 4 |
| Differentiation (8) | 5 | 1 | 4 | 5 |
| Identity consistency (6) | 5 | 1 | 4 | 5 |
| Complexity (4) | 5 | 3 | 3 | 2 |
| Maintenance (2) | 3 | 4 | 4 | 2 |
| Performance (2) | 3 | 5 | 4 | 3 |
| **Weighted total /100** | **43.6** | **80.8** | **89.2** | **84.0** |

**Per-model reasoning:**
- **A, terminal-first (status quo with fixes):** maximal personality, but it keeps recall-based navigation and decoration-led hierarchy. Research on hidden navigation and recall [R14][R16] and the recruiter time budget [R1][R4] count against it.
- **B, conventional:** the safest for screening, but discards the main differentiator and the work already invested. It would look like the template the owner explicitly rejected. Its credibility is not higher than C's, because C carries the same plain content *plus* the craft evidence.
- **C, hybrid (recommended):**
  - The same AMBER_OS shell and voice.
  - Plain-language content in conventional structures: summary, case studies, dated experience.
  - Visible labelled navigation.
  - The terminal, games and diagnostics in LAB.
  - An "EFFECTS OFF" toggle that strips the CRT layers and motion for anyone who prefers it.
  - It reuses the existing data model and components, so the work is moderate.
- **D, dual experience:** an immersive OS plus a separate recruiter site from the same data. Excellent differentiation, but it **doubles the surfaces to design, test and keep accessible**. The benchmark shows the one strong precedent ([B: Sat Naing]) treats the terminal as an add-on to a conventional site anyway.
  - C's "Effects off" toggle delivers most of D's benefit at a fraction of the cost.

**Sensitivity:**
- Doubling the differentiation weight (8 → 16) gives C 95.6 vs D 92.0. C still leads.
- Halving recruiter usability (20 → 10) gives C 79.2, D 74.0, B 70.8. Unchanged order.

**Decision:** adopt **C**. Revisit D only if analytics later show that a large share of visitors are peers who want the full OS experience.

---

## 10. Recommended information architecture

Diagrams: [ia-and-journeys.md](design-audit/ia-and-journeys.md) §2.

### 10.1 Sitemap

```
/                 HOME     — identity, availability, CTAs, featured work, experience snapshot, contact strip
/work             WORK     — project index (was /archive)
/work/[slug]      CASE     — shareable case study per project
/about            ABOUT    — summary, experience, skills, education, leadership (was /profile)
/contact          CONTACT  — email, links, résumé, short form (was /uplink)
/lab              LAB      — terminal, games + leaderboard, diagnostics, display controls,
                             "How AMBER_OS was built" (was /system)
/resume.pdf                — unchanged
404               ANOMALY  — kept, plus visible exits
```

Redirect old paths (`/archive`, `/profile`, `/uplink`, `/system`) to the new ones.

### 10.2 Navigation rules

1. **Visible labelled nav.** Desktop has a left rail with `[01] HOME · [02] WORK · [03] ABOUT · [04] CONTACT · [05] LAB`. Mobile has a bottom tab bar with the same five items.
   - OS flavour can stay as a secondary label (`CONTACT // UPLINK`).
2. **Always-visible utilities** in the rail footer (desktop) or HUD (mobile):
   - **RESUME ↓**;
   - **EFFECTS ON/OFF** (persisted; defaults to OFF under `prefers-reduced-motion`);
   - "Ctrl K · command".
3. **Number keys** only work while the nav has focus, or after the visitor enables "keyboard shortcuts" in LAB (WCAG 2.1.4 [R24]).
4. **Command palette and terminal** share one command engine. Add a `gui`/`plain` command (turns effects off) and `resume`, `work`, `contact` commands, plus clickable chips for the top commands (pattern: [B: Sat Naing]).
5. **404:** the nav stays usable (dimmed, real labels). Visible "[ RETURN HOME ]" and "[ VIEW WORK ]" buttons sit above the terminal.

---

## 11. Recommended page layouts

Wireframes: [wireframes.md](design-audit/wireframes.md). The sections below give placement and priorities precisely enough to wireframe from.

### 11.1 Boot (first visit to `/` only) — W1
- **Order:**
  1. 3–5 true boot lines (≤ 2.5 s total).
  2. The identity sentence: "PURU GUPTA — Full-stack developer (React · Node · data)…". **The wording is for the owner to confirm.**
  3. The availability line.
  4. "[ESC] skip · [ENTER] continue", visible from frame 1.
- **Primary action:** continue. **Secondary:** skip.
- **Behaviour:**
  - auto-advances;
  - any key or click skips;
  - not shown on deep links, return visits, or under reduced motion;
  - lines announced via `aria-live`.
- **Mobile:** same content, 14 px minimum.

### 11.2 Home — W2
- **Section order:**
  1. Hero: name, role sentence, location, availability, CTAs.
  2. Featured work (3).
  3. Experience snapshot (latest 2).
  4. Contact strip.
  5. Footer (build hash, last updated, "explore the LAB").
- **Desktop placement:**
  - The hero spans cols 1–8 for text and cols 9–12 for the photo. The text block is vertically centred against the photo; the photo is max 320 px tall.
  - **Primary CTA "Download résumé"** is a solid amber button. **Secondary "Email me"** is outlined. GitHub and LinkedIn are text links with ↗.
  - Featured work is a 3-column card row below the hero; the first card should appear above the fold at 1366×768.
- **Hierarchy:**
  - Name: display size.
  - Role sentence: 20–24 px, mixed case, warm white.
  - Meta (location, availability): 14–16 px amber.
- **Remove:** activity feed (or replace later with *real* GitHub events from the existing `activities` collection, labelled with real dates), module tiles, hardware summary, background numerals, infinite flicker.
- **Mobile:**
  - Hero text first, then the CTAs (two full-width buttons), then the photo (≤ 240 px tall), then stacked cards.
  - Reserve the tab-bar height + 16 px at the bottom.

### 11.3 Work index — W3
- **Order:**
  1. One-sentence intro.
  2. 2–3 featured cards (title, one-line "what it is", **role**, stack ≤ 3, year, links labelled "Case study / Live ↗ / Code ↗").
  3. Compact rows for the rest.
  4. "Experiments → LAB".
- **Primary action:** open a case study.
- **Controls:** filters only once there are ≥ 8 projects. Drop the timeline, or use real dates.
- **Card anatomy:**
  - The whole card links to the case study.
  - Live and Code are separate sibling links (no nesting).
  - Targets ≥ 44 px tall on touch.

### 11.4 Case study `/work/[slug]` — W4

| Order | Block | Content rule |
|---|---|---|
| 1 | H1 + one-line description | Plain language, mixed case |
| 2 | Summary card | Role, timeframe, team size, stack, status, Live / Source buttons. Live demo is primary when it exists |
| 3 | Visual | 1–3 real screenshots or a short clip, with alt text |
| 4 | Problem | 2–4 sentences |
| 5 | What I built | 3–6 bullets in sentences, not SNAKE_CASE chips |
| 6 | Architecture | Diagram generated from the existing `systemFlow` field, plus 2–3 sentences |
| 7 | Key decisions | 2–4 "decision → why → trade-off" entries |
| 8 | Results | **Only verified facts.** If none exist, omit the section rather than invent metrics |
| 9 | Limitations & next steps | Honest scope; signals judgement [R5] |
| 10 | Footer | Previous / next, "Contact me about this" |

- **Layout:** the text column is max ≈ 70ch; the summary card is sticky on desktop (right column).
- **The existing modal** may remain as a quick-view that links "Open full case study →". If kept, render it via a portal with `role="dialog"`, labelled heading, Esc, focus trap and return, and backdrop close.
- **Ordering rationale:** it follows the elements hiring managers ask for (problem, role, decisions, impact, learnings) [R5], in the order a skimmer needs them: what and role first, depth later [R15]. It mirrors the strongest reference [B: Rebecca Deprey].
- **Featured case studies (owner input needed):**
  1. PrepWise (featured today).
  2. **AMBER_OS itself** (the site's own architecture: CMS + GitHub sync with field ownership, command engine, CRT rendering, accessibility and performance decisions).
  3. Social-Lens.
  - Cybertwin needs a clear statement of your role, since it lives in a team organisation's repository.

### 11.5 About — W5
- **Order:**
  1. Summary (2–3 sentences, mixed case) with a "Download résumé" button.
  2. Experience (reverse chronological: role, organisation, location, dates, 2–4 bullets).
  3. Skills (all groups expanded; fix the typos; optional "used in" links).
  4. Education (real names in normal case).
  5. Leadership & activities.
- **Remove:** latency/uptime/system-ID stats, MODULE_AVAILABILITY, KERNEL_VER. Availability belongs in the summary sentence.
- **Mobile:** single column in the same order. Hide the photo or make it small.

### 11.6 Contact — W6
- **Order:**
  1. One sentence on how best to reach you.
  2. **Visible email address** with [Copy] and [Open mail app].
  3. LinkedIn, GitHub, résumé.
  4. Short form: Name, Email, Company (optional), Message.
- **Form rules:**
  - Associated labels in terminal style (`> NAME`).
  - Inline validation on blur [R22].
  - Explicit success and failure text in a live region [R23 4.1.3].
  - No scripted delay before the real result.
  - No encryption claims.
- **Decorative log:** desktop only, beside the form, never before it.

### 11.7 LAB — W7
- **Order:**
  1. Intro.
  2. "How AMBER_OS was built" case study.
  3. Terminal with clickable command chips (desktop/tablet).
  4. Games and leaderboard.
  5. Display controls (Effects, Scanlines, Lens, Sound, Motion).
  6. Live diagnostics, labelled as readings of the visitor's own browser.
- **Mobile:** games with touch controls, or a "best on desktop" note; terminal input optional.

### 11.8 404 anomaly — W8
- **Keep:** the red theme and the single flash.
- **Add:**
  - visible "[ RETURN HOME ] [ VIEW WORK ]" buttons above the terminal;
  - suggestions for unknown commands ("did you mean `home`?");
  - the nav stays usable.
- **Fix:** the HUD overlapping the H1 on mobile.

---

## 12. Design system recommendations (recommendations only; not implemented)

### 12.1 Typography
- **Families:**
  - **Space Grotesk** for display, headings and long-form body.
  - **JetBrains Mono** for UI labels, meta, terminal, code and the HUD.
  - Fix the token bug first: `--font-sans`/`--font-mono` namespace.
- **Scale:**

| Role | Desktop | Mobile | Weight / case / tracking |
|---|---|---|---|
| Display (hero name) | 64–80 px | 40–48 px | 700, normal case or uppercase, −0.03 em |
| Page H1 | 40–48 px | 32 px | 700, `> TITLE` prefix kept |
| Section H2 | 24–28 px | 22 px | 600–700, Title Case or uppercase **with ≤ 0.04 em** tracking |
| Sub-head H3 | 18–20 px | 18 px | 600 |
| Body | 16–18 px (Space Grotesk) | 16 px | 400, line-height 1.6, max 70ch, mixed case |
| UI / label (mono) | 13–14 px | 13–14 px | 500, uppercase allowed, 0.06–0.1 em |
| Meta / HUD (mono) | 12 px minimum | 12 px | 400, ≥ 4.5:1 contrast |
| Terminal output | 14–15 px | 14 px | 400, line-height 1.5 |

- **Content in mixed case:** names, degrees, institutions, project names and descriptions. Keep SNAKE_CASE strictly for decorative system identifiers (e.g. `> SKILL_ARCHITECTURE_TREE` as a label above a readable "Skills" heading, or drop it).
- **No paragraph text below 14 px. No functional text below 12 px.**

### 12.2 Colour tokens (proposed structure)

| Token | Value | Contrast on `#0D0D0D` | Use |
|---|---|---|---|
| `--bg` | `#0D0D0D` | — | Page |
| `--surface-1` | `#131313` | — | Panels |
| `--surface-2` | `#1A1A1A` | — | Raised panels, inputs |
| `--surface-3` | `#222222` | — | Overlays |
| `--amber-500` (`--accent`) | `#FFB000` | ≈ 10.6:1 | Interactive elements, active nav, primary button fill |
| `--amber-300` (`--text-strong`) | `#FFD580` | ≈ 13–14:1 (verify) | Headings |
| `--amber-text-2` | `#B67F04` | ≈ 5.6:1 | Secondary text |
| `--amber-text-3` | `#A57405` | ≈ 4.7:1 | Meta, minimum for any text |
| `--reading` | warm off-white, e.g. `#F2E6D0` (verify) | ≈ 16:1 (verify) | Long-form body text in case studies and About |
| `--border-subtle` | amber at ~20 % (solid hex to be computed) | decorative only | Panel separators |
| `--border-control` | `#865E07` (amber ~50 %) | ≈ 3.4:1 | Input and button borders (1.4.11 needs 3:1) |
| `--success` | phosphor green, e.g. `#4ADE80` (verify) | verify ≥ 4.5:1 | "Available", success messages |
| `--danger` / `--anomaly` | `#EF4444` family | verify | Errors, 404 mode only |
| `--focus` | `#FFD580` 2 px outline + 2 px offset | ≥ 3:1 vs neighbours | Focus ring |

- **Rule:** text colours are solid tokens, **never alpha opacity**.
- **The amber family stays dominant.** Green and red are semantic only.
- Values marked "verify" need checking with a contrast tool before adoption.

### 12.3 Spacing and layout
- **Spacing scale (4 px base):** 4, 8, 12, 16, 24, 32, 48, 64, 96. Section gaps 64–96 px on desktop and 48 px on mobile; intra-card gaps 12–16 px.
- **Grid:** 12 columns, 24 px gutters, content max 1120–1200 px, centred in the space right of the nav rail.
- **Breakpoints:**
  - < 768: tab bar, no CRT layers.
  - 768–1279: top bar, light CRT.
  - ≥ 1280: left rail, full CRT if Effects is on.
  - This replaces today's 640/1024 JS split; use CSS media queries rather than JS device detection, which avoids the SSR desktop flash.

### 12.4 Borders and surfaces
- Use surface tiers for grouping, and reserve 1 px borders for interactive controls and data tables. This is closer to DESIGN.md's "No-Line Rule".
- Keep corner brackets and ASCII dividers as the signature ornament, sparingly.

### 12.5 Components (rules)
- **Buttons:**
  - Primary: solid amber, dark text, ≥ 44 px tall on touch.
  - Secondary: outlined with `--border-control`.
  - Tertiary: text link with ↗ for external.
  - Hover = brightness flicker ≤ 150 ms. The focus ring is always visible.
- **Cards:**
  - A single link target, with secondary links as siblings.
  - Show role and year; one-line description.
- **Status:** `[ OK ]` / `[ AVAILABLE ]` chips only for real states.
- **Overlays:** portal + dialog semantics + Esc + focus trap and return.
- **Forms:** associated labels, visible focus, inline errors, live-region status.

### 12.6 Motion principles
1. Motion signals events (load, state change, error), **not idle time**: no infinite loops on content.
2. Durations: 100–200 ms for feedback, 200–300 ms for transitions, the boot ≤ 2.5 s once [R17].
3. **Effects OFF** and `prefers-reduced-motion: reduce` remove flicker, glitch, slide, lens and the activity ticker, and replace transitions with ≤ 150 ms fades [R30].
4. No more than 1 flash per event; never more than 3 per second [R23].
5. The CRT lens filter is limited to the boot and the hero, or opt-in via Effects.

### 12.7 Accessibility requirements (acceptance bar)
- WCAG 2.2 AA throughout.
- Specifically: 1.4.3, 1.4.11, 2.1.1, 2.1.4, 2.2.2, 2.4.7, 2.4.11, 2.5.8, 4.1.2, 4.1.3.
- Verify with axe or Lighthouse and a manual keyboard and screen-reader pass (NVDA + Edge, VoiceOver + Safari).

---

## 13. Prioritised findings register

**Severity:**
- **P0:** stops the portfolio from doing its job, or a severe access/privacy issue.
- **P1:** significant recruiter or credibility impact.
- **P2:** meaningful quality issue.
- **P3:** polish.

**Effort:** S < 1 day, M 1–3 days, L > 3 days. **Confidence:** H = verified live or in code; M = strongly indicated; L = needs validation.

| ID | Finding | Area | Severity | User impact | Effort | Confidence | Priority |
|---|---|---|---|---|---|---|---|
| DA-01 | Public API exposes a hidden, non-public project and the admin username | Privacy / security | Critical | Owner's privacy and account risk | S | H | **P0 — must fix** |
| DA-02 | Boot gates the first visit 9.4–11.1 s on any route, with no identity shown | First impression | High | Recruiters wait or bounce; deep links blocked | S | H | **P0 — must fix** |
| DA-03 | Role / level / availability not stated in plain language; role at 10 px | Identity | High | Recruiters can't qualify quickly | S | H | **P0 — must fix** |
| DA-04 | Project overlay trapped in `<main>`, no Esc, role or focus, not shareable | Projects / a11y | High | Reviewers struggle; keyboard users stuck; can't share | M | H | **P0 — must fix** |
| DA-05 | Reduced-motion ignored; infinite hero flicker; feed ticker | Motion / a11y | High | Vestibular and attention issues; WCAG 2.2.2 | S | H | **P0 — must fix** |
| DA-06 | Desktop SVG lens filter doubles all glyphs | Readability | High | Every desktop reader | S | H | **P0 — must fix** |
| DA-07 | No case-study content (problem, role, decisions, results) | Projects | High | Hiring managers can't judge depth or ownership | M (content) | H | **P1** |
| DA-08 | Brand fonts never applied | Typography | Medium | Identity and readability below intent | S | H | **P1** |
| DA-09 | 10 px section headings, 9 px meta, alpha-dimmed text below 4.5:1 | Typography / contrast | High | Low-vision readers; scanning harder | M | H | **P1** |
| DA-10 | Contact: email never visible; form unlabelled; hidden radios; false success; console before form on mobile | Conversion / a11y | High | Fewer and lost messages | M | H | **P1** |
| DA-11 | Single-key shortcuts 1–5 global (WCAG 2.1.4) | A11y | Medium | Speech-input and keyboard users | S | H | **P1** |
| DA-12 | Nav labels UPLINK / SYSTEM / ARCHIVE require learning the fiction; palette undiscoverable | IA | Medium | Slower wayfinding | S | H | **P1** |
| DA-13 | No content in server HTML; no OG tags, robots or sitemap; theme-only description | Discoverability | Medium | Poor link previews and search | M | H | **P1** |
| DA-14 | Fake telemetry presented as data (latency, uptime, load factor, live feed, AES claims) | Credibility | Medium | Erodes trust in real claims | S | H | **P1** |
| DA-15 | Experience entry has no responsibilities; skill and achievement typos; two role strings | Content | Medium | Weak evidence; carelessness signal | S (content) | H | **P1** |
| DA-16 | Mobile: fixed banner/HUD overprint content; 404 HUD over H1; 404 nav all "UNKNOWN" | Responsive | Medium | Mobile visitors; 404 dead end | S | H | **P1** |
| DA-17 | Home below the fold is decoration (feed, tiles, hardware); no featured work on Home | Hierarchy | Medium | Evidence hidden two steps deep | S | H | **P1** |
| DA-18 | Single-hue, opacity-based colour system; no semantic tokens | Design system | Medium | Inconsistency, contrast failures | M | H | **P2** |
| DA-19 | SNAKE_CASE / uppercase for real names and content | Readability | Medium | Scanning, copying, screen-reader output | S | M | **P2** |
| DA-20 | Card = button containing a link; CTA emphasis inverted; small "↗ LIVE" target | Components | Medium | Keyboard/SR confusion; misdirected clicks | S | H | **P2** |
| DA-21 | Skills: Data and Tools collapsed by default; TREE/MATRIX buttons do nothing | Profile | Low | Hidden skills; dead controls | S | H | **P2** |
| DA-22 | Mobile CLS 0.17 on returning Home | Performance | Low | Visual jump | S | M | **P2** |
| DA-23 | Archive filters and GRID/TIMELINE toggle for 4 projects; "202X" | Projects | Low | Noise | S | H | **P2** |
| DA-24 | Inconsistent layout rhythm; empty bands at 1920; 768 px squeezes content beside the sidebar | Layout | Low | Polish | M | H | **P2** |
| DA-25 | CommandPalette contradicts the terminal (`play` locked) | Consistency | Low | Confusion for explorers | S | H | **P3** |
| DA-26 | Boot lines contain claim-like fiction ("Found 42 legacy projects") | Credibility | Low | Minor misreading risk | S | M | **P3** |
| DA-27 | Games lack touch controls | LAB | Low | Mobile explorers | M | H | **P3** |
| DA-28 | Footer meta strings at 9 px, 10–20 % opacity on every page | Polish | Low | Noise | S | H | **P3** |
| DA-29 | Photo repeated large on Home and Profile | Layout | Low | Space | S | H | **P3** |

**Keep / remove classification:**
- **Must fix:** DA-01 to DA-06.
- **Should improve:** DA-07 to DA-17.
- **Nice to have:** DA-18 to DA-24, DA-27.
- **Remove or simplify:** the activity feed, module tiles, hardware summary, fake stats, encryption theatre, Archive filters (for now), the ticker sound, and global number-key shortcuts.
- **Keep as is:** the photo treatment, nav `[0n]` styling, bottom tab bar, `> TITLE` headings, the 404 anomaly concept, the terminal and games (moved to LAB), live-demo links, focus visibility, the admin/CMS model.

---

## 14. Recommended roadmap

This roadmap is ordered by dependency. It complements [UPGRADE_ROADMAP](UPGRADE_ROADMAP.md), whose **Stage 0 security work must come first** (it also resolves DA-01).

| Phase | Scope | Findings | Depends on | Effort | Exit criteria |
|---|---|---|---|---|---|
| **0. Safety** | UPGRADE_ROADMAP Stage 0; strip `modifiedBy` from public responses; server-side hidden filtering | DA-01 | — | S | The API returns no hidden projects or admin names |
| **1. Clarity foundations** | Fix the font tokens; type scale and solid colour tokens; role/availability sentence; shorten the boot + skip on deep links; reduced-motion + Effects toggle; disable the lens filter outside boot/hero; scope number keys | DA-02, 03, 05, 06, 08, 09, 11 | 0 | M | A first-time recruiter sees name + role + CTAs in ≤ 3 s; 0 axe contrast errors on Home; no infinite animation under reduce |
| **2. IA + recruiter path** | New labels and routes (+ redirects); Home restructure (featured work, experience snapshot, contact strip); remove decorative panels; Contact page rebuild (visible email, labelled form, honest status) | DA-10, 12, 14, 16, 17 | 1 | M | Résumé, email and featured work reachable from Home in 1 step on 390 px and 1440 px |
| **3. Case studies** | Extend the project schema (role, problem, decisions, results, limitations, images); `/work/[slug]` pages; modal → quick-view; AMBER_OS build case study; content edits by the owner | DA-04, 07, 15, 20, 23 | 2 + **owner content** | M–L | 3 case studies published with every section filled from verified facts; each URL shareable with a correct OG card |
| **4. Discoverability** | Server-render content; OG/Twitter tags per page and per project; robots, sitemap, JSON-LD Person | DA-13 | 3 | M | View-source shows the role and project text; link preview shows role + image |
| **5. Polish: responsive + design system** | Layout grid and breakpoints; surface tiers; component rules; mobile fixes; CLS | DA-18, 19, 21, 22, 24, 28, 29 | 1–2 | M | No overlap at 360/390; CLS < 0.1; visual QA at 6 viewports |
| **6. LAB + delight** | Move terminal/games/diagnostics to LAB; command chips, `gui`/`resume` commands, suggestions; 404 exits; touch controls; palette consistency | DA-16 (404), 25, 26, 27 | 2 | M | 404 has visible exits; every LAB feature keyboard-operable |

**Suggested measurement once live:** Vercel Analytics is already installed. Add custom events for résumé download, email copy/mailto, outbound GitHub/LinkedIn, case-study opens and Effects-off toggles. These provide real behavioural evidence to replace the assumptions in this report.

---

## 15. What we should preserve

1. **The AMBER_OS identity:** amber-on-black, CRT texture (subtle), HUD, corner brackets, `> TITLE` headings, `[0n]` nav, bracketed chips. It makes the site memorable, and it is the reason a peer shares it.
2. **The photo treatment:** human, on-brand.
3. **The active-nav block style and the mobile tab bar.**
4. **The 404 anomaly mode:** the site's best moment of delight. Keep the red theme, the single flash, the terminal and the games.
5. **The terminal and command engine**, in LAB and as an optional power path, with chips and a `gui` exit.
6. **The boot sequence**, shortened and skippable, as a once-per-visitor flourish.
7. **The engineering underneath:** CMS + GitHub sync + field ownership. Make it a featured case study.
8. **Visible keyboard focus** on nav and buttons (verified).

## 16. What we should change or remove

- **Change:**
  - how identity and role are expressed (plain sentence, readable size);
  - nav labels (Work / About / Contact / Lab);
  - the project presentation (shareable case studies);
  - the contact flow (visible email first);
  - typography (apply fonts, raise the floor to 12 px, mixed case for content);
  - colour (solid tokens, one semantic green);
  - the overlay implementation;
  - motion (event-based, Effects toggle, reduced-motion);
  - the 404 exits;
  - number-key scope.
- **Remove:**
  - the fake telemetry (latency, uptime, system ID, load factor, hardware summary, "live" activity ticker);
  - encryption claims on the contact form;
  - the duplicate nav tiles;
  - the full-page lens filter outside boot and hero;
  - the infinite hero flicker;
  - Archive filters and timeline until there are more projects;
  - the claim-like boot lines;
  - the public `/test-404` page.

## 17. Final recommendation

Adopt the **Hybrid model (C)**: *"An amber terminal you can read."*
- The site keeps its OS fiction as the **shell and voice**.
- What a hiring audience needs is delivered in **plain language and familiar structures**, reachable without typing, waiting or decoding:
  - who you are and your level;
  - what you built and **what you did**;
  - how to contact you.
- The playful systems move into **LAB**, where they become evidence of craft instead of obstacles to it.
- The **Effects toggle** gives anyone a calm, accessible reading mode without building a second site.

**Justification:**
1. Research on recall-based and hidden navigation [R14][R16] and on skippable, short intros [R13][R17][R20].
2. Recruiter and hiring-manager expectations for fast qualification and case-study depth [R1][R4][R5][R6].
3. WCAG 2.2 requirements the current build fails [R23–R27].
4. The benchmark: the strongest immersive references keep identity and résumé access outside the fiction or one step from it, and none of them replace content with decoration.

C scored highest (89/100), remained first under sensitivity changes, and reuses the existing architecture. Start with Phases 0–2. Phase 3 needs your content.

---

## 18. Research sources

Full annotated bibliographies, with evidence-type labels, are in [audience-research.md](design-audit/research/audience-research.md) (36 sources) and [competitive-benchmarks.md](design-audit/research/competitive-benchmarks.md) (16 sites + notes). The key sources cited in this report are below. "R n" numbers match the audience brief.

### Recruiting and hiring
- **R1:** HR Dive, "Eye-tracking study shows recruiters look at resumes for 7 seconds" (Ladders 2018 study), 2018-11-08. https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-7-seconds/541582/. *Vendor research, weak methodology.*
- **R2:** ERE, "Is the 6-Second Resume Scan a Myth?", 2020-10-20. https://www.ere.net/articles/is-the-6-second-resume-scan-a-myth. *Methodology critique.*
- **R3:** HackerRank, 2018 Developer Skills Report (fieldwork Oct–Nov 2017). https://researchhr.wpengine.com/research/developer-skills/2018. *Large survey.*
- **R4:** G. Orosz, "How to write an effective developer resume", Stack Overflow Blog, 2020-11-25. https://stackoverflow.blog/2020/11/25/how-to-write-an-effective-developer-resume-advice-from-a-hiring-manager/. *Practitioner.*
- **R5:** NN/g, R. Krause, "5 Steps to Creating a UX-Design Portfolio", 2019-08-04. https://www.nngroup.com/articles/ux-design-portfolios/. *Survey of 204 hiring managers (UX field).*
- **R6:** J. Comeau, "Building an Effective Dev Portfolio", undated (c. 2020). https://joshwcomeau.com/effective-portfolio/. *Practitioner.*
- **R7:** Profy.dev, survey of 60+ hiring managers, dev.to, 2021-08-06. https://dev.to/profydev/this-survey-among-60-hiring-managers-reveals-don-t-waste-your-time-on-a-react-portfolio-website-17ge. *Informal survey.*
- **R9:** NACE, attributes employers seek on new-grad resumes, undated (2024–25). https://naceweb.org/about-us/press/the-attributes-employers-look-for-on-new-grad-resumes-and-how-to-showcase-them. *Employer survey; verify figures.*

### HCI and usability
- **R13:** NN/g, "Response Times: The 3 Important Limits", 1993/2014. https://www.nngroup.com/articles/response-times-3-important-limits/
- **R14:** NN/g, "Memory Recognition and Recall in User Interfaces", 2024-01-15. https://www.nngroup.com/articles/recognition-and-recall/
- **R15:** NN/g, "F-Shaped Pattern of Reading on the Web", 2017 (reviewed 2026). https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- **R16:** NN/g, "Hamburger Menus and Hidden Navigation Hurt UX Metrics", 2016. https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/
- **R17:** NN/g, "Executing UX Animations: Duration and Motion Characteristics", 2020-02-09. https://www.nngroup.com/articles/animation-duration/
- **R18:** NN/g, "Dark Mode vs. Light Mode", 2020-02-02. https://www.nngroup.com/articles/dark-mode/
- **R20:** Opquast rule 127 (animation must not block content), undated. https://checklists.opquast.com/en/web-quality-assurance/the-course-of-video-or-any-animation-does-not-block-access-to-navigation-or-content
- **R21:** Arditi & Cho, "Letter case and text legibility in normal and low vision", *Vision Research*, 2007. https://pmc.ncbi.nlm.nih.gov/articles/PMC2016788
- **R22:** Baymard Institute, "Usability Testing of Inline Form Validation", 2024-01. https://baymard.com/blog/inline-form-validation

### Accessibility standards
- **R23:** W3C, WCAG 2.2, 2023-10-05 (updated 2024-12-12). https://www.w3.org/TR/WCAG22/
- **R24–R29:** W3C WAI "Understanding" documents for SC 2.1.4, 2.4.11, 2.5.8, 2.2.2, 2.3.3 and 1.4.12. https://www.w3.org/WAI/WCAG22/Understanding/
- **R30:** MDN, `prefers-reduced-motion`, modified 2026-06-10. https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion

### Search and social previews
- **R31:** Google Search Central, "Understand the JavaScript SEO basics", living doc. https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- **R35:** dev.to, "Open Graph + React SEO…", undated. https://dev.to/mitudas/open-graph-react-seo-why-react-app-looks-broken-on-twitter-and-how-to-fix-it-34o. *Practitioner consensus, no official platform doc verified.*

### Competitive references (fetched 2026-11-14)
- **Developer and creative portfolios:** brittanychiang.com · joshwcomeau.com (+ /blog/how-i-built-my-blog-v2/) · maximeheckel.com · rauno.me · jhey.dev · paco.me · emilkowal.ski · tobiasahlin.com · kentcdodds.com
- **Immersive, OS and terminal:** bruno-simon.com · dustinbrett.com · henryheffernan.com (+ os.henryheffernan.com) · terminal.satnaing.dev (+ satnaing.dev)
- **Case-study and unusual identity:** rebeccamdeprey.com/projects · samwho.dev · wattenberger.com

---

## 19. Limitations, method and open questions

### Method
**Live inspection** on 2026-11-14:
- **Browser:** Edge (Chromium) in headless mode, driven by Playwright 1.63.
- **Viewports:** 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 and 360×740.
- **State:** a returning-visitor state for most captures; a first-visit run measured the boot.

**Scripted tests:**
- computed styles;
- Tab order and focus indicators;
- the number-key shortcut;
- overlay geometry, role, focus and Esc;
- `prefers-reduced-motion` emulation (running animations listed);
- fixed-element positions on mobile;
- target sizes below 24 px;
- unlabelled inputs;
- heading outline;
- performance via PerformanceObserver with CDP CPU and network throttling.

The page-wide contrast sampler multiplied ancestor opacity, including mid-animation states, so its aggregate counts are an upper bound and are **not** quoted. Per-element contrast values in this report come from computed colours and standard WCAG luminance maths.

The API responses (`/api/site-config`, `/api/projects`) were read to establish the real content. The code was cross-checked at `647df8f`.

### Not done or not verifiable
- No Lighthouse scores: Lighthouse 12.6.1 crashed out of memory in this environment.
- No real-device, Safari or Firefox testing; no screen-reader session; no 200 %/400 % zoom or text-spacing test.
- No user testing or recruiter interviews. Audience needs come from published research and practitioner sources, labelled by evidence type.
- The contact form was not submitted and games were not played, to avoid writing production data or sending email.
- The résumé PDF's content was not reviewed. GitHub READMEs were not audited. LinkedIn profile validity was not checked (automated access is blocked).
- Competitor sites were analysed from fetched HTML and JS text only.
- Vercel Analytics data (real visitor behaviour) was not accessible.

### Open questions for the owner (decisions needed before implementation)
1. **Identity sentence and availability:**
   - What exact role title and focus should the site claim?
   - Are you open to work, and from when?
   - The site lists no current position. Should it show your current role, and with what wording?
2. **Featured projects:**
   - Are PrepWise, AMBER_OS and Social-Lens the right three?
   - What was your role on Cybertwin (team organisation repo)?
   - Should the hidden project stay private? It is currently exposed via the API.
3. **Verified outcomes:** for each featured project, which facts can be stated (users, results, awards, hackathon placements)? None will be invented.
4. **Experience detail:** responsibilities and tools for the CFEES/DRDO traineeship, plus any later roles.
5. **Contact preference:** show the email address publicly (recommended), or form-first?
6. **Effects defaults:** should CRT effects default ON for desktop first visits (recommended) or OFF?
7. **Routes:** approve renaming ARCHIVE / PROFILE / UPLINK / SYSTEM to WORK / ABOUT / CONTACT / LAB (with redirects), or keep the OS names as primary labels with plain subtitles?
8. **Games and leaderboard:** keep public writes (spoofable today, see TECHNICAL_AUDIT H-02), or make the leaderboard local-only?
9. **Repository weight:** keep all 62 screenshots in git (≈ 10 MB), or only a subset?
