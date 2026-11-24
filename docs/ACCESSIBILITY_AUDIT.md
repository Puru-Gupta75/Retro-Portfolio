# Accessibility Audit: AMBER_OS 2.0 (2026-11-24)

**Scope:** the public site on branch `redesign/amber-os-2`, a local production build. Target: WCAG 2.2 Level AA.

**This is not a conformance claim.** Automated tools catch only part of WCAG. No screen-reader pass (NVDA / VoiceOver) and no user testing have been done; both are listed under "Not tested".

## Method
- **axe-core (WCAG 2.0, 2.1 and 2.2 A/AA tags) via Playwright:**
  - every route with Effects on and off, desktop (1440 × 900) and mobile (Pixel 7, 390 × 844);
  - the 404 page, the Lab handle prompt and running game, the Work timeline, and the About skill matrix.
- **Keyboard e2e:**
  - skip link as the first tab stop;
  - Display disclosure: Escape returns focus;
  - command palette: focus in, Escape, focus restore;
  - filter radios: arrow keys;
  - wipe confirmation: Cancel is focused and focus is restored.
- **Scripted layout check:**
  - 8 routes × 6 viewports (1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844, 360 × 800);
  - Effects off, reduced motion, landscape phone (844 × 390), and a 640 × 450 stand-in for 200 % zoom;
  - storage blocked.
- **Contrast:** calculated by hand for every token (register, contrast tables).

## Results by success criterion
| SC | Requirement | How it is met | Evidence |
|---|---|---|---|
| 1.3.1 Info and relationships | Structure in markup | Landmarks; one h1 per page; `fieldset` / `legend` for filters; the skill matrix is a `table` with `scope` col / row / rowgroup; lists for cards | axe; e2e (one h1) |
| 1.4.1 Use of colour | Not colour alone | Status: glyph (● ○ ■) + text. Checked option: fill + `[■]`. Links: underlined | Review |
| 1.4.3 Contrast (minimum) | 4.5:1 text | Solid tokens: primary 10.6:1, body ≈ 9.1:1, meta ≈ 6.7:1 on `#0D0D0D`; black on amber 11.5:1. `faint` is decoration only | Calculations; axe 0 violations |
| 1.4.10 Reflow | No 2-D scrolling at 320 CSS px | 0 horizontal overflow in all 66 cases plus the 320 px e2e. The skill matrix scrolls inside its own labelled region (data-table exception) | Layout report; e2e |
| 1.4.11 Non-text contrast | 3:1 for UI parts | Control borders 35–60 % amber (≥ 3:1); focus ring `#FFD580` (≈ 13:1) | Calculations |
| 1.4.12 Text spacing | Survives spacing overrides | No fixed heights on text containers (review). **Bookmarklet test not run** | — |
| 2.1.1 Keyboard | All functions | Native links, buttons and radios; palette; terminal; games keyboard-first | e2e |
| 2.2.2 Pause, stop, hide | Moving / auto-updating > 5 s | Lab readings have a pause button and pause under Reduce motion; the hero caret stops with Effects off or Reduce motion; no infinite animations under reduced motion (e2e). The top-bar clock and session timer stop updating under Reduce motion | e2e; see Outstanding |
| 2.3.1 Three flashes | No more than 3 flashes per second | No flicker layer; caret blinks twice a second at small size; red never flashes; route jitter is not a flash | Review |
| 2.4.3 Focus order | Logical | DOM order matches the visual order | e2e |
| 2.4.7 Focus visible | Visible focus | Global 2 px `#FFD580` outline; radio focus is drawn on its label | Review; axe |
| 2.4.11 Focus not obscured | Not hidden by fixed bars | `scroll-padding` for the top bar and tab bar; the rail footer is in normal flow, not overlapping | Review |
| 2.5.8 Target size | ≥ 24 × 24 px | All visible controls ≥ 24 px (66 cases). Radios are visually hidden; their labels are ≥ 44 px | Layout report |
| 3.3.1 Error identification | Errors in text | Contact form: per-field messages, `aria-invalid`, focus to the first error, `role="status"` summary | e2e |
| 4.1.2 Name, role, value | Correct semantics | Native controls; palette combobox with `aria-activedescendant`; `aria-pressed` on Pause | axe |
| 4.1.3 Status messages | Announced without focus | Work result count and contact form status are `role="status"` | e2e |

**Also covered:**
- **Forced colours (Windows High Contrast):** the checked filter option uses `Highlight` / `HighlightText`, and the glyph remains.
- **Reduced motion:** both the OS preference and the site setting stop animations (e2e checks for no infinite animations).

## Not tested (needs a person)
- **Screen readers:** NVDA + Firefox/Chrome and VoiceOver + Safari, especially:
  - the radio groups;
  - the skill matrix;
  - the CSS generated brackets (empty alt text; older Safari and Firefox read the fallback);
  - the command palette.
- **Manual display tests:** real browser zoom to 200 % and 400 %, the text-spacing bookmarklet, and Windows High Contrast.
- **CRT overlay contrast at the screen edges:** the vignette and bezel darken them. That effect is modelled in the register, not measured. Meta text keeps about 5:1 at 15 % darkening.

## Outstanding
1. **Top-bar clock (2.2.2):** fixed. It stops updating under Reduce motion (the site setting or the OS preference).
2. **Owner content in capitals:** about, education and activities text is stored in capitals in the database. It is readable but harder to scan. The site deliberately does not change owner content; the owner can rewrite it in the admin.
