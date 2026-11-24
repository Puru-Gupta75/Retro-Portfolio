# Case-study drafts: PrepWise, Social-Lens, AMBER_OS

**Purpose:** these are drafts for the owner to review. Nothing in this file is published, and the site does not read it.

**Date:** 2026-11-24.

**How to publish:**
1. Correct or approve each section and answer every `OWNER TO CONFIRM` / `OWNER TO SUPPLY` item. Delete the bracketed evidence notes.
2. Enter the approved text in the admin case-study editor for that project.
3. Set the status to `published`. Only `status: 'published'` reaches the public site [lib/content/model.ts: "Only `status: 'published'` reaches the site"].

**Schema used** [lib/content/model.ts, `CaseStudy`]: `problem`, `role`, `timeframe`, `team`, `approach`, `decisions[]`, `results[]`, `limitations` (the page heading is "Limitations and next steps" [app/work/[slug]/page.tsx]).

**Evidence rules used here:**
- Every claim has a bracketed source.
- `[GitHub API]` means the public, unauthenticated `api.github.com` endpoints, read on 2026-11-24.
- `[repo: path]` means a file at `HEAD` of that public repository.
- `[local: path]` means a file in this repository.
- `[live]` means a GET request made on 2026-11-24.
- No user counts, performance figures or outcomes appear below, because none are evidenced.

---

## 1. PrepWise

Repository: https://github.com/Puru-Gupta75/PrepWise · Live frontend: https://prep-wise-sigma.vercel.app

### Suggested summary fields

- **Role:** OWNER TO CONFIRM. Every one of the 17 commits is by `Puru-Gupta75`, and that account is the only listed contributor [GitHub API: /commits, /contributors]. This shows who committed, not who designed or wrote the code. Was this a solo project?
- **Team:** OWNER TO CONFIRM. Was anyone else involved (course group, hackathon team, mentor)?
- **Timeframe:** OWNER TO CONFIRM.
  - The repository was created on 2026-04-18 [GitHub API: `created_at` 2026-04-18T07:18:21Z]. The last push was on 2026-04-24 [GitHub API: `pushed_at`].
  - The second commit, "1st Commit", adds 29,395 lines across 131 files [GitHub API: /commits/{sha} stats].
  - So most of the code existed before the repository did, and the six days of history are not the development period. When did work actually start and end?

### Problem

Interview practice needs questions to answer, a judgement on each answer, and a way to see which areas stay weak across sessions. PrepWise puts all three in one web app [README: "AI-powered mock interviews with real-time feedback and advanced analytics"].

OWNER TO CONFIRM: who was it for (yourself, classmates, a course brief), and what prompted it?

### Approach

The app has two parts: a React 19 + Vite single-page frontend, and a Python Flask API [repo: package.json; repo: backend/app.py; repo: backend/requirements.txt].

**Authentication.** Users sign in with Firebase Authentication. The backend checks the Firebase ID token on each request in a `require_auth` decorator [repo: backend/middleware/auth.py]. Question-bank writes also need an `admin: true` custom claim [repo: backend/middleware/auth.py `require_admin`; repo: backend/routes/question_routes.py].

**Data.** Sessions, results, flashcards and caches are stored in Firestore [repo: backend/services/db_service.py; repo: backend/services/cache_service.py]. Firestore rules limit each document to its owner [repo: firestore.rules `isOwner`, `ownsNewDocument`].

**Model calls.** All model calls go through one module [repo: backend/services/gemini_router.py: "Single source of truth for ALL Gemini API calls"]. It uses the `gemini-2.5-flash` model by default [repo: backend/services/gemini_router.py `GEMINI_MODEL`].

**Features in the source:**
- text interview sessions;
- a voice session that uses the browser's SpeechRecognition API, with a text fallback [repo: src/services/liveInterviewService.js `createSpeechRecognition`; repo: backend/routes/live_interview_routes.py `/fallback-check`];
- timed mock tests [repo: backend/routes/mock_test_routes.py];
- flashcards generated after a session [repo: backend/routes/flashcard_routes.py; repo: src/components/shared/PostSessionFlashcards.jsx];
- an analytics page [repo: backend/routes/analytics_routes.py; repo: src/pages/intelligence/AnalyticsPage.jsx].

### Key decisions

