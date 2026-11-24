# Agent Instructions — Retro Portfolio

Personal developer portfolio styled as an amber CRT terminal OS ("AMBER_OS"). Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4 (CSS-first in `app/globals.css`), Firestore through the Firebase Admin SDK (server-only), GitHub sync via Octokit, contact email via Resend, Vercel hosting.

**Read before changing anything:**
- [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md): architecture, routes, data model, journeys.
- [docs/TECHNICAL_AUDIT.md](docs/TECHNICAL_AUDIT.md): known bugs and risks, with IDs (C-xx, H-xx, M-xx).
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): **AMBER_OS 2.0** tokens, voice rule, components, effects and honesty rules (top section is current).
- [docs/DESIGN_DECISION_LOG.md](docs/DESIGN_DECISION_LOG.md) and [docs/RESEARCH_AND_EVIDENCE_REGISTER.md](docs/RESEARCH_AND_EVIDENCE_REGISTER.md): why things are the way they are, with sources.
- [docs/FUNCTIONAL_SPECIFICATION.md](docs/FUNCTIONAL_SPECIFICATION.md): every control, its states and its tests.
- [docs/ACCESSIBILITY_AUDIT.md](docs/ACCESSIBILITY_AUDIT.md), [docs/PERFORMANCE_REPORT.md](docs/PERFORMANCE_REPORT.md), [docs/QA_REPORT.md](docs/QA_REPORT.md): latest verification.
- [docs/UPGRADE_ROADMAP.md](docs/UPGRADE_ROADMAP.md): the agreed order of work.
- [docs/PROJECT_CHANGELOG.md](docs/PROJECT_CHANGELOG.md): add an entry for every significant change.

## Commands

```bash
npm ci
npm run dev          # localhost:3000, needs .env.local
npx tsc --noEmit     # must stay at 0 errors
npm test             # node --test unit tests
npm run lint:ratchet # must not exceed the ceiling in scripts/lint-ratchet.mjs
npm run build        # works with no env vars (pages render from fixtures or empty)
```

Env (`.env.local`, never committed): `FIREBASE_SERVICE_ACCOUNT`, `GITHUB_TOKEN`, `SESSION_SECRET`, `CRON_SECRET` (each ≥ 32 chars, no fallback), `RESEND_API_KEY`, optional `CONTACT_EMAIL`. To build locally without real secrets, export throwaway dummy values (a generated RSA key in the service-account JSON); pages then render as empty shells.

## Critical files

| File | Role |
|---|---|
| `app/layout.tsx` | Root providers: ErrorBoundary → SystemProvider → AppShell (no client sync context since Phase 6) |
| `components/AppShell.tsx` | Boot screen, NORMAL vs ANOMALY rendering, mobile vs CRT wrapper, uptime ticker |
| `store/useSystemStore.ts` | Global pub/sub store (systemMode, admin flags, logs) |
| `lib/server/content.ts`, `lib/content/model.ts` | Server-side content loading and the page model (public pages are server-rendered) |
| `components/site/ui.tsx` | Shared AMBER_OS 2.0 building blocks (PageHeader, Section, buttons, cards, status) |
| `lib/command/registry.ts` | Terminal commands (shared by the Lab and 404 terminals; the Lab command reference is generated from it) |
| `lib/safety/manualFields.ts`, `writeGuard.ts` | Field ownership: sync vs admin. Keep both sides in sync |
| `app/api/sync/route.ts`, `lib/sync/*` | GitHub → Firestore pipeline |
| `proxy.ts`, `lib/admin/auth.ts`, `lib/admin/sessionKey.ts` | Admin JWT checks (proxy is optimistic; routes re-check) |
| `app/globals.css` | Tokens, CRT layers, animation shim |
| `scripts/seedFirestore.mjs` | **Overwrites all siteConfig docs** and holds placeholder content. Never run it against production without the owner's explicit approval |

## Rules for safe changes

