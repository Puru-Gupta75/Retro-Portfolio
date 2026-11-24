# Design System: AMBER_OS 2.0

> **Current as of 2026-11-24** (branch `redesign/amber-os-2`). This first section is the source of truth. Everything from "Design System: The Phosphor Ghost (historical)" down describes the code as it was on 2026-11-14 and is kept for history.
>
> Evidence for the rules below: [RESEARCH_AND_EVIDENCE_REGISTER.md](RESEARCH_AND_EVIDENCE_REGISTER.md). Decisions and alternatives: [DESIGN_DECISION_LOG.md](DESIGN_DECISION_LOG.md).

## AMBER_OS 2.0

### Principles
1. **Character.** A retro-futuristic amber terminal: phosphor glow, scanlines, RGB split on display type, corner brackets, system labels, numbered navigation.
2. **Clarity.** Every page works for someone who never touches the terminal. Headings and reading text are plain language in sentence case.
3. **Function.** Every control does something, and every status is a real state. Diagnostics are real browser readings, with their source shown. Anything decorative is `aria-hidden` and never looks like a measurement.

### Voice rule (typography)
| Voice | Font | Used for |
|---|---|---|
| **The system** | JetBrains Mono | Labels (`.sys-label`), metadata, IDs, tags, navigation, buttons, terminal, diagnostics |
| **The person** | Space Grotesk | Names, page and card headings, reading text (`.prose-text`: 17 px, 1.65 line height, max 68ch) |

Rules:
- Uppercase and wide letter-spacing only for short mono labels.
- Reading text is never letter-spaced. The site never changes the case of owner content. Some content is stored in capitals in the database; that is flagged for the owner in REDESIGN_COMPARATIVE_AUDIT.md.

### Colour tokens (`app/globals.css`, solid colours, never alpha for text)
| Token / utility | Value | Contrast on `#0D0D0D` / `#131313` | Use |
|---|---|---|---|
| `--color-primary` / `text-primary` | `#FFB000` | 10.6 / 10.1:1 | Headings, links, active states |
| `--color-body` / `text-body` | `#ECA301` (92 %) | ≈ 9.1 / 8.7:1 | Reading text, values |
| `--color-meta` / `text-meta` | `#CA8C03` (78 %) | ≈ 6.7 / 6.4:1 | Labels, dates, metadata, hints |
| `--color-faint` / `text-faint` | `#6E4E08` (40 %) | ≈ 2.4:1 | **Decoration only.** Never meaningful text |
| `--color-ok` / `text-ok` | `#4ADE80` | ≈ 12:1 | Real "available / live" states (always with a glyph and text) |
| `--color-err` / `text-err` | `#FF6B5E` | ≈ 7:1 | Errors, offline (with a glyph and text). Never flashes |
| `--color-glow` | `#FFD580` | — | Hover fill, focus ring |
| `--color-surface` / `--color-surface-2` | `#131313` / `#1A1A1A` | — | Panels |
| Black on amber | `#000` on `#FFB000` | 11.5:1 | Primary buttons, checked options |

The legacy `text-primary/NN` and `opacity-*` overrides in `globals.css` remain only for older Lab and terminal components; new code uses the tokens above.

### Component language (`@layer components` in `globals.css`, React in `components/site/ui.tsx`)
| Class / component | What it is | Notes |
|---|---|---|
| `PageHeader` | `AMBER_OS://SECTION` label, `> Title` with RGB split, intro, optional facts line | The `>` and path are `aria-hidden` |
| `Section` + `.rule-heading` | `> SECTION ─ ─ ─` module heading (h2) | The `title` is the accessible name |
| `.panel`, `.corners` | Hairline panel; corner brackets drawn with background gradients | No extra DOM, no layout cost |
| `.btn`, `.btn-primary` (`ButtonLink`) | `[ LABEL ]` buttons, ≥ 44 px | Brackets are generated content with empty alt text (`content: "[" / ""`), with a plain fallback first. Disabled: 55 % opacity, no hover |
| `.chip` (`Tag`) | Technology tag | |
| `.status`, `.status-ok`, `.status-idle`, `.status-err` | `● LIVE`, `○ NOT LINKED`, `■ OFFLINE` | Shape + text + colour (WCAG 1.4.1) |
| `.segmented` | Single-choice control on native radios in a `fieldset` / `legend` | Checked = black on amber **and** `[■]` glyph. Forced colours: `Highlight`. Disabled fieldset = inactive look |
| `ProjectCard`, `.repo-card` | ID, category, featured, summary, stack, availability, "Open dossier" | One link (the title) stretched over the card |
| `RepoMeta`, `Availability` | `ID: … CAT: …`; live demo and source status | Real data only. "Source not linked" never says "private" |
| `.crt-photo` | Portrait with amber tint, scanlines and vignette | Static filter; off with Effects off |
| `.binary-backdrop` | Hero background: the owner's name in 8-bit ASCII | Text comes from `data-bits` through `::before`, so it is never page text |
| `.chromatic-strong` | RGB split + glow on display headings | Static `text-shadow`, display sizes only |

