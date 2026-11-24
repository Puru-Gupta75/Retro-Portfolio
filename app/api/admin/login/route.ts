import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { comparePasswords, hashPassword } from '@/lib/admin/hash';
import { createSession } from '@/lib/admin/auth';
import { checkSameOriginJson } from '@/lib/server/csrf';
import { checkRateLimit, clientIp, getRateLimitStore, hashKey, networkBucket, resetRateLimit } from '@/lib/server/rateLimit';
import { consumeTotpStep, loadAdminConfig, updateAdminConfig, writeAudit } from '@/lib/server/adminStore';
import { verifyTotp, base32Decode } from '@/lib/server/totp';
import { openTotpSecret } from '@/lib/server/totpKey';

export const dynamic = 'force-dynamic';

const WINDOW_MS = 15 * 60 * 1000;
/** Every attempt from one IP. */
const PER_IP_LIMIT = 10;
/** Failed attempts for the account from one network (/24 IPv4, /64 IPv6). */
const PER_ACCOUNT_NETWORK_LIMIT = 5;
/** Failed attempts for the account from everywhere. Above this, only password + valid authenticator code works. */
const PER_ACCOUNT_GLOBAL_LIMIT = 50;
const TARGET_BCRYPT_COST = 12;

// bcrypt hashes of random values nobody knows, compared when the account is
// unknown so response time doesn't reveal whether a username exists. The cost
// matches the stored hash's cost.
const DUMMY_HASHES: Record<number, string> = {
  10: '$2b$10$uxiQp.P4PmnTMk8OWkHOaOQyRRhTxtfckab/8uvz8fCwbPJ2Ou5N2',
  12: '$2b$12$5Ldl8wealYSyPbBfZ4wjhOOGG9v6CHyoT2R7DCBxvlJrbRqSoBm/C',
};
const bcryptCost = (hash: string) => Number(hash.split('$')[2]) || TARGET_BCRYPT_COST;
const dummyFor = (hash?: string) => DUMMY_HASHES[hash ? bcryptCost(hash) : TARGET_BCRYPT_COST] ?? DUMMY_HASHES[TARGET_BCRYPT_COST];

const LoginSchema = z.object({
  username: z.string().max(200),
  password: z.string().max(500),
  code: z.string().max(12).optional(),
});

const generic = () => NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });

/**
 * POST /api/admin/login
 *
 * - Same-origin JSON only.
 * - Limits (shared across instances; each attempt reserves a slot atomically
 *   before any check, so concurrent guesses can't slip past):
 *   per IP 10 / 15 min; per account + network 5 failed / 15 min; per account
 *   from everywhere 50 failed / 15 min. A successful sign-in clears the
 *   account counters. An attacker spread over many networks can trip the
 *   account-wide limit, but then a correct password plus a valid authenticator
 *   code still signs the owner in (no lockout of the owner).
 * - bcrypt always runs, at the stored hash's cost; generic errors.
 * - Hashes below cost 12 are upgraded on the next successful sign-in.
 * - Optional TOTP with replay protection; a new session id on success; audited.
 */