1. **One router module for every model call, with up to four API keys tried in order.**
   - **Why:** when one key hits its quota, the next key is tried. When all keys are exhausted, one exception carries a single user-facing message [repo: backend/services/gemini_router.py, `GeminiQuotaExhausted.USER_MESSAGE`].
   - **Trade-off:** spreading load across several keys may conflict with the provider's terms of use. OWNER TO CONFIRM that this setup complies before presenting it as a feature.
   - **Note:** a second module still calls the REST endpoint directly with its own key loop [repo: backend/services/ai_orchestrator.py, lines 30–74]. So the "single source of truth" rule is not fully applied.
2. **A Firestore-backed response cache with a different lifetime per content type.**
   - **What:** cache keys are SHA-256 hashes of the normalised prompt. Topics are kept for 7 days, questions for 24 h, flashcards for 12 h and evaluations for 1 h. Evaluation keys include the user id, and live-interview responses are never cached [repo: backend/services/cache_service.py docstring].
   - **Why:** fewer repeated model calls for stable content.
   - **Trade-off:** each cache hit or miss costs a Firestore read, and expired entries are only deleted when they are next read.
3. **Per-IP rate limits, tighter on endpoints that call the model.**
   - **What:** every endpoint has a global limit of 200 requests per hour and 50 per minute. Eight model-calling endpoints are limited to 20 per hour and 5 per minute [repo: backend/app.py, `default_limits` and `_ai_limit`].
   - **Why:** stop one client from using up the model quota [repo: backend/app.py comment].
   - **Trade-off:** without `REDIS_URL` the counters live in each worker's memory, so they are not shared between workers or instances [repo: backend/app.py, `memory://` fallback]. The default config runs 2 workers [repo: backend/gunicorn.conf.py].
4. **One scoring module that turns every score into a 0–100 value.**
   - **What:** it extracts the score using a fixed priority order of fields, because older records store scores in different fields and scales [repo: backend/services/unified_scoring_service.py, "Single Source of Truth for Score Calculation"].
   - **Trade-off:** older data needed one-off repair scripts [repo: backend/scripts/backfill_interview_scores.py, migrate_analytics_format.py, fix_mock_test_scores.py].
5. **A 120-second Gunicorn worker timeout.**
   - **Why:** one request can chain several model calls of about 20 s each [repo: backend/gunicorn.conf.py docstring].
   - **Trade-off:** with sync workers, a slow request occupies one of the two workers for up to two minutes.

### Results (verifiable facts only)

- The frontend is deployed at https://prep-wise-sigma.vercel.app. It returned HTTP 200 with the title "PrepWise - Your AI Interview Companion" [live, 2026-11-24].
- The backend API exposes 38 HTTP route handlers.
  - **How I counted:** 37 `@<blueprint>.route(` decorators across 9 files in `backend/routes/`, minus 1 in `feature_routes.py`, whose blueprint is never registered in `backend/app.py`, plus `/` and `/health` defined in `backend/app.py`.
- `/health` checks Firestore, the Gemini key configuration and the optional Redis, and returns 503 when any of them fails [repo: backend/app.py `health_check`].
- Production backend: OWNER TO SUPPLY. Is the backend deployed, and where? The only hint is a comment that mentions Render [repo: backend/gunicorn.conf.py: "Render sets this automatically"].
- Outcomes (users, sessions, feedback): OWNER TO SUPPLY. None are evidenced.

### Limitations and next steps

**Limitations:**
- There is no automated test suite.
  - `package.json` has no test script, and `requirements.txt` has no test runner [repo: package.json; repo: backend/requirements.txt].
  - The files in `backend/scripts/` are manual audit and verification scripts.
- Voice input depends on the browser's SpeechRecognition API. Browsers without it fall back to text [repo: src/services/liveInterviewService.js, lines 159–172].
- Model calls are synchronous inside sync Gunicorn workers, so a few slow requests at once can exhaust capacity [repo: backend/gunicorn.conf.py].
- An unregistered blueprint exists: `feature_routes.py` defines `/flags`, but `app.py` never registers it [repo: backend/app.py; repo: backend/routes/feature_routes.py].

**OWNER TO CONFIRM next steps.** Candidates from the evidence:
- tests for the scoring and caching modules;
- moving the remaining direct calls in `ai_orchestrator.py` onto the router;
- shared Redis rate limiting in production;
- making the README match the code (see the discrepancies below).

### Discrepancies found (fix before publishing)