### Effects layer
- **CRT overlay** (`components/CrtOverlay.tsx`): glow, curvature, scanlines, vignette, glass and bezel. It is fixed, inert and `aria-hidden`, hidden under 640 px, and none of the layers animate. The vignette was softened so text at the edges keeps its contrast.
- **Motion:** route entrance `signal-lock` lasts 240 ms (small horizontal jitter, transform and opacity only). The hero caret blinks twice a second. There is no flashing and no animated filter, shadow or blur.
- **Controls:**
  - **Effects off** (`data-effects="off"`) removes the overlay, glow, RGB split, photo tint, backdrop, caret blink and route jitter.
  - **Reduce motion** (OS or site setting) stops every animation, and also pauses the Lab readings.
  - **Effects quality Low** turns off glow and lightens the scanlines.

### Layout
The shell is unchanged:
- fixed top bar (48 px);
- desktop left rail (192 px), with a footer in normal flow that shows real Online / FX / Motion state;
- mobile bottom tab bar with safe-area padding.

Content is up to `max-w-6xl`, and reading text is up to 68ch.

### Honesty rules (enforced in review)
- Show measured values only with their source (Lab → Diagnostics).
- Dates are labelled for what they are: "last repository update", never a start, ship or release date.
- Missing content is shown as missing: the case-study "Dossier index" uses `○ not written yet`. Nothing is written on the owner's behalf.
- Decorative strings (`AMBER_OS://`, `IMG_01`, `ID::HANDLE`) are `aria-hidden` and never look like readings.

---

# Design System: The Phosphor Ghost (historical)

> Documents what the code **actually does** as of 2026-11-14, next to the original intent in `Data_Backup/design/DESIGN.md`. Where they differ, the gap is flagged. Treat **Intent** as the target and **Implemented** as the baseline.

## 1. Identity

A late-1980s monochrome amber CRT terminal: "Retro-Brutalist", hard-edged, editorial type tension, ASCII as ornament, scanlines as texture. The brand voice is SCREAMING_SNAKE_CASE system-speak (`> PROFILE`, `[ OK ]`, `_ _ _ END_OF_INDEX _ _ _`).

There are two moods:
- **NORMAL:** amber on near-black.
- **ANOMALY** (404): everything turns red (`data-theme="anomaly"`), navigation reads `UNKNOWN`, and there's an emergency terminal.

## 2. Colour

### Implemented tokens (`app/globals.css`)
| Token | Value | Use |
|---|---|---|
| `--color-primary` / `--primary` | `#FFB000` | All text, borders, active states (usually with `/opacity` modifiers) |
| `--color-background` / `--background` | `#0D0D0D` | Page |
| `--color-surface` | `#131313` | Panels (mostly `bg-surface/5…/30`) |
| `--color-black` | `#000000` | Mobile nav, overlays |
| `--color-glow` | `#FFD580` | `bg-glow`/`text-glow` utilities |
| `--glow` | `#FFB000` | Used by `.text-glow` text-shadow. **Conflicts with `--color-glow`** |
| `--crt-glow-color` | `rgba(255,176,0,.15)` | CRT phosphor layer |
| `--crt-scanline-color` | `rgba(0,0,0,.12)` | Scanlines |
| `--scanline-opacity` | `0.12` | |
| Anomaly | `--anomaly-primary #ef4444`, `--anomaly-glow #f87171`, `--anomaly-bright #fca5a5`, `--anomaly-dark #dc2626`, `--anomaly-dim rgba(239,68,68,.3)` | 404 mode. Components mostly use raw Tailwind `red-400/500` instead |
| Off-palette in use | Tailwind `green-500` (status OK), `yellow-400`, `amber-*`, `red-*`, `#050505`, `#FFB000` hardcoded | SyncStatusBar, SystemMetrics, SystemAlert, admin, profile "MODULE_AVAILABILITY" |