export async function POST(req: NextRequest) {
  const csrf = checkSameOriginJson(req.method, req.headers, req.url);
  if (!csrf.ok) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  let body: z.infer<typeof LoginSchema>;
  try {
    body = LoginSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const ip = clientIp(req.headers);
  const username = body.username.trim();
  const account = username.toLowerCase();

  const store = getRateLimitStore();
  const networkKey = hashKey(['login-account-net', account, networkBucket(ip)]);
  const globalKey = hashKey(['login-account', account]);
  const [byIp, byNetwork, byAccount] = await Promise.all([
    checkRateLimit(store, hashKey(['login-ip', ip]), PER_IP_LIMIT, WINDOW_MS),
    checkRateLimit(store, networkKey, PER_ACCOUNT_NETWORK_LIMIT, WINDOW_MS),
    checkRateLimit(store, globalKey, PER_ACCOUNT_GLOBAL_LIMIT, WINDOW_MS),
  ]);
  if (!byIp.allowed || !byNetwork.allowed) {
    // One audit entry per limit window, not one per refused request.
    if (byIp.count === PER_IP_LIMIT + 1 || byNetwork.count === PER_ACCOUNT_NETWORK_LIMIT + 1) {
      await writeAudit({ action: 'login', result: 'failure', detail: 'rate-limited' }, ip);
    }
    const retry = Math.max(byIp.retryAfterSeconds, byNetwork.retryAfterSeconds);
    return NextResponse.json({ error: 'Too many sign-in attempts. Try again later.' }, { status: 429, headers: { 'Retry-After': String(retry) } });
  }
  const accountUnderAttack = !byAccount.allowed;
  if (accountUnderAttack && byAccount.count === PER_ACCOUNT_GLOBAL_LIMIT + 1) {
    await writeAudit({ action: 'login', result: 'failure', detail: 'account-wide limit reached' }, ip);
  }

  try {
    const config = await loadAdminConfig();
    if (!config) {
      console.error('[admin/login] internal/config missing or incomplete');
      await comparePasswords(body.password, dummyFor());
      return NextResponse.json({ error: 'Sign-in is not configured.' }, { status: 503 });
    }

    const userMatches = username === config.adminUser;
    // The password is compared exactly as typed (no trimming).
    const passMatches = await comparePasswords(body.password, userMatches ? config.adminPasswordHash : dummyFor(config.adminPasswordHash));
    if (!userMatches || !passMatches) {
      await writeAudit({ action: 'login', result: 'failure', detail: 'credentials' }, ip);
      return accountUnderAttack
        ? NextResponse.json({ error: 'Too many sign-in attempts. Try again later.' }, { status: 429 })
        : generic();
    }

    // Inconsistent two-factor state fails closed (never silently skips the factor).
    if (config.totpEnabled && !config.totpSecretSealed) {
      console.error('[admin/login] totpEnabled without a secret; refusing sign-in');
      return NextResponse.json({ error: 'Two-factor sign-in is misconfigured. See the recovery steps in the docs.' }, { status: 503 });
    }

    let mfa = false;
    if (config.totpEnabled && config.totpSecretSealed) {
      if (!body.code) {
        return NextResponse.json({ error: 'Enter the code from your authenticator app.', mfaRequired: true }, { status: 401 });
      }
      const sealed = openTotpSecret(config.totpSecretSealed);
      if (!sealed.ok) {
        return NextResponse.json({ error: 'Two-factor sign-in is misconfigured. See the recovery steps in the docs.' }, { status: 503 });
      }
      const step = verifyTotp(base32Decode(sealed.secret), body.code, { lastUsedStep: config.totpLastStep });
      if (step === null || !(await consumeTotpStep(step))) {
        await writeAudit({ action: 'login', result: 'failure', detail: 'second-factor' }, ip);
        return NextResponse.json({ error: 'Invalid code.', mfaRequired: true }, { status: 401 });
      }
      mfa = true;
    } else if (accountUnderAttack) {
      // Account-wide limit reached and no second factor to prove it's the owner.
      return NextResponse.json({ error: 'Too many sign-in attempts. Try again later.' }, { status: 429 });
    }

    await Promise.all([
      resetRateLimit(store, networkKey, WINDOW_MS).catch(() => undefined),
      resetRateLimit(store, globalKey, WINDOW_MS).catch(() => undefined),
    ]);
    // Upgrade older, cheaper hashes to the current cost (transparent to the owner).
    if (bcryptCost(config.adminPasswordHash) < TARGET_BCRYPT_COST) {
      await updateAdminConfig({ adminPasswordHash: await hashPassword(body.password) }).catch((e) => console.error('[admin/login] rehash failed', e));
    }
    await createSession({ mfa });
    await writeAudit({ action: 'login', result: 'success', detail: mfa ? 'with second factor' : 'password only' }, ip);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[admin/login]', error);
    return NextResponse.json({ error: 'Sign-in failed.' }, { status: 500 });
  }
}