**Portfolio entry** [live: portfolio-puru-gupta.vercel.app/api/projects]:
- **"TypeScript" in the frontend stack.** The repository has no TypeScript. GitHub reports JavaScript, Python, CSS and HTML [GitHub API: /languages].
- **Backend listed as "Firebase (BaaS), Firebase Authentication".** This leaves out the actual backend, a Flask API of about 20 Python service modules [repo: backend/].
- **"Web Audio API".** No `AudioContext` or `speechSynthesis` appears in any of the 71 `.js`/`.jsx` files under `src/` (I searched all of them). Only SpeechRecognition and `getUserMedia` (to request microphone permission) are used [repo: src/services/liveInterviewService.js].
- **Tags "nlp", "machine-learning", "saas".** The repository calls a hosted model API. There is no model training, ML code or billing.

**README:**
- It shows an MIT licence badge, but there is no LICENSE file in the tree [GitHub API: /git/trees; `license: null`].
- Its "Project Structure" lists files that don't exist, such as `routes/interview.py`, `services/gemini_service.py`, `middleware/rate_limit.py` and `.github/`. The real files are, for example, `routes/interview_routes.py` and `services/gemini_router.py`, and there is no `.github/` folder [GitHub API: /git/trees].

---

## 2. Social-Lens

Repository: https://github.com/Puru-Gupta75/Social-Lens · No live demo (it is a desktop app). Screenshots are in `assets/screenshots/` [repo].

### Suggested summary fields

- **Role:** OWNER TO CONFIRM. All 10 commits are by `Puru-Gupta75`, and that account is the only contributor [GitHub API: /commits, /contributors]. Was this a solo project?
- **Team:** OWNER TO CONFIRM. The dataset is named `dva_project_dataset.csv` [repo: Dataset/]. Was this a course project ("DVA"), and was it individual or group work?
- **Timeframe:** OWNER TO CONFIRM.
  - The repository was created on 2026-04-07 and last pushed on 2026-04-08 [GitHub API].
  - The first content commit adds 31,342 lines in 5 files, most of them the CSV [GitHub API: /commits/{sha} stats].
  - So development happened before the repository existed. When did it start and end?

### Problem

Social-media engagement exports name their columns differently and contain missing values and extreme spikes. Comparing post types, posting times, hashtag counts or traffic sources is slow when every export needs cleaning by hand first [README: "Handles inconsistent column names"; README: "Some engagement fields include missing values (NaNs)"].

OWNER TO CONFIRM: what was the original brief?

### Approach

It is a Python desktop app: a Tkinter UI with embedded Matplotlib/Seaborn charts [repo: main.py, `FigureCanvasTkAgg`, `sns.*`]. The app is split into three modules:
- **Preprocessing** [repo: preprocessing.py `preprocess_data`], which runs four steps in order:
  1. map column aliases;
  2. standardise types;
  3. cap outliers;
  4. compute metrics.
- **Rule-based insights** [repo: insights_engine.py].
- **UI** [repo: main.py], with Upload, Dashboard, Insights and Export pages.

The sample data is the Kaggle "Instagram Analytics Dataset" [README: link to kaggle.com/datasets/kundanbedmutha/instagram-analytics-dataset]. The bundled file has 29,999 rows [counted: rows in Dataset/dva_project_dataset.csv, header excluded].

The app is packaged as a windowed Windows executable with PyInstaller [repo: Social Lens.spec, `console=False`, `icon=['icon.ico']`].

### Key decisions

1. **Map column aliases instead of requiring one fixed schema.**
   - **What:** 13 standard fields each accept a list of aliases, for example `impressions` ← `reach`, `views`, `total_reach`. Four fields are required: `date`, `likes`, `comments` and `impressions` [repo: preprocessing.py, `COLUMN_MAP` and `REQUIRED_COLUMNS`].
   - **Why:** exports from different platforms load without editing.
   - **Trade-off:**
     - Matching is exact (after lowercasing), and the first alias found wins.
     - A column with an unexpected name is silently ignored.
     - Missing required columns produce a warning, not an error [repo: main.py `load_dataset`, `messagebox.showwarning`].
2. **Cap outliers with the IQR rule instead of dropping rows.**
   - **What:** values outside Q1 − 1.5·IQR … Q3 + 1.5·IQR are clipped for likes, comments, shares, saves and impressions [repo: preprocessing.py `handle_outliers`].
   - **Why:** a single viral post doesn't flatten every chart, and no rows are lost.
   - **Trade-off:** viral posts are exactly the cases some analyses care about, and clipping hides how extreme they were.
3. **Fill missing numbers with 0 and missing text with "Unknown".**
   - [repo: preprocessing.py `standardize_types` docstring]
   - **Why:** every chart can render without NaN handling.
   - **Trade-off:** zeros pull averages down. The README itself says the dataset has NaNs in engagement fields.
