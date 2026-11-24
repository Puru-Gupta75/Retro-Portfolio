# AMBER_OS (Retro-Portfolio): animation and motion inventory

Repo: repository root (Next 16.2.4, React 19.2.4, Tailwind 4.2.4 from `node_modules/tailwindcss/package.json`). This was a read-only audit. Nothing in the repo was changed.
Scope: `app/`, `components/`, `hooks/`, `context/`, `store/`, `lib/`, `tailwind.config.js`, `postcss.config.js`. I skipped `node_modules`, `.next` (no build exists), `Data_Backup` and `docs`.

**Method.** I read every file that matched. I also compiled `app/globals.css` with the repo's own `@tailwindcss/postcss`, writing the output to a temporary file outside the repo. That showed which utilities Tailwind actually generates, for example arbitrary `animate-[...]` values, `hover:text-glow`, and the missing `@keyframes scan`. The browser did not run; any effect that depends on runtime behaviour is marked **UNVERIFIED**.

**Tailwind defaults that apply** (from `node_modules/tailwindcss/theme.css`):
- `--animate-pulse: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite`, with `@keyframes pulse { 50% { opacity: 0.5 } }`
- `--animate-bounce: bounce 1s infinite`
- `--default-transition-duration: 150ms`
- `--default-transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1)`

**Tailwind facts this audit relies on:**
- `duration-*` sets only `transition-duration` (and `--tw-duration`), never `animation-duration`. The repo knows this and has its own `anim-duration-*` classes (globals.css:523-540), but `duration-*` is still paired with `animate-in` in several places.
- `hover:` utilities compile inside `@media (hover: hover)`. The global base-layer `button:hover` / `a:hover` rule does **not**.
- `tailwind.config.js` is empty (`module.exports = {};`). All animation tokens live in `globals.css` `@theme` (lines 24-28).

**Two systemic findings that affect many rows:**
- **F1. `!important` opacity overrides suppress animations.** globals.css:234-239 sets `.opacity-10/20/30/40/60/80 { opacity: … !important }` in `@layer base`. In the CSS cascade, important author declarations beat CSS animations, so any `animate-pulse` on an element that also has one of those classes cannot animate opacity. The same overrides beat every `hover:opacity-*` or `group-hover:opacity-*` on those elements. Affected sites are listed in section 4. (I am confident from cascade rules. **UNVERIFIED** in a live browser.)
- **F2. The SVG lens filter covers the whole app.** On desktop and tablet with CRT on, `filter: url(#crt-lens)` (CRTWebGLWrapper.tsx:89) sits on the full-viewport wrapper around the app. Any animation inside it, including the always-on `.crt-flicker` layer, invalidates the filtered region, so the browser re-runs feTurbulence → feDisplacementMap → 3× feColorMatrix → 2× feOffset → 2× feBlend over the whole viewport on every animated frame. As a result, the CSS "Low" cost of an opacity animation becomes High in practice on desktop. (**UNVERIFIED** with a profiler, but this is how ancestor SVG filters behave.)

---

## Inventory table

Legend:
- **Perf**: cost on desktop with CRT on (see F2).
- **2.2.2**: WCAG Pause, Stop, Hide (motion or blinking that starts automatically, lasts more than 5 s and runs alongside other content).
- **2.3.1**: WCAG Three Flashes.

