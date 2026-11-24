# Performance Report: AMBER_OS 2.0 (2026-11-24)

**What was measured:** lab measurements of a local production build (`next build` + `next start`) with the owner's real public content (a local copy of the live public API output, kept outside the repo).

**These are not Core Web Vitals.** CWV are field data from real visitors (Google Search Central; register S-entries). The "good" thresholds (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, at the 75th percentile) are targets, not achievements, until field data exists.

## Method
- Edge (Chromium) via Playwright, emulating a mobile device (390 × 844, DPR 3, touch).
- CPU throttled 4×; network ≈ 1.6 Mbps down, 750 kbps up, 150 ms RTT; cache disabled.
- LCP and CLS from `PerformanceObserver` (buffered). JavaScript is the sum of `encodedBodySize` (compressed bytes) of script resources.
- Median of 3 runs per route. The machine was also running other work (a code review and tests), so single runs varied; one 3.0 s outlier on `/work/cybertwin` re-measured at 1.12 s.
- Script: kept outside the repo (`<work>/retro-portfolio-compare/`); same method as the Phase 7 report.

## Results (throttled mobile, median)
| Route | LCP | CLS | Compressed JS loaded |
|---|---|---|---|
| `/` | 1.35–1.43 s | 0 | ≈ 210 KB |
| `/work` | 1.19 s | 0 | ≈ 210 KB |
| `/work/cybertwin` | 1.12 s (re-run) | 0 | ≈ 210 KB |
| `/work/prepwise` | 1.17 s | 0 | ≈ 210 KB |
| `/about` | 1.30 s (1.76 s before the portrait `preload` fix) | 0 | ≈ 210 KB |
| `/contact` | 1.29 s | 0 | ≈ 210 KB |
| `/lab` | 1.25 s | 0 | ≈ 210 KB |

**Comparison with Phase 7 (before the redesign; same method, sample content):**
- LCP was 0.99–1.18 s. The redesign adds about 0.1–0.25 s on Home (larger hero, backdrop and corner frame), but every route stays well under 2.5 s on throttled mobile.
- CLS stays 0 on every route.
- JavaScript is not directly comparable: Phase 7 summed all built chunks (246 KB), while this run counts what a page actually loads.

## What the redesign added, and its cost
| Addition | Cost | Mitigation |
|---|---|---|
| Static `text-shadow` (RGB split, glow) on display headings | Paint only, no animation | Effects off / Low quality removes it; small screens drop the glow |
| `.crt-photo` sepia filter and scanline gradient | One static filter on one image | Static; removed with Effects off |
| `.binary-backdrop` (masked generated text) | One masked layer in the hero | Static; removed with Effects off |
| Corner brackets | Background gradients, no extra DOM | — |
| Work explorer and skill matrix (client components) | Small; no new dependencies | Pure helpers are shared with the server |
| `signal-lock` route entrance | 240 ms of transform/opacity on the route wrapper | Off with Effects off or Reduce motion |
| Lab frame-rate loop | One `requestAnimationFrame` per frame, Lab only | Stops when paused or under Reduce motion |

## Not measured
- **Lighthouse:** blocked in this environment, because it downloads and runs a new package. Run it in Chrome DevTools or CI on a preview deploy.
- **INP and scroll frame rate on real devices:** need interaction traces (Chrome Performance panel on a mid-range phone).
- **Field data (CrUX or Vercel Speed Insights):** needs deployment. Whether to enable Speed Insights is an owner decision.
