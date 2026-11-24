# Security Baseline — revalidated 2026-11-14

- **Date:** 2026-11-14
- **Code base:** repository root, HEAD `647df8f` ("Profile content change"). Working tree has no tracked changes. `AGENTS.md`, `docs/` and `docs.zip` were already untracked before this review.
- **Method:** read-only. I read the source and ran `npm audit --omit=dev` and `npm view`. Live checks were GET or HEAD only, unauthenticated, against `https://portfolio-puru-gupta.vercel.app`. Nothing in the repo was modified. No POST, PUT, PATCH or DELETE was sent. The `x-github-event` header was never sent.
- **Secrets:** there are no `.env*` files in the repo, so no secret values were seen. The personal email address and the admin username are redacted throughout.
- **Evidence tags:** **[CODE]** read in source · **[LIVE]** seen on the production site · **[RUN]** command output · **UNVERIFIED** means it needs owner or console access.

---

## 0. Revalidation of earlier audit findings

| ID | Status | Evidence (current code / live) |
|---|---|---|
| **C-01** Next 16.2.4 advisories | **STILL PRESENT** [RUN] | `package.json:24` `"next": "16.2.4"`. `npm audit` lists 33 advisories on `next` (5 critical, 13 high, 12 moderate, 3 low). Fix version is `next@16.4.6`, which is `latest` on npm and the latest stable 16.x. `eslint-config-next` is also pinned to 16.2.4 (`package.json:37`). |
| **C-02** Sync triggerable by spoofed header | **STILL PRESENT** [CODE] | `app/api/sync/route.ts:24` `const isCron = req.headers.get('x-github-event') === 'schedule';`. Line `:27` allows the request if `isAdmin` or `isCron` is true. Live `GET /api/sync` returns **405** (there is no GET handler). POST was not tested, by instruction. The repo has no `vercel.json` and no `.github/workflows`, so the real cron caller is outside this repo (UNVERIFIED). |
| **C-03** Private/third-party repos synced; hidden projects public | **STILL PRESENT, live evidence** [CODE+LIVE] | `lib/sync/fetch.ts:25-29` calls `listForAuthenticatedUser({sort,direction,per_page:100})` with no `visibility` or `affiliation`. `lib/sync/store.ts:33` sets `isHidden: false` by default. `app/api/projects/route.ts:11-16` returns every doc. Filtering happens only on the client, at `app/archive/page.tsx:65` and `components/ActivityFeed.tsx:63`. **Live:** `/api/projects` returns 5 projects and **1 has `isHidden:true`**. That project's GitHub `url` returns **404 to an anonymous HEAD**, so it is private or deleted; I can't tell which, but it is consistent with a private repo. The other 4 return 200. The 5 project URLs span **3 distinct GitHub owners**, which is consistent with the default `affiliation` (collaborator or org repos). All 5 have `lastSyncedAt`, so the sync wrote them. Names and URLs are not reproduced here. |
| **C-04** Hardcoded JWT fallback key | **STILL PRESENT** (live condition UNVERIFIED) [CODE] | `middleware.ts:4-6` and `lib/admin/auth.ts:5-7` both use `process.env.ADMIN_SYNC_SECRET \|\| 'fallback-secret-change-me'`. `app/api/sync/route.ts:25` compares against `` `Bearer ${process.env.ADMIN_SYNC_SECRET}` ``, so with the variable unset, `Bearer undefined` is accepted. Whether production or preview deployments set the variable is UNVERIFIED. Forging was not attempted. |
| **H-01** `/test-404` in production | **STILL PRESENT** [CODE+LIVE] | `app/test-404/page.tsx:29-35`: the button POSTs five fake scores. **Live `GET /test-404` → 200** (prerendered). Live leaderboards (snake, pong) currently show **0** `TestUser*`/`Player1/2` entries, so the button has not been used in production, or those entries have dropped out of the top 10. |
| **H-02** Leaderboard unauthenticated | **STILL PRESENT** [CODE] | `app/api/leaderboard/route.ts:48-101`. No authentication and no rate limit. The only score checks are `typeof score === 'number' && score >= 0` (`:56`) and a cap at 9,999,999 (`:71`). Scores are never trimmed, because writes are unbounded (`:75-83`) while reads use `limit(10)`. |
| **H-03** Contact form false success / weak validation | **STILL PRESENT** [CODE] | `app/api/uplink/route.ts`: `await req.json()` at `:51` has no try/catch, so malformed JSON gives an unhandled 500. The only validation is a presence check on `source` and `packet` (`:53`), with no length or format checks. The `{data,error}` result of `resend.emails.send` (`:66-187`) is ignored, and `:189` always returns `{success:true}`. `replyTo: node` uses the raw, unvalidated value (`:69`). The rate limit is an in-memory `Map` (`:10`). **The hardcoded fallback recipient is still at `:68`** (`process.env.CONTACT_EMAIL ?? '[personal address]'`). |
| **H-06** Build depends on secrets | **STILL PRESENT** [CODE] | `utils/github.ts:3-5` throws at import time. `utils/firestore.ts:6` runs `JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)` at import time. |
| **M-07** Admin session UX and error leakage | **STILL PRESENT** [CODE] | The UI state is only in memory (`store/useSystemStore.ts:116-141`, `app/admin/page.tsx:56-57`), and there is no session-hydration endpoint. `error.message` is returned to clients at: `admin/login/route.ts:76`, `admin/projects/route.ts:28-31`, `admin/site-config/route.ts:35,78`, `admin/sync/route.ts:40`, `admin/profile/update/route.ts:54-56,77-80`, `admin/project/update/route.ts:59-62`, `site-config/route.ts:49-52` (public), and `leaderboard/route.ts:39,99` (public). |
| **M-10** No security headers | **PARTIALLY** [CODE+LIVE] | `next.config.ts:3-8` has no `headers()` and no `poweredByHeader:false`. **Live:** HSTS is present (`max-age=63072000; includeSubDomains; preload`, the Vercel default). **Missing:** CSP, X-Frame-Options / `frame-ancestors`, X-Content-Type-Options, Referrer-Policy, Permissions-Policy. `X-Powered-By` was **not observed** on any live response (/, /admin, /test-404, /api/*). Either Vercel strips it or the pages are served from the CDN, so that part of M-10 is not reproduced live. |
| **M-11** Over-broad Firestore rules | **STILL PRESENT** (deployment UNVERIFIED) [CODE] | `firestore.rules:9-34` gives public read on `projects`, `activities`, `profile`, `syncHistory` and `systemLogs`. `systemLogs` receives admin usernames (`admin/site-config/route.ts:70-73`, `project/update/route.ts:51-54`, `profile/update/route.ts:45-48`) and stack traces (`lib/safety/errorHandler.ts:20-23`). No client code uses the Firestore web SDK (grep found no `firebase/` imports), so these read rules serve no purpose. Whether this rules file is what is deployed is UNVERIFIED. |
| **M-13** Unsafe external opens / unvalidated URLs | **STILL PRESENT** [CODE] | `window.open(url,'_blank')` is called without `noopener` at `app/page.tsx:22` and `components/QuickCommands.tsx:19`. The URL comes from `siteConfig.uplink.commands[].url`, which `PATCH /api/admin/site-config` accepts without a schema (`admin/site-config/route.ts:65-68`). `repoUrl` and `websiteUrl` are `z.string()` with no URL or scheme check (`lib/safety/validation.ts:32-33`), and the admin update route writes them unvalidated (`project/update/route.ts:28,45-49`). They are rendered as `href` in `components/ProjectDetail.tsx:113-122`, which does correctly set `rel="noopener noreferrer"`. Live: all current `websiteUrl`/`repoUrl` values are `https:`. Exploiting this needs admin write access (stored-XSS-by-admin, defence in depth). |

---

## 1. Authentication and authorisation flow

### 1.1 Step by step

1. **Reaching the UI.** `/admin` is a public, prerendered client page (**live 200**). It renders `null` and redirects to `/` unless `systemStore.adminModuleActive` is true (`app/admin/page.tsx:28-32,72`). That flag is set only by typing the public terminal command `admin` (`lib/command/registry.ts:97-118`, `accessLevel: 'public'`). This is obscurity, not access control.
2. **Login request.** The client sends `POST /api/admin/login` with JSON `{username: username.trim(), password}` (`app/admin/page.tsx:49-53`).
3. **Middleware.** `middleware.ts:35-37` sets the matcher to `['/api/admin/:path*']`. `:15-17` explicitly lets `/api/admin/login` and `/api/admin/logout` through without a token.
4. **Rate limit.** An in-memory `Map` allows 10 attempts per IP per 15 minutes (`login/route.ts:7-24`). It counts every attempt, including successful ones. The IP comes from the first `x-forwarded-for` value, falling back to `x-real-ip` (`:27-30`). Because the state is per serverless instance and lost on cold start, the limit doesn't hold across instances. There is no account lockout.
5. **Credential store.** The Firestore Admin SDK reads `internal/config` and takes the `adminUser` and `adminPasswordHash` fields (`:45-55`). There is no env-var hash. The hash is bcrypt with cost 10 (`lib/admin/hash.ts:8`, `scripts/generate_admin_hash.js:4`). The server also `.trim()`s the password (`:42`). Non-string input throws, which surfaces as a 500 with `error.message` (`:41-42,76`).
6. **Verify.** Username equality is checked, then bcrypt always runs (`:63-64`). Running bcrypt even for an unknown username keeps the timing uniform. The failure response is a generic 401, but the attempted username is logged (`:67`).
7. **Cookie issuance** (`lib/admin/auth.ts:18-33`):
   - **JWT:** `alg: HS256`. Claims are `{ username, iat }`, `exp = iat + 2h`. There is no `iss`, `aud`, `jti` or `sub`. The key is `ADMIN_SYNC_SECRET`, or the hardcoded fallback (C-04).
   - **Cookie:** name `amber_admin_token`. Flags: `HttpOnly`; `Secure` **only when `NODE_ENV === 'production'`**; `SameSite=Strict`; `Path=/`; `Max-Age=7200`. No `Domain` is set, so the cookie is host-only.
8. **Authenticated requests.** For any `/api/admin/*` path other than login and logout:
   - Middleware checks that the cookie exists and calls `jwtVerify(token, SECRET)` (`middleware.ts:19-29`), with no `algorithms`, `issuer` or `audience` options. jose only accepts HS* algorithms for a `Uint8Array` key, so `alg:none` and algorithm confusion are not possible.
   - **Every route then calls `verifySession(req)` itself**, which also requires a `username` claim (`lib/admin/auth.ts:39-51`). This defence in depth matters, given the middleware-bypass advisories in C-01:

   | Route | Methods | Own check |
   |---|---|---|
   | `admin/projects` | GET | `route.ts:14` |
   | `admin/project/update` | PATCH | `route.ts:11` |
   | `admin/profile/update` | GET, PATCH | `route.ts:67`, `:13` |
   | `admin/site-config` | GET, PATCH | `route.ts:24`, `:46` |
   | `admin/sync` | GET, POST | `route.ts:10`, `:51` |
   | `admin/login` | POST | n/a (credentials) |
   | `admin/logout` | POST | **none** (see step 10) |

9. **How the UI knows it is logged in.** After a 200 from login, the client sets `adminAuthenticated` and `adminSessionValid` to true in the in-memory store (`app/admin/page.tsx:56-57`). The server is never asked again. A page refresh resets the store, so the UI shows the login screen while the HttpOnly cookie is still valid (M-07).
10. **Logout.** `POST /api/admin/logout` overwrites the cookie with an empty value and `expires: new Date(0)` (`logout/route.ts:5-11`). **There is no server-side revocation**: no `jti`, no denylist, no session store. A stolen token stays valid until its 2-hour `exp`. The only way to revoke all sessions is to rotate `ADMIN_SYNC_SECRET`, which also changes the sync bearer (SEC-07). The logout route needs no authentication, which is harmless. `deleteSession()` in `auth.ts:56-59` is never used.
11. **Session rotation.** None. A fixed 2-hour token, with no sliding refresh and no rotation on privilege change.
12. **MFA.** None.
13. **CSRF exposure.**
    - The cookie is `SameSite=Strict`. `*.vercel.app` is on the Public Suffix List, so other Vercel apps count as cross-site.
    - The state-changing admin routes use `PATCH`, which forces a CORS preflight. `POST /api/admin/sync` and `POST /api/admin/login` are the POST-only ones.
    - No route checks `Origin` or `Referer`, and none enforces `Content-Type: application/json`, because `req.json()` parses a `text/plain` body too.
    - **Residual risk is low.** Strict SameSite blocks cross-site cookie sending. Login CSRF, where an attacker logs the victim into the attacker's account, is theoretically possible but pointless with a single admin.
    - API responses carry no ACAO header. HTML pages return `Access-Control-Allow-Origin: *` (the Vercel static default; **live**), which is harmless for public HTML.

### 1.2 Sequence (mermaid-ready)

```mermaid
sequenceDiagram
  autonumber
  actor A as Admin browser
  participant T as Terminal (client)
  participant MW as middleware.ts
  participant L as /api/admin/login
  participant FS as Firestore (Admin SDK)
  participant R as /api/admin/* route
  participant LO as /api/admin/logout
  A->>T: types "admin"
  T->>T: systemStore.adminModuleActive = true
  T->>A: navigate /admin (login form)
  A->>MW: POST /api/admin/login {username,password}
  MW-->>L: passthrough (login exempt)
  L->>L: in-memory rate limit (10 / 15 min / IP / instance)
  L->>FS: get internal/config
  FS-->>L: adminUser, adminPasswordHash (bcrypt, cost 10)
  L->>L: username === adminUser && bcrypt.compare
  alt invalid
    L-->>A: 401 Invalid credentials
  else valid
    L->>L: SignJWT {username} HS256, iat, exp=2h (key=ADMIN_SYNC_SECRET or fallback)
    L-->>A: 200 + Set-Cookie amber_admin_token; HttpOnly; Secure(prod only); SameSite=Strict; Path=/; Max-Age=7200
    A->>A: systemStore.adminAuthenticated = true (memory only)
  end
  A->>MW: PATCH /api/admin/project/update (cookie)
  MW->>MW: cookie present? jwtVerify(token, SECRET)
  MW-->>R: next()
  R->>R: verifySession(req) (jwtVerify + username claim)
  R->>FS: update projects/{id} (whitelisted fields) + modifiedBy=username
  R-->>A: 200
  A->>LO: POST /api/admin/logout
  LO-->>A: Set-Cookie amber_admin_token=""; expires=1970
  Note over A,R: JWT not revoked server-side; a copied token stays valid until exp
```

---

## 2. Public API and data exposure inventory

| Route | Method | Auth | Inputs / validation | Returns | Error leakage |
|---|---|---|---|---|---|
| `/api/projects` | GET | none | none | **Every** `projects` doc spread in full, plus `repoId`. Live field names: `category, createdAt, customDesc, description, displayName, features, forks, id, isArchived, isFeatured, isHidden, isVisible, language, languages, lastModifiedAt, lastSyncedAt, lastUpdated, modifiedBy, name, priorityScore, repoId, repoUrl, showRepoLink, showWebsiteLink, sortOrder, stars, syncStatus, systemFlow, tags, techStack, topics, url, watchers, websiteUrl` | Generic 500 (`route.ts:18`), no leak. |
| `/api/site-config` | GET | none | none | 9 `siteConfig` docs in full (`route.ts:37-47`). Live top-level docs and fields: `identity{lastModifiedAt, modifiedBy, pageContent, profileRole, profileStatus, profileSystemId, profileTagline, systemName, systemStatus, systemTagline}`, `navigation{items}`, `systemStats{stats}`, `skills{backend, data, frontend, tools, lastModifiedAt, modifiedBy}`, `experience{entries, lastModifiedAt, modifiedBy}`, `education{entries, lastModifiedAt, modifiedBy}`, `achievements{items, lastModifiedAt, modifiedBy}`, `uplink{commands, errors, statusMsgs, lastModifiedAt, modifiedBy}`, `labModules{modules}` | `error.message` returned (`:49-52`). |
| `/api/leaderboard` | GET | none | `game` must be one of 4 values (`:13-17`) | `{game, scores:[{name, score, timestamp}]}`, top 10 | `error.message` (`:39`). |
| `/api/leaderboard` | POST | **none** | `game` in the list. If `game` is not a string, `toLowerCase` throws and gives a 500 with the message. `score` is any number `>= 0`, capped at 9,999,999. `name` is printable ASCII with `<>"'&` stripped, max 20 chars. **No rate limit.** | `{success, isHighScore}` | `error.message` (`:99`). |
| `/api/uplink` | POST | none | In-memory rate limit of 20 per hour per IP per instance. Only `source` and `packet` presence is checked. HTML escaping is applied to the email body (`:28-35,58-61`). | Always `{success:true}` | An unhandled throw on bad JSON gives the framework's 500. Resend errors are swallowed. |
| `/api/sync` | POST | Bearer `ADMIN_SYNC_SECRET` **or** the header `x-github-event: schedule` | none | `{success, syncId, itemsProcessed, activitiesCreated, duration}` | Generic 500 via `errorHandler.wrap` fallback, but the stack is written to the public-readable `systemLogs`. |
| `/api/sync` | GET | — | — | **405** (live) | — |

**Admin metadata exposure (new, live-verified).** `modifiedBy` appears on all 5 projects and on 6 of the 9 siteConfig docs. It holds **one distinct value of 12 characters**, which is the admin login username written by `project/update/route.ts:48`, `site-config/route.ts:66` and `profile/update/route.ts:40`. The value is not reproduced here. This publishes half of the admin credential pair (SEC-05).

**Hardcoded recipient.** `app/api/uplink/route.ts:68` reads `to: process.env.CONTACT_EMAIL ?? '[personal address]'`. A personal Gmail address is committed in source. Separately, the live `siteConfig.uplink.commands` exposes an email address. That one is intentional public contact data, but owner confirmation is needed (UNVERIFIED).

**Other minor disclosure.** `check-env.js:21-22` hardcodes an absolute Windows user-profile path that contains a personal name. It is LOW and not reproduced here.

### firestore.rules, collection by collection (`firestore.rules`)

| Collection | Read | Write | Line | Comment |
|---|---|---|---|---|
| `projects` | public | denied | 9-12 | Includes hidden or private-repo metadata (C-03). |
| `activities` | public | denied | 14-17 | Commit, PR and issue titles from every synced repo, including private ones. Not served by any API, but readable through the Firestore REST API if rules are deployed and the project ID is known (UNVERIFIED). |
| `profile` | public | denied | 19-22 | |
| `syncHistory` | public | denied | 26-29 | |
| `systemLogs` | public | denied | 31-34 | Admin usernames and error stacks. |
| `internal` | denied | denied | 39-42 | Admin credential hash. Correct. |
| `siteConfig`, `leaderboards/*/scores`, everything else | denied (catch-all) | denied | 45-48 | |

The Admin SDK bypasses these rules, so the server routes are the real exposure surface. The rules only matter for direct client or REST access.

---

## 3. Live checks (GET/HEAD only, unauthenticated)

| Request | Result |
|---|---|
| `GET /` | 200, `Server: Vercel`, `X-Vercel-Cache: HIT`, `X-Matched-Path: /`, `X-Nextjs-Prerender: 1`, `X-Vercel-Id: bom1::…`, `Access-Control-Allow-Origin: *`, `Age: 14412741` (about 167 days, so the current deployment is probably months old). HSTS `max-age=63072000; includeSubDomains; preload`. **Absent:** CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Powered-By. |
| `GET /api/projects` | 200 JSON, **5 projects**, **1 with `isHidden:true`** (0 with `isVisible:false`). Field names are listed in section 2. The hidden project's GitHub URL returns 404 anonymously. |
| `GET /api/site-config` | 200 JSON. Field names are listed in section 2. **`modifiedBy` and `lastModifiedAt` are present** (admin username exposed). |
| `GET /api/admin/projects` (no cookie) | **401** `{"error":"Unauthorized"}`. There is no `X-Matched-Path`, which is consistent with the middleware answering. |
| `GET /admin` | 200 (prerendered shell, no data). |
| `GET /test-404` | **200** (H-01 live). |
| `GET /robots.txt`, `GET /sitemap.xml` | 404 (not security; SEO). |
| `GET /api/sync` | 405, empty body. |
| `GET /api/leaderboard?game=snake` / `pong` | 0 and 1 scores. No test-suite names present. |

---

## 4. Secrets and the client bundle

- **`NEXT_PUBLIC_*` usage:** none (grep found no matches).
- **`'use client'` files reading `process.env` or importing `utils/firestore`, `utils/github`, `lib/admin`, `lib/sync` or `lib/safety/logger`:** none.
- `.next/` is absent, so the built bundle was not inspected, and `next build` was not run.

| Env var | Read at | Server-only? |
|---|---|---|
| `ADMIN_SYNC_SECRET` | `middleware.ts:5`, `lib/admin/auth.ts:6`, `app/api/sync/route.ts:25`, `app/api/admin/sync/route.ts:56` | Yes (middleware or edge, route handlers). Used as both the JWT HMAC key and the sync bearer. |
| `FIREBASE_SERVICE_ACCOUNT` | `utils/firestore.ts:6`, `scripts/seedFirestore.mjs:37` | Yes |
| `GITHUB_TOKEN` | `utils/github.ts:3,8` | Yes |
| `RESEND_API_KEY` | `app/api/uplink/route.ts:4` | Yes |
| `CONTACT_EMAIL` | `app/api/uplink/route.ts:68` | Yes (with a hardcoded fallback) |
| `NODE_ENV` | `lib/admin/auth.ts:28` | Build-time constant |

There are no `.env*` files in the repo. `.gitignore` covers `.env`, `.env.local` and `.env.*.local`, but **not `.env.production` or `.env.development`**. It is LOW, but worth adding `.env*` with a `!.env.example` exception.

---

## 5. GitHub sync

- **Triggers:**
  - `POST /api/sync` with `Authorization: Bearer <ADMIN_SYNC_SECRET>`. The comparison is a plain string `===` (`route.ts:25`), which is not constant-time.
  - **Or** the header `x-github-event: schedule` (`:24`), which anyone can send (C-02).
  - The admin UI calls `POST /api/admin/sync` (session-checked). That route forwards to `new URL('/api/sync', req.url)` with the bearer (`admin/sync/route.ts:62-70`). On Vercel the host is fixed, but on a self-hosted deployment `req.url` follows the `Host` header, so the secret could be sent to an attacker-chosen host by someone who already has a session. It is LOW; call the sync function directly instead.
  - `syncRes.json()` (`:72`) throws on a non-JSON response.
  - The repo has no cron config (no `vercel.json`, no `.github/workflows`). The external caller is UNVERIFIED.
- **Listing call:** `octokit.repos.listForAuthenticatedUser({sort:'pushed', direction:'desc', per_page:100})` (`lib/sync/fetch.ts:25-29`). GitHub's defaults are `visibility=all` and `affiliation=owner,collaborator,organization_member`. Then for up to 15 repos: `repos.listCommits(per_page 1)` and `activity.listRepoEvents(per_page 10)` (`:36-65`), plus `rateLimit.get` (`utils/github.ts:17`).
- **Scopes the code implies:** read-only metadata and contents. A fine-grained token with "Metadata: read" (plus "Contents: read" for commits) on the selected public repos is sufficient. With a classic token, `public_repo` or no scope is enough for public data. **Any `repo` scope or org access will cause private repos to be published.** The live evidence (a hidden project whose repo 404s anonymously, and 3 owners) suggests the current token sees private and/or non-owned repos (UNVERIFIED, so check the token).
- **Firestore writes:**
  - `projects/{repoId}`: GitHub fields (`id, name, description, url, stars, forks, language, lastUpdated, topics, priorityScore`), defaults for the manual fields on first sync (`isHidden:false`, …), `createdAt` and `lastSyncedAt` (`lib/sync/store.ts:17-75`).
  - `activities/{eventId}`: `{id, projectId, type, message (commit/PR/issue/release title), url, timestamp, createdAt}` (`lib/sync/transformActivity.ts:73-101`, `utils/firestore.ts:30-48`).
  - `syncHistory/{syncId}` (`app/api/sync/route.ts:67-76`).
  - `systemLogs/*` (`lib/safety/logger.ts:29`).
  - **Publicly readable per rules:** all four (`projects`, `activities`, `syncHistory`, `systemLogs`). Publicly served by the API: `projects`.

---

## 6. Dependency advisories

`npm audit --omit=dev --json` [RUN, 195 prod deps]: **28 vulnerable packages: 2 critical, 11 high, 13 moderate, 2 low.** The earlier audit counted 40 including dev dependencies.

| Severity | Package (direct?) | Fix |
|---|---|---|
| critical | **next** (direct), 33 advisories: 5 critical (unauthenticated RCE in Image Optimization with SVG or AVIF, RCE in `next/og`, RCE in `use cache` with typed arrays, RCE on Windows hosts), plus 13 high (middleware/proxy bypass GHSA-492v, -267c, -26hh, -6gpp, -36qx; SSRF in image optimisation, rewrites and WebSocket upgrades; several DoS) | `next@16.4.6` |
| critical | websocket-driver (transitive) | `npm audit fix` |
| high | **nodemailer** (direct, unused per M-01), 18 advisories | Remove it (fix is the major version 10.5.0) |
| high | node-forge (21), protobufjs (11), @grpc/grpc-js (4), @fastify/busboy (3), nanoid (3), fast-xml-builder (2), form-data, source-map-js; postcss and sharp (via next) | `npm audit fix` / next bump |
| moderate | firebase-admin (direct) → @google-cloud/firestore → google-gax → uuid chain; resend (direct) → svix → uuid; fflate; baseline-browser-mapping; @protobufjs/utf8; @google-cloud/storage; gaxios; teeny-request; retry-request | firebase-admin chain needs the major version `14.5.1`; resend via `npm audit fix` |
| low | @tootallnate/once, fast-xml-parser | `npm audit fix` |

**Applicability notes:**
- The app uses `next/image` only with a local `src="/profile/puru.jpeg"` (`app/page.tsx:57`, `components/IdentityPanel.tsx:17`), and `next.config.ts` has no `images` configuration.
- On Vercel, image optimisation runs on Vercel's infrastructure, so the image RCE and SSRF advisories may not be reachable in production. That is UNVERIFIED; upgrade regardless.
- The middleware-bypass advisories are mitigated because every admin route re-checks `verifySession`, but not eliminated.

`npm view next version` → **16.4.6**. `dist-tags`: `latest 16.4.6`, `canary 16.5.0-canary.49`, `preview 16.3.0-preview.10`, `backport 15.5.29`. **Latest stable 16.x = 16.4.6.**

---

## 7. Findings

| ID | Sev | Title |
|---|---|---|
| SEC-01 | Critical | Next.js 16.2.4 with RCE and middleware-bypass advisories (C-01) |
| SEC-02 | Critical | Unauthenticated sync trigger via spoofable header (C-02) |
| SEC-03 | Critical (conditional, likely live) | Private / non-owned repo data published; hidden projects publicly served (C-03) |
| SEC-04 | High (conditional) | Hardcoded JWT fallback key, and `Bearer undefined` accepted (C-04) |
| SEC-05 | Medium | Admin username publicly disclosed via `modifiedBy` (new) |
| SEC-06 | Medium | Login brute-force protection is per-instance memory only; no lockout, no MFA (new) |
| SEC-07 | Medium | One secret for JWT signing and the sync bearer; non-constant-time compare (new) |
| SEC-08 | Medium | Over-broad Firestore read rules; `systemLogs` leaks usernames and stacks (M-11) |
| SEC-09 | Medium | Missing security headers: CSP, XFO/frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy (M-10, partial) |
| SEC-10 | Medium | Leaderboard write is unauthenticated, not rate-limited, unbounded (H-02) |
| SEC-11 | Medium | Contact form: false success, weak validation, raw `replyTo`, hardcoded personal recipient (H-03) |
| SEC-12 | Low | No server-side session revocation on logout; no rotation (new) |
| SEC-13 | Low | `error.message` returned to clients (M-07) |
| SEC-14 | Low | `/test-404` debug page live and able to write test scores (H-01) |
| SEC-15 | Low | Unvalidated admin URLs and `window.open` without `noopener` (M-13) |
| SEC-16 | Low | Cookie `Secure` depends on `NODE_ENV` |
| SEC-17 | Low | Build and import-time hard dependency on secrets (H-06) |
| SEC-18 | Low | Sync proxy forwards the bearer to a `req.url`-derived host; personal path in `check-env.js`; incomplete `.env` ignore |

### SEC-01 · Critical · Vulnerable Next.js
- **File:** `package.json:24,37`
- **Evidence:** `npm audit`, 33 advisories, fixed in 16.4.6 (= npm `latest`).
- **Impact:** possible unauthenticated RCE, SSRF and DoS. Middleware bypass is reduced by the per-route `verifySession`.
- **Fix:** bump `next` and `eslint-config-next` to `16.4.6` and run `npm audit fix`. Rename `middleware.ts` to `proxy.ts` (M-16).
- **Validate:** `npm audit --omit=dev` shows no `next` entry, and the build passes.

### SEC-02 · Critical · Spoofable cron header
- **File:** `app/api/sync/route.ts:24,27`
- **Evidence:** the `isCron` header check is accepted on its own.
- **Impact:** anyone can trigger a full sync: GitHub quota use, Firestore write cost, function time, log flooding, and republishing of private data (SEC-03).
- **Fix:** delete the header path. Require `Authorization: Bearer ${CRON_SECRET}` (a dedicated secret, or Vercel Cron's `CRON_SECRET`). Compare with `crypto.timingSafeEqual` on equal-length buffers. Return 401 if the env var is unset.
- **Validate:** a local unit or integration test where `POST` with only `x-github-event: schedule` returns 401. Do not test this against production.

### SEC-03 · Critical (likely live) · Private/third-party repo exposure
- **Files:** `lib/sync/fetch.ts:25-29`, `lib/sync/store.ts:33`, `app/api/projects/route.ts:11-16`, `firestore.rules:9-17`
- **Evidence:** live `/api/projects` shows 1 hidden project whose repo 404s anonymously, and URLs from 3 distinct owners.
- **Impact:** private repo names, descriptions and URLs (and possibly commit, PR and issue titles in `activities`) are public.
- **Fix:**
  - List with `{visibility:'public', affiliation:'owner'}`, or `repos.listForUser({username})`.
  - Filter on the server, e.g. `where('isHidden','==',false)`, plus `isVisible`.
  - Return an explicit public field allowlist (drop `modifiedBy`, `lastModifiedAt`, `syncStatus`, `isHidden` …).
  - Default new projects to `isHidden:true`.
  - Delete existing docs and activities for non-public repos.
  - Downscope `GITHUB_TOKEN` to a fine-grained, public-repos-only token.
- **Validate:** live `GET /api/projects` contains no `isHidden` true entries, and every `url` returns 200 anonymously. Check the token's scopes in GitHub settings.

### SEC-04 · High (conditional) · Fallback signing key
- **Files:** `middleware.ts:4-6`, `lib/admin/auth.ts:5-7`, `app/api/sync/route.ts:25`
- **Impact:** if any deployment (production, preview or local) lacks `ADMIN_SYNC_SECRET`, anyone can forge an admin JWT and call `/api/sync` with `Bearer undefined`.
- **Fix:** one `getSecret()` helper that throws if the secret is missing or shorter than 32 bytes, with no fallback. A separate `SESSION_SECRET` (see SEC-07).
- **Validate:** a unit test where the env var is unset and module use throws; a forged token using the fallback string gets 401. Confirm the env var is set for every Vercel environment (UNVERIFIED).

### SEC-05 · Medium · Admin username disclosed
- **Files:** `app/api/admin/project/update/route.ts:48`, `app/api/admin/site-config/route.ts:66`, `app/api/admin/profile/update/route.ts:40`, served by `app/api/projects/route.ts:11-14` and `app/api/site-config/route.ts:37-47`
- **Evidence (live):** a single 12-character `modifiedBy` value on all projects and 6 siteConfig docs.
- **Impact:** an attacker knows the username, so only the password needs guessing, and the rate limiting is weak (SEC-06). It also goes to the public `systemLogs`.
- **Fix:** strip `modifiedBy` and `lastModifiedAt` in the public routes using an allowlist DTO. Store a non-secret admin ID instead of the login name, and consider a username that differs from the public handle.
- **Validate:** live `/api/projects` and `/api/site-config` contain no `modifiedBy`.

### SEC-06 · Medium · Weak brute-force defence
- **File:** `app/api/admin/login/route.ts:7-24`
- **Evidence:** the `Map` lives per serverless instance and is lost on cold start. bcrypt cost is 10 (`lib/admin/hash.ts:8`). No lockout and no MFA.
- **Impact:** online password guessing, made easier by SEC-05.
- **Fix:**
  - A shared limiter (Upstash, Vercel KV or a Firestore counter) keyed by IP and by username, with exponential backoff and a global cap.
  - bcrypt cost of at least 12.
  - Optional TOTP as a second factor.
  - Wrap body parsing in try/catch and return 400.
- **Validate:** a local test where the 11th attempt from any instance gets 429. A load test against a preview deployment, not production.

### SEC-07 · Medium · Secret reuse and timing-unsafe compare
- **Files:** `lib/admin/auth.ts:6`, `middleware.ts:5`, `app/api/sync/route.ts:25`, `app/api/admin/sync/route.ts:56,67`
- **Impact:** if the bearer leaks (in logs or the cron config), so does the JWT signing key, and every admin session can be forged. Rotating one secret breaks the other.
- **Fix:** separate `SESSION_SECRET` and `CRON_SECRET`, compared with `timingSafeEqual`.
- **Validate:** code review; a unit test where a token signed with `CRON_SECRET` is rejected.

### SEC-08 · Medium · Firestore rules
- **Files:** `firestore.rules:9-34`, `lib/safety/errorHandler.ts:20-23`, the admin routes' `safetyLogger.action(... admin: session.username)`
- **Impact:** if the rules are deployed, private activity titles, admin usernames and stack traces can be read through the REST API.
- **Fix:** `allow read, write: if false` for all collections, since no client SDK is used. Deploy with `firebase deploy --only firestore:rules`.
- **Validate:** Firestore Rules Playground or emulator tests where an unauthenticated read of `systemLogs` is denied. Confirm the deployed rules in the console (UNVERIFIED).

### SEC-09 · Medium · Security headers
- **File:** `next.config.ts:3-8`
- **Evidence (live):** only HSTS is present.
- **Impact:** no clickjacking protection for `/admin`, no XSS mitigation layer, and MIME sniffing is possible.
- **Fix:** add `headers()` with:
  - CSP (`default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'`, with nonces for Next scripts);
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Permissions-Policy` (camera, mic and geo off);
  - `X-Frame-Options: DENY`;
  - `poweredByHeader:false`.
- **Validate:** `curl -sI` on `/` and `/admin` shows the headers; securityheaders.com or Mozilla Observatory.

### SEC-10 · Medium · Leaderboard abuse
- **File:** `app/api/leaderboard/route.ts:48-101`
- **Impact:** score spoofing, unbounded collection growth (cost), and offensive names up to 20 characters.
- **Fix:** a shared rate limit, a per-game plausible maximum, `Number.isInteger`, trimming to the top N on write, and a type check on `game`. Optionally a signed per-run token.
- **Validate:** a local test where a burst of more than N POSTs gets 429 and the collection size stays at most N.

### SEC-11 · Medium · Contact form
- **File:** `app/api/uplink/route.ts:51,53,66,68,69,189`
- **Impact:** silent message loss, the personal address committed in source, and abuse of the email channel (bounded by Resend's test sender, `onboarding@resend.dev`).
- **Fix:**
  - A zod schema (email format for `node`, max lengths, enum for `type`) and try/catch around JSON parsing.
  - Check `const {error} = await resend.emails.send(...)` and return 502 on error.
  - Require `CONTACT_EMAIL` with no fallback.
  - A shared rate limit or honeypot, and `replyTo` set only when the email is valid.
- **Validate:** local tests for bad JSON (400), an invalid email (400) and a forced Resend error (non-200).

### SEC-12 · Low · No revocation or rotation
- **Files:** `app/api/admin/logout/route.ts:5-11`, `lib/admin/auth.ts:19-23`
- **Fix:** add a `jti` and a `sessionVersion` stored in `internal/config`. Check it in `verifySession` and bump it on logout or password change. Consider a 30–60 minute idle expiry with refresh.
- **Validate:** a test where a token captured before logout gets 401 afterwards.

### SEC-13 · Low · Error leakage
- **Files:** listed under M-07 above.
- **Fix:** return generic messages and log details server-side only, not to public `systemLogs`.
- **Validate:** grep for `message: error.message` returns no results.

### SEC-14 · Low · Debug page in production
- **File:** `app/test-404/page.tsx:29-35`
- **Evidence (live):** 200.
- **Fix:** delete it, or call `notFound()` when `NODE_ENV === 'production'`.
- **Validate:** live `GET /test-404` returns 404.

### SEC-15 · Low · URL handling
- **Files:** `app/page.tsx:22`, `components/QuickCommands.tsx:19`, `lib/safety/validation.ts:32-33,67,74`, `app/api/admin/site-config/route.ts:65-68`
- **Impact:** an admin-entered `javascript:` URL, or a compromised admin, gives stored script execution and reverse tabnabbing.
- **Fix:** `z.string().url().refine(u => /^(https:|mailto:)/.test(u))`, or a relative path. Use `window.open(url,'_blank','noopener,noreferrer')` or anchors.
- **Validate:** a unit test where a `javascript:` URL is rejected with 400.

### SEC-16 · Low · Cookie `Secure` conditional
- **File:** `lib/admin/auth.ts:28`
- **Fix:** always `secure: true` (localhost is treated as secure by modern browsers), or use the `__Host-` prefix.
- **Validate:** inspect `Set-Cookie` on a local login.

### SEC-17 · Low · Import-time secret dependency
- **Files:** `utils/github.ts:3-5`, `utils/firestore.ts:6`
- **Impact:** CI and security tooling cannot build without production secrets, which encourages copying those secrets around.
- **Fix:** lazy getters.
- **Validate:** `npm run build` with no env succeeds.

### SEC-18 · Low · Hardening
- **Sync proxy:** `app/api/admin/sync/route.ts:62-72` forwards the bearer to a URL derived from `req.url`. Import and call the sync function directly instead, and handle non-JSON responses.
- **Personal path:** `check-env.js:21-22` contains a personal absolute path. Delete the file.
- **`.gitignore`:** it misses `.env.production` and `.env.development`. Use `.env*` with `!.env.example`.
- **Validate:** code review.

---

## 8. Not verified (needs owner access)
- Whether `ADMIN_SYNC_SECRET` is set in every Vercel environment, including Preview.
- The `GITHUB_TOKEN` type and scopes, and whether the hidden project's repo is private or was deleted.
- The deployed Firestore rules, and whether the project ID is discoverable.
- The external cron caller, and whether it relies on the `x-github-event` header.
- Whether image-optimisation advisories are reachable on Vercel's managed optimiser.
- The client bundle contents (no `.next` build present; not built).