| ID | Name / class | Defined (file:line) → main usage sites | Trigger | Purpose | Duration | Easing | Iteration / frequency | Properties animated | Perf cost | A11y impact | Mobile impact | Recommendation |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AN-01 | `.crt-flicker` layer (`@keyframes flicker`) | globals.css:760-769 (keyframes :31-43; low-perf off :773-776; tablet override `animation-duration: 0.3s` :654-656) → CRTWrapper.tsx:28, BootScreen.tsx:106 | load, infinite | CRT flicker | `0.15s` (tablet `0.3s`) | none set, so CSS default `ease` | infinite, 6.67 cycles/s | `opacity` 0.97 → 1 → 0.98, on a `background: transparent` layer | High (see F2). It runs on every frame for nothing | No visible effect: the layer is transparent. Infinite (2.2.2 n/a because invisible) | Hidden below 640px (`display:none !important`, :613-623) | **Remove**: it animates an invisible layer and keeps the SVG filter re-rendering at 60 fps |
| AN-02 | `animate-flicker` | globals.css:25 (`--animate-flicker: flicker 0.15s infinite`), keyframes :31-43 → HeroCore.tsx:22 (home h1, `text-5xl md:text-8xl`), ProjectDetail.tsx:28 (h2 `text-4xl md:text-6xl`) | load, infinite | Hero-title shimmer | `0.15s` | default `ease` | infinite, 6.67 Hz | `opacity` 0.97–1.0 (3% delta) | Low alone; High under F2 | Infinite motion on primary text. The delta is far below the 2.3.1 luminance threshold, but there is no stop control | Runs on mobile (no guard) | **Remove**: a 3% change is near-imperceptible but costs every frame. Use a one-shot effect if it is wanted |
| AN-03 | `animate-blink` | globals.css:26 (`--animate-blink: blink 1s step-end infinite`), keyframes :45-57 → BootScreen.tsx:45, :84; CommandTerminal.tsx:291 | load, infinite | Block-cursor blink | `1s` | `step-end` | infinite; keyframes `0%,50%,100% {opacity:1}` and `25%,75% {opacity:0}` give 2 on/off cycles per second (250 ms on, 250 ms off) | `opacity` 1↔0 | Low (small element) | Infinite blinking (2.2.2 if it runs over 5 s; the boot screen runs about 7–10 s). 2 cycles/s is under 3; area is tiny | Runs on mobile | **Modify**: keep it as a cursor; turn it off under reduced motion; slow to about 1 cycle/s |
| AN-04 | `.cursor-block::after` blink | globals.css:684-689 (`animation: blink 1s step-end infinite`) → ActivityFeed.tsx:166 (same element also has `animate-pulse`) | load, infinite | Feed cursor | `1s` | `step-end` | 2 cycles/s, plus a 2 s pulse on the parent | `opacity` | Low | Two blink animations stacked on one cursor; infinite | Runs on mobile | **Modify**: pick one (the blink) and remove `animate-pulse` |
| AN-05 | `animate-glitch-exit` | globals.css:27 (`--animate-glitch-exit: glitch-exit 0.4s forwards linear`) and again as a custom class :590-592 (duplicate). Keyframes :59-85 → BootScreen.tsx:39 | event: boot finishes or is skipped | Boot screen collapses like a CRT power-off | `0.4s` | `linear` | once, `forwards` | `transform` (translateX ±10px, scaleY 1.05 / 0.95 / 0.01 / 0), `opacity`, **`filter: invert(1)` at 10%** | Med (full-screen filter invert for one frame range) | **Single full-screen inversion**: `0% invert(0)` → `10% invert(1)` → `20% invert(0)`, i.e. 0→40 ms→80 ms. The `#0D0D0D` background flips to about `#F2F2F2`. One flash, so it does not fail 2.3.1, but it is a large high-contrast flash (see section 6) | Runs on mobile | **Modify**: remove the `invert` keyframes and keep the scaleY collapse. Remove the duplicate class at :590 |
| AN-06 | `.page-transition-enter` (`@keyframes glitch-in`) | globals.css:287-289 (`animation: glitch-in 0.3s forwards`), keyframes :87-102. `--animate-glitch-in` token at :28 is never used → AppShell.tsx:162 (`<main>`) | **load only** (see note) | Page entrance glitch | `0.3s` | not set, so `ease` | once, `forwards` | `opacity` 0→0.5→1, `transform` translateY(5px→-2px→0) and skewX(10deg→-5deg→0) | Low | Short one-shot | Runs on mobile | **Modify**: `<main>` has no `key={pathname}`, so this does **not** replay on route change (contrary to its name). `forwards` leaves `transform: translateY(0) skewX(0)` on `<main>`, which makes `<main>` the containing block for its `position:fixed` children (ProjectDetail.tsx:16 `fixed inset-0`). On mobile there is no CRT wrapper, so that overlay may be clipped to `<main>` (**UNVERIFIED**). Key it by pathname, end on `transform:none`, drop the skew |
| AN-07 | `animate-flash` | globals.css:424-441 (`animation: flash 0.3s ease-out`) → AppShell.tsx:185 (`fixed inset-0 bg-red-500 z-9999`); removed after 300 ms (AppShell.tsx:47) | event: entering ANOMALY mode (404 route) | Red alarm flash | `0.3s` | `ease-out` | once per mode entry | `opacity` `0% 0.8` → `50% 0.4` → `100% 0` | Low | **Full-viewport saturated red flash**: one flash, so it does not fail 2.3.1 numerically, but saturated red is the riskiest case under the red-flash rule (section 6) | Runs on mobile | **Modify**: cap the peak at about 0.3 or use a red vignette instead; skip under reduced motion |
| AN-08 | `animate-red-pulse` | globals.css:444-460 (`animation: red-pulse 2s ease-in-out infinite`) → AppShell.tsx:134 (dot), :135 (h1 "SYSTEM ANOMALY DETECTED") | ANOMALY mode, infinite | Alarm heading pulse | `2s` | `ease-in-out` | infinite, 0.5 Hz | **`text-shadow`** (5px to 20px+30px blur) and `opacity` 1→0.8 | Med–High (text-shadow repaints every frame; F2) | Infinite (2.2.2) | Runs on mobile | **Modify**: animate opacity only, or put the glow on a pseudo-element; stop under reduced motion |
| AN-09 | `animate-red-glitch` | globals.css:463-495 (`animation: red-glitch 0.3s ease-in-out`) → AnomalyTerminal.tsx:246 (shown 300 ms per command, :128-129) | event: each command in the anomaly terminal | Command glitch feedback | `0.3s` | `ease-in-out` | once per command | `transform` translateX ±2px, skew ±1deg | Low | Short and small | Runs on mobile | **Retain**: turn off under reduced motion |
| AN-10 | `.anomaly-scanlines` (`@keyframes scanline-drift`) | globals.css:389-410 (`animation: scanline-drift 8s linear infinite`) → AppShell.tsx:191 | ANOMALY mode, infinite | Moving red scanlines | `8s` | `linear` | infinite | `transform: translateY(0 → 4px)` on a full-screen layer | Low on its own (compositor); High under F2 | 4 px over 8 s is barely visible; infinite; the jump back at loop end may show (**UNVERIFIED**) | Runs on mobile (not in the mobile kill list at :615-621) | **Remove** (or make it static): imperceptible but always running |
| AN-11 | `animate-in` + `fade-in` + `slide-in-from-bottom-4` (page entrance) | globals.css:498-501 (`animation-fill-mode: both; animation-duration: 0.5s`), :503-505, :507-509, keyframes :542-552, `.anim-duration-1000` :538-540 → app/page.tsx:45, archive/page.tsx:94, profile/page.tsx:9, system/page.tsx:28, uplink/page.tsx:65 (all `anim-duration-1000`); admin/page.tsx:141 (`duration-700`, so it actually runs 0.5s) | route mount (each page) | Content rises in | `1s` (admin `0.5s`) | none set, so `ease` | once | `transform: translateY(1rem→0)`, `opacity 0→1`. `.fade-in` loses: `.slide-in-from-bottom-4` comes later in the CSS and overrides `animation-name` | Low (High during that 1 s under F2) | 1 s of content motion on every route. On first load it stacks with AN-06 (two entrance animations on nested elements) | Runs on mobile | **Modify**: cut to about 0.3–0.4 s via a token; drop the redundant `fade-in`; skip under reduced motion |
| AN-12 | `animate-in fade-in slide-in-from-left-2` (activity feed rows) | globals.css:511-513, keyframes :554-564, `.anim-duration-300` :526-528 → ActivityFeed.tsx:146 | **infinite in effect**: a new row arrives every 1000–4000 ms (ActivityFeed.tsx:109-117) and the row key is `${logIndexRef.current}-${i}` (:145), so **all up to 12 rows remount and re-animate on every tick** | Live feed | `0.3s` | `ease` | every 1–4 s, forever, on the home page | `transform translateX(-0.5rem→0)`, `opacity` | Med (12 rows re-animating; F2) | Auto-updating content with motion and no pause (2.2.2). If audio is on, a click sound plays with each row (`sounds.playClick()`, :114) | Runs on mobile | **Modify**: use stable keys so only the new row animates, add a pause control, and stop under reduced motion |
| AN-13 | `animate-in slide-in-from-right` | globals.css:515-517, keyframes :566-576 → ProjectDetail.tsx:17 (`anim-duration-500`) | event: opening a project | Drawer slides in | `0.5s` | `ease` | once | `transform translateX(2rem→0)`, `opacity` | Low | OK. No exit animation (the drawer unmounts instantly) | Runs on mobile | **Retain**: tokenize; reduced motion → fade only |
| AN-14 | `animate-in zoom-in-95` (modals) | globals.css:519-521, keyframes :578-588 → SystemAlert.tsx:66 (`duration-500`, so 0.5s), AnomalyTerminal.tsx:18 GameContainer (`fade-in zoom-in-95 duration-500`, 0.5s), NicknamePrompt.tsx:23 (`duration-300`, still 0.5s; unmounted), LabViewer.tsx:45 (`anim-duration-500`; unmounted) | event: modal or game opens | Modal pop-in | `0.5s` (the `duration-*` classes have no effect) | `ease` | once | `transform scale(.95→1)`, `opacity` | Low | OK | Runs on mobile | **Retain**: replace `duration-*` with `anim-duration-*` or a token |
| AN-15 | `animate-in fade-in` | globals.css:291-299, :503-505 → admin/page.tsx:77 (`duration-500`, so 0.5s), admin/ProjectEditor.tsx:346 (with the undefined `slide-in-from-top-2`, so fade only) | mount / expand | Admin fades | `0.5s` | `ease` | once | `opacity` | Low | OK | Runs on mobile | **Retain** |
| AN-16 | `animate-pulse` (Tailwind default) | `node_modules/tailwindcss/theme.css` `--animate-pulse: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite` → **56 occurrences in 34 files**. Mounted ones on public routes: HeroCore.tsx:18, ActivityFeed.tsx:136, :166, SystemSummary.tsx:29, Achievements.tsx:12, ExperienceLog.tsx:12, :45, EducationBlock.tsx:12, SkillTree.tsx:18, archive/page.tsx:137, ProjectDetail.tsx:74, StatusConsole.tsx:36, BootScreen.tsx:97, CommandPalette.tsx:113, SystemAlert.tsx:82, :99, HUD.tsx:74, :83 (anomaly), AppShell.tsx:144, AnomalyTerminal.tsx:262, :278, :297, games (MemoryGame.tsx:256, :315, PongGame.tsx:180, RunnerGame.tsx:181, :206, SnakeGame.tsx:203), SystemPanel.tsx:83, admin editors (×12), admin/page.tsx:121 | load / state, infinite | "Live" dots, loading text, cursors, status | `2s` | `cubic-bezier(0.4, 0, 0.6, 1)` | infinite, 0.5 Hz | `opacity` 1→0.5 | Low each; High in total under F2 | Many simultaneous infinite pulses (2.2.2). **Dead at 4 sites because of F1**: HeroCore.tsx:18, ExperienceLog.tsx:45, archive/page.tsx:137, LabViewer.tsx:27 | Runs on mobile | **Modify**: keep it for real status or loading states (SYNCING, "Processing...", "LIVE"). Remove it from decorative text (ProjectDetail feature bullets :74, ExperienceLog :45, HeroCore :18). Turn all of it off under reduced motion |
| AN-17 | `animate-[pulse_0.8s_infinite]`, `animate-[pulse_1s_infinite]` | Arbitrary values (compiled: `animation: pulse 0.8s infinite`) → system/SystemPanel.tsx:18 (status bar), :74 (button overlay) | state `SYNCING`, infinite while syncing | Sync activity | `0.8s` / `1s` | none set, so `ease` (not Tailwind's curve) | 1.25 Hz / 1 Hz | `opacity` 1→0.5 | Low | Small area; only while syncing | /system on mobile too | **Retain**: tokenize (`--dur-pulse-fast`) |
| AN-18 | `animate-[bounce_1s_infinite_0ms / 200ms / 400ms]` | Arbitrary values using Tailwind's `bounce` keyframes → system/SyncStatusBar.tsx:32-34 | state `SYNCING` | Three-bar loader | `1s`, delays 0/200/400 ms | from Tailwind's bounce keyframes | infinite | `transform translateY` | Low | n/a | n/a | **Remove**: `SyncStatusBar` is never mounted (dead component) |
| AN-19 | `animate-[scan_2s_linear_infinite]` | Compiled to `animation: scan 2s linear infinite`, but **no `@keyframes scan` exists** → SystemAlert.tsx:70 | modal open | Scanning bar on the alert | `2s` | `linear` | infinite (no-op) | none: the bar sits still at `w-1/3` | none | none | none | **Modify**: define `scan` (translateX) or delete the element |
| AN-20 | Base interactive transitions | globals.css:199-214, on `button, a, input, select, textarea, [role=button], [role=tab], [role=menuitem]` | hover / focus / active | Global state easing | `background-color 0.25s`, `border-color 0.25s`, `color 0.25s`, `text-shadow 0.25s`, `opacity 0.2s`, `transform 0.1s` | `ease` | per interaction | colors, text-shadow, opacity, transform | Low | OK | OK | **Retain**: turn the values into tokens. Tailwind `transition-*` utilities (AN-25) override this on about 74 elements |
| AN-21 | Global hover lift / press | globals.css:257-261 (`button:hover, a:hover { filter: brightness(1.2); transform: translateY(-1px) }`), :263-267 (`:active { opacity: 0.5; transform: scale(0.98) }`) | hover / active on **every** button and link | Tactile feedback | transform `0.1s` (from AN-20). `filter` is not in the transition list, so it switches instantly | `ease` | per interaction | `transform`, **`filter`**, `opacity` | Low–Med (`filter` on hover creates a layer and repaints) | The 1 px jump on every link is mild. Active `opacity 0.5` is a strong dim | **Not wrapped in `@media (hover:hover)`**, so it sticks after a tap on touch devices | **Modify**: wrap in `@media (hover:hover)`, drop the `filter`, use `--dur-fast` |
| AN-22 | `::placeholder` opacity | globals.css:274-283 (`transition: opacity 0.2s ease`) | input focus | Placeholder dims | `0.2s` | `ease` | per focus | `opacity` 0.4→0.2 | Low | OK | OK | **Retain** |
| AN-23 | `body` colour transition | globals.css:226 (`transition: background-color 0.5s ease, color 0.5s ease`) | none: body colours never change (anomaly mode only changes `--crt-*` variables) | Theme switching (removed) | `0.5s` | `ease` | never fires | bg, color | none | none | none | **Remove**: dead |
| AN-24 | `.crt-screen` `transition-transform duration-700` | CRTWrapper.tsx:11 | none: nothing changes the transform of `.crt-screen` | none | `700ms` | Tailwind default `cubic-bezier(0.4, 0, 0.2, 1)` | never fires | transform | none | none | none | **Remove**: dead |
| AN-25 | Tailwind `transition*` utilities on hover/focus | 108 `transition*` classes in 37 files (74 are `transition-all`). Durations used: `duration-200` ×4, `duration-300` ×13, `duration-500` ×4, `duration-700` ×2; the rest use the 150ms default. Examples: Navigation.tsx:100, :142; ProjectCard.tsx:20; LabCard.tsx:17; QuickNav.tsx:23; FilterBar.tsx:24; IdentityPanel.tsx:47; app/page.tsx:32, :97; SystemPanel.tsx:12, :63; admin editors | hover / focus / state | Hover colour/border/background feedback | `150ms` default; 200 / 300 / 500 / 700 ms where set | `cubic-bezier(0.4, 0, 0.2, 1)` | per interaction | `transition-all` means "all": colours, borders, shadow, width, scale | Low–Med (`transition-all` also catches layout properties) | OK | Tailwind's `hover:` is hover-media-guarded | **Modify**: replace `transition-all` with `transition-colors` or a specific property; map durations to 3 tokens |
| AN-26 | Nav hover underline | Navigation.tsx:165 (`w-0 … transition-all duration-300 group-hover:w-full`); the active item gets `scale-110` with no transition (:155) | hover | Underline sweep | `300ms` | `cubic-bezier(0.4, 0, 0.2, 1)` | per hover | **`width`** (layout) | Med (layout and paint per frame; F2) | OK. With audio on, `sounds.playHover()` plays on `onMouseEnter` (:133) | Desktop and tablet only (the mobile nav has no underline) | **Modify**: use `transform: scaleX()` with `origin-left` |
| AN-27 | SystemAlert button underline | SystemAlert.tsx:135 (`transition-all duration-300 w-0 group-hover:w-full`); :136 `group-hover:brightness-125` | hover | Accent sweep | `300ms` | Tailwind default | per hover | **`width`**, `filter` | Med | OK | hover-guarded | **Modify**: use scaleX |
| AN-28 | Memory game cards | games/MemoryGame.tsx:226 and :284 (`transition-all duration-200`), :291 `hover:scale-105`; flip-back timers :171 (500 ms) and :182 (1000 ms) | click / hover | Card state | `200ms` | Tailwind default | per interaction | colours, border, `scale` | Low | OK | Touch-OK | **Retain** |
| AN-29 | ProjectCard hover fill | ProjectCard.tsx:20 (`transition-all duration-300 hover:bg-primary`) and `group-hover:*` children :23-63 | hover | Card inverts to amber | `300ms` | Tailwind default | per hover | `background-color`, text colours, `text-shadow` | Low–Med (a large area repaints under F2) | User-initiated and not a flash | hover-guarded | **Retain**: switch to `transition-colors` |
| AN-30 | SystemAlert backdrop fade | SystemAlert.tsx:56 (`transition-all duration-500`, opacity-100/0); unmounts after `300ms` (:30) | open / close | Modal fade | `500ms` transition **cut off by the 300 ms unmount** | Tailwind default | per open | `opacity` (plus `backdrop-blur-md` at :61) | Med (backdrop-blur over the viewport) | The fade-out is truncated. Opening has no fade-in: it mounts already at `opacity-100` | Runs on mobile | **Modify**: align the timer and transition with one token; consider dropping the blur on mobile |
| AN-31 | SystemAlert typewriter | SystemAlert.tsx:35-44 (`setTimeout` per character, `10` ms) plus a pulsing caret at :99 | modal open | Typed message | `10ms` per character | linear (JS) | once per open | text content (React re-render per character) | Low–Med (one React render per character) | Screen-reader text grows character by character (no `aria-live` here; **UNVERIFIED** how SRs read it) | OK | **Retain**: under reduced motion show the full text at once |
| AN-32 | Boot sequence log | hooks/useBootSequence.ts:53-77 (per-line delay `Math.random() * 120 + 80`; special lines `600` / `900` / `700` / `350` / `500` ms), start `400` ms (:89), exit `1400` ms (:50); BootScreen.tsx:27 `scrollIntoView({ behavior: 'smooth' })` per line; AppShell.tsx:76-88 (first visit only), AppShell.tsx:92 (+100 ms reveal) | first visit ever (`localStorage amber_os_visited`) or recovery from anomaly (`BOOT` mode) | Boot theatre | **About 6.0–8.4 s of log** (400 + 4000 fixed + 20 lines × 80–200 ms), then a 1.4 s exit, so **7.4–9.8 s** before content appears, plus 100 ms | JS (random) | once | DOM appends and smooth scroll | Low | Over 5 s of moving content. Skippable by any `keydown` or `mousedown` (:91-93); there is no on-screen button, and there is no `touchstart` listener (taps usually synthesise `mousedown`; **UNVERIFIED** on all mobile browsers). The log has `aria-live="polite"` (BootScreen.tsx:62-63), so about 27 announcements | Runs on mobile | **Modify**: keep it, but make it ≤3 s, add a visible SKIP button, skip it entirely under reduced motion, and use `behavior: 'auto'` scrolling |
| AN-33 | SVG CRT lens filter `#crt-lens` | CRTWebGLWrapper.tsx:43-89 (`feTurbulence baseFrequency="0.005 0.005" numOctaves="1"`, `feDisplacementMap scale` = `3.0` desktop / `2.2` tablet / `1.0` low-perf, chromatic `feOffset dx` = `1.6` / `1.2` / `0.8`), applied as `style={{ filter: 'url(#crt-lens)' }}` on the full-viewport wrapper | load (when `crtEnabled`), static (no `<animate>`/SMIL) | Barrel distortion and chromatic aberration | n/a (static) | n/a | Re-evaluated whenever anything inside repaints, which is continuous because of AN-01 | `filter` over the entire app | **High** (the biggest perf cost in the app; see F2) | Chromatic aberration lowers text sharpness and legibility (static, so not 2.3.1) | Off on mobile (`device === 'mobile'` returns a plain div, :24-30); **on for tablet** | **Move to LAB / opt-in**: default it off, or keep it on only at `performanceMode=high` |
| AN-34 | Canvas games: Pong, Runner | games/PongGame.tsx:126, :151 (rAF, unthrottled); games/RunnerGame.tsx:131, :153 (rAF, unthrottled; speed `+= 0.5` every 500 frames, :58-59) | user launches a game (CommandTerminal on /system, AnomalyTerminal) | Mini-games | until game over | n/a | every display frame | canvas 2D `fillRect` | Med (rAF plus canvas inside the F2 filter on desktop) | Movement is per frame (ball `dx: 3, dy: 3`, paddle `5`), so the games run 2× faster on 120 Hz screens. No pause on `visibilitychange` | Playable on mobile only via AnomalyTerminal (CommandTerminal is hidden on mobile, system/page.tsx:65) | **Retain**: user-initiated. Make movement delta-time based and pause when the tab is hidden |
| AN-35 | Canvas game: Snake | games/SnakeGame.tsx:144-146 (`setTimeout(..., INITIAL_SPEED)` then rAF; `INITIAL_SPEED = 150`, :18), :173 | user launches | Mini-game | until game over | n/a | about 6.67 ticks/s (150 ms) | canvas 2D | Low–Med | The pending `setTimeout` is not cleared on unmount (only the rAF id is cancelled, :178); it ends harmlessly because `canvasRef` is null | same as AN-34 | **Retain**: clear the timeout on unmount |
| AN-36 | FPS monitor rAF | SystemMetrics.tsx:25-49 (perpetual rAF while /system is mounted; `setFPS` once per second) | /system route mount | FPS readout and safe-mode trigger (`< 20` fps → `setSafeMode(true)`) | continuous | n/a | every frame | none visual (number text once per second) | Low–Med (keeps the main thread awake; the store notify reaches every subscriber) | none | Runs on mobile | **Modify**: sample for a few seconds or on demand. `safeMode` has no live consumer (section 2) |
| AN-37 | HUD clock and uptime ticker | HUD.tsx:29-34 (`setInterval` 1000 ms); AppShell.tsx:35 (`setInterval(() => systemStore.tickUptime(), 1000)`, which notifies every store subscriber once per second) | load, infinite | Live HUD clock and uptime | `1000ms` | step | 1 Hz | text | Low (but it wakes the F2 filter every second) | Text changes once per second; not motion | Runs on mobile | **Retain**: keep the uptime tick out of the global store, or throttle subscribers |
| AN-38 | 3D ASCII engine (R3F `useFrame`) | ASCIIEngine.tsx:24-40 (FBO render on every frame, `uTime = elapsedTime`); AsciiShaderMaterial.ts:65 (`flicker = 1.0 - (sin(uTime * 100.0) * 0.02)`, about **15.9 Hz**, ±2%); SceneObjects.tsx:106-118 (rotation `+= 0.005` / `0.002` / `-0.003` / `0.001` per frame, bob `sin(t * 0.5) * 0.2`). `Canvas dpr={[1, 1.5]}` | **never mounted**: `ASCIIEngineSafe` and `ASCIIEngine` are imported nowhere outside themselves | 3D hero (abandoned) | continuous | n/a | every frame | WebGL | High if mounted | ±2% at 15.9 Hz is below the flash threshold but very fast | Mobile guard present (:65-79) | **Move to LAB** (or delete). It also ships `three`, `@react-three/fiber` and `drei` dependencies for unused code |
| AN-39 | Lab modules (FluxVisualizer, KernelStress, SentimentNode) | LabModules.tsx:65-70 (`setInterval` 200 ms stream), :117-126 (`setInterval` 300 ms, stops after 21 ticks), :13 (800 ms fake processing); LabViewer.tsx:17 (300 ms then smooth `scrollIntoView`, :18); LabGrid / LabCard pulses | **never mounted** (no `/lab` route; LabGrid and LabViewer are imported nowhere) | Lab demos | 200 / 300 / 800 ms | n/a | 5 Hz stream | text | Low | n/a | n/a | **Move to LAB** (that is where they belong) |
| AN-40 | Leaderboard line reveal | LeaderboardDisplay.tsx:33-38 (`setInterval` 60 ms per line) | **never mounted** | Typewriter list | `60ms` per line | step | once | text | Low | n/a | n/a | **Remove** or Move to LAB |
| AN-41 | Easter-egg random glitch | EasterEggEngine.tsx:23-28 (15% chance every `10000` ms; shows a pulsing overlay for `2000` ms), :36-42 (idle `8000` ms) | **never mounted** | Random "corrupted_signal" | 2000 ms | n/a | ~every 66 s on average | opacity pulse | Low | Random unannounced motion | n/a | **Remove** or Move to LAB |
| AN-42 | Anomaly system noise | AnomalyTerminal.tsx:85-90 (`setInterval` 15000 ms, 10% chance of adding a line); error lines get `animate-pulse` (:262) | ANOMALY mode | Ambient failure messages | 15000 ms | n/a | ~every 150 s | DOM append, plus a pulse on lines containing ERROR/FAILED/CRITICAL | Low | Every error line pulses forever, so these accumulate | Runs on mobile | **Modify**: stop pulsing old lines |
| AN-43 | Anomaly recovery and BOOT timers | AnomalyTerminal.tsx:119 (500 ms game launch), :164 (2000 ms repair), :169 (1000 ms, then `setSystemMode('BOOT')`, which replays AN-32 then calls `window.location.href = '/'`, AppShell.tsx:122) | event: `fix` command (30% success) | Narrative pacing | 500 / 2000 / 1000 ms | n/a | once | state | Low | Leads into the 7–10 s boot (AN-32) | Runs on mobile | **Retain** |

---

## 1. JS-driven loops and timers

**Mounted, visual or perpetual**

| # | File:line | Mechanism | Interval | Lifetime |
|---|---|---|---|---|
| 1 | components/AppShell.tsx:35 | `setInterval(tickUptime, 1000)` → `notify()` to all store subscribers | 1000 ms | forever (global) |
| 2 | components/HUD.tsx:29 | `setInterval` clock | 1000 ms | forever (global) |
| 3 | components/SystemMetrics.tsx:29-48 | perpetual `requestAnimationFrame` FPS counter | every frame | while /system is mounted |
| 4 | components/ActivityFeed.tsx:108-117 | recursive `setTimeout` (random) plus `sounds.playClick()`; remounts every row (AN-12) | 1000–4000 ms | forever on / |
| 5 | hooks/useBootSequence.ts:71, :89, :50 | recursive `setTimeout` per log line; start delay; exit | 80–900 ms; 400 ms; 1400 ms | first visit or BOOT |
| 6 | components/AppShell.tsx:62-63 | double rAF scroll-to-top | 2 frames | per route change |
| 7 | components/AppShell.tsx:47 | flash removal | 300 ms | per anomaly entry |
| 8 | components/AppShell.tsx:92 | content reveal after boot | 100 ms | per boot end |
| 9 | components/SystemAlert.tsx:37 | typewriter | 10 ms per character | per alert |
| 10 | components/SystemAlert.tsx:30 | unmount after close | 300 ms | per alert |
| 11 | components/AnomalyTerminal.tsx:85 | `setInterval` noise | 15000 ms | ANOMALY mode |
| 12 | components/AnomalyTerminal.tsx:129 | glitch overlay off | 300 ms | per command |
| 13 | components/AnomalyTerminal.tsx:119, :164, :169 | game launch / repair / reboot | 500 / 2000 / 1000 ms | events |
| 14 | components/games/PongGame.tsx:126, :151 | rAF game loop (no delta time) | every frame | while playing |
| 15 | components/games/RunnerGame.tsx:131, :153 | rAF game loop (no delta time) | every frame | while playing |
| 16 | components/games/SnakeGame.tsx:144-146, :173 | `setTimeout` + rAF | 150 ms | while playing |
| 17 | components/games/MemoryGame.tsx:138, :171, :182 | game-over / match / flip-back | 800 / 500 / 1000 ms | events |
| 18 | components/CommandTerminal.tsx:72, :114 | focus / game launch | 50 / 200 ms | events |

**Non-visual timers** (listed for completeness; none drive animation):
- app/page.tsx:20 and components/QuickCommands.tsx:17: "copied" reset after 2000 ms
- app/uplink/page.tsx:35: 600 ms artificial submit delay
- components/admin/ProfileEditor.tsx:147 and components/admin/SiteConfigEditor.tsx:138: 3000 ms
- components/admin/ProjectEditor.tsx:257: `setTimeout` (duration not checked; **UNVERIFIED**)
- context/SyncContext.tsx:143: 5000 ms status reset
- hooks/useDeviceType.ts:29: 150 ms resize debounce

**Never mounted (dead code with loops):**
- ASCIIEngine.tsx:24 and SceneObjects.tsx:106 `useFrame`
- LabModules.tsx:13, :65, :117
- LabViewer.tsx:17
- LeaderboardDisplay.tsx:33
- EasterEggEngine.tsx:26, :36, :60, :92
- SyncStatusBar.tsx (CSS only)
- GameOverScreen.tsx, NicknamePrompt.tsx (CSS only)

**framer-motion.** The package is declared (`"framer-motion": "^12.38.0"`) and installed (`node_modules/framer-motion/package.json` version `12.38.0`). There are **zero imports** of `framer-motion` or `motion` anywhere in app/, components/, hooks/, context/, store/, lib/, utils/ or middleware.ts. It is unused.

**Sounds tied to motion:**
- `lib/soundEngine.ts`:
  - `playStartup` (1.5 s sweep, 100 Hz → 800 Hz, :69-86): at boot (AppShell.tsx:82) and on recovery (AnomalyTerminal.tsx:168).
  - `playClick` (0.02 s, :29-45): on nav clicks (Navigation.tsx:59, :95, :138) and **on every ActivityFeed tick** (ActivityFeed.tsx:114).
  - `playHover` (0.2 s, 40 Hz, :49-65): on nav `mouseenter` (Navigation.tsx:133).
  - `playGlitch` (:90-110): never called.
- `lib/gameAudio.ts`: game events only.
- Audio defaults to **off** (`useState(false)`, SystemContext.tsx:39), and the setting persists.

## 2. Existing motion settings and persistence

**`context/SystemContext.tsx`**

The settings are saved to `localStorage['amber_os_v1_settings']` as `{ performanceMode, audioEnabled, crtEnabled }`. They are loaded at :46-61 and written at :84-89.
- `crtEnabled`: default `true`. Toggled in **components/CRTControl.tsx:15-25** on /system (hidden on mobile, system/page.tsx:88). It **only** adds or removes the SVG lens filter (AN-33). Scanlines, the flicker layer, the glow, glitch-exit, pulses and the red flash are all unaffected. Its help text says "WebGL-based", which is wrong: it is an SVG filter.
- `performanceMode`: `'auto' | 'high' | 'low'`, default `auto`. Set in **components/SystemMetrics.tsx:94-107**. It resolves to `actualPerformance`, and `<html data-performance>` is set at :95.
  - `auto` resolves to **low** when `deviceMemory < 4`, the user agent is mobile, or `innerWidth < 1024` (:69-72). So **tablets get low by default**.
  - `low` does the following (globals.css:142-146, :773-780):
    - `--glow-strength: 0px`, so the glows go away;
    - `--flicker-intensity: 0`;
    - `.crt-flicker { animation: none; opacity: 0.1 }`;
    - scanlines drop to `opacity 0.06`;
    - the SVG filter `scale` drops to `1.0` (CRTWebGLWrapper.tsx:35-36).
  - `low` does **not** stop `animate-pulse`, `animate-flicker`, `animate-blink`, the entrance animations, red-pulse, the scanline drift, the flash or glitch-exit.
  - `--anim-speed` (`1s`, or `0s` when low; globals.css:113, :143) is **never consumed** by any rule. It is dead.
- `audioEnabled`: default `false`. Toggled in components/AudioControl.tsx.

**`store/useSystemStore.ts`**

This is an in-memory singleton and is **not persisted**. `safeMode` is set by the FPS monitor (SystemMetrics.tsx:37-40) and by the CRT fallback (CRTWebGLWrapperSafe.tsx:21). Its only reader is the unmounted `ASCIIEngineSafe.tsx:34-44`, so safe mode has **no effect on any live motion**.

**Boot gating**

- `localStorage['amber_os_visited']` means the boot plays only on the first visit ever.
- `sessionStorage['amber_os_skip_boot']` is also checked (AppShell.tsx:77-84).
- "Reset System" (SystemActions.tsx:14-15) runs `localStorage.clear()` and `sessionStorage.clear()`, so the boot plays again.

**Other settings components**

- **components/DisplayControl.tsx** is **read-only** (a static spec list). It has no toggles.
- There is no motion or reduced-motion toggle anywhere.

**Side note.** SystemContext.tsx:94 removes `data-theme` every time `actualPerformance` or `audioEnabled` changes, which can erase the `data-theme='anomaly'` that AppShell.tsx:104 set (**UNVERIFIED** in practice; it only matters if those change while in anomaly mode).

## 3. Reduced-motion status

**There is no reduced-motion support.**
- **CSS:** there is no `@media (prefers-reduced-motion…)` in `app/globals.css`, and the compiled Tailwind output has 0 occurrences. No `motion-safe:` or `motion-reduce:` variants are used anywhere.
- **JS:** a search for `matchMedia`, `prefers-`, `reducedMotion` and `useReducedMotion` returned no matches in app/, components/, hooks/, context/, store/, lib/ or utils/.
- **Mobile:** the only motion reduction is by viewport width:
  - below 640px, the CRT layers are hidden (globals.css:613-642);
  - mobile is forced to low performance (SystemContext.tsx:68);
  - mobile skips the CRT wrappers (AppShell.tsx:205-211, CRTWebGLWrapper.tsx:24).

  None of this is tied to the user's OS preference.

## 4. Undefined or dead animation classes

**Used but not defined** (`animate-in` therefore runs with no `animation-name`, so nothing animates):
- `slide-in-from-top-1`: components/system/SystemPanel.tsx:82 (error banner; no motion at all)
- `slide-in-from-top-2`: components/admin/ProjectEditor.tsx:346 (only `fade-in` works)
- `slide-in-from-left` (no suffix): components/SkillTree.tsx:68. This is the suspected one, **confirmed**. Only `slide-in-from-left-2` exists (globals.css:511, :554), so the skill expansion has no animation.
- `@keyframes scan`: referenced by `animate-[scan_2s_linear_infinite]` at components/SystemAlert.tsx:70. It is compiled but there is no keyframe, so the bar is static.

**Defined but unused:**
- `@keyframes slide-in-from-bottom` (globals.css:301-309): no class references it.
- `--animate-glitch-in` theme token (globals.css:28): no `animate-glitch-in` class is used. The keyframe itself is used by `.page-transition-enter`.
- `--anim-speed` (globals.css:113, :143): never read.

**Duplicates:**
- `.animate-glitch-exit` is defined twice: by the theme token (:27) and as a custom class (:590-592), with the same value.
- `flicker` keyframes are shared by `.crt-flicker` and `animate-flicker` (single definition; the comment at :771 confirms this).

**Classes that look like they set animation duration but don't** (Tailwind `duration-*` sets only the transition duration; the animation stays at `.animate-in`'s `0.5s`):
- NicknamePrompt.tsx:23 `duration-300`
- AnomalyTerminal.tsx:18 `duration-500`
- SystemAlert.tsx:66 `duration-500`
- admin/page.tsx:77 `duration-500`
- admin/page.tsx:141 `duration-700`
- SystemPanel.tsx:82 `duration-300`

