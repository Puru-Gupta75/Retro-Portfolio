# QA Report: AMBER_OS 2.0 (2026-11-24)

**Scope:** branch `redesign/amber-os-2`, local production builds only. Nothing is deployed, and nothing was written to production data.

## Automated results (final code)
| Check | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | Clean |
| Unit | `npm test` | **69 / 69 pass**. New: repository filter and timeline grouping; skill matcher (versions, C / C++ / C#, CSS / JS / HTML5, SCSS / PostCSS, no prototype lookups); project ID and tags in the model |
| Lint ratchet | `npm run lint:ratchet` | 42 errors / 16 warnings (at the ceiling, not worse) |
| Public e2e + axe | `CONTENT_FIXTURE_DIR=e2e/fixtures CONTACT_EMAIL=inbox@example.com npm run build`, then `PW_CHANNEL=msedge npx playwright test` | **123 passed, 3 skipped** (the skips are desktop-only Lab tests on the mobile project). Passed twice on the final code |
| Admin e2e | `npx playwright test -c playwright.admin.config.ts` (Firestore emulator) | **Not re-run.** The redesign did not touch admin code or routes; it last passed at 17 / 17 (Phase 7) |

## New e2e coverage (`e2e/redesign.spec.ts`)
**Work page:**
- the filter is a labelled radio group; clicking a label filters the list, updates `?cat=` and the status count;
- arrow keys move to the next category;
- `history.length` does not grow (changes replace the entry);
- a category change followed by a view change keeps both in the URL;
- a shared `?view=timeline` / `?cat=data` URL restores the view; months appear newest first;
- an unknown `cat` falls back to All;
- the timeline passes axe.

**Other pages:**
- **About:** Tree / Matrix switch; the matrix marks only stack-listed skills; axe passes.
- **Case study:** the Dossier index shows documented and "not written yet" sections.
- **Lab:** the `about` terminal command navigates; the command reference lists the real commands; Pause readings toggles and shows "Paused".

## Layout and visual checks (real content, final build)
- 8 routes × 6 viewports from the brief (1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844, 360 × 800), plus Effects off, reduced motion, landscape phone and the 200 % zoom stand-in, plus storage blocked: **66 cases, 0 horizontal overflow, 0 page errors, 0 visible controls under 24 px**. The only sub-24 px items reported are the visually hidden radio inputs; their labels are the targets, at ≥ 44 px.
- Screenshots, kept outside the repo:
  - `<work>/retro-portfolio-compare/live/`: the old live site;
  - `<work>/retro-portfolio-compare/local/`: before the redesign;
  - `<work>/retro-portfolio-compare/amber-os-2/`: after, with the same file names in all three;
  - `<work>/retro-portfolio-compare/redesign/final/`: every viewport and variant, plus `layout-report.json`.

## Code review
| Round | Commit | Verdict | Outcome |
|---|---|---|---|
| 1 | 2fcfc0a | With fixes (4 Important) | All fixed in 4e147cb: same-shell fallback, `replaceState` URL state, strict skill matcher, matrix `rowgroup` scope, plus most minor items |
| 2 | 4e147cb | With fixes (1 Important) | Fixed in the polish commit: the disabled primary button lost its label on hover. Also: matcher version forms, `Map` aliases, disabled fieldsets before hydration, nav overflow, matrix header width |

## Defects found and fixed during QA
1. **Filter clicks didn't update the radio.** Passing Next's own history state to `replaceState` stops Next syncing `useSearchParams`; the fix passes `null`. Found by e2e and confirmed in a browser probe and in Next's source.
2. **Disabled primary button label vanished on hover.** A specificity bug; the hover rules are now `:hover:not(:disabled)`.
3. **About portrait frame stretched; Dossier index items ran onto one line.** Layout fixes.
4. **The hero caret was full heading height.** Replaced by a thin underscore caret.
5. **"Source private" claimed something unverified.** Now "Source not linked".
6. **The top-bar clock had no pause.** It now stops under Reduce motion (WCAG 2.2.2).

## Not done (needs a person or a deployment)
- **Screen-reader pass:** NVDA and VoiceOver.
- **Manual display tests:** real 200 % / 400 % zoom, the text-spacing bookmarklet, and Windows High Contrast.
- **Lighthouse:** blocked in this environment.
- **Real-device measurements:** INP and scroll frame rate.
- **Production checks:** field Core Web Vitals and live redirect / header checks.
- **Admin e2e:** not re-run, because no admin code changed.