4. **A weighted engagement score.**
   - **What:** likes + 2·comments + 3·shares + 4·saves [repo: preprocessing.py `add_safe_metrics`]. It is reported alongside the plain total and a divide-safe engagement rate (engagement ÷ impressions, 0 when impressions are 0).
   - **Why:** actions that take more effort count for more.
   - **Trade-off:** the weights are fixed in code and not derived from data. OWNER TO CONFIRM: where did the weights come from?
5. **Rule-based insights computed from group means.**
   - **What:** there are seven rule types: best post type, best day, CTA vs no CTA (difference capped at 300 %), traffic source, hashtag-count bins, follower growth and engagement variability. They need at least 5 rows [repo: insights_engine.py].
   - **Why:** the output is short, readable sentences without a modelling step.
   - **Trade-off:** there are no significance tests, and each rule's `except Exception: pass` hides failures [repo: insights_engine.py].

### Results (verifiable facts only)

- The dashboard has 10 chart types: line, heatmap, bar ×3, boxplot, two scatter plots with regression lines, a histogram with KDE, and a growth scatter [counted: `chart_configs` list in repo: main.py, lines 359–370].
- Exports:
  - filtered data to CSV [repo: main.py `export_data_csv`];
  - all charts to PNG at 300 dpi [repo: main.py `export_charts_png`, `dpi=300`].
- A Windows build is committed through Git LFS. The LFS pointer for `dist/Social Lens.exe` records a size of 143,451,553 bytes [repo: dist/Social Lens.exe pointer; repo: .gitattributes].
- Outcomes (grade, users, feedback): OWNER TO SUPPLY.
- **Note:** the README's insight examples ("Reels perform 28% better", "Optimal hashtag count is 6-10") are sample wording [README]. They are not measured results, so don't present them as findings.

### Limitations and next steps

**Limitations:**
- No automated tests are in the repository [GitHub API: /git/trees].
- Build output is committed: `build/`, `__pycache__/` and the LFS-tracked executable [GitHub API: /git/trees]. This is why GitHub reports the repository as mostly HTML and TeX [GitHub API: /languages, HTML 5,877,735 bytes from `build/Social Lens/xref-Social Lens.html`].
- `__pycache__/feature_engineering.cpython-313.pyc` is committed without a matching `feature_engineering.py` [GitHub API: /git/trees].
- New data arrives by re-uploading a CSV by hand. There is no live connection to any platform [repo: main.py `select_file`, `load_dataset`].
- Insights describe correlations within the uploaded file only.

**OWNER TO CONFIRM next steps.** Candidates:
- remove build artefacts from the repository and publish the executable as a GitHub Release;
- add tests for `preprocessing.py`;
- make outlier capping and NaN handling options in the UI;
- either use `pearsonr` in the insights or remove it.

### Discrepancies found (fix before publishing)

**Portfolio entry** [live: /api/projects]:
- **"SciPy (Pearson correlation)".** `pearsonr` is imported but never called. It appears once in `main.py`, at line 10, and nowhere else [repo: main.py; repo: insights_engine.py]. The regression lines come from `sns.regplot` [repo: main.py, lines 420 and 427].
- **"23 columns".** The bundled CSV has 15 columns [counted: header row of Dataset/dva_project_dataset.csv]. The figure of 23 describes the original Kaggle dataset [README]. The README's own "Dataset size: 29,999 rows, 23 columns" line has the same mismatch.
- **"10+ statistical visualizations".** There are exactly 10 [repo: main.py `chart_configs`].
- **Tag "real-time-sync" and feature "DYNAMIC_INTEGRATION".** Data changes only when a CSV is uploaded again.
- **systemFlow step "Feature Engineering".** No `feature_engineering.py` source exists, only the `.pyc`. Day/hour derivation and scoring happen inside `preprocessing.py`.
- **Repository language shown as "HTML".** This comes from the committed build artefacts, not from the code [GitHub API: /languages].

---

## 3. AMBER_OS (this portfolio, Retro-Portfolio)

Repository: https://github.com/Puru-Gupta75/Retro-Portfolio · Live: https://portfolio-puru-gupta.vercel.app (HTTP 200 [live]); `retro-portfolio-opal-xi.vercel.app` returns 307 to it [live; local: docs/PROJECT_CONTEXT.md §2].

### Suggested summary fields