1. **Preserve the identity (AMBER_OS 2.0).** Amber terminal, CRT feel, `> Title` headings, command language. Voice rule: the system speaks in JetBrains Mono (labels, IDs, controls), the person in Space Grotesk (names, headings, reading text). Use the solid text tokens (`text-primary`, `text-body`, `text-meta`), never `text-primary/NN` or `opacity-*` for text in new code. Red is only for anomaly or error, and never flashes. Don't add UI frameworks, icon libraries or new state libraries.
1a. **Honest interface.** Every status is a real state; every reading names its source (see Lab diagnostics); dates say what they are ("last repository update"); missing content is shown as missing, never filled in. Decoration is `aria-hidden` and must not look like a measurement.
2. **Never invent personal content.** No fabricated roles, employers, dates, metrics, achievements or project results. Content changes require the owner's facts. Mark unknowns as TODO for the owner.
3. **Firestore stays server-only.** No client SDK. New data access goes through route handlers or server components. Any new writable field must go into `manualFields.ts` and the writeGuard whitelist.
4. **Security changes fail closed.** No fallback secrets. Validate request bodies with zod. Return generic errors to clients.
5. **Accessibility is required, not optional.** Use native buttons and links, visible `focus-visible`, labelled inputs, `prefers-reduced-motion`, text ≥ 12 px at ≥ 4.5:1 contrast. Overlays use a portal plus Esc and a focus trap.
6. **Tailwind v4:** theme tokens live in `@theme` in `globals.css`. The font token namespace is `--font-*`, not `--font-family-*`. Don't add values to `tailwind.config.js`; it's an intentional stub.
7. **Check every change:** tsc clean, lint not worse, build passes, a manual pass at 390 / 820 / 1440 px with keyboard only. Then update the changelog and any doc whose facts changed.
8. **Don't touch production data** (Firestore writes, leaderboard, sync, seed, email sends) or deploy without the owner's explicit go-ahead.
9. **Git:** branch off `main`. Commits use the owner's normal identity, with no tool or assistant attribution lines in messages, files or PRs. Never bypass hooks.

## Known issues to keep in mind (details in the audit)

- The original audit's critical items (C-01 to C-04) were fixed in Phase 0 on the modernisation branch; see PROJECT_CHANGELOG.md. Deployment of those fixes is still pending owner approval.
- Public API responses must go through `lib/server/publicDto.ts` (allow-list). Run `npm test` after touching auth, sync or public routes.
- Checks before finishing any change: `npx tsc --noEmit`, `npm test`, `npm run lint:ratchet` (must not exceed the ceiling; lower it when you fix problems), `npm run build` (works with no env vars).
- Server clients are lazy: use `getDb()` / `getOctokit()`, never module-level clients.
- E2E and accessibility: `CONTENT_FIXTURE_DIR=e2e/fixtures CONTACT_EMAIL=inbox@example.com npm run build` (pages are prerendered, so the build must see the same values the test server uses), then `PW_CHANNEL=msedge npx playwright test` (it starts `next start` with the synthetic `e2e/fixtures`). Point `CONTENT_FIXTURE_DIR` at a local copy of real public content for visual checks; never commit real content as fixtures.
- Admin: server-side sessions (`lib/server/session.ts`, `lib/server/adminStore.ts`); every admin route starts with `requireAdmin(req)` (session + CSRF); never trust `proxy.ts` alone. Admin e2e runs against the Firestore emulator (`npm run test:e2e:admin`, needs Java); run the public suite on a fresh build afterwards (shared ISR cache).
- Navigation is code-defined in `lib/navigation.ts`. Display settings live in `lib/settings.ts` (pre-paint script). Respect `prefers-reduced-motion` and `[data-motion=reduced]`; only animate transform/opacity.
- Brand fonts are not applied (H-07).
- Memory and Snake game bugs (H-08).
- No reduced-motion support; modal and contrast problems (H-09).
- `main` keeps a transform that traps fixed overlays (H-10).
- Site content is seed placeholder until the owner confirms otherwise (H-04).
- Unused dependencies and dead components are listed in M-01 and M-02. Check them before reusing anything.
