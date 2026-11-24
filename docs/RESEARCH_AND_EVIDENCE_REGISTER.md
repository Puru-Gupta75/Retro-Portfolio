# AMBER_OS 2.0: Research and Evidence Register

## Purpose

This register holds the evidence behind the AMBER_OS 2.0 redesign. The redesign restores the CRT and terminal character (phosphor amber on black, scanlines, glow, chromatic aberration, glitch, numbered navigation, terminal headings, corner brackets) and keeps the clarity, accessibility and performance gained in the modernisation.

It records three things for each design question:
- what external sources actually say;
- what the repository does today;
- which choices are standards-driven, which are evidence-informed, and which are creative decisions or untested hypotheses.

It builds on four internal documents. Their content is not repeated here, only cited:

| ID | Document | Scope |
|---|---|---|
| I-01 | `docs/modernisation/research-notes.md` (2026-11-14) | WCAG 2.2 criteria, reduced motion, animation cost, ARIA patterns, Next.js 16, security |
| I-02 | `docs/design-audit/research/audience-research.md` (2026-11-14) | Recruiters, hiring managers, HCI, WCAG table, typography, SEO (36 sources) |
| I-03 | `docs/design-audit/research/competitive-benchmarks.md` (2026-11-14) | 16 portfolio sites |
| I-04 | `docs/DESIGN_AUDIT_REPORT.md` | Audit findings, proposed tokens (§12), sources (§18) |

**Access date for all external sources: 2026-11-24.**

**Method.** Every external source in the Sources table was fetched on the access date. Some pages were read through a summarising fetcher, so short quotes may differ slightly in wording from the page; anything decision-critical was re-fetched for exact wording. Contrast and luminance figures were calculated for this register (script logic shown in "Contrast calculations"). Repository evidence was read at the current working tree. No build, test or browser measurement was run.

### Classification legend

| Label | Meaning |
|---|---|
| STANDARD | Normative requirement from a standard (WCAG 2.2). Conformance depends on it. |
| RESEARCH | Empirical study or survey, with its sample and limits stated. |
| TECHNICAL FACT | Behaviour stated in official platform or framework documentation (MDN, web.dev, Next.js, WAI-ARIA APG). |
| REPOSITORY EVIDENCE | What the code in this repository does today, with file and line. |
| DESIGN DECISION | A creative or product choice. It is justified by reasoning, not by a citation. |
| HYPOTHESIS | A proposal or estimate that has not been tested. It needs the stated verification. |
| OWNER CONFIRMATION | Needs a decision or a fact from the site owner. |

### Source hierarchy (highest weight first)