- **Role:** OWNER TO CONFIRM. All 20 commits on GitHub are by `Puru-Gupta75`, and that account is the only contributor [GitHub API: /contributors; local: `git log`]. Was this a solo project?
- **Team:** OWNER TO CONFIRM.
- **Timeframe:** evidence:
  - The repository was created on 2026-04-23 [GitHub API: `created_at` 2026-04-23T22:01:02Z]. The first commit is dated 2026-04-24 [local: `git log --reverse`].
  - The last pushed commit is from 2026-05-31 [GitHub API: `pushed_at`; local: commit `647df8f`].
  - Modernisation work (Phases 0–3) was committed locally on 2026-11-14 and 2026-11-24 and has not been pushed or deployed [local: docs/PROJECT_CHANGELOG.md; local: `git log`].
  - OWNER TO CONFIRM how to word this, for example "Apr–May 2026; rebuild Nov 2026".

### Problem

A developer portfolio usually needs code changes whenever content changes, and project lists go stale when they are maintained by hand. The goal here was a portfolio with a strong, recognisable interface where:
- content lives outside the code [local: docs/PROJECT_CONTEXT.md §1: "Content is not stored in the codebase"];
- projects are pulled from GitHub automatically [local: docs/PROJECT_CONTEXT.md §1: "GitHub repositories are synced into Firestore as projects"].

OWNER TO CONFIRM: is this how you'd describe the motivation?

### Approach

The site is a Next.js App Router application presented as a simulated amber-phosphor terminal OS [local: docs/PROJECT_CONTEXT.md §1–2].

**Content.** Content and projects are stored in Firestore and accessed only on the server through the Firebase Admin SDK; the browser never holds Firebase credentials [local: docs/PROJECT_CONTEXT.md §10].

**GitHub sync.** A sync pipeline pulls the owner's public repositories into Firestore. It is triggered by the admin or by a request carrying a bearer secret [local: lib/sync/fetch.ts, run.ts, transform.ts, scoring.ts, store.ts; local: lib/server/syncAuth.ts].

**Admin.** A single admin user signs in with a password checked by bcrypt and gets an HS256 JWT in an HttpOnly cookie. The admin then curates the manual fields [local: docs/PROJECT_CONTEXT.md §6; local: proxy.ts].

**Extras.**
- A 404 route switches the UI into a red "anomaly" mode.
- That mode has four mini-games with a shared leaderboard [local: docs/PROJECT_CONTEXT.md §5].
- Terminal commands come from a registry of 11 commands [counted: `name:` entries in local: lib/command/registry.ts].

**Modernisation (Nov 2026).** The site went through a security and accessibility rebuild in phases [local: docs/MODERNISATION_PLAN.md §14; local: docs/PROJECT_CHANGELOG.md]:
- Phase 0: security baseline.
- Phase 1: foundation.
- Phase 2: navigation and accessibility.
- Phase 3: server-rendered pages and case studies [local: `git log`, "Phase 3: server-rendered public portfolio, contact hardening, SEO"].

### Key decisions

1. **Split field ownership between the GitHub sync and the admin.**
   - **What:** the sync removes every manual field before it writes, and admin writes keep only manual fields [local: lib/safety/writeGuard.ts: "Enforces the ownership hierarchy"; local: lib/safety/manualFields.ts].
   - **Why:** a re-sync can never overwrite curated text, and the admin can't corrupt synced GitHub data.
   - **Trade-off:** two lists must be kept in step by hand whenever a field is added [local: AGENTS.md, "Keep both sides in sync"].
2. **Firestore access only on the server, with public allow-list DTOs.**
   - **What:**
     - the browser talks only to `/api/*` [local: docs/PROJECT_CONTEXT.md §2];
     - client Firestore rules deny everything [local: firestore.rules; local: docs/PROJECT_CONTEXT.md §7];
     - public responses go through allow-lists that remove hidden projects and admin metadata [local: lib/server/publicDto.ts].
   - **Why:** no credentials or private fields reach the client.
   - **Trade-off:** every read goes through a route handler or server component, which adds server work and code compared with direct client reads.
3. **Fail closed on secrets.**
   - **What:** there is no fallback signing key. Each secret must be at least 32 characters and is compared in constant time. If a secret is missing, every request that depends on it is rejected (the sync endpoint returns 503) [local: lib/server/secrets.ts; local: docs/PROJECT_CHANGELOG.md, Phase 0].
   - **Why:** the audit found a forgeable fallback secret and a sync endpoint that accepted a spoofable header [local: AGENTS.md, C-02 and C-04].
   - **Trade-off:** a deployment with a missing environment variable stops working instead of running in a weaker mode.
