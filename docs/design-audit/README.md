# Design Audit — Supporting Material

Evidence and artefacts for [../DESIGN_AUDIT_REPORT.md](../DESIGN_AUDIT_REPORT.md). The audit was run on 2026-11-14 against the live site (https://portfolio-puru-gupta.vercel.app/) and repository commit `647df8f`.

| Path | Contents |
|---|---|
| `screenshots/` | 62 viewport captures of the live site |
| `annotated/` | 4 screenshots with numbered problem callouts (magenta boxes plus a legend) |
| `ia-and-journeys.md` | Current and proposed information architecture, plus recruiter, hiring-manager and peer journeys (Mermaid) |
| `wireframes.md` | Low-fidelity structural wireframes for each recommended page |
| `research/audience-research.md` | Recruiter, hiring-manager, HCI and WCAG research brief (36 sources, evidence-typed) |
| `research/competitive-benchmarks.md` | 16 portfolio references, comparison matrix, cross-cutting patterns, immersive-portfolio failure modes |

## How the screenshots were taken

- **Browser:** Microsoft Edge (Chromium) in headless mode, driven by Playwright 1.63, at a device scale factor of 1.
- **Returning-visitor state:** set by seeding `localStorage.amber_os_visited`, so the boot screen is skipped.
- **Timing:** each capture was taken after `networkidle` plus 2.5 s.
- **Scrolled views:** the page scrolls inside an inner container (`.crt-content`), so a full-page capture isn't possible. `_s1` / `_s2` files are the same page with that container scrolled by about 0.9 and 1.8 viewport heights.
- **Not captured:** interactions (hover, focus), the contact form being submitted, games being played, and the admin area.
- **Real-screen differences:** headless rendering of the SVG lens filter and the CRT overlays matches a real Chromium desktop browser in our checks. Real GPUs and other browsers (Safari, Firefox) were **not** tested.

## File naming

`<viewport>_<page>_<position>.png`

| Prefix | Viewport (CSS px) | Device class |
|---|---|---|
| `d1920` | 1920 × 1080 | Desktop (full HD) |
| `d1440` | 1440 × 900 | Desktop / large laptop |
| `l1366` | 1366 × 768 | Laptop |
| `t768` | 768 × 1024 | Tablet (portrait) |
| `m390` | 390 × 844 | Mobile (modern iPhone width) |
| `m360` | 360 × 740 | Mobile (small Android width) |

Pages: `home`, `profile`, `archive`, `uplink`, `system`. Positions: `top`, `s1`, `s2`. The special captures are:
- `d1440_archive_modal.png`: the project detail overlay, opened on PrepWise.
- `d1440_404_projects.png` and `m390_404_projects.png`: anomaly mode at `/projects`.

Not every viewport has every page: the `d1920` and `d1440` sets have no `/uplink` scrolled views because the content fits on screen. Not every page has an `s1`/`s2` file either: a scrolled capture was only taken when the content was taller than about 1.3 viewport heights.

## Annotated screenshots

| File | Shows |
|---|---|
| `annotated/A1_home_desktop_1440.png` | Identity hierarchy, CTA weakness, decorative feed, duplicated nav, HUD competition, nav contrast and shortcuts |
| `annotated/A2_archive_modal_desktop_1440.png` | Overlay trapped in `<main>`, missing case-study content, chip lists, CTA emphasis |
| `annotated/A3_uplink_mobile_390.png` | Decorative console above the form, fixed banner overprinting, tab bar labels |
| `annotated/A4_404_mobile_390.png` | HUD overprinting the H1, all nav "UNKNOWN", command-only exit |

## Size note

The screenshots add about 10 MB to the repository. If that's unwanted, keep `annotated/` plus a subset (for example `d1440_*` and `m390_*`) and move the rest out of git before committing.
