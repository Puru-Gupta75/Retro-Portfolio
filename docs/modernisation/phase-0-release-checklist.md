# Phase 0 — Production Release Checklist (owner actions)

The Phase 0 code is on branch `modernise/phase-0-security`. It **changes required environment variables**, so deploying it before step 1 would turn off admin login and the scheduled sync. The public pages keep working either way. Follow the steps in order.

## 1. Before merging: Vercel environment variables

Project → Settings → Environment Variables. Use the **Sensitive** type. Set **different values for Production and Preview**.

| Variable | Value | Notes |
|---|---|---|
| `SESSION_SECRET` | ≥ 32 random characters | `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `CRON_SECRET` | ≥ 32 random characters, **different** from `SESSION_SECRET` | Vercel Cron sends it automatically as `Authorization: Bearer …` |
| `ADMIN_SYNC_SECRET` | **delete it** after the deploy | No longer read by the code. It has signed sessions *and* authorised syncs, so treat it as exposed |
| `CONTACT_EMAIL` | your recipient address | Already optional; becomes required in Phase 3 |

## 2. Before merging: GitHub token

Replace `GITHUB_TOKEN` with a **fine-grained** personal access token:
- repository access: *Public repositories (read-only)*;
- an expiry date;
- revoke the old token afterwards.

The code also now asks GitHub only for your own public repositories (`visibility: public`, `affiliation: owner`), as a second guard.

## 3. Scheduler

The repository has no scheduler config, so whatever calls the sync lives elsewhere (decision D-6). After this release it must send `Authorization: Bearer <CRON_SECRET>`. The old `x-github-event: schedule` header is now rejected with 401.
- **Recommended:** a daily Vercel Cron (`vercel.json` → `crons`, path `/api/sync`; GET is supported). It is added once D-6 is answered.
- If an external GitHub Actions workflow is used, add the secret to that workflow and send the header. Better still, move to OIDC later.

## 4. Merge and deploy

Merge the branch (decision D-12), and let Vercel build. Then check, from any terminal:

```bash
B=https://portfolio-puru-gupta.vercel.app
curl -s -o /dev/null -w "%{http_code}\n" $B/test-404                                   # 404
curl -s -o /dev/null -w "%{http_code}\n" -X POST -H 'x-github-event: schedule' $B/api/sync   # 401
curl -s $B/api/projects     | grep -c -E 'modifiedBy|isHidden|priorityScore'          # 0
curl -s $B/api/site-config  | grep -c -E 'modifiedBy|lastModifiedAt'                 # 0
```

Then log in to `/admin` once, to confirm that sessions work with the new secret.

## 5. Firestore clean-up

After deploying, the hidden project disappears from the public API at once (the server filters `isHidden`). **Non-owned or no-longer-public repositories disappear only after the first sync on the new code.** That sync marks every project outside your own public repos `syncScope: out`, and the public API skips those. Trigger one sync from the admin panel right after deploying. The documents themselves still exist, along with their `activities` (commit, PR and issue titles). To remove them, use the Firebase console:
1. **`projects`:** delete the documents for repositories that are private or not yours. They are the ones whose GitHub URL 404s when signed out, or that belong to another account. Keep the ones you'll publish.
2. **`activities`:** delete the documents whose `projectId` matches the deleted projects.
3. **`systemLogs`:** optionally clear it (it contains the admin login name and error stacks).

## 6. Firestore rules

```bash
firebase deploy --only firestore:rules
```

The new `firestore.rules` denies all direct client access. The site is unaffected, because the server uses the Admin SDK.

## 6b. Later phases (same release)

- `CONTACT_EMAIL` (Production and Preview) enables the contact form. `RESEND_API_KEY` sends mail; until a sending domain is verified in Resend, the test sender `onboarding@resend.dev` only delivers to the Resend account's own address (decision D-7).
- Firestore → TTL policies: add a TTL on `rateLimits.expiresAt` (rate-limit counters), so old counters are deleted automatically.
- Optional `SITE_URL` when a custom domain is added (canonical URLs, sitemap, Open Graph).
- **Admin (Phase 5):**
  - Firestore TTL policies on `adminSessions.ttlAt` and `auditLog.ttlAt` (clean-up only; expiry is enforced in code).
  - The session cookie changes to `__Host-amber_admin`, so you sign in again after deploying.
  - Optionally re-hash the password at cost 12: `node scripts/generate_admin_hash.js '<password>'`, then update `internal/config.adminPasswordHash`.
  - Turn on two-factor sign-in under Admin → Security once signed in.
  - Optional Vercel WAF rule: rate-limit `POST /api/admin/login` (Hobby allows one rate-limit rule).
  - For a separate admin deployment (plan §11.3 B): a second Vercel project from the same repo with `APP_SURFACE=admin` (plus Vercel Authentication on all its deployments), and `APP_SURFACE=public` on the main project.

## 7. Optional, recommended

- Change the admin **login name**: it was public through `modifiedBy`. Update `internal/config.adminUser`.
- Change the admin **password**, and regenerate the hash with a cost of at least 12 (Phase 5 raises the default).
- Search the web for the hidden project's name, to see whether it was indexed while it was exposed.

## Rollback

Revert the merge commit and redeploy. Then restore `ADMIN_SYNC_SECRET` in Vercel; the old code requires it. Don't restore the old GitHub token.