1. Standards (W3C WCAG 2.2 and its Understanding documents)
2. Official documentation (MDN, web.dev and Chrome for Developers, Google Search Central, Next.js, WAI-ARIA APG)
3. Primary research (peer-reviewed studies, large surveys)
4. Established usability research (Nielsen Norman Group, Baymard Institute)
5. Specialist publications (typography references such as Butterick's Practical Typography)
6. Community (blogs, forums, informal surveys)

When two sources disagree, the higher tier wins unless the disagreement is recorded under "Disagreements and open questions".

---

## Sources

Dates are as stated on the page. "Not stated" means the page showed no date in the fetched content.

| ID | Title | Publisher | URL | Publication / revision date | Accessed | Type |
|---|---|---|---|---|---|---|
| S-01 | 10 Usability Heuristics for User Interface Design | Nielsen Norman Group (J. Nielsen; updated by K. Moran, F. Liu) | https://www.nngroup.com/articles/ten-usability-heuristics/ | Published 1994-04-24; last reviewed 2024-01-30 | 2026-11-24 | Established usability research |
| S-02 | Web Content Accessibility Guidelines (WCAG) 2.2 | W3C | https://www.w3.org/TR/WCAG22/ | W3C Recommendation, version REC-WCAG22-20241212 (2024-12-12) | 2026-11-24 | Standard |
| S-03 | Understanding SC 1.4.3 Contrast (Minimum) | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | Not stated | 2026-11-24 | Standard (informative) |
| S-04 | Understanding SC 1.4.11 Non-text Contrast | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | Not stated | 2026-11-24 | Standard (informative) |
| S-05 | Understanding SC 1.4.10 Reflow | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/reflow.html | Not stated | 2026-11-24 | Standard (informative) |
| S-06 | Understanding SC 1.4.12 Text Spacing | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html | Not stated | 2026-11-24 | Standard (informative) |
| S-07 | Understanding SC 1.4.8 Visual Presentation | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html | Not stated | 2026-11-24 | Standard (informative) |
| S-08 | Understanding SC 2.2.2 Pause, Stop, Hide | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | Not stated | 2026-11-24 | Standard (informative) |
| S-09 | Understanding SC 2.3.1 Three Flashes or Below Threshold | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | Not stated | 2026-11-24 | Standard (informative) |
| S-10 | Understanding SC 2.4.7 Focus Visible | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html | Not stated | 2026-11-24 | Standard (informative) |
| S-11 | Understanding SC 2.4.11 Focus Not Obscured (Minimum) | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | Not stated | 2026-11-24 | Standard (informative) |
| S-12 | Understanding SC 2.5.8 Target Size (Minimum) | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | Not stated | 2026-11-24 | Standard (informative) |
| S-13 | Understanding SC 3.3.1 Error Identification | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html | Not stated | 2026-11-24 | Standard (informative) |
| S-14 | Understanding SC 4.1.2 Name, Role, Value | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html | Not stated | 2026-11-24 | Standard (informative) |
| S-15 | Understanding SC 4.1.3 Status Messages | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html | Not stated | 2026-11-24 | Standard (informative) |
| S-16 | Understanding SC 2.1.4 Character Key Shortcuts | W3C WAI | https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html | Not stated | 2026-11-24 | Standard (informative) |
| S-17 | Using media queries for accessibility | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility | Last modified 2026-11-19 | 2026-11-24 | Official documentation |
| S-18 | prefers-reduced-motion | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion | Last modified 2026-06-10 | 2026-11-24 | Official documentation |
| S-19 | prefers-contrast | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast | Last modified 2026-04-20 | 2026-11-24 | Official documentation |
| S-20 | Understanding Core Web Vitals and Google search results | Google Search Central | https://developers.google.com/search/docs/appearance/core-web-vitals | Not stated | 2026-11-24 | Official documentation |
| S-21 | Web Vitals | web.dev | https://web.dev/articles/vitals | Published 2020-05-04; updated 2024-10-31 | 2026-11-24 | Official documentation |
| S-22 | Largest Contentful Paint (LCP) | web.dev | https://web.dev/articles/lcp | Published 2019-08-08; updated 2025-09-04 | 2026-11-24 | Official documentation |
| S-23 | Interaction to Next Paint (INP) | web.dev | https://web.dev/articles/inp | Published 2022-05-06; updated 2025-09-02 | 2026-11-24 | Official documentation |
| S-24 | Cumulative Layout Shift (CLS) | web.dev | https://web.dev/articles/cls | Not stated | 2026-11-24 | Official documentation |
| S-25 | Why lab and field data can be different | web.dev | https://web.dev/articles/lab-and-field-data-differences | Not stated | 2026-11-24 | Official documentation |
| S-26 | How to create high-performance CSS animations | web.dev | https://web.dev/articles/animations-guide | Not stated | 2026-11-24 | Official documentation |
| S-27 | Stick to compositor-only properties and manage layer count | web.dev | https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count | Not stated | 2026-11-24 | Official documentation |
| S-28 | Simplify paint complexity and reduce paint areas | web.dev | https://web.dev/articles/simplify-paint-complexity-and-reduce-paint-areas | Not stated | 2026-11-24 | Official documentation |
| S-29 | will-change | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change | Last modified 2026-10-07 | 2026-11-24 | Official documentation |
| S-30 | CSS performance optimization | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS | Last modified 2025-12-19 | 2026-11-24 | Official documentation |
| S-31 | Animation performance and frame rate | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate | Last modified 2025-11-07 | 2026-11-24 | Official documentation |
| S-32 | Animated blur | Chrome for Developers (Surma, Yi Gu) | https://developer.chrome.com/blog/animated-blur | Not stated | 2026-11-24 | Official documentation (browser vendor) |
| S-33 | Font Module (`next/font`) | Next.js (Vercel) | https://nextjs.org/docs/app/api-reference/components/font | lastUpdated 2026-11-18 | 2026-11-24 | Official documentation |
| S-34 | Image Component (`next/image`) | Next.js (Vercel) | https://nextjs.org/docs/app/api-reference/components/image | lastUpdated 2026-11-18 | 2026-11-24 | Official documentation |
| S-35 | useSearchParams | Next.js (Vercel) | https://nextjs.org/docs/app/api-reference/functions/use-search-params | lastUpdated 2026-11-06 | 2026-11-24 | Official documentation |
| S-36 | page.js (`searchParams` prop) | Next.js (Vercel) | https://nextjs.org/docs/app/api-reference/file-conventions/page | lastUpdated 2026-06-09 | 2026-11-24 | Official documentation |
| S-37 | Button Pattern (incl. toggle button) | W3C WAI-ARIA APG | https://www.w3.org/WAI/ARIA/apg/patterns/button/ | Not stated | 2026-11-24 | Official documentation |
| S-38 | Radio Group Pattern | W3C WAI-ARIA APG | https://www.w3.org/WAI/ARIA/apg/patterns/radio/ | Not stated | 2026-11-24 | Official documentation |
| S-39 | Tabs Pattern | W3C WAI-ARIA APG | https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ | Not stated | 2026-11-24 | Official documentation |
| S-40 | Toolbar Pattern | W3C WAI-ARIA APG | https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/ | Not stated | 2026-11-24 | Official documentation |
| S-41 | aria-pressed | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed | Last modified 2025-05-12 | 2026-11-24 | Official documentation |
| S-42 | aria-current | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current | Last modified 2026-11-16 | 2026-11-24 | Official documentation |
| S-43 | Line length | Butterick's Practical Typography | https://practicaltypography.com/line-length.html | Not stated | 2026-11-24 | Specialist publication |
| S-44 | Line spacing | Butterick's Practical Typography | https://practicaltypography.com/line-spacing.html | Not stated | 2026-11-24 | Specialist publication |
| S-45 | All caps | Butterick's Practical Typography | https://practicaltypography.com/all-caps.html | Not stated | 2026-11-24 | Specialist publication |
| S-46 | Letterspacing | Butterick's Practical Typography | https://practicaltypography.com/letterspacing.html | Not stated | 2026-11-24 | Specialist publication |
| S-47 | Readability: the optimal line length | Baymard Institute (E. Scott) | https://baymard.com/blog/line-length-readability | 2022-05-10 | 2026-11-24 | Established usability research |
| S-48 | Letter case and text legibility in normal and low vision (Arditi & Cho), *Vision Research* 47(19) 2499–2505 | Elsevier / PMC | https://pmc.ncbi.nlm.nih.gov/articles/PMC2016788 | 2007 | 2026-11-24 | Primary research (peer-reviewed) |
| S-49 | Memory Recognition and Recall in User Interfaces (R. Budiu) | Nielsen Norman Group | https://www.nngroup.com/articles/recognition-and-recall/ | 2024-01-15 | 2026-11-24 | Established usability research |
| S-50 | Dark Mode vs. Light Mode: Which Is Better? (R. Budiu) | Nielsen Norman Group | https://www.nngroup.com/articles/dark-mode/ | 2020-02-02 | 2026-11-24 | Established usability research (research synthesis) |
| S-51 | 5 Steps to Creating a UX-Design Portfolio (R. Krause) | Nielsen Norman Group | https://www.nngroup.com/articles/ux-design-portfolios/ | 2019-08-04 | 2026-11-24 | Established usability research (survey, UX field) |
| S-52 | 2018 Developer Skills Report | HackerRank (research page mirror) | https://researchhr.wpengine.com/research/developer-skills/2018 | 2018 (fieldwork 2017-10-16 to 2017-11-01) | 2026-11-24 | Primary research (vendor survey) |
| S-53 | Navigator: deviceMemory | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory | Last modified 2026-11-06 | 2026-11-24 | Official documentation |
| S-54 | Network Information API | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/API/Network_Information_API | Last modified 2025-04-13 | 2026-11-24 | Official documentation |
| S-55 | Navigator: hardwareConcurrency | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/API/Navigator/hardwareConcurrency | Last modified 2024-10-16 | 2026-11-24 | Official documentation |
| S-56 | Window: requestAnimationFrame() | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame | Last modified 2026-08-21 | 2026-11-24 | Official documentation |
| S-57 | LargestContentfulPaint | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/API/LargestContentfulPaint | Last modified 2026-10-05 | 2026-11-24 | Official documentation |
| S-58 | LayoutShift | MDN Web Docs | https://developer.mozilla.org/en-US/docs/Web/API/LayoutShift | Last modified 2026-11-10 | 2026-11-24 | Official documentation |
| S-59 | JetBrains Mono: METADATA.pb and OFL.txt | google/fonts repository (GitHub) | https://github.com/google/fonts/tree/main/ofl/jetbrainsmono | Font added 2020-11-18; copyright 2020 | 2026-11-24 | Official documentation (font distribution metadata) |
| S-60 | Space Grotesk: METADATA.pb and OFL.txt | google/fonts repository (GitHub) | https://github.com/google/fonts/tree/main/ofl/spacegrotesk | Font added 2020-10-07; copyright 2020 | 2026-11-24 | Official documentation (font distribution metadata) |

The Google Fonts specimen pages (fonts.google.com) render with JavaScript and returned only a title, so the licence was read from the google/fonts repository files instead (S-59, S-60).

---

## Findings

### Usability heuristics (S-01, S-49)

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-01 | Heuristic 1, visibility of system status: the system should keep users informed about what is going on through timely feedback. Applied here, a "system status" display is only useful if what it reports is true. A decorative fake metric breaks the heuristic's purpose. | RESEARCH (established usability) | S-01 | A heuristic, not a measured effect. The application to diagnostics is this register's inference. |
| F-02 | Heuristic 6, recognition rather than recall: make options visible so users do not have to remember them. NN/g states that "Command-line interfaces are based on recall", and recommends visible functions and contextual tips. | RESEARCH (established usability) | S-01, S-49 | Synthesis article; no effect size given. |
| F-03 | Heuristic 8, aesthetic and minimalist design: S-01 says this "doesn't mean you have to use a flat design". It is about keeping content and visuals "focused on the essentials". Ornament is acceptable when it does not compete with essential information. | RESEARCH (established usability) | S-01 | Gives no threshold for "too much" decoration. |
| F-04 | Heuristic 7, flexibility and efficiency: accelerators (for example typed commands and shortcuts) for experts are fine as long as novices are not hurt. Heuristic 10 says help should be concise and task-focused. | RESEARCH (established usability) | S-01 | As above. |

### WCAG 2.2: exact requirements and exceptions

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-05 | **1.4.3 Contrast (Minimum), AA.** Text and images of text need at least 4.5:1, or 3:1 for large-scale text (at least 18 pt, or 14 pt bold; roughly 24 px or 18.67 px bold in CSS). Exceptions: **incidental** (part of an inactive UI component, pure decoration, invisible, or part of a picture with significant other visual content) and **logotypes** (text that is part of a logo or brand name). | STANDARD | S-02, S-03 | The px equivalents are the commonly used conversion, not quoted from the fetched text. |
| F-06 | 1.4.3 detail: ratios **must not be rounded** ("4.499:1 would not meet the 4.5:1 threshold"). The decoration exception needs text whose words "can be rearranged or substituted without changing their purpose". The logotype exception does not cover low contrast chosen by the author rather than by brand rules. Colours are evaluated from author styles; effects "caused by authors' code" count. | STANDARD | S-03 | S-03 does not mention text-shadow, glow or opacity directly. It treats a wide border that fills the letter as a "halo" that counts as background. |
| F-07 | **1.4.11 Non-text Contrast, AA.** Visual information needed to identify UI components **and their states** (selected, focused) needs 3:1 against adjacent colours. Focus indicators need 3:1. Exceptions: inactive components; appearance set by the user agent and not modified; graphics where a particular presentation is essential. Hover need not meet 3:1. Two states that never appear side by side need not contrast with each other, but a state shown by hue alone may fail 1.4.1. | STANDARD | S-02, S-04 | S-04 does not discuss "pressed" separately from "selected". |
| F-08 | **1.4.10 Reflow, AA.** No two-dimensional scrolling at 320 CSS px width (equal to 1280 px at 400% zoom) for vertical content. Exception: parts that need 2-D layout, for example "video, games, presentations, data tables". For code, the page says preserving indentation and unbroken lines can matter, so a code block itself may scroll horizontally; surrounding content may not. | STANDARD | S-02, S-05 | Terminal output is not mentioned. Treating it like code is an inference. |
| F-09 | **1.4.12 Text Spacing, AA.** No loss of content or function when the user sets line height 1.5×, paragraph spacing 2×, letter spacing 0.12× and word spacing 0.16× the font size. Authors are not required to use these values, only to survive them. Failure F104 covers clipped or overlapping text. Truncation with an ellipsis passes only if the full text is reachable. | STANDARD | S-02, S-06 | No guidance specific to monospace or uppercase. |
| F-10 | **1.4.8 Visual Presentation (AAA, not required for AA).** Line width no more than 80 characters; line spacing at least 1.5 within paragraphs; paragraph spacing at least 1.5 times the line spacing; no full justification. | STANDARD (AAA, advisory for this project) | S-02, S-07 | AAA. Used here only as a readability ceiling. |
| F-11 | **2.1.1 Keyboard, A.** All functionality must be operable by keyboard, without specific keystroke timings, except path-dependent input. | STANDARD | S-02 | The Understanding document for 2.1.1 was not fetched this session. |
| F-12 | **2.1.4 Character Key Shortcuts, A.** A printable-character shortcut must be possible to turn off, possible to remap to include a modifier, or active only when its component has focus. | STANDARD | S-16; carried over from I-01, I-02 | S-16 does not settle shortcuts fired while typing in a text field. |
| F-13 | **2.2.2 Pause, Stop, Hide, A.** Moving, blinking or scrolling content that starts automatically, lasts over 5 s and runs alongside other content needs a mechanism to pause, stop or hide it, unless essential. **Auto-updating** content that starts automatically and runs alongside other content needs pause, stop, hide or frequency control, with **no 5 s exemption**. The mechanism may be in the content or relied on from the platform, but must actually let the user stop it. Stopping only while focused does not count. One control for all moving content is recommended. For real-time data, resuming should jump to current data. | STANDARD | S-02, S-08 | S-08 does not mention `prefers-reduced-motion` or blinking text cursors. |
| F-14 | 2.2.2 detail: blinking "can be allowed briefly as long as it stops (or can be stopped)". Blinking faster than 3 times per second counts as flashing. A preloader shown alone, not alongside other content, needs no control. Sufficient techniques include G11, G152 and SCR22 (blinking stops within 5 s) and G186 (an in-page control). | STANDARD | S-08 | |
| F-15 | **2.3.1 Three Flashes or Below Threshold, A.** Nothing may flash more than three times in any one-second period unless below the general and red flash thresholds. A **general flash** is a pair of opposing changes in relative luminance of at least 0.10 where the darker state is below 0.80. A **red flash** is a pair of opposing transitions involving a saturated red. "No more than three general flashes and / or no more than three red flashes within any one-second period" passes **regardless of size**. Flashes above that rate pass only if their combined area is at most 0.006 sr in any 10° field, estimated as a 341 × 256 px rectangle at 1024 × 768. | STANDARD | S-02, S-09 | Area is in visual angle, so the px estimate depends on viewing distance and screen size. |
| F-16 | 2.3.1 detail: **saturated red** means one state has R/(R+G+B) ≥ 0.8, using the **linearised** 0–1 channel values from the relative-luminance definition, plus a chromaticity difference above 0.2 (CIE 1976 UCS). Short looping clips must be analysed while looping. PEAT is listed as a tool. | STANDARD | S-09 | The chromaticity-difference test was not computed here (see C-6). |
| F-17 | **2.4.7 Focus Visible, AA.** Keyboard focus must be visible in at least one mode and must stay visible. No size or contrast number is set by 2.4.7; focus indicators fall under 1.4.11's 3:1. Failures F55 and F78 cover removing or hiding the outline. | STANDARD | S-02, S-10 | |
| F-18 | **2.4.11 Focus Not Obscured (Minimum), AA.** A focused component must not be *entirely* hidden by author content. Sticky headers and footers are the typical failure (F110); `scroll-padding` (C43) is sufficient. A semi-transparent overlay that leaves the component visible can pass 2.4.11, but "the focus indicator must be evaluated against the contrast requirements of 1.4.11 while its appearance is affected by the overlays". | STANDARD | S-02, S-11 | |
| F-19 | **2.5.8 Target Size (Minimum), AA.** Pointer targets at least 24 × 24 CSS px, padding included. Exceptions: **spacing** (a 24 px circle centred on each undersized target does not intersect another target or another undersized target's circle), **equivalent** (another conforming control on the page does the same thing), **inline** (in a sentence, or constrained by the line-height of non-target text), **user agent control** (not modified by the author), and **essential**. In S-12's toolbar example, 20 px buttons with a 4 px gap pass and 20 px buttons with no gap fail. | STANDARD | S-02, S-12 | S-12 has no filter-chip example; its application to chips is inference. |
| F-20 | **3.3.1 Error Identification, A.** When an input error is detected automatically, the item in error is identified and the error described **in text**. Colour or an icon alone is not enough. Advisory techniques G139 (link to errors) and G199 (success feedback) apply. | STANDARD | S-02, S-13 | S-13 does not list `aria-invalid` / `aria-describedby` techniques; it says programmatic association falls under 1.3.1 and 4.1.2. |
| F-21 | **4.1.2 Name, Role, Value, A.** Every UI component exposes name, role, state and value programmatically, and announces changes. Standard HTML controls "already meet this success criterion when used according to specification". Custom widgets need ARIA roles and states (ARIA4, ARIA5); F59 is a div or span control without a role. | STANDARD | S-02, S-14 | |
| F-22 | **4.1.3 Status Messages, AA.** A status message (result of an action, waiting state, progress, errors) that does not take focus must be programmatically determinable. S-15 uses search results as its example: the result list is not a status message, but "18 results returned" or "No results returned" is. Techniques: ARIA22 `role="status"`, ARIA19 `role="alert"` (errors), ARIA23 `role="log"` (sequential updates). Overusing `alert` or `aria-live="assertive"` for content that is not important or time-sensitive is a failure. Tab selection and expanding menus are excluded, because 4.1.2 covers them. | STANDARD | S-02, S-15 | |

### Motion, reduced motion and contrast preferences

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-23 | `prefers-reduced-motion` has two values, `no-preference` and `reduce`. `@media (prefers-reduced-motion)` equals `reduce`. Mapped OS settings include Windows 11 "Animation Effects", macOS "Reduce motion", iOS Motion and Android "Remove animations". Baseline widely available since January 2020. Scaling or panning large objects can trigger vestibular symptoms. MDN's example *replaces* a scale animation with an opacity-only one rather than deleting it. | TECHNICAL FACT | S-18 | |
| F-24 | MDN's accessibility media-query guide says reduced motion "does not mean all animations must be removed", and contrasts this with `* {animation: none !important;}`. Users expect non-essential motion, including motion triggered by interaction, to be disabled. | TECHNICAL FACT | S-17 | Gives no guidance for `prefers-contrast` or `prefers-reduced-transparency` beyond listing them. |
| F-25 | `prefers-contrast` values: `no-preference`, `more`, `less`, `custom`. `custom` matches the palette of `forced-colors: active`. Baseline widely available since May 2022. | TECHNICAL FACT | S-19 | |

### Core Web Vitals

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-26 | "Good" thresholds: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, measured at the **75th percentile** of page loads and segmented by mobile and desktop. LCP: needs improvement 2.5–4.0 s, poor > 4.0 s. INP: needs improvement up to 500 ms, poor > 500 ms. CLS: poor > 0.25. | TECHNICAL FACT | S-20, S-21, S-22, S-23, S-24 | S-20 states the good thresholds but does not say how Search collects data or guarantee a ranking benefit. |
| F-27 | Lab and field differ (cache state, device, which LCP element appears, interaction timing). Field data "is what you should use to prioritize your efforts". INP cannot be measured in Lighthouse because there is no user input. TBT is a lab proxy, "not a substitute for INP". | TECHNICAL FACT | S-21, S-23, S-25 | |
| F-28 | CLS counts visible elements moving between frames. Shifts within 500 ms of a click, tap or keypress are flagged `hadRecentInput` and can be excluded; scrolls are not "input" for this rule. Transforms animate without layout shifts. Web fonts that render larger or smaller than their fallback cause shifts. | TECHNICAL FACT | S-24 | |
| F-29 | LCP candidates: `<img>`, `<image>` in SVG, `<video>`, `url()` background images (not gradients), and block-level text. | TECHNICAL FACT | S-22 | |

### Rendering cost of effects

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-30 | Only `transform` and `opacity` can be handled by the compositor alone. Keep animations to them where possible. Avoid properties that trigger layout or paint "unless it's absolutely necessary". | TECHNICAL FACT | S-26, S-27, S-31 | |
| F-31 | Anything with blur (shadows included) "is going to take longer to paint" than a plain box. Chrome engineers: "Animating a blur is not really an option as it is very slow"; their alternative is to pre-compute blurred versions and cross-fade them with opacity. | TECHNICAL FACT | S-28, S-32 | None of the fetched pages names `text-shadow` specifically. Its cost is inferred from "anything that involves a blur". |
| F-32 | MDN's CSS performance page lists `box-shadow` among properties to avoid animating, and lists transforms, `opacity` **and `filter`** as preferable properties that "do not cause reflow/repaint". This conflicts with F-31 for blur filters (see D-1). | TECHNICAL FACT | S-30 | Contradicts S-32 for `filter: blur()`. |
| F-33 | `will-change` is a "last resort" for existing problems, not for anticipated ones. Do not apply it to many elements or large areas. Toggle it from script around the change. A stacking-context value creates the stacking context up front. Every compositor layer costs memory; "Do not promote elements unnecessarily". Fixed elements are auto-promoted only on high-DPI screens. | TECHNICAL FACT | S-27, S-28, S-29 | |
| F-34 | At 60 fps the frame budget is 16.7 ms for script, style, layout and paint together. | TECHNICAL FACT | S-31 | |

### Typography and readability

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-35 | Line length: Baymard recommends 50–75 characters for body text, citing Ruder's 50–60 and its own e-commerce testing. Butterick recommends an average of 45–90 characters including spaces. WCAG 1.4.8 (AAA) sets a maximum of 80. | RESEARCH (established usability) / specialist / STANDARD (AAA) | S-07, S-43, S-47 | The 50–75 range is a widely used rule of thumb; S-47 presents no controlled data on the page. |
| F-36 | Line spacing: Butterick recommends 120–145% of point size. WCAG 1.4.8 (AAA) asks for 1.5. 1.4.12 (AA) requires layouts to survive 1.5. | Specialist / STANDARD | S-06, S-07, S-44 | Butterick gives no empirical basis. |
| F-37 | All caps: Butterick says caps suit "headings shorter than one line", with extra letterspacing of 5–12% (0.05–0.12 em in CSS). Lowercase normally needs no letterspacing. | Specialist publication | S-45, S-46 | Practitioner guidance, not empirical. |
| F-38 | Arditi & Cho (2007): uppercase text was read **faster** than mixed case when letters were small relative to acuity (acuity reserve 2), for both low-vision and normally sighted readers. The advantage disappeared at large sizes (acuity reserve 10). Samples were tiny (2–4 per group) and only one font (Arial) was used. | RESEARCH (primary) | S-48 | Very small sample. Does not support or refute the common "all caps is slower" claim for long body text at normal sizes. |
| F-39 | Dark mode: for people with normal vision, light mode "leads to better performance most of the time", and the gap grows as font size shrinks. NN/g strongly recommends letting users choose. | RESEARCH (synthesis) | S-50 | Several underlying studies are old or small; carried over from I-02 and re-verified. |
| F-40 | Monospace body text: no fetched source gives reliable evidence either way. A search returned summaries of older and small studies with mixed results; none could be read in full this session (see Limitations). | HYPOTHESIS (evidence gap) | none | Treat any "monospace is slower" or "monospace is fine" claim as unverified. |

### Fonts (`next/font`)

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-41 | `next/font` self-hosts fonts. For Google Fonts the CSS and font files are downloaded at build time and "No requests are sent to Google by the browser". It aims at loading fonts with no layout shift. `adjustFontFallback` (default `true` for Google fonts) creates an automatic fallback to reduce CLS. `display` defaults to `'swap'`. `preload` defaults to `true`, and `subsets` decides what is preloaded (a warning appears if none is given). Variable fonts need no `weight`. Each font is an extra download, so "Use multiple fonts conservatively". A font in the root layout is preloaded on all routes. | TECHNICAL FACT | S-33 | |
| F-42 | **JetBrains Mono**: SIL Open Font License 1.1, by JetBrains, Philipp Nurullin and Konstantin Bulenkov. Variable `wght` axis 100–800, upright and italic. Subsets include latin and latin-ext. **Space Grotesk**: SIL Open Font License 1.1, by Florian Karsten. Variable `wght` axis 300–700. Subsets latin, latin-ext, vietnamese. | TECHNICAL FACT | S-59, S-60 | Read from the google/fonts repository, not the specimen page. |

### Accessible patterns for filters and view switching

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-43 | Toggle button: a two-state button with `aria-pressed` `true`/`false`. The label must **not** change with state. Space and Enter activate it. MDN: adding `aria-pressed` to a button "turns the button into a toggle button". Neither source covers mutually exclusive groups of toggle buttons. | TECHNICAL FACT | S-37, S-41 | |
| F-44 | Radio group: "no more than one of the buttons can be checked at a time". Tab enters on the checked radio. Arrow keys move focus **and** check the next radio. Roles `radiogroup` / `radio` with `aria-checked`. Each radio and the group need a label. Inside a toolbar, arrows move focus without checking. | TECHNICAL FACT | S-38 | S-38 neither recommends nor discourages native `<input type="radio">`. |
| F-45 | Tabs: "layered sections of content", one tab panel shown at a time. Uses `tablist` / `tab` / `tabpanel`, `aria-selected` and `aria-controls`. Automatic activation is recommended only when panels appear without delay. S-39 does not mention filtering. | TECHNICAL FACT | S-39 | |
| F-46 | Toolbar: groups controls into one tab stop with roving tabindex; use it "only if the group contains 3 or more controls". It may contain toggle buttons and radio buttons. | TECHNICAL FACT | S-40 | |
| F-47 | `aria-current` marks "the current item within a container or set of related elements". Only one per set. Do not use it in place of `aria-selected` on `tab`, `option`, `row` or `gridcell`. | TECHNICAL FACT | S-42 | |

### URL state and images in Next.js 16

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-48 | `useSearchParams` is Client-Component-only and returns a **read-only** `URLSearchParams`. On a prerendered route it client-renders the tree up to the nearest `<Suspense>`. In production, a static page using it without Suspense **fails the build** ("Missing Suspense boundary with useSearchParams"). Update params by navigating with `useRouter` (push) or `<Link>` to `pathname + '?' + params`. Layouts do not receive `searchParams`. | TECHNICAL FACT | S-35 | S-35 does not discuss `router.replace` or the `scroll` option. |
| F-49 | The Page `searchParams` prop is a Promise (since v15). It is a request-time API: using it "will opt the page into dynamic rendering". It is a plain object, not `URLSearchParams`. | TECHNICAL FACT | S-36 | |
| F-50 | `next/image` in Next.js 16: "the `priority` property is deprecated. Use `preload` to preserve the same preloading behavior, or `loading="eager"` if you only need to disable lazy loading" (v16.0.0 changelog: "`preload` prop added, `priority` prop deprecated"). Use `preload` for a known LCP image, but not when several images could be the LCP element depending on viewport, and not together with `loading` or `fetchPriority`. "In most cases" use `loading="eager"`, plus optionally `fetchPriority="high"`, for an above-the-fold image. | TECHNICAL FACT | S-34 | |
| F-51 | `sizes` should be set for `fill` images and CSS-responsive images. Without it the browser assumes 100vw, and a `fill` image gets a `srcset` from `deviceSizes` only. | TECHNICAL FACT | S-34 | |

### Browser diagnostics (what can honestly be measured)

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-52 | `navigator.deviceMemory` is **non-standard**, not Baseline, secure-context only, and deliberately imprecise: rounded to the nearest power of two and clamped "to curtail fingerprinting". | TECHNICAL FACT | S-53 | The supporting browsers were not listed in the fetched content. |
| F-53 | Network Information API (`effectiveType` and related) is not Baseline. `effectiveType` is "an estimate of connection speed". | TECHNICAL FACT | S-54 | |
| F-54 | `navigator.hardwareConcurrency` is Baseline (since March 2022). It returns logical processors, but browsers may report fewer; "don't treat this as an absolute measurement". | TECHNICAL FACT | S-55 | |
| F-55 | `requestAnimationFrame` callbacks "generally match the display refresh rate" (60, 75, 120 or 144 Hz) and are paused in background tabs. An rAF counter therefore measures the display's frame delivery, not a universal 60 fps score. | TECHNICAL FACT | S-56 | |
| F-56 | `LargestContentfulPaint` is Baseline 2025 (newly available since December 2025). Observe it with `PerformanceObserver` `type: "largest-contentful-paint", buffered: true`; the last entry is the LCP. `LayoutShift` is **experimental and not Baseline**. | TECHNICAL FACT | S-57, S-58 | |

### Portfolio audience (re-verified from I-02)

| ID | Finding | Classification | Sources | Limitations |
|---|---|---|---|---|
| F-57 | NN/g surveyed 204 UX hiring managers. They want the problem, the candidate's role and collaboration, the process, whether it worked, challenges and abandoned ideas, and lessons. They recommend 3–5 detailed case studies and note that reviewers "rarely" read portfolios word for word, so portfolios must be scannable. | RESEARCH (survey, adjacent field) | S-51 | UX field, not software engineering; the survey year is not stated (article dated 2019). |
| F-58 | HackerRank 2018: 81% of hiring managers use resumes as the first screen. "Small companies place a higher value on the portfolio: 80% versus 66% of large companies." 39,441 developer respondents; 7,000+ employers. | RESEARCH (vendor survey) | S-52 | Vendor survey from 2017 fieldwork; the small/large subsample sizes are not given. |
| F-59 | Weaker sources carried over in I-02 (Ladders eye-tracking "7.4 s", Orosz, Comeau, a Profy.dev informal survey) were **not** re-fetched for this register. They stay classified as in I-02: vendor or weak research and practitioner opinion. | Internal (I-02) | I-02 | Not re-verified this session. |

---

## Repository evidence (current behaviour)

| ID | Observation | File:line |
|---|---|---|
| E-01 | Tokens: `--color-background #0D0D0D`, `--color-primary #FFB000`, `--color-glow #FFD580`, `--color-surface #131313`; `--anomaly-primary #ef4444`, `--anomaly-glow #f87171`. | `app/globals.css:20-28`, `:53-67` |
| E-02 | Legacy alpha utilities are remapped to 66–88% amber (for example `text-primary/40` becomes 70%), and `opacity-10` / `opacity-20` become 0.3 / 0.4. | `app/globals.css:161-180` |
| E-03 | Focus ring: `2px solid var(--color-glow)` (#FFD580) with a 2 px offset, applied to every `:focus-visible`. | `app/globals.css:186-189` |
| E-04 | Reduced motion (OS) and `[data-motion='reduced']` both collapse every animation and transition to 0.01 ms with one iteration. | `app/globals.css:226-246` |
| E-05 | CRT layers (glow, curvature, scanlines, vignette, reflection) are static, fixed, `pointer-events: none`, `aria-hidden`, at z-index 90 above content. They are hidden when Effects are off and below 640 px. | `app/globals.css:278-317`, `:320-324`, `:359-368`; `components/CrtOverlay.tsx:12-20` |
| E-06 | The HUD is fixed at z-index 110, above the CRT layer, so the layers do not darken it. | `components/HUD.tsx:92` |
| E-07 | Optional lens: SVG `feTurbulence` plus `feDisplacementMap` plus RGB channel offsets, applied as `filter: url(#crt-lens)` to the main content on ≥ 768 px when Effects and Lens are on. Off by default. | `components/CrtOverlay.tsx:27-43`; `app/globals.css:352-356` |
| E-08 | Glow utilities use `text-shadow` blur of `--glow-strength` (3 px). `.chromatic` uses ±0.5 px red and blue text-shadow offsets plus a 4 px amber blur. No `.tsx` file uses `.chromatic` today. | `app/globals.css:487-510` |
| E-09 | `blink` keyframes with `step-end` over 1 s give two off-phases per second (2 flashes/s). They are used by the boot cursor and `.cursor-block` with `infinite` iteration. | `app/globals.css:396-399`, `:427-429`, `:526-531` |
| E-10 | `red-glitch` is a 250 ms transform-only jitter (translate and skew); the anomaly flash is a single 300 ms opacity fade of a red radial vignette. | `app/globals.css:381-393`, `:431-441` |
| E-11 | Display settings expose CRT effects, Reduce motion (OS preference shown as already on), Lens and Audio. Settings are applied before paint through `data-*` attributes on `<html>`. | `components/DisplaySettings.tsx:17-48`; `lib/settings.ts:96-98` |
| E-12 | Fonts loaded through `next/font/google`: Space Grotesk and JetBrains Mono, `subsets: ['latin']`, weights `['400','700']`, exposed as CSS variables. Tailwind v4 maps them through `@theme inline`. `body` uses JetBrains Mono. | `app/layout.tsx:2`, `:11-21`; `app/globals.css:15-18`, `:93` |
| E-13 | The home portrait uses `next/image` with `fill`, a `sizes` attribute, and the **deprecated `priority` prop**. | `app/page.tsx:56-62` |
| E-14 | Lab diagnostics today: an rAF frame counter colour-coded at ≥ 55 / ≥ 30 fps, which auto-enables safe mode below 20 fps; `navigator.deviceMemory` shown as "GB"; uptime. | `components/SystemMetrics.tsx:18-20`, `:30-52`, `:77` |
| E-15 | Live regions in use: the terminal and boot log use `role="log"` with `aria-live="polite"`; the contact form and copy button use `role="status"`; the error boundary uses `aria-live="assertive"`. | `components/CommandTerminal.tsx:251-252`; `components/BootScreen.tsx:46`; `components/site/ContactForm.tsx:207`; `components/site/CopyButton.tsx:40`; `components/ErrorBoundary.tsx:84` |
| E-16 | The command palette opens with Ctrl/Cmd+K, which includes a modifier and so is not a single-character shortcut. | `components/CommandPalette.tsx:43` |
| E-17 | `/work` currently has no filters, view toggle or `searchParams` handling. | `app/work/page.tsx` (37 lines) |
| E-18 | `html` sets `scroll-padding-top` and `scroll-padding-bottom` from the HUD and tab-bar heights (technique C43). | `app/globals.css:77-90` |

---

## Recommendations / decisions

### R-01: Text contrast floor for amber tiers
- **Recommendation:** Treat about **62% amber over the page background** as the absolute floor for any text; that sits at the 4.5:1 limit. Prefer **≥ 70% (solid `#B67F04` on `#0D0D0D`, 5.58:1)** for secondary text, so the tier survives the CRT layers in most of the viewport. Below about 46% amber, nothing passes even 3:1. Express each tier as a solid hex token, not as alpha.
- **Reason:** The 4.5:1 limit is not rounded (F-06). Alpha results depend on whatever sits behind the text, while a solid token is fixed and testable.
- **Principle:** WCAG 1.4.3 (F-05, F-06).
- **Supporting sources:** S-02, S-03; Contrast calculations C-2, C-3.
- **Repository evidence:** E-02 already raises legacy alpha to ≥ 66% (5.10:1 on `#0D0D0D`). But `opacity-10` / `opacity-20` map to 0.3 / 0.4 (≈ 1.9–2.6:1 when applied to amber text), so they are acceptable only on decoration.
- **Shipped (2026-11-24):** solid tokens `--color-body #ECA301` (92 %, ≈ 9.1:1 on `#0D0D0D`, 8.7:1 on `#131313`) and `--color-meta #CA8C03` (78 %, ≈ 6.7:1 and 6.4:1). Both are stronger than the proposal below, which leaves margin for the CRT vignette. `--color-faint #6E4E08` is decoration only. See docs/DESIGN_SYSTEM.md.
- **Implementation consequence (as proposed):** Define `--text-strong #FFD580`, `--text #FFB000`, `--text-2 ≈ #B67F04` (70%), `--text-3 ≈ #A57405` (≥ 4.5:1 on `#0D0D0D` and `#131313`; 4.51:1 on `#131313` leaves no margin). Lint against `text-primary/NN` and `opacity-*` on text.
- **Verification method:** An automated axe contrast check; a script that computes contrast from computed styles for every text node; a manual check of `--text-3` on `#131313` surfaces.

### R-02: Keep CRT layers off reading content, or budget for them
- **Recommendation:** Keep the CRT presentation layers static, but stop them from darkening body text below 4.5:1. Either (a) keep vignette and curvature darkening out of the content column (mask them to the outer margins), or (b) limit secondary text to `--text` or `--text-2` in edge regions and confirm by pixel sampling.
- **Reason:** The layers are author code over the text (E-05), so they count toward 1.4.3 (F-06) and toward focus-indicator contrast (F-18). The corner estimate in C-5 drops 70% amber to about 2.9:1 and full amber to about 4.8:1.
- **Principle:** WCAG 1.4.3, 1.4.11, 2.4.11 note on overlays.
- **Supporting sources:** S-03, S-04, S-11.
- **Repository evidence:** E-05, E-06 (the HUD is exempt because it sits above the layer).
- **Implementation consequence:** The vignette and curvature gradients need a larger transparent core, or a mask on the content region. The scanline layer by itself is negligible (C-5).
- **Verification method:** HYPOTHESIS until measured. Screenshot at 1440 × 900 and 1920 × 1080 with Effects on, sample text and background pixels at corners and edges, and compute ratios.

### R-03: Flicker, blink and glitch limits
- **Recommendation:**
  1. No effect may produce more than **3 flashes in any 1 s window**, at any size. This is the only limit that holds regardless of area (F-15).
  2. Any full-screen or large-area flicker must change relative luminance by **less than 0.10**. On full amber this means a black overlay modulating by no more than about 8.9%; on the background, an amber overlay up to about 43.9% (C-6).
  3. **Never flash the red tokens.** `#EF4444` and `#FF5A4F` meet the saturated-red ratio test (C-6).
  4. Any blink or loop that runs longer than **5 s** alongside content must stop by itself within 5 s, or be stoppable from one visible in-page control (F-13, F-14).
  5. Glitch is event-driven and short (≤ 250 ms, transform only), and fires once per event.
- **Reason:** 2.3.1 is Level A and seizure-related. 2.2.2 is Level A.
- **Principle:** WCAG 2.3.1, 2.2.2; NN/g heuristic 8 (F-03), since ornament must not compete with content.
- **Supporting sources:** S-08, S-09.
- **Repository evidence:**
  - E-09: the cursor blinks at 2 flashes/s, within 2.3.1. It loops forever, but Reduce motion (an in-page control, E-11) stops it, which can satisfy 2.2.2. "CRT effects off" does **not** stop the blink today.
  - E-10: the glitch and anomaly flash are single events.
  - The removed 6.67 Hz flicker layer (see `CrtOverlay.tsx` comment, lines 9-10) would have broken limit 1.
- **Implementation consequence:**
  - Make a single "Effects/motion" control stop every blink and loop. Either let Effects off also kill `blink`, or make the cursor stop blinking after 5 s (technique G11).
  - Any reintroduced "flicker" uses a luminance change below 0.10 or stays at ≤ 3 Hz.
- **Verification method:** Record the screen at 60 fps and count transitions per second. Run the PEAT tool (listed in S-09) on any full-screen effect. Review the red tokens in code.

### R-04: Reduced motion means reduce and replace, not only kill
- **Recommendation:** Under `prefers-reduced-motion: reduce` or Motion = reduced:
  - remove large-area movement (boot collapse, slide-ins, glitch translate, lens);
  - replace essential state transitions with short opacity fades instead of zero-duration snaps where the change would otherwise be hard to notice;
  - keep static CRT styling (scanlines, glow) unless Effects are off.
- **Reason:** MDN says reduced motion does not mean removing all animation (F-24), and its example swaps scale for opacity (F-23). Scaling and panning are the vestibular triggers.
- **Principle:** WCAG 2.3.3 (AAA, via I-01), 2.2.2.
- **Supporting sources:** S-17, S-18.
- **Repository evidence:** E-04 applies a universal 0.01 ms collapse. That is safe, but it also removes harmless opacity feedback.
- **Implementation consequence:** Replace the universal rule with per-effect `motion-reduce` variants. Keep the universal rule as a backstop only for third-party content.
- **Verification method:** Emulate `prefers-reduced-motion` in Playwright, list `document.getAnimations()`, and confirm no transform or scale animations run.

### R-05: Effects layer implementation constraints
- **Recommendation:**
  1. Animate only `transform` and `opacity`.
  2. Scanlines are a static gradient layer. If they "roll", move a pre-drawn layer with `transform: translateY`, never by animating `background-position`.
  3. Glow is a static `text-shadow`. To pulse it, cross-fade the opacity of a pre-glowed duplicate (pseudo-element), never animate the blur radius.
  4. Chromatic aberration is static ±0.5 px coloured text-shadow on display headings only. To glitch it, offset pseudo-element copies with `transform`.
  5. No animated `filter`, `backdrop-filter`, `box-shadow` or SVG filter.
  6. `will-change` only on an element while it animates, removed afterwards.
  7. The SVG lens stays opt-in and off on body copy.
- **Reason:** Compositor-only properties (F-30); blur and shadow paint cost and animated blur (F-31); layer memory (F-33); 16.7 ms budget (F-34).
- **Principle:** Performance (INP and smoothness), progressive enhancement.
- **Supporting sources:** S-26 to S-32.
- **Repository evidence:** E-05 (static layers), E-07 (lens filter, off by default), E-08 (static glow and chromatic text-shadow).
- **Implementation consequence:** The CRT toggle switches a class on `<html>` (already done, E-11). No JavaScript runs per frame for the effects.
- **Verification method:** A DevTools Performance recording with Effects on and off at 4× CPU throttle. Check for paint storms and for long tasks over 50 ms. Use the Layers panel to count promoted layers.

### R-06: Restrict glow and aberration to display text
- **Recommendation:** Apply `.phosphor-glow` and `.chromatic` to large headings, the hero and terminal chrome only. Never apply them to paragraph text, form fields or meta text below 18.67 px bold / 24 px. Effects off removes both (already done).
- **Reason:** No source measures glow legibility (I-02, F-06); S-03 counts a wide halo as background. The audit (I-04 §4.3) observed visible double edges on glyphs. Keeping effects on large text limits risk while preserving character.
- **Principle:** DESIGN DECISION, informed by 1.4.3 and heuristic 8.
- **Supporting sources:** S-01, S-03; I-02, I-04.
- **Repository evidence:** E-08.
- **Implementation consequence:** A component-level rule, for example a `Display` heading component that is the only consumer of the glow classes.
- **Verification method:** A code search for glow classes outside the allowed components; visual review at 100% and 200% zoom.

### R-07: Honest Lab diagnostics
- **Recommendation:** Show only values the browser actually reports, each labelled with source and precision:
  - frame rate as "frames delivered per second (display refresh ≈ N Hz)", compared with the measured refresh rate, not a fixed 60;
  - LCP of this page load via `PerformanceObserver` (Baseline 2025);
  - CLS only where `LayoutShift` is supported, otherwise "not supported in this browser";
  - logical cores as "reported by browser (may be lower)";
  - memory as "approx. N GiB (rounded by browser for privacy)", or "not available";
  - connection type as "browser estimate", where supported.

  Never fabricate, smooth or animate fake values. Show "unsupported" rather than a placeholder number. Call it "this visit, this device (lab)", never "site performance".
- **Reason:** Visibility of system status only helps if the status is true (F-01). The API limits are documented (F-52 to F-56). Lab values are not field CWV (F-27).
- **Principle:** NN/g heuristics 1 and 2; truthfulness.
- **Supporting sources:** S-01, S-25, S-53 to S-58.
- **Repository evidence:** E-14. The fps colours assume 60 Hz: a 120 Hz screen always shows "good", and a 50 Hz-capped or throttled one looks "bad". `deviceMemory` is labelled "GB" without saying it is a rounded, clamped value. Auto safe mode below 20 fps also fires when the tab is throttled.
- **Implementation consequence:** A small diagnostics module with feature detection. Each value carries `{value, unit, source, precision, supported}`. Updating readouts sit behind a pause control (2.2.2, auto-updating content has no 5 s exemption) and are not announced on each tick: no live region for per-second metrics.
- **Verification method:** Unit tests with stubbed APIs (supported and unsupported). Manual check in Firefox and Safari for the "unsupported" states. Compare the LCP readout with DevTools.

### R-08: Category filter pattern
- **Recommendation:**
  - Use a **single-select radio group**: native `<fieldset>` with `<legend>Category</legend>` and `<input type="radio" name="category">` for All / AI / Fullstack / Data / Other, styled as terminal buttons. Each option should be at least 24 × 24 px (44 px tall on touch is preferable), with visible text labels.
  - The checked state uses more than colour: an inverted fill (black on amber, 11.46:1) plus a `[x]` / `>` marker, and the checked indicator meets 3:1.
  - After each change, announce the result count with a `role="status"` region ("4 projects, category AI"). Keep that region in the DOM from page load.
- **Reason:**
  - Exactly one category is active, which is what a radio group means (F-44). Native radios satisfy 4.1.2 without custom ARIA (F-21).
  - Tabs are for switching panels, and S-39 does not cover filtering (F-45).
  - `aria-pressed` describes an independent two-state toggle (F-43), not a mutually exclusive set, so a group of pressed buttons does not tell assistive technology that choosing one clears the others.
  - Filter result counts are the example status message in S-15 (F-22).
- **Principle:** WCAG 4.1.2, 4.1.3, 1.4.11, 2.5.8, 1.4.1; NN/g heuristic 6 (visible options).
- **Supporting sources:** S-04, S-12, S-14, S-15, S-38, S-39, S-41.
- **Repository evidence:** E-17 (nothing exists yet); E-15 (a `role="status"` pattern already exists in the contact form).
- **Implementation consequence:**
  - Arrow keys change the filter as they move (radio behaviour), so filtering must be instant and client-side over already-loaded data.
  - Do not move focus after filtering.
  - Do not use `aria-live="assertive"` (failure noted in F-22).
  - If multi-select is wanted later, switch to checkboxes, not pressed buttons.
- **Verification method:** Keyboard pass (Tab into the group, arrows, Space). NVDA + Edge and VoiceOver + Safari announce "radio, checked, 2 of 5" and the count. Run axe. Measure targets.
- **Status:** DESIGN DECISION chosen over the alternatives in D-3.

### R-09: Grid / Timeline view switch
- **Recommendation:** Use a second, two-option radio group, "View: Grid / Timeline", with the same styling as R-08. Do not use tabs.
- **Reason:** The view switch re-presents the same list, which is the same single-choice semantics as R-08 (F-44). Tabs imply separate content panels (F-45). A single `aria-pressed` "Timeline" toggle is also valid under S-37 (with "Grid" implied when unpressed), but it hides the alternative's name, which goes against recognition over recall (F-02).
- **Principle:** WCAG 4.1.2; NN/g heuristics 4 and 6.
- **Supporting sources:** S-37, S-38, S-39, S-01.
- **Repository evidence:** E-17.
- **Implementation consequence:** Changing the view must not move focus or reset scroll unexpectedly. A status message ("Showing timeline") is optional, since a radio group already announces its state change (S-15 excludes state changes that 4.1.2 covers).
- **Verification method:** As R-08. Also check that focus stays on the radio after the view changes.
- **Status:** DESIGN DECISION.

### R-10: Filter and view state in the URL
- **Shipped (2026-11-24):** parameters are `?cat=ai&view=timeline`. The fallback is the same explorer shell, disabled, in its default state (no layout shift). Updates use `window.history.replaceState(null, '', url)`, which Next 16 syncs into `useSearchParams` with no server round trip. Passing Next's own history state instead skips the sync (verified in a browser and in `next/dist/client/components/app-router.js`). Filter changes replace the history entry (D-4 default: replace).
- **Recommendation (as proposed):** Store state as `?category=ai&view=timeline`. Omit default values (All, Grid). Validate against an allow-list and fall back to defaults for unknown values. Read it in a Client Component with `useSearchParams` inside a `<Suspense>` boundary whose fallback is the full, unfiltered grid. Update it with `router.replace` (or `push`, see D-4) built from `new URLSearchParams(searchParams.toString())`.
- **Reason:** Reading the Page `searchParams` prop makes `/work` dynamic (F-49). Client-side `useSearchParams` keeps the page prerendered; only the Suspense subtree renders on the client, and a missing Suspense boundary fails the production build (F-48).
- **Principle:** TECHNICAL FACT for the mechanics. Shareable, bookmarkable state is a DESIGN DECISION.
- **Supporting sources:** S-35, S-36.
- **Repository evidence:** E-17.
- **Implementation consequence:** The fallback must be a meaningful no-JavaScript view (all projects) and must have the same layout box as the hydrated view, so it causes no CLS (F-28).
- **Verification method:** `next build` succeeds with no Suspense error; a deep link `/work?category=data` works on reload and back/forward; invalid values fall back; CLS stays ≤ 0.1 in a lab trace.

### R-11: Terminal must support recognition, not only recall
- **Recommendation:**
  - Always show a visible list of available commands next to the prompt, as clickable chips at least 24 px (they insert or run the command).
  - Answer an unknown command with suggestions in text.
  - Keep history on ↑/↓.
  - Output stays in the existing `role="log"` polite region.
  - No global single-character shortcuts.
- **Reason:** Command lines rely on recall (F-02). Contextual tips help (S-49). Errors need a text description (F-20). Single-key shortcuts need off, remap or focus-scope (F-12).
- **Principle:** NN/g heuristics 6, 9 and 10; WCAG 2.1.4, 3.3.1, 4.1.3, 2.5.8.
- **Supporting sources:** S-01, S-13, S-15, S-16, S-49.
- **Repository evidence:** E-15 (log region), E-16 (palette uses a modifier).
- **Implementation consequence:** The command registry provides help text and drives both the chips and the suggestions.
- **Verification method:** Keyboard-only run of the "find work, open case study, contact" tasks without typing a command; screen-reader check that output is announced once.

### R-12: Fonts
- **Recommendation:**
  - Keep the two OFL fonts already in use: **JetBrains Mono** for terminal UI, labels, HUD, code and short headings, and **Space Grotesk** for long-form reading text (case studies, About) and optionally display.
  - Load both as variable fonts: drop the `weight` arrays, or use the axis ranges.
  - Keep `subsets: ['latin']` (add `latin-ext` only if content needs it) and `display: 'swap'`, and keep the default `adjustFontFallback`.
  - Do not add a third family (for example a pixel or VT323-style display font) unless it is limited to one heading style and preloaded only where used.
- **Reason:**
  - `next/font` self-hosts, sends no browser requests to Google and reduces CLS through fallback adjustment (F-41).
  - Both fonts are OFL 1.1 and variable (F-42).
  - "Use multiple fonts conservatively" (F-41).
  - There is no reliable evidence on monospace body text (F-40), and dark-mode reading favours generous size (F-39). So the long-form body stays proportional, which is the cautious choice, while mono carries the terminal identity.
- **Principle:** TECHNICAL FACT (loading), DESIGN DECISION (role split).
- **Supporting sources:** S-33, S-50, S-59, S-60.
- **Repository evidence:** E-12.
- **Implementation consequence:**
  - Keep OFL attribution in the credits or about page. OFL permits bundling; credit is courteous, not required for web use.
  - Body copy should use `font-space`, not the mono default set on `body` (E-12, `globals.css:93`).
- **Verification method:** Network panel shows only self-hosted woff2; Lighthouse "font-display" audit; CLS ≤ 0.1; size comparison of variable versus two static weights.
- **Status:** OWNER CONFIRMATION if a pixel or display font is wanted.

### R-13: Typography rules
- **Recommendation:**
  - Reading measure 60–75 characters (`max-width: 70ch` on prose), never above 80.
  - Body line-height 1.5–1.6; terminal output 1.4–1.5.
  - All caps only for labels and headings shorter than one line, with 0.05–0.12 em tracking (current labels use up to 0.5 em, see I-04 §4.3).
  - Mixed case for names, project titles and paragraphs.
  - No fixed-height text containers, so 1.4.12 overrides do not clip.
- **Reason:** F-35 to F-38, F-09, F-10.
- **Principle:** WCAG 1.4.12 (AA), 1.4.8 (AAA, advisory); specialist typography guidance.
- **Supporting sources:** S-06, S-07, S-43 to S-48.
- **Repository evidence:** I-04 §4.3 (tracking of 0.3–0.5 em; SNAKE_CASE content); `globals.css:207` (skip link 0.1 em).
- **Implementation consequence:** Type tokens in the design system; terminal headings such as `> WORK` stay as decorative prefixes above readable headings.
- **Verification method:** Apply a text-spacing bookmarklet on every page (S-06); measure prose width in characters at 1440 and 390 px.

### R-14: Reflow and terminal or game exceptions
- **Recommendation:** All pages reflow at 320 px. Only the terminal output block, code blocks and the mini-game canvas may scroll or keep 2-D layout. Page chrome around them must reflow.
- **Reason:** The exception covers games and meaningful preformatted layout, not surrounding content (F-08).
- **Principle:** WCAG 1.4.10.
- **Supporting sources:** S-05.
- **Repository evidence:** not measured this session.
- **Implementation consequence:** `overflow-x: auto` on `<pre>` and terminal output only, with `tabindex="0"` and a label so keyboard users can scroll them (keyboard scrolling is a 2.1.1 consideration, an inference).
- **Verification method:** 1280 px viewport at 400% zoom, or 320 px width; check that no page-level horizontal scroll appears.

### R-15: Focus visibility under effects
- **Recommendation:** Keep the 2 px `#FFD580` outline with a 2 px offset (13.96:1 against `#0D0D0D`). On amber-filled controls, which are selected filter radios or primary buttons, the 2 px offset places the ring on the page background, so it still meets 3:1. Never let the ring touch an amber fill directly (1.32:1, C-4). Keep `scroll-padding` for fixed bars.
- **Reason:** F-07, F-17, F-18.
- **Principle:** WCAG 1.4.11, 2.4.7, 2.4.11.
- **Supporting sources:** S-04, S-10, S-11.
- **Repository evidence:** E-03, E-18.
- **Implementation consequence:** Do not set `outline-offset: 0` on filled controls. Re-check the ring under the CRT edge darkening (R-02).
- **Verification method:** Tab through every page with Effects on and off; sample ring pixels at the viewport corners.

### R-16: Activity feed on home
- **Recommendation:**
  - Render the feed as a static list (server-rendered, latest N items) with real timestamps.
  - If it auto-updates or "types in", provide a visible pause control, because auto-updating content gets no 5 s exemption (F-13). Alternatively, update only on reload.
  - Do not make it a live region, since it would interrupt reading.
- **Reason:** F-13, F-22 (assertive overuse), F-01 (only real events).
- **Principle:** WCAG 2.2.2, 4.1.3.
- **Supporting sources:** S-08, S-15.
- **Repository evidence:** `components/SystemLogs.tsx:52` uses `aria-live="polite"`; review whether that log needs announcing.
- **Implementation consequence:** The feed data source must be real (commits, releases, posts). Stub entries are not allowed.
- **Verification method:** Screen reader on home: the feed is not announced unprompted; the pause control stops updates.
- **Status:** OWNER CONFIRMATION on the data source.

### R-17: Contact form errors and success
- **Recommendation:**
  - Visible labels.
  - Errors in text next to each field, associated programmatically, plus a summary that links to the fields (G139).
  - Success shown in the existing `role="status"`.
  - Never use colour alone for errors; the red `#FCA5A5` / `#F87171` text passes 4.5:1 (C-4).
- **Reason:** F-20, F-22.
- **Principle:** WCAG 3.3.1, 4.1.3, 1.4.1.
- **Supporting sources:** S-13, S-15.
- **Repository evidence:** E-15 (`ContactForm.tsx:207`).
- **Implementation consequence:** None beyond keeping the existing pattern while restyling.
- **Verification method:** Submit an empty or invalid form with NVDA and VoiceOver; check that each error is announced and reachable.

### R-18: LCP image and Core Web Vitals budget
- **Recommendation:**
  - Replace `priority` with `preload` on the home portrait, or with `loading="eager"` (optionally plus `fetchPriority="high"`). Use `preload` only if the portrait is the LCP element at every breakpoint.
  - Keep `sizes`.
  - Budget: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75, mobile and desktop.
  - Treat Lighthouse as a lab check only; use the field data that already exists (Vercel Analytics, `app/layout.tsx:7`) where available.
- **Reason:** F-26, F-27, F-50, F-51.
- **Principle:** TECHNICAL FACT.
- **Supporting sources:** S-21 to S-25, S-34.
- **Repository evidence:** E-13.
- **Implementation consequence:** On a 390 px viewport the hero heading text may be the LCP element rather than the image (F-29). Check before choosing `preload`.
- **Verification method:** Lighthouse mobile and desktop plus the DevTools LCP element; field p75 once deployed. Whether Vercel Speed Insights is enabled is an OWNER CONFIRMATION, since only `@vercel/analytics` is installed.

### R-19: Case studies and the hiring reader
- **Recommendation:**
  - Each case study gives problem, role, constraints, decisions and trade-offs, outcome and lessons, under scannable headings, with demo and repo links.
  - Feature 3–5 projects.
  - Plain text first; the terminal styling frames the content and never gates it.
- **Reason:** F-57 (adjacent-field survey), F-58, plus I-02's practitioner sources.
- **Principle:** RESEARCH (adjacent-field) and DESIGN DECISION.
- **Supporting sources:** S-51, S-52; I-02.
- **Repository evidence:** I-04 §11.4.
- **Implementation consequence:** A case-study template with required fields. No outcome may be invented.
- **Verification method:** Content review against the template; owner sign-off on every stated outcome.
- **Status:** OWNER CONFIRMATION for facts and outcomes.

### R-20: Respect `prefers-contrast: more` (low priority)
- **Recommendation:** Under `prefers-contrast: more`:
  - disable scanlines, vignette, curvature, glow and aberration;
  - raise `--text-2` / `--text-3` to `--text`;
  - make borders solid.
- **Reason:** The media feature is widely available (F-25). Removing overlays is the simplest high-contrast mode for this design.
- **Principle:** HYPOTHESIS that this helps the users who set the preference; not tested.
- **Supporting sources:** S-19.
- **Repository evidence:** not handled today (no match for `prefers-contrast` in `app/globals.css`).
- **Implementation consequence:** One media block in the CRT section.
- **Verification method:** Emulate `prefers-contrast: more` in DevTools; visual check.

---

## Contrast calculations

**Formula (WCAG 2.2 definitions, S-02):**

- Channel: `c = C8bit / 255`; linear `c' = c / 12.92` if `c ≤ 0.04045`, else `((c + 0.055) / 1.055) ^ 2.4`.
- Relative luminance: `L = 0.2126 R' + 0.7152 G' + 0.0722 B'`.
- Contrast ratio: `(L1 + 0.05) / (L2 + 0.05)`, with L1 the lighter colour. No rounding (S-03): 4.499 fails 4.5.
- Thresholds: **4.5:1** normal text (1.4.3); **3:1** large text (1.4.3) and UI components, states and focus indicators (1.4.11).
- Alpha blending is computed per 8-bit sRGB channel as `a·fg + (1−a)·bg`, rounded to an integer. This matches default CSS compositing of an alpha colour over an opaque background. It is an assumption of the calculation, so verify with computed-pixel sampling.

Current tokens (E-01): background `#0D0D0D`, surface `#131313`, primary `#FFB000`, glow `#FFD580`.

### C-1. Solid amber `#FFB000` (L = 0.5231) on dark backgrounds

| Background | L(bg) | Ratio | 4.5:1 | 3:1 |
|---|---|---|---|---|
| `#000000` | 0.0000 | 11.46:1 | Pass | Pass |
| `#0A0A0A` | 0.0030 | 10.81:1 | Pass | Pass |
| `#0D0D0D` (current bg) | 0.0040 | 10.61:1 | Pass | Pass |
| `#111111` | 0.0056 | 10.31:1 | Pass | Pass |
| `#131313` (current surface) | 0.0065 | 10.14:1 | Pass | Pass |

### C-2. Amber at reduced opacity over `#000000`

| Opacity | Blended colour | Ratio | 4.5:1 | 3:1 |
|---|---|---|---|---|
| 85% | `#D99600` | 8.31:1 | Pass | Pass |
| 70% | `#B27B00` | 5.73:1 | Pass | Pass |
| 62% | `#9E6D00` | 4.64:1 | Pass | Pass |
| 60% | `#996A00` | 4.42:1 | **Fail** | Pass |
| 50% | `#805800` | 3.31:1 | Fail | Pass |
| 42% | `#6B4A00` | 2.60:1 | Fail | **Fail** |
| 40% | `#664600` | 2.44:1 | Fail | Fail |

### C-3. Amber at reduced opacity over the current background `#0D0D0D`

| Opacity | Blended colour | Ratio | 4.5:1 | 3:1 |
|---|---|---|---|---|
| 85% | `#DB9802` | 7.87:1 | Pass | Pass |
| 80% | `#CF8F03` | 7.02:1 | Pass | Pass |
| 70% | `#B67F04` | 5.58:1 | Pass | Pass |
| 66% (current legacy floor, E-02) | `#AD7904` | 5.10:1 | Pass | Pass |
| 62% | `#A37205` | 4.60:1 | Pass | Pass |
| 60% | `#9E6F05` | 4.38:1 | **Fail** | Pass |
| 50% | `#865E06` | 3.35:1 | Fail | Pass |
| 42% | `#735108` | 2.69:1 | Fail | **Fail** |
| 40% | `#6E4E08` | 2.55:1 | Fail | Fail |

**Minimum opacity found by search (step 0.001):**

| Background | 4.5:1 | 3:1 | 7:1 (AAA) |
|---|---|---|---|
| `#000000` | 0.610 (`#9C6B00`) | 0.469 (`#785300`) | 0.779 (`#C78900`) |
| `#0D0D0D` | 0.611 (`#A17105`) | 0.458 (`#7C5807`) | 0.800 (`#CF8F03`) |
| `#131313` | 0.617 (`#A57407`) | 0.456 (`#7F5B0A`) | 0.813 (`#D39304`) |

**Floor:** text needs about 62% amber or more on any current surface. UI boundaries need about 46% or more. Proposed solid tokens from I-04 §12.2 check out:
- `#B67F04`: 5.58:1 on `#0D0D0D`, 5.33:1 on `#131313`;
- `#A57405`: 4.72:1 on `#0D0D0D`, but only **4.51:1 on `#131313`**, with no margin;
- `#865E07` (control border): 3.35:1 on `#0D0D0D` and 3.20:1 on `#131313`, so it passes 3:1 but must never carry text.

### C-4. Accents, inverse text and adjacent colours

| Pair | Ratio | 4.5:1 | 3:1 |
|---|---|---|---|
| Red `#FF5A4F` on `#000000` / `#0D0D0D` / `#131313` | 6.83 / 6.32 / 6.04 | Pass | Pass |
| Red `#EF4444` (current anomaly token) on `#000000` / `#0D0D0D` / `#131313` | 5.58 / 5.16 / 4.94 | Pass | Pass |
| Red `#F87171` on `#0D0D0D` | 7.03 | Pass | Pass |
| Red `#FCA5A5` on `#0D0D0D` | 10.24 | Pass | Pass |
| Green `#4ADE80` on `#000000` / `#0D0D0D` / `#131313` | 12.05 / 11.15 / 10.66 | Pass | Pass |
| Green `#22C55E` (current off-system green-500) on `#0D0D0D` | 8.53 | Pass | Pass |
| Glow `#FFD580` on `#0D0D0D` | 13.96 | Pass | Pass |
| Off-white `#F2E6D0` on `#0D0D0D` | 15.74 | Pass | Pass |
| **Black `#000000` on amber `#FFB000`** | 11.46 | Pass | Pass |
| `#0D0D0D` on amber `#FFB000` | 10.61 | Pass | Pass |
| Red `#FF5A4F` next to amber `#FFB000` | 1.68 | Fail | **Fail** |
| Green `#4ADE80` next to amber `#FFB000` | 1.05 | Fail | Fail |
| Focus ring `#FFD580` touching amber fill `#FFB000` | 1.32 | Fail | Fail |

Status colours on black all pass. They are near-indistinguishable from amber by luminance, though, so status must never rely on hue alone (1.4.1): pair colour with text such as `[ OK ]` or `[ FAIL ]`.

### C-5. Effect of the current CRT layers (estimate, HYPOTHESIS)

The model treats the layers as black overlays that multiply both text and background, using E-05's values:
- vignette 0–22% from 55% of the ellipse radius outward;
- curvature 0–18% from 60% outward;
- inset 80 px shadow at 35%, assumed to be about 17.5% at the edge;
- ellipse radii 90% × 85% of the viewport.

| Location | Darkening factor | Full amber | 85% | 70% | 62% |
|---|---|---|---|---|---|
| Viewport corner | ≈ 0.65 | ≈ 4.84:1 | ≈ 3.77:1 | ≈ 2.88:1 | ≈ 2.47:1 |
| Middle of left or right edge | ≈ 0.82 | ≈ 7.30:1 | — | — | ≈ 3.39:1 |
| Under one scanline row (1.44% black) | ≈ 0.986 | 10.25:1 | — | — | — |

Because the background is near black, darkening both colours by the same factor still lowers the ratio sharply: the +0.05 flare term in the formula dominates. Secondary text near the edges therefore falls below 4.5:1 with Effects on. This model is an estimate and must be confirmed by sampling rendered pixels (R-02).

### C-6. Flash budgets and red classification

- Amber versus background: ΔL = 0.519, and the darker state is below 0.80. **Any full on/off of amber is a general flash.**
- To keep a flicker below the 0.10 luminance change:
  - on full-amber text, a black overlay may modulate by at most about 8.9% (amber to `#E8A000`);
  - on the background, an amber overlay may reach about 43.9%;
  - on the background, a white overlay may reach about 32.1%.
- Saturated-red test, R/(R+G+B) on linearised values (F-16):

| Colour | Ratio | Meets the ≥ 0.8 part? |
|---|---|---|
| `#FF5A4F` | 0.847 | Yes |
| `#EF4444` | 0.882 | Yes |
| `#F87171` | 0.740 | No |
| `#FCA5A5` | 0.564 | No |
| `#FFB000` | 0.697 | No |

  The chromaticity-difference (> 0.2) condition was not computed. Treat `#FF5A4F` and `#EF4444` as red-flash colours to be safe.

---

## Disagreements and open questions

| ID | Topic | Positions | Resolution or status |
|---|---|---|---|
| D-1 | Is animating `filter` cheap? | MDN's CSS performance page lists `filter` with transforms and opacity as properties that avoid reflow and repaint (S-30). Chrome engineers say animating blur "is very slow" (S-32), and web.dev says blur is paint-expensive (S-28). | Follow the more specific vendor guidance: no animated `filter: blur()` or SVG filters. Non-blur filters (for example `brightness`) may be cheaper, but this was not verified. Profile before use. |
| D-2 | Reduced motion: remove everything or replace? | The current code removes every animation (E-04). MDN says reduced motion does not mean removing all animation, and models a replacement (S-17, S-18). | R-04: per-effect reduction with opacity replacements and a universal backstop. Removing everything is not wrong for conformance; it is a quality question. |
| D-3 | Filter control pattern | Radio group (S-38) versus a group of `aria-pressed` toggle buttons (S-37, S-41; common in practice, but neither source covers exclusive groups) versus links with `aria-current` that change the query string (S-42; works without JavaScript but makes every change a navigation) versus tabs (S-39; meant for panels). | R-08 chooses the radio group (DESIGN DECISION). Links with `aria-current` are the fallback if a no-JavaScript filtering requirement appears. Revisit if screen-reader testing shows confusion. |
| D-4 | `router.push` or `router.replace` for filter changes | `push` makes each filter change a Back-button step. `replace` keeps history clean. S-35's example uses `push`. | OWNER CONFIRMATION / DESIGN DECISION. Recommended: `replace` for filter and view changes, so Back leaves the page. |
| D-5 | Monospace for reading text | The terminal identity argues for mono everywhere. No reliable evidence was obtained either way (F-40). | R-12 keeps proportional type for long-form text as the cautious choice. Test with users if mono body text is wanted. |
| D-6 | CRT effects default ON or OFF for first visits | I-04 recommends ON for desktop (open question 6 there). Research gives no answer. | OWNER CONFIRMATION. Either choice is acceptable if R-02 and R-03 hold. |
| D-7 | Glow legibility | No research measures text-shadow glow on legibility (I-02; not found again here). | Treat as unknown; limit it to display text (R-06). |
| D-8 | Does Effects off need to stop the cursor blink? | Reduce motion stops it today; Effects off does not (E-09, E-11). 2.2.2 accepts any in-page mechanism, but S-08 recommends one control for all moving content. | Recommended: make both settings stop it, or stop the blink after 5 s (R-03). |
| D-9 | Diagnostics in the Lab versus privacy | `deviceMemory` and connection data are deliberately coarsened against fingerprinting (S-53). | Display them only locally; never send them to analytics or the leaderboard (DESIGN DECISION). |

---

## Limitations

- **No user testing.** No recruiters, hiring managers or assistive-technology users were consulted. Audience findings are adjacent-field (UX hiring) or vendor surveys.
- **No measurement this session.** No build, Lighthouse, axe or browser run. C-5 (overlay contrast) is a model, not a measurement. Field Core Web Vitals were not accessed.
- **Pages that could not be read:**
  - Google Fonts specimen and licence pages render with JavaScript and returned only a title; the licence was taken from the google/fonts repository instead.
  - The Mansfield, Legge & Bane (1996) PDF on font effects is a scanned image and could not be read, so it is not cited.
  - Other monospace-versus-proportional studies appeared only as search-result summaries and are not cited.
- **Partial reads:** the WCAG 2.2 recommendation page is about 270k characters and was read in two passes for the criteria and definitions listed. The Understanding document for 2.1.1 was not fetched. Some MDN pages were read without their compatibility tables, so supporting browsers for `deviceMemory`, the Network Information API and `LayoutShift` are not listed by name.
- **Summarised reading:** pages were read through a summarising fetcher. Short quotes were checked for decision-critical items (no rounding, `priority` deprecation, saturated-red definition, 341 × 256 note), but other wording may differ slightly from the source.
- **Not re-verified:** I-02's weaker sources (Ladders, Orosz, Comeau, Profy.dev, NACE, CoderPad) were not re-fetched. Their classification in I-02 stands.
- **Not found:**
  - an official statement on the paint cost of `text-shadow` in particular;
  - any study on the legibility of glow or halation;
  - any source on whether a group of `aria-pressed` buttons is appropriate for exclusive selection.
- **Inferences:** applying heuristics and Understanding documents to this product (diagnostics, terminal output under 1.4.10, filter chips under 2.5.8) is this register's own inference, and is labelled where it occurs.
