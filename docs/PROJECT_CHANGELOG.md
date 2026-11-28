# Project Changelog

Newest first. Record every significant change, decision, and the docs it affects. Format: date · change · reason · docs touched.

---

## 2026-11-28 · Client work: Astrrra and N.K. Gold

**Why:** the owner asked to show two client projects that have no public repository, linking only their live sites. N.K. Gold links to the current site for now; its description is revised when the multi-domain release ships.

- **Data:** `content/external-projects.json` (loaded by `lib/content/external.ts`) holds client projects in the repository, not in Firestore, so the GitHub sync can never hide or overwrite them. Changes go through a reviewed pull request.
- **Model:** `ProjectView` gains `client` and labelled `liveLinks` (unsafe links are dropped; a legacy `websiteUrl` becomes one "Live demo" link). `getProjects()` and `/api/projects` append the client projects after the synced ones, so the Work page, timeline, filters, skill matrix and command palette include them.
- **Display:** a "Client work" badge; availability "Live site" or "Live: N sites" and "Source not public"; case studies list every live site as a labelled button. No repository links, repository IDs or build dates are shown for client work (owner's instruction).
- **Content (owner-approved):**
  - Astrrra: summary taken from the client's own showcase wording. Four live sites: corporate site, marketplace, customer account, operations workspace.
  - N.K. Gold: stack and features taken from its live repository. One live site, www.nkgoldstrainers.com.
- **Tests:**
  - unit 73/73: the data file is complete, uses https links, has unique slugs, and has no repository fields or dates; plus live-link mapping;
  - public e2e: the badge, live links, no source link, the API and the palette; counts updated for 5 fixture projects;
  - real-content screenshots at 1440 and 390 px with no overflow.

---

## 2026-11-28 · Project build dates for the Work timeline

**Why:** the owner agreed to record when each project was built, so the timeline can show real history instead of last-push activity.

- **Data:** new admin-owned project field `builtDate` (`YYYY-MM` or `YYYY-MM-DD`). It is listed in `lib/safety/manualFields.ts`, so the GitHub sync never writes it. It is validated on save (`isBuiltDate` in `lib/content/model.ts`: real calendar dates only, 1990–2099; empty clears it) and exposed through the public allow-list.
- **Admin:** a "Built (month you made it)" month picker in the project editor.
- **Site:** the timeline orders by build date, falling back to the last repository update. Every entry says which ("Built 2025-06" / "Last updated 2026-04-24"). The case-study dossier shows "Built" when set.
- **Tests:** unit 71/71 (date validation, timeline ordering); public e2e 123 passed / 3 skipped (the fixture project A now has a build date); admin e2e 18/18 (new test: invalid dates are refused, a valid one appears on the public dossier).
- **Owner action:** enter a built month for each project in the admin, after deployment.

---

## 2026-11-24 · AMBER_OS 2.0 redesign (branch `redesign/amber-os-2`, local only)

**Why:** the owner's brief. Phases 2–7 made the site clear but plain; 2.0 restores the old site's character (CRT, amber, RGB split, brackets, IDs, metadata, filters, timeline, skill tree) while keeping the new structure, accessibility and honesty rules.

- **Research and audits:**
  - [RESEARCH_AND_EVIDENCE_REGISTER.md](RESEARCH_AND_EVIDENCE_REGISTER.md): 60 sources, with classified findings and contrast calculations;
  - [CURRENT_STATE_AUDIT.md](CURRENT_STATE_AUDIT.md);
  - [REDESIGN_COMPARATIVE_AUDIT.md](REDESIGN_COMPARATIVE_AUDIT.md): old vs new, the honesty audit and a restoration list.
- **Design system:** solid text tokens (body `#ECA301`, meta `#CA8C03`); voice rule (mono for the system, Space Grotesk for the person); panels, corner brackets, rule headings, bracket buttons, chips, status glyphs, radio-group segmented control, CRT portrait, binary-of-name backdrop, static RGB split; 240 ms "signal lock" route entrance; softer vignette; bezel. All of it responds to Effects off and Reduce motion. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- **Pages:**
  - Home: system entry, module tiles with real counts, repository activity from real dates.
  - Work: category filter and Grid / Timeline view (radio groups, URL state, status count; timeline by last repository update).
  - Cards: ID, category, featured, live / source availability.
  - Case studies: dossier panel and Dossier index (documented vs not written yet).
  - About: profile readout, experience timeline, skills Tree / Matrix.
  - Contact: console panels.
  - Lab: shared header, visible command reference, honest diagnostics with sources and a pause control.
- **Honesty fixes:** removed the random trace IDs and invented failure messages from the 404 top bar, the hard-coded location, the terminal `status` "MEMORY: NOMINAL / CORRUPTED" line and the `fix` "integrity nominal" reply. Added terminal page commands (`work`, `about`, `contact`, `lab`). The top-bar clock and the Lab readings stop under Reduce motion.
- **Decisions:** [DESIGN_DECISION_LOG.md](DESIGN_DECISION_LOG.md). **Behaviour:** [FUNCTIONAL_SPECIFICATION.md](FUNCTIONAL_SPECIFICATION.md). **Verification:** [ACCESSIBILITY_AUDIT.md](ACCESSIBILITY_AUDIT.md), [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md), [QA_REPORT.md](QA_REPORT.md).
- **Verification:**
  - unit 69 / 69; tsc clean; lint 42 / 16 (at the ceiling);
  - public e2e 123 passed / 3 skipped (axe WCAG 2.2 AA on every route, effects on and off);
  - layout: 66 cases with 0 overflow and 0 targets under 24 px;
  - throttled-mobile LCP 1.1–1.4 s, CLS 0.
- **Code review:** two rounds; every Important finding was fixed.
- **Owner decisions:** a project "built" date for a true timeline; case-study content; CRT effects on by default; push vs replace for filter history; whether to show a public activity feed; owner text stored in capitals.

## 2026-11-24 · Phase 7: local validation (local commit, not deployed)

**Why:** plan §14 Phase 7 and §15. Only the local half is done; the preview and production deploy wait for D-1, D-2 and D-12. Full report: [modernisation/phase-7-local-validation.md](modernisation/phase-7-local-validation.md).

- **All automated checks pass:** unit 60/60, public e2e 107/107 (axe 0 violations), admin e2e 17/17, and tsc and build clean.
- **Layout:** no horizontal overflow at 7 widths and 4 variants. Nothing under 24 px once the target-size fixes landed.
- **Performance:** throttled-mobile LCP 1.0–1.2 s and CLS 0 on every route.
- **Security:** 0 critical/high advisories, and no secret names or values in the client bundle.
- **Phase 6 re-review minor fixes:**
  - the loop's step ref is updated in a layout effect;
  - games pause only for *modal* dialogs (`dialog:modal`);
  - the "How AMBER_OS was built" link needs a published case study;
  - `TextLink` gets an `inline` variant for links inside running text, which keep the text flow.
- **Not run:** Lighthouse (blocked by the environment's permission policy), INP traces and the screen-reader passes. These are listed in the report with what to do.
- **Final pre-merge review fixes:** the env template documents TOTP_ENCRYPTION_KEY, SITE_URL and APP_SURFACE; Lab game contrast and target size fixed, with an axe e2e; final scores come from refs; key-guard unit tests; a palette focus-restore race fixed (Escape could drop focus to <body> when the project list arrived mid-close); a hydration marker for e2e. Now unit 63/63 and public e2e 108 pass / 2 skipped. Details are in the report.

## 2026-11-24 · Phase 6: terminal, palette and games (local commit, not deployed)

**Why:** [MODERNISATION_PLAN.md](MODERNISATION_PLAN.md) §14 Phase 6, plus SEC-10 (leaderboard). The terminal and games stay as optional extras. They no longer carry admin or sync power, and they behave the same on every display.

| Area | Change |
|---|---|
| Terminal | Removed the `sync`, `admin`, `logout` and `exit` commands and the client sync context (`context/SyncContext.tsx`), the lab `SystemPanel` and `SystemAlert`. Admin is only reachable at `/admin` (Phase 5). New `go <page>` command via `resolvePageAlias` (own-key lookup, so `constructor` and `__proto__` don't resolve). Output is a focusable `role="log"` live region in both terminals. "SCORE NOT SAVED" is printed when a save fails. Keyboard-only games are refused on touch-only devices |
| Command palette | Rebuilt as a native modal `<dialog>` with a WAI-ARIA combobox + listbox: pages, case studies (from `/api/projects`) and display toggles (CRT effects, motion). Typing `go work` works. Ctrl/Cmd+K toggles it. Escape or a backdrop click closes it, and focus returns to where it was |
| Game loop | `lib/games/fixedStep.ts`: a fixed 60 Hz timestep, so Pong and Runner no longer run twice as fast on 120 Hz screens. Steps are capped per frame, so returning to a background tab can't fast-forward, and nothing advances while the tab is hidden |
| Game bugs | Snake: each restarted effect leaked a `setTimeout`, so loops piled up after every score change. The timer is now tracked and cleared. Memory: setting the game to "over" re-ran the effect, whose cleanup cancelled the 800 ms score report, so scores were never reported. The report is now a separate effect |
| Leaderboard (SEC-10) | `POST /api/leaderboard`: **10 submissions per 10 min per IP** (shared limiter), integer scores only, **per-game plausibility ceilings** (Snake 4000, Memory 1000, Pong/Runner 10 000), and an explicit JSON error. Scores that wouldn't make the top 10 aren't stored, and each write trims the board back to 10, so the collection is bounded. Scores are still browser-reported (not anti-cheat) |
| Lab | "Wipe all data" now asks first (an inline alert dialog with focus on Cancel). Storage errors are caught |
| Lint ratchet | Ceiling lowered to 43 errors / 17 warnings |

### Phase 6 review fixes

A code review (no Critical findings) asked for fixes before merge:

- **Games no longer swallow palette keys.** `lib/games/input.ts` `shouldIgnoreGameKey`: games ignore keys aimed at inputs, dialogs or modifier shortcuts. You can now type "go work" over a running Snake, and Escape closes the palette without also quitting the game.
- **One shared game loop.** `hooks/useFixedStepLoop.ts` is used by Pong, Runner and Snake (Snake moves every 9 fixed steps = 150 ms). The step function lives in a ref, so the loop starts once per mount: scoring a point no longer restarts it or resets its clock, and eating food no longer hurries Snake's next move. It pauses while the tab is hidden or a modal is open, and the clock resets on `visibilitychange`, so returning to the tab doesn't jump ahead.
- **The 404 terminal** gets the same touch-only guard (`needsKeyboardOnThisDevice`) and the same save feedback as the lab terminal.
- **Save feedback.** `saveScore` returns `saved` / `not-top` / `failed`, so a score the server skipped no longer prints "ENTRY COMMITTED".
- **Palette.**
  - Project slugs use the site's own `mapProject` with the server's de-duplication, so links always match `/work/<slug>`.
  - The active option scrolls into view.
- **Leaderboard.**
  - Older scores above the new ceilings are hidden from GET and deleted on the next write.
  - The e2e clears its board, seeds a legacy junk entry, uses per-run client IPs, and passes on repeated runs.
- **Wipe confirmation:** Cancel and Escape both return focus to the wipe button.
- **"How AMBER_OS was built"** (plan §14 Phase 6): the Lab links to this site's own case study (`components/BuiltWithLink.tsx`), but only when a project with slug `retro-portfolio` or `amber-os` is published. Writing that case study is owner content, so the link stays hidden until then.
- **Decision recorded, a deviation from plan §14 Phase 6:** the palette does **not** run text through the terminal's command engine. It is a navigator (pages, case studies, display toggles), and the engine is a free-text command interpreter with game and terminal-only actions. Both share `resolvePageAlias`, so `go <page>` behaves the same in each. Routing palette input through the engine would bring terminal-only actions into a dialog that can't show their output.
- **Docs:** AGENTS.md, README.md, PROJECT_CONTEXT.md and DESIGN_SYSTEM.md no longer describe SyncProvider, SystemPanel, SystemAlert, or the `admin`/`sync` commands.
- **Target size (found during Phase 7 validation):** `TextLink`, the display-setting checkboxes and both terminal inputs are at least 24 px (WCAG 2.5.8).
- **Lint ratchet:** 42 errors / 17 warnings.

### Verification (run locally)

- `npm test`: **60/60 pass** (after review fixes). New: fixed-step clock (60/120 Hz parity, pause cap, clock skew, reset), page aliases, and the touch-only guard.
- `npx tsc --noEmit`: clean. Lint ratchet: 43 errors / 17 warnings, at the new ceiling.
- `npm run build` with `CONTENT_FIXTURE_DIR=e2e/fixtures`: ok.
- Public e2e (Edge, desktop and mobile): **107/107 pass** after the review fixes, including "a running game does not swallow keys typed into the palette". New: palette open/filter/Enter, Escape focus restore, the `go work` command, and the wipe confirmation.
- Admin e2e against the Firestore emulator: **17/17 pass**, and the leaderboard spec passes when run again straight after. New `leaderboard.spec.ts`: validation, top-10 trimming, the low-score skip, and 429 with `Retry-After`.

## 2026-11-24 · Phase 5: secure admin (local commit, not deployed)

**Why:** [MODERNISATION_PLAN.md §11](MODERNISATION_PLAN.md#11-admin-architecture-domain-and-deployment) and §14 Phase 5a, plus the Phase 4 review fixes. This covers SEC-06, SEC-12, SEC-16, the admin parts of SEC-09 and M-07, and the removal of the terminal-gated admin.

### Phase 4 review fixes

- **Section link previews:** each section has its own `opengraph-image`. A segment's `openGraph` metadata had replaced the root image.
- **Alert dialog:** it fades with `transition-opacity` and ignores clicks while closing.
- **Content fallbacks:** they now apply only when no content source is configured, so a configured build fails instead of shipping placeholder copy.
- **Route fade:** moved to `app/template.tsx`.
- **Press and scale feedback:** restored where the transition codemod over-reached.
- **IPv4-mapped clients:** keyed by their IPv4 address, plus port and bracket stripping (security-review finding).
- **Contact form:** a no-JavaScript note.
- **Data cache:** 60 s.

### Phase 5 changes

| Area | Change |
|---|---|
| Sessions (SEC-12, SEC-16) | The stateless JWT is replaced by **server-side sessions**: `lib/server/session.ts` (pure policy, tested) and `lib/server/adminStore.ts` (Firestore `adminSessions/{sha256(id)}`). A random 32-byte id in the **`__Host-amber_admin`** cookie (Secure, HttpOnly, SameSite=Strict, Path=/). **Idle 30 min (sliding), absolute 8 h**, enforced in code. A new id on every login, logout deletes the record (a copied cookie stops working), and "sign out everywhere" deletes all. `jose` removed |
| Data-access layer | `lib/admin/auth.ts`: `verifySession` / `verifySessionFromCookies` / `requireAdmin`, called by **every** admin route and the admin page. `proxy.ts` does only an optimistic cookie-presence check |
| CSRF | `lib/server/csrf.ts`: every admin mutation and the login require same-origin `Origin` (or `Sec-Fetch-Site: same-origin`; same-site siblings are refused) **and** `application/json`. This is on top of SameSite=Strict |
| Login (SEC-06) | zod-validated. A **per-IP limit** (10 / 15 min, every attempt) and a **per-account lockout** (5 **failed** attempts / 15 min, OWASP; successful sign-ins never count), shared across instances. bcrypt always runs (a dummy hash for unknown users), the error is generic, and the password is never trimmed. **bcrypt cost raised to 12** for new hashes |
| Two-factor (D-8 default, opt-in) | `lib/server/totp.ts`: RFC 6238 TOTP on `node:crypto` (no dependency; RFC test vectors pass). Secrets are **encrypted at rest** (AES-256-GCM, key derived from `SESSION_SECRET`). ±1 step drift, **replay protection** (an atomic `totpLastStep` transaction). Enrolment, confirmation and disabling are in Security. Passkeys wait until the admin hostname is final (plan §11.3) |
| Audit log | `auditLog` collection: login success/failure (with reason category), logout, revoke-all, MFA changes, project and site-config updates, syncs. It records an actor id ("owner"), a hashed IP and a timestamp, and **never** passwords, codes, tokens or session ids. `modifiedBy` now stores the opaque "owner", not the login name |
| Admin UI | `/admin` is a **server component** that checks the session per request, with no terminal gate. It is a plain dashboard (not a terminal) outside the CRT shell, with WAI-ARIA tabs: **Overview** (real counts by visibility, last sync, "Sync now", recent audit events), **Projects & case studies** (existing editor plus a **case-study editor**: status draft/published, problem, approach, role/timeframe/team, decisions, results, limitations), **Site content**, and **Security** (TOTP and sign out everywhere). The editors' inputs now have accessible names. The identity editor no longer crashes on partial documents. Dead editors (navigation, stats, lab modules) and the dead `profile/update` route are removed |
| Case studies | `caseStudy` is an admin-owned manual field (sync can never overwrite it), validated by a strict zod schema with length limits. Only `published` is public |
| Admin CSP (SEC-09) | `proxy.ts` sets a **per-request nonce CSP** on `/admin`: no `'unsafe-inline'` scripts, the pre-paint script allowed by SHA-256 hash, `'strict-dynamic'`, `base-uri 'none'`, `frame-ancestors 'none'`. Also `X-Robots-Tag: noindex` and `Cache-Control: no-store`. Public pages keep their static policy |
| Split-deployment readiness (plan §11.3 B) | `APP_SURFACE=public` makes the admin 404; `APP_SURFACE=admin` redirects public pages to /admin (build-time redirects). **Nothing is deployed or configured**; this waits for D-2 and the deploy step |
| Local testing | Firestore **emulator** support in `getDb()` (only `demo-` project ids). `firebase.emulator.json`. `playwright.admin.config.ts` + `e2e-admin/` (seed via the emulator REST API) |

### Verification (run locally)

- `npm test`: **55/55 pass**, including RFC 6238 vectors, replay/drift, encryption-at-rest tamper detection, session timeouts, CSRF matrix, admin CSP, case-study schema, and the failure-only lockout.
- `tsc`: **0 errors**.
- Lint: **68 problems (48 errors, 20 warnings)**; ceiling lowered.
- Build: passes.
- **Admin e2e against the Firestore emulator: 13/13 pass.**
  - Unauthenticated access gives 401, including a well-formed forged cookie. Wrong and unknown users get the same generic error. Login from a foreign Origin gets 403.
  - The lockout returns 429 with Retry-After, and 7 successful sign-ins in a row never lock the account.
  - The cookie is `__Host-`, HttpOnly, Secure and Strict, and only a hash of its id is stored.
  - The dashboard shows real counts, and the audit log records the login.
  - CSRF with a valid session: a foreign Origin gets 403, and a `text/plain` body gets 403.
  - Draft case study stays private; invalid → 400; published appears on the public page; `javascript:` URL → 400
  - Logout revokes a copied cookie. Idle expiry gives 401. Sign out everywhere kills a second browser's session.
  - The TOTP flow: set up, then confirm with a real code. A password alone is refused, a valid code works, and a **replayed code is refused**.
  - `/admin` has a nonce CSP, is noindex, has **no CSP violations**, and shows **axe WCAG 2.2 A/AA: zero violations** on the login page and all four dashboard tabs.
- Public e2e: **100/100 pass** on a fresh build. The admin suite regenerates the shared ISR cache from emulator data, so CI builds each suite separately.

**Not verified:** a real Firestore project and Vercel (nothing deployed), passkeys (deferred), the Vercel WAF rule (dashboard configuration, a deploy step).

**Deployment notes (added to the release checklist):**
- Firestore TTL policies on `adminSessions.ttlAt`, `auditLog.ttlAt` and `rateLimits.expiresAt`.
- Re-hash the admin password at cost 12 (optional).
- The new cookie name means existing admin sessions end on deploy.
- Optional WAF rate-limit rule on `/api/admin/login`.

**Rollback:** revert. Old JWT cookies are ignored; signing in again issues the new cookie.

---

## 2026-11-24 · Phase 4: motion and performance (local commit, not deployed)

**Why:** [MODERNISATION_PLAN.md §14](MODERNISATION_PLAN.md#14-prioritised-implementation-roadmap), Phase 4, plus the Phase 3 code-review fixes. Most of the motion work landed in Phase 2: the boot sequence (≈ 2.4 s), lens opt-in, removal of flicker and flashes, reduced-motion handling and motion tokens. Phase 4 finishes it and measures the result.

### Phase 3 review fixes

| Issue | Fix |
|---|---|
| A Firestore outage would be cached as the live site (fallback copy, 404 on every case study) | `lib/server/content.ts`: fallbacks only at build time or with no content source configured; at request time errors are re-thrown, so ISR keeps the last good page. Reads are cached across requests with `unstable_cache` (tag `public-content`, 5 min), so random slugs, OG images and the sitemap don't each read Firestore. Admin saves and syncs call `refreshPublicContent()` (`revalidateTag` + `revalidatePath`; never throws, and runs after the sync history write) |
| Fast human senders were told "sent" while the message was dropped | Only a filled honeypot is dropped silently. A too-fast submission gets a visible 400 ("please wait a moment and send again"). Timing is measured from the first input and is required |
| /work, /about, /contact and /lab shared the home page's OG URL and title | Each section layout sets its own `canonical` and `openGraph` (url, title, description, siteName); the root sets canonical `/` |
| Minor | Rate-limit key is HMAC-SHA-256 with a key derived from the server secret; IPv6 is grouped by /64; falls back to a per-instance limit if Firestore errors. Name and subject are stripped of control characters (no header injection). The form posts with `method="post"` and stays disabled until hydration (no personal data in a URL). Tighter email validation (no `?`/`&` in the domain). The form is shown only when a recipient is configured. The fallback role and site description are neutral (D-3 is open). Unknown-slug OG image returns 404. The summary landmark is never empty. Previous/next links are labelled for screen readers, with arrows hidden. CopyButton timers are cleaned up and repeat copies re-announced. List keys include the index. Sitemap guards invalid dates |

### Phase 4 changes

- **Route transitions:** the route slot is keyed by path, so the 200 ms content fade (`--motion-page`, opacity only, `fill-mode: backwards`) replays on every navigation. A mode switch on the same path keeps the key.
- **Transitions:** `transition-all` (which also animates layout properties) became `transition-colors` in every component that doesn't scale on press.
- **Alert dialog:** its fade is aligned with its 300 ms unmount, and its accent underline uses `transform: scaleX` instead of animating `width`.

### Measured: live original vs new build

Method: `perf.cjs` (scratch tool), headless Edge, returning visitor (boot excluded), median of 3 loads.
- **Mobile profile:** 390 px wide, 4× CPU slowdown, 150 ms latency, 1.6 Mbps.
- **Live:** `portfolio-puru-gupta.vercel.app`, served from Vercel's CDN.
- **New build:** `next start` on this machine, with the owner's public content as a local fixture.

The servers differ, so treat these as indicative. Phase 7 will repeat them on a preview deployment.

| Page, profile | Metric | Live original | New build |
|---|---|---|---|
| Home, mobile | FCP | 2072 ms | **944 ms** |
| Home, mobile | LCP | 2312 ms | **1148 ms** |
| Home, mobile | CLS | **0.171** (fails the 0.1 target) | **0.002** |
| Home, mobile | TBT | 125 ms | 117 ms |
| Work/Archive, mobile | LCP | 2460 ms | **1056 ms** |
| Work/Archive, mobile | CLS | 0.004 | 0.002 |
| All pages | JS transferred | 212 KB | **205 KB** |
| Home, desktop | LCP | 272 ms | 320 ms (now a server-rendered hero with a photo, not an empty shell) |
| First visit, any route | Boot before content | 9.4–11.1 s (design audit) | **≤ 2.4 s, home first visit only; none on deep links or with reduced motion** |
| Scroll /work, desktop, effects on, lens off | FPS | 53.8 | 54.4 |
| Scroll, lens on | FPS | 54.9 | 54.5 |
| Scroll, effects off | FPS | 53.8 | 54.1 |

The scroll FPS is capped by the headless compositor (about 55 fps), so it shows no regression but can't show the lens filter's GPU cost. The lens is now **off by default** and limited to the main content wrapper at md and up.

### Verification (run locally)

- `npm test`: **47/47 pass**.
- `tsc`: **0 errors**.
- Lint: **48 errors, 23 warnings** (at the ceiling).
- Build: passes, with no warnings.
- **`npx playwright test`: 100/100 pass** (desktop and mobile, Edge). New since Phase 3: a too-fast submission gets a visible 400; per-section canonical and `og:url`; a published case study renders while a draft never appears (page or API); unique client IPs per API test so reruns don't trip the rate limit.

**Owner docs:** [content/case-study-drafts.md](content/case-study-drafts.md). These are evidence-cited drafts for PrepWise, Social-Lens and AMBER_OS. Every claim has a source, and missing facts are marked "OWNER TO CONFIRM / SUPPLY". **Not published.**

**Deployment notes:**
- `CONTACT_EMAIL` enables the form.
- Add a Firestore TTL policy on `rateLimits.expiresAt`.

Both are in the release checklist.

---

## 2026-11-24 · Phase 3: public portfolio (local commit, not deployed)

**Why:** [MODERNISATION_PLAN.md §14](MODERNISATION_PLAN.md#14-prioritised-implementation-roadmap), Phase 3 (wireframes W2–W6, H-05, SEC-11, 4.1 SEO), plus the Phase 2 code-review fixes.

### Phase 2 review fixes

| Issue | Fix |
|---|---|
| Fixed overlays still trapped (filled animations act like `will-change`) | Entrance animations use `animation-fill-mode: backwards`, so nothing stays in effect. The game overlay renders through a portal to `<body>` at z 1000. The old ProjectDetail overlay is gone, because projects are now pages |
| Route tree remounted on anomaly switch | `children` sits in one stable slot in both modes. The terminal `go /` no longer resets anomaly before navigating (not-found's cleanup does it) |
| Autofocus stole focus from exits and the skip link | AnomalyTerminal/CommandTerminal no longer focus on mount. "[ USE THE TERMINAL ↓ ]" is a button that focuses the input |
| Boot dialog appeared after content painted | The pre-paint script sets `data-boot="pending"` (first visit to `/`, no reduced motion). CSS hides the app before paint, with a 4 s fail-safe reveal if JS never runs. Focus moves to `main` when the boot ends. A recovery reboot under reduced motion skips straight to a reload |
| Truncated repo listing could withdraw projects | `octokit.paginate` for the repo listing. Scope updates use merge-set (a doc deleted mid-sync can't fail the batch) |
| Minor | Palette `go` uses an own-property lookup, with help text updated. HUD Escape only acts when focus is in the disclosure. Settings updaters are pure (persisted in an effect). The lens hint explains why it is disabled. Effects-off also stops the red glitch and chromatic shadow. `#main` gets no focus ring. `pruneActivities` reads one project's activities, not the whole collection. The fixture loader also refuses `VERCEL_ENV=production`. Stronger e2e tests (pre-paint proven at DOMContentLoaded, skip link on every route, no fixed-coordinate clicks) |

### Phase 3 changes

| Area | Change |
|---|---|
| Server rendering (H-05, plan 1.4) | `lib/server/content.ts` reads through `contentSource` and the public DTOs, then maps with `lib/content/model.ts` (pure, tested). Pages are **server components** with `revalidate = 300`. Admin saves and syncs call `revalidatePath('/', 'layout')`. If Firestore fails, pages render neutral fallbacks instead of erroring. View-source now contains the real content |
| Home `/` (W2) | Name (h1), role, tagline, **View work / Contact me / Résumé** buttons, GitHub/LinkedIn/email links, photo. Selected work (featured first, 3 cards), experience snapshot, skills, a contact strip, and a Lab link. Removed: fake activity feed, "hardware summary" stats, duplicate module tiles, decorative numerals |
| Work `/work` (W3) and case studies `/work/[slug]` (W4) | Project cards with **one** link each (no nested interactive elements). Each project has a shareable server-rendered page: breadcrumb, summary panel (role/timeframe/team only if authored, category, stack, last updated), live/source links, what it does, architecture (from `systemFlow`), technology, and the **optional admin-authored case study** (problem, approach, decisions, results, limitations; only `status: 'published'` is public, and drafts never leave the server). Previous/next project links. `generateStaticParams`, per-project metadata and OG image. The filter bar and modal are removed |
| About `/about` (W5) | Role and tagline, résumé download, experience timeline, **all** skill groups visible, education, leadership and activities |
| Contact `/contact` (W6) and `POST /api/contact` (SEC-11) | Visible email (mailto plus a copy button with an announced result), LinkedIn/GitHub/résumé, and an accessible form: labels, inline errors linked by `aria-describedby`/`aria-invalid`, focus on the first error, a polite status region, explicit sending/sent/failed states, and a honeypot. The API validates with zod, filters bots (honeypot, minimum fill time; silent 200), enforces a **cross-instance rate limit** (Firestore fixed window, hashed IP, 5/hour), requires `CONTACT_EMAIL` (**the hardcoded personal fallback address is removed**), checks Resend's `error` (502 on failure), and returns 400/429/503 as appropriate. `/api/uplink` and the terminal-style form are removed |
| SEO and sharing (plan 4.1) | `metadataBase`, a description without fictional claims, per-route titles, case-study canonical URLs, `sitemap.xml` (pages plus public projects), `robots.txt` (disallows /admin and /api/), Open Graph images for the site and for each case study (`next/og`), and Person JSON-LD (name, URL, profile links only) |
| Content handling | `lib/text.ts`: SNAKE_CASE is shown with spaces; wording is never changed. Bare email addresses are accepted by admin link validation (rendered as `mailto:`). The DTO allow-lists published case-study fields |
| Lab and 404 contrast | Informational text in the Lab components and the anomaly terminal raised to ≥ 4.5:1. The browser memory reading moved to an effect (it caused a hydration mismatch) |
| Removed | 15 page components replaced by `components/site/*`: HeroCore, IdentityPanel, ActivityFeed, QuickNav, SystemSummary, SkillTree, ExperienceLog, EducationBlock, Achievements, FilterBar, ProjectCard (old), ProjectDetail, TerminalForm, StatusConsole, QuickCommands. Also `lib/fallbackContent.ts`, `lib/types/project.ts`, `openExternal` |
| CI | New `e2e` job: Playwright Chromium, a build from the synthetic fixture, and the full e2e + axe suite |
| Owner docs | [content/content-review.md](content/content-review.md) (typos, facts to confirm) and [content/case-study-drafts.md](content/case-study-drafts.md) (evidence-cited drafts, not published) |

### Verification (run locally, Edge, desktop 1440 and mobile 390)

- `npm test`: **45/45 pass**.
- `tsc`: **0 errors**.
- Lint: **71 problems (48 errors, 23 warnings)**, down from 79. Ceiling lowered.
- Build: passes with no env and with the fixture, with no warnings.
- **`npx playwright test`: 96/96 pass**, including:
  - **axe WCAG 2.2 A/AA: zero violations on every route** (/, /work, /about, /contact, /lab) with effects on and off, and on the 404 page;
  - no console or hydration errors on any route or case study;
  - server HTML contains real content and OG tags;
  - case study direct load, breadcrumb and nav state; unknown slug gives a 404;
  - anomaly exit via the nav, Back and the exit button;
  - contact validation and focus; success and failure states (a failure is never shown as success);
  - API 400/400/200 (bot)/503;
  - robots and sitemap (no hidden project);
  - **reflow at 320 CSS px with no horizontal scroll on every page** (WCAG 1.4.10, the 400 % zoom equivalent);
  - skip link on every route;
  - boot hidden before paint, then focus to main.
- **Screenshots** with the owner's real public content (local fixture) at 1440 and 390 checked by eye.

**Not verified:** real Resend delivery and the Firestore rate limiter (no credentials locally; the memory limiter and API paths are tested), screen readers (Phase 7), and Lighthouse (Phase 7).

**Owner content:** the pages show current Firestore content as is. Typos and facts to confirm are in `docs/content/content-review.md`.

**Rollback:** revert this commit. The new `CONTACT_EMAIL` requirement means the contact form returns 503 (and points to email) until it is set.

---

## 2026-11-24 · Phase 2: navigation and accessibility foundations (local commit, not deployed)

**Why:** [MODERNISATION_PLAN.md §14](MODERNISATION_PLAN.md#14-prioritised-implementation-roadmap), Phase 2 (A11Y-01…A11Y-07, A11Y-10, A11Y-12, PERF-03, DS-7/8/10, F1–F9 of the animation inventory). Also the Phase 0–1 code-review fixes.

### Phase 0–1 review fixes

- **Sync scope reconciliation (review issue 1, SEC-03).** Each successful sync marks projects whose repository is no longer among the owner's public repos `syncScope: 'out'`; the public DTO excludes them. The field is sync-owned, so the admin `isHidden` is untouched. This is skipped when the GitHub listing is empty. Files: `lib/sync/scope.ts`, `lib/sync/run.ts`.
- **Cheaper logging (review issue 2).** Rejected `/api/sync` calls log to the console only (no Firestore write). `pruneLogs` uses `count()` and reads only the excess docs instead of the whole collection.
- **Smaller items:**
  - The DTO re-validates link schemes on output.
  - `FirestoreProject` now matches the public DTO (`lib/types/project.ts`).
  - The admin editor's link checkboxes default to off, matching the site.
  - `engines.node >= 22.18` added.
  - Stale comments and changelog wording fixed. The checklist now says non-owned repos disappear after the first sync on the new code.

### Phase 2 changes

| Area | Change |
|---|---|
| Routes | `/archive`, `/profile`, `/uplink` and `/system` move to `/work`, `/about`, `/contact` and `/lab` (`git mv`). Exact-path 308 redirects (not wildcards: a wildcard caught `/profile/puru.jpeg`). Per-route titles via segment layouts; title template "%s · Puru Gupta" |
| Navigation | Code-defined (`lib/navigation.ts`); Firestore `navigation` is no longer read. One `<nav aria-label="Main">`: a left rail at md+, a labelled bottom tab bar below md (≥ 48 px targets, safe-area padding), `aria-current`. **Number-key shortcuts removed** (WCAG 2.1.4); Ctrl/Cmd+K kept. In anomaly mode the links keep their real labels and work |
| Shell | `AppShell` rewritten: one tree for every breakpoint (`useDeviceType` and JS layout switching deleted), **document scrolling** (no inner scroll container), page content rendered on the server (no longer hidden until hydration), skip link, `main#main`, `inert` app behind the boot overlay. `HUD` is now a slim banner: site link, a decorative clock and session timer, and a **Display** settings disclosure (Esc closes and returns focus). The fixed "SECURE TERMINAL CONNECTION" banner and the fake bottom HUD panels are removed |
| Settings | `lib/settings.ts` plus `DisplaySettings`: CRT effects (default on), Reduce motion, Lens distortion (**default off**) and Sound. Stored in `localStorage` (`amber_os_v2_settings`, wrapped in try/catch) and applied to `<html data-effects/data-motion/data-lens>` by an inline pre-paint script. The OS `prefers-reduced-motion` always wins. CRTControl, AudioControl, DisplayControl (false claims) and ModuleStatus (fake module states) were removed |
| CRT layers | `CrtOverlay` (fixed, `aria-hidden`, `pointer-events:none`, no animation) and `CrtLensFilter` (applied by CSS only when effects and lens are on, at md+, to the main content only). The invisible 6.67 Hz flicker layer (AN-01) and the hero/title infinite flicker (AN-02) are removed |
| Motion and a11y CSS | `globals.css` rewritten around tokens: global reduced-motion rules (media query and `[data-motion=reduced]`), one `:focus-visible` ring, `scroll-padding` for the fixed bars, hover lift only under `(hover: hover)`, native cursors and a thin themed scrollbar restored. The boot exit no longer inverts the screen (AN-05); the anomaly red flash is now a soft vignette pulse, skipped under reduced motion or with effects off (AN-07). Entrance keyframes end on `transform: none`, which fixes the overlay trap root cause (H-10 / AN-06). Text opacity floors were raised |
| Type | 149 uses of `text-[8–11px]` raised to `text-xs` (12 px) |
| Boot | About 2.4 s (was 7.4–9.8 s), a focused visible SKIP button, any key/click/tap skips, home page first visit only, never under reduced motion. The log lines are plainly retro and make no factual claims |
| Resilience | The `NotFound`/`AppShell`/`HUD`/`Navigation` subscriptions sync after subscribing (child effects run first). `NotFound` restores NORMAL mode when you leave the route. The anomaly content keeps the route tree mounted (this fixed a mount/unmount loop) |
| Local content | `lib/server/contentSource.ts`: public routes read Firestore, or a JSON fixture when `CONTENT_FIXTURE_DIR` is set **and** no Firestore credentials exist |
| Tests | `tests/shell.test.ts` (+6 unit tests: settings, pre-paint script, nav, boot budget, sync scope, DTO links). **New dev dependencies:** `@playwright/test` 1.64.1 and `@axe-core/playwright` 4.14.0 (`playwright-core` pinned through `overrides`). `e2e/shell.spec.ts` (19 tests × 2 viewports) and `e2e/a11y.spec.ts` (axe WCAG 2.2 A/AA on every route, effects on/off). `e2e/fixtures/` holds **synthetic** content with neutral labels, including a hidden project and admin metadata, to prove the DTOs end to end |

### Verification (run locally)

- `npm test`: **31/31 pass**.
- `tsc`: **0 errors**.
- Lint: **79 problems (55 errors, 24 warnings)**, down from 90. Ceiling lowered.
- `npm run build`: passes with no env.
- **`npx playwright test e2e/shell.spec.ts`: 38/38 pass** (desktop 1440 and mobile 390, Edge). This covers:
  - landmarks and a single h1 on every route;
  - 308 redirects (and the photo is not redirected);
  - `aria-current`;
  - the skip link as the first tab stop, moving focus to main;
  - pressing "3" does not navigate;
  - effects toggle persistence across reload (pre-paint);
  - **no infinite animations under OS reduced motion or the site setting**;
  - 404 anomaly with working exits;
  - no hidden projects or admin metadata in the APIs;
  - security headers;
  - boot: visible focused skip, done within 3 s, never on deep links, never under reduced motion.
- **axe:** the 404 page passes. **Page-level violations remain** in components that Phase 3 replaces: contrast on activity-feed timestamps, the work footer, the about timeline and the contact chips; a link nested in a button and an accessible-name mismatch in ProjectCard; a 24 px target size on the work filter. No shell-level violations remain. `e2e/a11y.spec.ts` is expected to fail until Phase 3 lands.
- **Screenshots** with real public content (local fixture) at 1440 and 390 confirm the new shell: crisp text with the lens off, labelled rail and tab bar, no overlap with fixed bars, and the anomaly exits.

**Not verified:** screen readers (planned for Phase 7); the 200 % zoom check is scheduled for Phase 3, with the new pages.

**Rollback:** revert this commit. Visitors keep their old `amber_os_v1_settings`; only the audio flag is migrated.

---

## 2026-11-24 · Phase 1: foundation (branch `modernise/phase-0-security`, local commit, not deployed)

**Why:** [MODERNISATION_PLAN.md §14](MODERNISATION_PLAN.md#14-prioritised-implementation-roadmap), Phase 1 (M-01, M-02, H-06/SEC-17, H-07, M-03, SEC-09, SEC-13, SEC-15, PERF-09, CI).

### Changes

| Item | Change | Files |
|---|---|---|
| 1.1 Dependencies | Removed `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` and `framer-motion` (only dead code used them). Removed `@types/bcryptjs`, because bcryptjs 3 ships its own types | `package.json`, lockfile |
| 1.2 Dead code | Deleted 16 never-imported files: ASCIIEngine(+Safe), AsciiShaderMaterial, SceneObjects, EasterEggEngine, LabGrid, LabCard, LabModules, LabViewer, GameOverScreen, NicknamePrompt, LeaderboardDisplay, system/SyncStatusBar, system/index.ts, admin/ProfileEditor, hooks/useGameSession. They can be recovered from git history (`647df8f`) if the LAB wants them | `components/`, `hooks/` |
| 1.3 Build without secrets | `getDb()`, `getOctokit()` and a lazy Resend client: no import-time throws. `runDynamicBatch` (unused) removed | `utils/firestore.ts`, `utils/github.ts`, `app/api/uplink/route.ts`, all importers |
| 1.5 Fonts + motion tokens | `@theme inline` with `--font-space` / `--font-mono` (Tailwind v4 namespace); body defaults to JetBrains Mono. Motion tokens added as `--motion-*` custom properties (not yet consumed). The `!important` opacity overrides (DS-2) are **kept until Phase 2**, because removing them without the new text tokens would lower contrast | `app/globals.css` |
| 1.6 Store | Uptime is derived from the start time (`systemStore.getUptime()`). The global 1 Hz `tickUptime` notification is removed; the HUD and metrics refresh locally | `store/useSystemStore.ts`, `AppShell.tsx`, `HUD.tsx`, `SystemMetrics.tsx`, `lib/command/registry.ts` |
| 1.7 Headers, errors, URLs | CSP (`frame-ancestors 'none'`, `object-src 'none'`, same-origin only), nosniff, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, `poweredByHeader:false`. 9 handlers no longer return `error.message` (logged server-side instead). Admin writes reject unsafe link schemes. Links open with `noopener,noreferrer` | `next.config.ts`, `app/api/**`, `lib/safeUrl.ts`, `app/page.tsx`, `components/QuickCommands.tsx` |
| Resilience (PERF-09) | Built-in fallback navigation and hero identity when `/api/site-config` fails | `lib/fallbackContent.ts`, `Navigation.tsx`, `HeroCore.tsx` |
| 1.8 CI | GitHub Actions: `npm ci` → `tsc` → lint ratchet → `npm test` → build (no secrets). The lint ratchet fails if problems rise above the ceiling in `scripts/lint-ratchet.mjs` | `.github/workflows/ci.yml`, `scripts/lint-ratchet.mjs` |
| Tests | +9 tests (25 total) | `tests/foundation.test.ts` |

**Deferred from Phase 1 (moved to Phase 3):** 1.4, i.e. server-rendered content (`use cache`), content/case-study zod models and the server DAL. They are built together with the new pages, so the client fetching isn't rewritten twice.

### Verification (run locally)

- `npm test`: **25/25 pass**.
- `npx tsc --noEmit`: **0 errors**.
- Lint: **90 problems (62 errors, 28 warnings)**, down from 107 (dead code removed). The ratchet passes.
- **`npm run build` with no environment variables at all: passes** (19 static pages, proxy detected).
- **Browser checks** (headless Edge against `next start` with no secrets, all 5 routes at 1440 and 390):
  - Headers present (CSP, nosniff, DENY, Referrer-Policy, Permissions-Policy); no `X-Powered-By`.
  - **0 CSP violations**.
  - Computed fonts: body and `.font-mono` are JetBrains Mono, `h1` and `.font-space` are Space Grotesk; both faces load.
  - HUD uptime advances (00:00:00 → 00:00:03 in 2.6 s) without the store tick.
  - With Firestore unavailable, navigation shows 5 items and the hero shows the name instead of "…".
- The Vercel Analytics script 404s locally (it only exists on Vercel), so `nosniff` blocks the 404 page. This is expected and doesn't happen on Vercel.

**Not verified:** production, and real Firestore content rendering with the new fonts (no credentials locally). The visual change is the font swap; layout is otherwise unchanged in the local screenshots.

**Rollback:** revert the Phase 1 changes. No data or env changes are involved.

---

## 2026-11-14 · Phase 0: security baseline (branch `modernise/phase-0-security`, local commit, not pushed or deployed)

**Why:** findings SEC-01–05, 07, 08, 14, 17 (partly) and 18 in [MODERNISATION_PLAN.md §6](MODERNISATION_PLAN.md#6-security-audit-auth-flow-and-public-data-exposure).

### Changes

| Area | Change | Files |
|---|---|---|
| Dependencies (SEC-01) | `next` and `eslint-config-next` 16.2.4 → **16.4.6** (exact). Removed `nodemailer` and `@types/nodemailer` (unused, vulnerable). Declared `zod` **4.6.6** (was undeclared; 4.6.6 fixes a high advisory in 4.3.x). Ran non-breaking `npm audit fix`. Also: a duplicate `@vercel/analytics` key was removed by npm. | `package.json`, `package-lock.json` |
| Proxy (M-16) | `middleware.ts` → `proxy.ts` (Next 16 convention), pinned to `algorithms: ['HS256']` | `proxy.ts` |
| Secrets (SEC-04, SEC-07) | No fallback key. `SESSION_SECRET` signs sessions and `CRON_SECRET` authorises syncs; each must be at least 32 characters. Comparison is constant-time. A missing secret rejects every request | `lib/server/secrets.ts`, `lib/admin/sessionKey.ts`, `lib/admin/auth.ts` (removed the unused `deleteSession`) |
| Sync (SEC-02, SEC-18) | `x-github-event` header path removed. `/api/sync` accepts only `Bearer CRON_SECRET` (GET for Vercel Cron, or POST); with no secret it returns 503. The pipeline moved to `runSync()`. The admin route calls it in-process instead of forwarding a secret over HTTP | `lib/server/syncAuth.ts`, `lib/sync/run.ts`, `app/api/sync/route.ts`, `app/api/admin/sync/route.ts` |
| Exposure (SEC-03, SEC-05) | Public API responses use an allow-list. Hidden and not-visible projects are filtered on the server. `modifiedBy`, `lastModifiedAt`, `syncStatus`, `priorityScore` and visibility flags are stripped. Links are sent only when their show-flag is on. Sorting moved to the server. Generic errors only | `lib/server/publicDto.ts`, `app/api/projects/route.ts`, `app/api/site-config/route.ts` |
| Sync scope (SEC-03) | Lists only the owner's public repos (`visibility:'public', affiliation:'owner'`). **New repos start hidden** | `lib/sync/fetch.ts`, `lib/sync/store.ts` |
| Firestore (SEC-08) | Deny-all client rules (must be deployed by the owner) | `firestore.rules` |
| Housekeeping (SEC-14, SEC-18) | Deleted `app/test-404/` and `check-env.js`. `.gitignore` now covers `.env*` (except `.env.example`) and `/docs.zip`. Added `.env.example` | — |
| Tests | `npm test` runs `node --test` (no new dependency). `allowImportingTsExtensions` enabled so the tests can import the pure modules | `tests/security.test.ts`, `tsconfig.json` |
| Docs | README, AGENTS.md and PROJECT_CONTEXT.md updated for the new env vars, proxy, sync and APIs. Added the release checklist | `docs/modernisation/phase-0-release-checklist.md` |

### Behaviour changes (intentional)

- Admin login and the scheduled sync need the new env vars.
- A scheduler that sends only the `x-github-event` header now gets 401.
- Newly synced repositories are hidden until published in admin.
- Repo and site links are omitted from the API when their show-flag is off. The UI already hid them.

### Verification (all run locally on this branch)

- `npm test`: **16/16 pass**.
- `npx tsc --noEmit`: **0 errors**.
- `npx eslint .`: **107 problems (76 errors, 31 warnings)**, against the baseline of 107 (79 errors, 28 warnings). The changed files add no new problems; `lib/sync/store.ts:83` has a pre-existing `any`.
- `npm run build` with throwaway dummy env: **passes** on Next 16.4.6, with the proxy detected and 19 static pages.
- `npm audit --omit=dev`: **7 moderate, 0 high, 0 critical** (was 2 critical, 11 high). All 7 remaining are one `uuid` chain under `firebase-admin`/`resend`, fixable only by major upgrades. They're deferred and tracked.
- **Local HTTP checks** with `next start` and dummy env:
  - with secrets set: `/test-404` → 404; `POST /api/sync` with `x-github-event`, `Bearer undefined` or the session secret → 401; admin API without a cookie → 401; a JWT forged with the old fallback key → 401; a valid token passes the gate; `/` → 200;
  - with secrets unset: the forged JWT → 401, and `/api/sync` → 503.

**Not verified:**
- production behaviour (not deployed);
- a real sync against GitHub (no real token used);
- a real Firestore read through the new DTOs (covered by unit tests with representative documents);
- the Firestore rules emulator (rules are checked statically only).

**Outstanding owner steps:** [phase-0-release-checklist.md](modernisation/phase-0-release-checklist.md), covering env vars, token, scheduler, deploy, Firestore purge and rules deploy.

**Rollback:** revert the merge and restore `ADMIN_SYNC_SECRET` (details are in the checklist).

---

## 2026-11-14 · Modernisation reconnaissance and plan (no application changes)

**Change:** added `docs/MODERNISATION_PLAN.md` and `docs/modernisation/` (security baseline, animation inventory, research notes). Earlier this day, `docs/DESIGN_AUDIT_REPORT.md` and `docs/design-audit/` were added.

**Why:** pre-implementation deliverables for the AMBER_OS modernisation. The previous security findings were revalidated against the current code and the live site.

**Verification:**
- read-only code review;
- `npm audit --omit=dev`: 28 vulnerable packages (2 critical, 11 high);
- `npm view next`: latest 16.4.6;
- GET/HEAD-only live checks;
- public GitHub metadata;
- no POST to production.

**Results:**
- 11 of 12 security findings are still present; M-10 is partial.
- New: `modifiedBy` exposes the admin login name; secret reuse between session signing and sync; no session revocation.
- TECHNICAL_AUDIT H-04 is superseded (the live content is real).

**Docs updated:** pointers added to TECHNICAL_AUDIT.md, UPGRADE_ROADMAP.md and PROJECT_CONTEXT.md.

**Status:** awaiting owner approval and the decisions in MODERNISATION_PLAN §13.

---

## 2026-11-14 · Baseline audit and knowledge base (no application changes)

**Repository state:** `main` at `647df8f` ("Profile content change", 2026-05-31), 20 commits since 2026-04-24, clean tree.

**Added documentation only:** `AGENTS.md`, `docs/PROJECT_CONTEXT.md`, `docs/TECHNICAL_AUDIT.md`, `docs/DESIGN_SYSTEM.md`, `docs/UPGRADE_ROADMAP.md`, and this file. The agent instructions file is `AGENTS.md` rather than a vendor-named file, to match the repository owner's naming policy.

**Baseline measurements:**
- `tsc`: 0 errors.
- ESLint: 107 problems (79 errors, 28 warnings).
- `npm audit`: 40 vulnerabilities (2 critical, incl. next@16.2.4).
- Build: fails without env vars and passes with them.
- Client JS: ≈ 250 KB gzip across all chunks.
- Tests: none.

**Existing functionality at baseline:**
- **Public pages:** Home, Profile, Archive (grid/timeline, category filter, detail modal), Uplink (contact form → Resend), and System (sync panel, FPS/memory metrics, event log, command terminal, audio/CRT/perf toggles).
- **Shell:** first-visit boot sequence; CRT effects on tablet/desktop; mobile bottom tab bar; keys 1–N navigate; Ctrl/Cmd+K command palette.
- **404:** "ANOMALY" mode with a red emergency terminal, the `fix` command (30 % recovery), and four games (Snake, Pong, Runner, Memory) with a Firestore leaderboard.
- **Admin:** reached via the `admin` terminal command. JWT cookie login; edits project manual fields and six site-config docs.
- **GitHub sync:** an admin-triggered or header-triggered pipeline that writes projects, activities, syncHistory and systemLogs.

**Known at baseline:** see TECHNICAL_AUDIT.md (C-01…C-04 critical, H-01…H-10 high).

**Decisions:**
- Keep the stack (Next 16 / React 19 / Tailwind 4 / Firestore Admin) and the amber-terminal identity. Upgrades stay within major versions unless a finding requires otherwise.
- Stage 0 security fixes ship before any visual work.

---

<!-- Template for new entries
## YYYY-MM-DD · Title
**Change:** …
**Why:** … (finding / roadmap id)
**Verification:** commands run + results
**Docs updated:** …
-->