**Masked `fade-in`:** when it is combined with `slide-in-from-bottom-4`, `slide-in-from-left-2` or `zoom-in-95`, the later rule overrides `animation-name`. The visual result is the same because those keyframes include opacity.

**Animations and hovers suppressed by the `!important` opacity overrides (F1)** (**UNVERIFIED** in a browser):
- `animate-pulse` that cannot animate:
  - HeroCore.tsx:18 (`opacity-40`)
  - ExperienceLog.tsx:45 (`opacity-20`)
  - app/archive/page.tsx:137 (`opacity-30`)
  - LabViewer.tsx:27 (`opacity-10`)
- Hover opacity that cannot change:
  - Achievements.tsx:27
  - Navigation.tsx:102, :144 (`opacity-60 hover:opacity-80`)
  - QuickCommands.tsx:38
  - QuickNav.tsx:28
  - SkillTree.tsx:42, :43, :59

**Behaves differently from what its name suggests:**
- `hover:text-glow` and `group-hover:text-glow` compile to the Tailwind **colour** utility (`color: var(--color-glow)`, i.e. `#FFD580`), **not** to the custom text-shadow `.text-glow`.
  - In Tailwind v4, classes in `@layer utilities` do not get variants; that needs `@utility`.
  - Sites: archive/page.tsx:166, Achievements.tsx:28, EducationBlock.tsx:28, ExperienceLog.tsx:33, QuickNav.tsx:25, SkillTree.tsx:72, ProjectDetail.tsx:45. A hover "glow" is only a colour shift.