### Intent (DESIGN.md), not implemented
`primary #ffd597`, `primary_container #ffb000`, `on_primary #432c00`, `surface #131313`, `surface_container_lowest #0e0e0e`, `surface_bright #393939`, `surface_tint #ffba43`, `outline_variant #524533`, `on_surface_variant #d7c4ac`, `error #ffb4ab`. These are tiered surfaces for depth, with no hues outside amber/neutral.

### Contrast reality
`#FFB000` on `#0D0D0D` is about **10.6:1** (passes AAA) at full opacity. The codebase leans on `opacity-20…40` and `text-primary/20…40` for secondary text. Many of those combinations fall **below 4.5:1** (amber at 30 % over the background works out to ≈ 1.9:1; 50 % ≈ 3.4:1; 70 % ≈ 5.6:1). Rule for new work: body and label text at ≥ 70 % opacity. Reserve low opacity for purely decorative strings.

## 3. Typography

| Role | Intent | Implemented |
|---|---|---|
| Display / headings | Space Grotesk, tight tracking (−0.04 / −0.05em), 2.75–3.5 rem | Classes `font-space text-4xl md:text-6xl tracking-[-0.04em] uppercase text-glow`. **`font-space` doesn't exist** (see below), so the system sans renders |
| Body / UI | Space Grotesk 0.875 rem | `font-mono text-sm`, resolving to the **system monospace stack**, not JetBrains Mono |
| Labels / meta | `label-sm`, uppercase | `text-[8px]…[11px]` with wide tracking (`tracking-[0.3em…0.5em]`), often at opacity 20–40 % |

**Known defect:** `@theme` declares `--font-family-space` and `--font-family-mono`, but Tailwind v4 reads `--font-<name>`. Verified in the browser: computed families are `ui-sans-serif…` and `ui-monospace…`. The loaded fonts are 400/700 only. Fix:

```css
@theme {
  --font-space: var(--font-space-grotesk), ui-sans-serif, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, monospace;
}
body { font-family: var(--font-mono); }
```

**Convention:** every heading gets a prompt prefix, `&gt; TITLE` (h1) or `:: TITLE` / `> SECTION_NAME` (h2/h3).

## 4. Spacing and layout

- Content column is `max-w-6xl mx-auto px-6`. Desktop and tablet add `lg:pl-56` for the fixed left nav. `main` gets `mt-24 mb-24`.
- Section rhythm is `space-y-8 / 12 / 16 / 24` between page blocks. Panels use `p-6` / `p-8`.
- Grids:
  - Home: hero `xl:grid-cols-3` (2+1), then `lg:grid-cols-2`.
  - Profile: `lg:grid-cols-5` (3 + 2).
  - Archive: `md:grid-cols-2`.
  - System: `md:grid-cols-2` / `md:grid-cols-3`.
- Page footers are ASCII "meta" strings at `text-[9px] opacity-10…20 tracking-[0.4em]`.
- Radius is **0 everywhere**, enforced globally.
- DESIGN.md's "No-Line Rule" (no 1 px borders, separate with tone and ASCII) is **not followed**. `border border-primary/10` is the dominant separator.

## 5. Breakpoints and device modes

| Mode | Width | Source | Behaviour |
|---|---|---|---|
| mobile | < 640 | `hooks/useDeviceType.ts` (JS) + `@media (max-width:639px)` | No CRT layers, bottom tab bar (56 px targets), simplified System page, perf forced low, text-glow removed |
| tablet | 640–1023 | JS + CSS | CRT on (reduced), left sidebar nav |
| desktop | ≥ 1024 | JS | Full CRT + SVG lens filter, number-key nav |