4. **Effects are optional and never block access.**
   - **What:**
     - CRT effects can be turned off;
     - lens distortion is off by default;
     - the OS reduced-motion setting always wins;
     - settings are applied before first paint;
     - number-key shortcuts were removed for WCAG 2.1.4;
     - the boot sequence went from 7.4–9.8 s to about 2.4 s, can be skipped, and only plays on the first home-page visit [local: docs/PROJECT_CHANGELOG.md, Phase 2].
   - **Why:** the terminal identity is kept without failing accessibility [local: AGENTS.md rule 5].
   - **Trade-off:** less of the immersive effect is visible by default.
5. **New synced repositories start hidden.**
   - **What:** the sync covers only the owner's public repositories, and new ones need an explicit publish in admin [local: docs/PROJECT_CHANGELOG.md, Phase 0, "Sync scope"]. Repositories that are no longer public are marked out of scope and removed from public responses [local: lib/sync/scope.ts].
   - **Why:** the audit found a private or hidden project still exposed through the API [local: docs/MODERNISATION_PLAN.md §10].
   - **Trade-off:** each new project needs a manual publish step.

### Results (verifiable facts only)

- Deployed at https://portfolio-puru-gupta.vercel.app [live: HTTP 200]. The live site is still the May 2026 version; the November changes are not deployed [local: docs/PROJECT_CHANGELOG.md, "not deployed"].
- The following were measured locally on the modernisation branch and are not yet in production [local: docs/PROJECT_CHANGELOG.md]:
  - **Dependency advisories:** `npm audit --omit=dev` went from 2 critical and 11 high to 0 critical, 0 high and 7 moderate.
  - **Lint:** problems went from 107 to 79, enforced by a CI ratchet.
  - **Unit tests:** from none to 31 passing (`npm test`).
  - **Browser tests:** 38/38 Playwright shell tests pass at 1440 px and 390 px.
  - **Build:** `npm run build` passes with no environment variables (before this, the build failed without them).
- These figures are as recorded in the changelog for Phase 2. I did not re-run them for this draft.
- Outcomes (visits, recruiter responses): OWNER TO SUPPLY. Vercel Analytics is installed [local: package.json `@vercel/analytics`], but no figures are recorded in the repository.

### Limitations and next steps

**Limitations** [local: docs/PROJECT_CHANGELOG.md, Phase 2, "Verification" and "Not verified"]:
- The modernisation is local only and not deployed.
- Some owner steps are still outstanding: environment variables, deploying the Firestore rules, and setting up a scheduler [local: docs/modernisation/phase-0-release-checklist.md, referenced in the changelog].
- Page-level axe violations remained after Phase 2, in components scheduled for Phase 3.
- Screen-reader testing has not been done (planned for Phase 7).
- There is no scheduled sync in the repository [local: docs/PROJECT_CONTEXT.md §9].
- Admin is a single user with a 2-hour session and no session revocation [local: docs/PROJECT_CONTEXT.md §6; local: docs/PROJECT_CHANGELOG.md, 2026-11-14 entry].

**Next steps:** the remaining phases in [MODERNISATION_PLAN.md §14](../MODERNISATION_PLAN.md#14-prioritised-implementation-roadmap). OWNER TO CONFIRM which of them to mention publicly.

### Discrepancies found (fix before publishing)

**Portfolio's own entry** [live: /api/projects]:
- **"Framer Motion" in the frontend stack.** It was never imported, and it was removed as an unused dependency in Phase 1 [local: docs/MODERNISATION_PLAN.md §10; local: docs/PROJECT_CHANGELOG.md, Phase 1 item 1.1; local: package.json].
- **Database "Firestore (planned / extensible architecture)".** Firestore is in production use [local: docs/PROJECT_CONTEXT.md §7].
- **Backend stack is empty.** The app has its own route handlers for site-config, projects, leaderboard, contact, sync and admin, plus Octokit, Resend, jose and bcryptjs [local: app/api/; local: package.json].
- **Features "ASCII_UI_ELEMENTS" and "THEME_ENGINE".** `ASCIIEngine` was dead code and has been deleted [local: docs/PROJECT_CHANGELOG.md, Phase 1 item 1.2]. The theme is locked to amber, with red reserved for errors [local: docs/PROJECT_CONTEXT.md §10]. There is no theme engine.

**GitHub repository:**
- The repository homepage points to `retro-portfolio-opal-xi.vercel.app`, which redirects to the main domain [GitHub API: `homepage`; live: 307]. Consider updating it.