**Dead transitions and animations:**
- AN-01 `.crt-flicker` (animates a transparent layer)
- AN-23 `body` transition
- AN-24 `.crt-screen` `transition-transform duration-700`

**Dead components containing animation:** ASCIIEngine, ASCIIEngineSafe, SceneObjects, AsciiShaderMaterial, LabGrid, LabCard, LabViewer, LabModules, LeaderboardDisplay, EasterEggEngine, GameOverScreen, NicknamePrompt, system/SyncStatusBar. None is imported or rendered from any route or from AppShell.

## 5. Duplicated timing values that should become tokens

| Value | Occurrences | Suggested token |
|---|---|---|
| **150 ms** (`0.15s`) | `flicker 0.15s` (globals.css:25, :767); Tailwind default transition 150ms (74 `transition-all` plus other `transition*` classes with no duration); Snake `INITIAL_SPEED = 150`; resize debounce 150 (useDeviceType.ts:29) | `--dur-instant` |
| **100–250 ms** micro-interaction | base `transform 0.1s`, `opacity 0.2s`, `colors 0.25s` (globals.css:208-213); placeholder `0.2s` (:277); `duration-200` ×4 (Navigation.tsx:100, SystemPanel.tsx:63, MemoryGame.tsx:226, :284); CommandTerminal.tsx:114 200 ms; FluxVisualizer 200 ms; `playHover` 0.2 s | `--dur-fast: 200ms` |
| **300 ms** | `glitch-in 0.3s` (:288); `flash 0.3s` (:440); `red-glitch 0.3s` (:494); `.anim-duration-300` (:527) ×2; `duration-300` ×13; tablet `.crt-flicker` 0.3s (:655); JS 300 ms in AppShell.tsx:47, AnomalyTerminal.tsx:129, SystemAlert.tsx:30, LabViewer.tsx:17, LabModules.tsx:126 | `--dur-base: 300ms` |
| **400 ms** | `glitch-exit 0.4s` (:27, :591); boot start delay 400 (useBootSequence.ts:89) | `--dur-exit` |
| **500 ms** | `.animate-in` default `0.5s` (:500); `.anim-duration-500` (:531) ×2; `duration-500` ×4; `body 0.5s` (:226); JS 500 ms in MemoryGame.tsx:171, AnomalyTerminal.tsx:119, EasterEggEngine.tsx:92, boot "Finalizing" 500 | `--dur-slow: 500ms` |
| **700 ms** | `duration-700` ×2 (CRTWrapper.tsx:11, admin/page.tsx:141); boot "LAUNCHING" 700 | fold into `--dur-slow` |
| **1 s** | `blink 1s` (:26, :688); `.anim-duration-1000` (:539) ×5 pages; `animate-[pulse_1s_infinite]`; bounce 1s; 1000 ms intervals (AppShell.tsx:35, HUD.tsx:29); MemoryGame.tsx:182; AnomalyTerminal.tsx:169 | `--dur-page: 1s` (should be reduced) and `--dur-blink: 1s` |
| **2 s** | `pulse 2s` (Tailwind); `red-pulse 2s` (:459); `scan 2s` (SystemAlert.tsx:70); 2000 ms in page.tsx:20, QuickCommands.tsx:17, EasterEggEngine.tsx:26, AnomalyTerminal.tsx:164 | `--dur-pulse: 2s` |
| **8 s** | `scanline-drift 8s` (:399); idle 8000 (EasterEggEngine.tsx:42) | n/a |