Tailwind defaults (`sm 640`, `md 768`, `lg 1024`, `xl 1280`) are used in classes alongside the JS device split. The `xs:` variant is used but **undefined**. SSR always assumes desktop and corrects after mount, which can briefly flash the wrong layout on phones.

## 6. Layers (z-index)

`.crt-content 5` < CRT overlays `10–35` (glow, curvature, scanlines, flicker, vignette, reflection) < HUD `80` < Nav `100` < Nickname `110` < ProjectDetail `150` < BootScreen `999` < CommandPalette (native `<dialog>`, top layer) / game portal `1000` < red flash `9999`. SystemAlert was removed in Phase 6.

Caveat: `main` keeps a transform after its entrance animation, which traps `fixed` descendants. Render overlays through a portal.

## 7. Components and patterns

| Pattern | Look | Where |
|---|---|---|
| Page header | `> NAME` h1 + mono uppercase description, `max-w-2xl` | every page |
| Panel | `bg-surface/30 border border-primary/10 p-6/8` | most sections |
| Toggle / filter chip | `[ LABEL ]`, mono 10 px; active: `border-primary text-primary bg-primary/10`; inactive: `border-primary/20 text-primary/40` | Archive view toggle, FilterBar, controls |
| Primary button | Outline amber, uppercase, wide tracking; hover `bg-primary/10`; global hover adds `brightness(1.2)` + `translateY(-1px)` | forms, admin |
| Nav item (desktop) | `[01] LABEL`; active is a solid amber block with black text + glow; hover underline grows | Navigation |
| Status text | `[ READY ]`, `[OK]`, `● LIVE`; green is used for OK (off-palette) | Profile, System |
| Photo treatment | `mix-blend-color` amber tint, 4 px scanlines, radial vignette, corner brackets, HUD micro-labels | Home, Profile |
| Terminal | Prompt `>`, block caret, history, typed output lines with type colours (INFO / ACTION / ERROR / SUCCESS / SYSTEM / WARNING) | CommandTerminal, AnomalyTerminal |
| Modal | Full-screen black overlay with backdrop blur, bordered panel | ProjectDetail, CommandPalette (native `<dialog>`) |

## 8. Motion

- **Keyframes:**
  - `flicker` (0.15 s infinite opacity jitter, on the hero h1)
  - `blink` (caret)
  - `glitch-in` (page enter) and `glitch-exit` (boot exit)
  - `flash` (anomaly red flash)
  - `red-pulse`, `red-glitch`
  - an `animate-in` shim with `fade-in`, `slide-in-from-bottom-4`, `slide-in-from-left-2`, `slide-in-from-right`, `zoom-in-95` and `anim-duration-300/500/700/1000`. This is hand-written because `tailwindcss-animate` is not installed.
- **Performance tiers:** `[data-performance='low']` removes the glow, flicker and most scanline opacity. Mobile is always low.
- **Missing:** `prefers-reduced-motion` handling (verified: zero rules). Every new animation must honour it. The existing infinite ones need a reduced-motion opt-out first.
- **Intended principle (DESIGN.md §7):** flicker only for high-priority alerts, as a 0.1 s voltage-drop jitter. The current always-on hero flicker goes beyond that.

## 9. Iconography and assets

There's no icon library, by design: ASCII glyphs stand in for icons. The Memory game uses 64 Streamline Pixel 32×32 PNGs (`public/game-assets/memory/`; check that their licence terms are met). The profile photo is `public/profile/puru.jpeg`. The resume is `public/resume.pdf`.

## 10. Rules for future UI work

1. Keep the amber terminal identity. Red means anomaly or error only.
2. Use tokens, never raw hex or Tailwind palette colours. Add the missing DESIGN.md surface tiers as tokens before using them.
3. Minimum readable text is 12 px, and functional text needs ≥ 4.5:1 contrast.
4. Every interactive element needs a visible `focus-visible` state and a native element (`button`, `a`).
5. Every animation must respect `prefers-reduced-motion` and `data-performance='low'`.
6. Render overlays through a portal, with Esc to close, a focus trap, and focus restored on close.
