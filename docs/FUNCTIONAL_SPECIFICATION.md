# Functional Specification: AMBER_OS 2.0 public site

Every interactive element, what it does, its states, and how it is tested. "e2e" means a Playwright spec in `e2e/`; "unit" means `tests/`.

## Shell (every page)
| Element | Purpose | Input → output | States / errors | Accessibility | Tests |
|---|---|---|---|---|---|
| Skip link | Jump past navigation | Tab, Enter → focus `main` | Visible on focus | First tab stop | e2e shell |
| Brand link (top bar) | Go home | Click → `/` | — | Link name `PURU_GUPTA` | e2e shell |
| Top bar clock and session | Decorative time-of-day and time on site | — | Anomaly mode shows `404 NOT_FOUND` and the route | `aria-hidden` | — |
| Display button | Opens display settings | Click → disclosure panel | Escape or outside click closes; focus returns to the button | `aria-expanded`, `aria-controls` | e2e shell |
| Navigation (rail / tab bar) | Five modules | Click → route; `aria-current` on the active one | Anomaly: red, links still work | `nav "Main"`, targets ≥ 44–48 px | e2e shell |
| Rail footer | Real state: online (navigator.onLine), FX, motion | Updates on online/offline events and setting changes | Offline: `■ Offline` | Text plus glyph | — |
| Command palette (Ctrl/Cmd+K) | Jump to pages, projects, display settings | Type, arrows, Enter | Escape restores focus; `go <page>` alias | APG combobox in a modal `<dialog>` | e2e shell |

## Home
| Element | Purpose | Behaviour | Tests |
|---|---|---|---|
| View work, Contact me, Résumé buttons | Primary actions | Routes / PDF | e2e pages |
| GitHub, LinkedIn, Email links | External profiles | New tab for external; `mailto:` | e2e pages |
| Module tiles (Work, About, Contact, Lab) | Shortcuts with real counts | Counts from data; facts omitted when data is missing | Visual |
| Selected work | Featured projects first, up to 3 | Card link = project name | e2e pages |
| Repository activity | Last repository update per project, newest first | Static list; each item links to the dossier | Visual |
| Experience, Skills, Get in touch | Summary sections | Links to About and Contact | e2e a11y |

## Work (`/work`)
| Element | Purpose | Input → output | States | Accessibility | Tests |
|---|---|---|---|---|---|
| Category filter | Show one category | Radio → list filtered, URL `?cat=`, status updates | All (default); unknown `cat` → All; disabled before hydration / without JS (full list shown) | `fieldset` / `legend` "Filter by category", arrow keys, count in name | e2e redesign |
| View switch | Grid or timeline | Radio → view, URL `?view=timeline` | Grid default | `fieldset` "View" | e2e redesign |
| Result status | Announce the count | "Showing N of M projects · category · view" | Present from first render | `role="status"` | e2e redesign |
| Timeline | Projects by month of their build date (admin field `builtDate`), else their last repository update | Newest first; undated last; each entry says "Built …" or "Last updated …" | Intro explains the ordering | `h2` month, `h3` project | e2e redesign, unit, admin e2e (validation) |
| Project card | Open the dossier | Click anywhere → `/work/<slug>` | Hover/focus inversion; client work shows a "Client work" badge, "Live site" / "Live: N sites" and "Source not public" | One link, name = project name | e2e pages, e2e redesign (client work) |
| History | Filter changes replace the entry | Back leaves `/work` | — | — | e2e redesign (`history.length`) |

## Case study (`/work/<slug>`)
Breadcrumb, ID and category, title, summary, availability (live demo / source), Live demo and Source code buttons (only when linked), Dossier panel (repository ID, category, stack, last repository update, **Dossier index**), What it does, Architecture, Technology, and the optional published case-study sections (problem, approach, decisions, results, limitations), then previous/next. Tests: e2e pages, e2e redesign (dossier index).

## About
Profile readout (role, tagline, name, latest role, education, skill count), Download résumé and Contact, Experience timeline, Skills (Tree or Matrix radio; matrix = table with row and column headers, marks only stack-listed skills), Education, Leadership and activities. Tests: e2e pages, e2e redesign (matrix), unit skills.

## Contact
Email (copy button), LinkedIn, GitHub, Résumé, and the message form:
- **Fields:** name, email, subject (optional), message, and a hidden honeypot.
- **Validation:** client-side; focus moves to the first error, and each error is announced.
- **Submit:** disabled until hydration. States: sending → "Message sent", or a failure showing the email fallback.
- **Server:** zod validation, minimum fill time, honeypot, rate limit. If no recipient is configured, the form is replaced by an email link.

Tests: e2e pages (validation, success, failure, API cases).

## Lab
| Element | Purpose | Behaviour | Tests |
|---|---|---|---|
| Display settings | CRT effects, Reduce motion, Lens, Sounds | Persisted in `localStorage`; applied before paint | e2e shell |
| Terminal (desktop) | Optional command interface | Commands: help, status, fix, home, work, about, contact, lab, go, clear, play, leaderboard. Unknown → "TYPE help". History with ↑↓ | e2e shell, redesign |
| Command reference | Visible list of the same commands as `help` | `<details>` disclosure | e2e redesign |
| Games | Snake, Pong, Runner, Memory | Fixed 60 Hz loop; pause when hidden or the palette is open; keyboard games refused on touch-only devices | e2e shell, unit |
| Diagnostics | Real browser readings with sources | Frame rate, session, viewport, pixel ratio, pointer, motion setting, processors, memory, network type, effects quality | e2e redesign (pause) |
| Pause readings | WCAG 2.2.2 | Toggles live updates; disabled under Reduce motion (already paused) | e2e redesign |
| Effects quality | Auto, High or Low | Low turns off glow and lightens the scanlines | — |
| Reset, Restart boot, Wipe all data | Scoped reset of local settings and scores | Wipe needs confirmation (alertdialog, Cancel focused) | e2e shell |

## 404 (anomaly mode)
Red theme. Exits: Return home, View work, and Use the terminal. The emergency terminal's `fix` restores normal mode. The top bar shows `404 NOT_FOUND` and the route. Tests: e2e shell, a11y.