**Easing in use** (six different curves with no system):
- `ease`: the base transitions, `animate-in` (no timing function), `glitch-in`, `flicker`
- `linear`: glitch-exit, scanline-drift, scan
- `ease-out`: flash
- `ease-in-out`: red-pulse, red-glitch
- `step-end`: blink
- Tailwind's `cubic-bezier(0.4, 0, 0.2, 1)`: transitions
- `cubic-bezier(0.4, 0, 0.6, 1)`: pulse

Suggested tokens: `--ease-standard`, `--ease-exit`, `--ease-step`.

**Repeated colour literals inside animations** (also token candidates):
- `rgba(239, 68, 68, …)` at 0.2 / 0.5 / 0.6 / 0.8 in red-pulse, anomaly glows and drop-shadows (AppShell.tsx:134-135, Navigation.tsx:144, AnomalyTerminal.tsx:297)
- `rgba(255, 176, 0, …)` in the glows

## 6. Flash-risk assessment (WCAG 2.3.1)

The threshold is more than 3 general flashes or red flashes in any 1-second period over a large area (about 25% of a 10° visual field). A flash is a pair of opposing luminance changes of at least 10% where the darker state is below 0.80 relative luminance.

| Effect | Exact code | Flash rate | Area | Verdict |
|---|---|---|---|---|
| `glitch-exit` (AN-05) | `animation: glitch-exit 0.4s forwards linear`; `0% { transform: translateX(0) scaleY(1); filter: invert(0); opacity: 1 }`, `10% { transform: translateX(-10px) scaleY(1.05); filter: invert(1) }`, `20% { transform: translateX(10px) scaleY(0.95); filter: invert(0) }`, `30% { transform: scaleY(0.01); opacity: 1 }`, `100% { transform: scaleY(0); opacity: 0 }` | **1 flash** (dark → inverted → dark in 80 ms), once per boot | **Full screen** (BootScreen content layer `bg-background` `#0D0D0D`, which inverts to about `#F2F2F2`; amber `#FFB000` inverts to about `#0050FF`) | Does **not** exceed 3/s, so it passes 2.3.1 numerically. It is still the **highest-contrast flash in the app** (near-black to near-white over the whole viewport). Remove the invert |
| `flash` (AN-07) | `animation: flash 0.3s ease-out`; `0% { opacity: 0.8 }`, `50% { opacity: 0.4 }`, `100% { opacity: 0 }` on `fixed inset-0 bg-red-500` (AppShell.tsx:185) | **1 flash**: 0.8 → 0 over 300 ms. It retriggers only when entering ANOMALY (AppShell.tsx:45-48) | **Full screen, saturated red** | Passes the 3/s count, but it is a **red flash** over the full screen. It cannot repeat more than 3 times in 1 s unless anomaly mode is entered repeatedly; each entry goes through a route change, so this is unlikely (**UNVERIFIED**: the subscribe closure at AppShell.tsx:41-57 could double-fire if two store notifies land before the re-render, e.g. the uptime tick). Lower the peak opacity; skip under reduced motion |
| `.crt-flicker` (AN-01) | `animation: flicker 0.15s infinite`; `0% { opacity: 0.97 }`, `50% { opacity: 1 }`, `100% { opacity: 0.98 }`; `background: transparent` | 6.67 cycles/s | Full screen | **No visible change** (the layer is transparent), so there is no risk today. There is **latent risk**: if anyone gives the layer a background colour, it becomes a 6.67 Hz full-screen flicker. Even then the 3% delta is under the 10% threshold. Remove it |
| `animate-flicker` (AN-02) | the same keyframes and `0.15s infinite` on the hero h1 and ProjectDetail h2 | 6.67 cycles/s | Large text (up to `md:text-8xl`) | The opacity delta of at most 3% on amber gives a relative-luminance change far below 10%, so it is not a "flash" by definition and **passes**. It is still a high-frequency, infinite shimmer. Remove it |
| `blink` (AN-03 / AN-04) | `1s step-end infinite`; `0%,50%,100% { opacity: 1 }`, `25%,75% { opacity: 0 }` | **2 flashes per second** (4 transitions/s) | Tiny (cursor 8×14 px or a text glyph) | **Passes** (under 3/s and a small area). It is relevant to 2.2.2 (blinking over 5 s) |
| `red-pulse` (AN-08) | `2s ease-in-out infinite`; `0%,100% { text-shadow: 0 0 5px rgba(239,68,68,0.5); opacity: 1 }`, `50% { text-shadow: 0 0 20px rgba(239,68,68,0.8), 0 0 30px rgba(239,68,68,0.6); opacity: 0.8 }` | 0.5 Hz | h1 `text-3xl` | **Passes** (far under 3/s) |
| `pulse` (AN-16 / AN-17) | `pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite` / `pulse 0.8s infinite` / `pulse 1s infinite`; `50% { opacity: 0.5 }` | 0.5 / 1.25 / 1 Hz | small | **Passes** |
| ASCII shader flicker (AN-38, unmounted) | `float flicker = 1.0 - (sin(uTime * 100.0) * 0.02);` | about 15.9 Hz (100 / 2π) | the canvas (min-h 400px) | ±2% brightness, so under the threshold. It is not mounted. If it is revived, remove this term |
| Canvas games | no flash or screen-shake code found (searched `flash`, `shake`, `glitch` in games/*.tsx) | n/a | n/a | **Passes** |
| Hover fills (ProjectCard.tsx:20 `hover:bg-primary`) | 300 ms transition, user-initiated | n/a | card | Not a flash (user-controlled, not periodic) |

**Overall:** no effect exceeds 3 flashes per second over a large area. There are two single, full-viewport high-contrast flashes (the `glitch-exit` invert and the red `flash`). They are the priority fixes for photosensitive users and should be removed or reduced when reduced motion is set.

## 7. Count totals

- **Inventory rows:** 43 (AN-01 to AN-43).
- **`@keyframes` in globals.css:** 14. These are flicker, blink, glitch-exit, glitch-in, fade-in, slide-in-from-bottom, scanline-drift, flash, red-pulse, red-glitch, slide-in-from-bottom-4, slide-in-from-left-2, slide-in-from-right and zoom-in-95. Tailwind built-ins used: 2 (`pulse`, `bounce`). The compiled CSS emits 16 `@keyframes`.
- **Unused keyframes:** 1 (`slide-in-from-bottom`). **Referenced but undefined:** 1 keyframe (`scan`) and 3 classes (`slide-in-from-top-1`, `slide-in-from-top-2`, `slide-in-from-left`).
- **Theme animation tokens:** 4 (`--animate-flicker`, `--animate-blink`, `--animate-glitch-exit`, `--animate-glitch-in`). One is unused as a class (`glitch-in`).
- **Distinct infinite CSS animations:** 8.
  - flicker: `.crt-flicker` and `animate-flicker`
  - blink: `animate-blink` and `.cursor-block::after`
  - `scanline-drift`
  - `red-pulse`
  - `pulse`: Tailwind default plus 2 arbitrary variants
  - `bounce`: dead
  - `scan`: undefined
- **`animate-pulse` occurrences:** 56 in 34 files. 4 of these are suppressed by F1, and about 17 are in dead or admin components.
- **`animate-in` occurrences:** 17. **`anim-duration-*`:** 9 (1000 ×5, 300 ×2, 500 ×2). **Tailwind `duration-*`:** 23 (200 ×4, 300 ×13, 500 ×4, 700 ×2).
- **`transition*` utility classes:** 108 in 37 files (74 are `transition-all`). **Global CSS transition rules:** 3 (base interactive :207-213, body :226, placeholder :277).
- **`hover:` / `group-hover:` utilities:** 153 occurrences.
- **JS loops and timers:**
  - rAF loops: 6, of which 5 are mounted (Pong, Runner, Snake, SystemMetrics, AppShell scroll) and 1 is dead (R3F `useFrame` ×2).
  - `setInterval`: 7 (3 mounted: AppShell, HUD, AnomalyTerminal; 4 dead: EasterEgg, LabModules ×2, Leaderboard).
  - Visual `setTimeout` chains: about 18 mounted.
- **SVG filters:** 1 (`#crt-lens`, static, no SMIL `<animate>`).
- **Canvas games:** 3 rAF/canvas games plus 1 DOM game (Memory).
- **framer-motion imports:** 0 (the package `12.38.0` is installed).
- **prefers-reduced-motion handlers:** 0.
- **Motion-related settings:** 2 effective toggles, both persisted in `localStorage.amber_os_v1_settings`: `crtEnabled` (SVG filter only) and `performanceMode` (flicker layer and glow only). There is 0 reduced-motion setting.
- **Recommendation tally** (43 rows):

  | Recommendation | Count | Rows |
  |---|---|---|
  | Retain | 14 | AN-09, 13, 14, 15, 17, 20, 22, 28, 29, 31, 34, 35, 37, 43 |
  | Modify | 18 | AN-03, 04, 05, 06, 07, 08, 11, 12, 16, 19, 21, 25, 26, 27, 30, 32, 36, 42 |
  | Remove | 7 | AN-01, 02, 10, 18, 23, 24, 40 |
  | Move to LAB | 3 | AN-33, 38, 39 |
  | Remove or LAB | 1 | AN-41 |

  Total: 43.
