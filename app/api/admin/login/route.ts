import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { comparePasswords } from '@/lib/admin/hash';
import { createSession } from '@/lib/admin/auth';
import { checkSameOriginJson } from '@/lib/server/csrf';
import { checkRateLimit, clientIp, getRateLimitStore, hashKey, peekRateLimit } from '@/lib/server/rateLimit';
import { consumeTotpStep, loadAdminConfig, writeAudit } from '@/lib/server/adminStore';
import { decryptSecret, verifyTotp, base32Decode } from '@/lib/server/totp';
import { requireSecret } from '@/lib/server/secrets';

export const dynamic = 'force-dynamic';

const WINDOW_MS = 15 * 60 * 1000;
const PER_IP_LIMIT = 10;
const PER_ACCOUNT_LIMIT = 5;

// A bcrypt hash compared when the account is unknown, so response time doesn't
// reveal whether a username exists.
const DUMMY_HASH = '$2b$12$5Ldl8wealYSyPbBfZ4wjhOOGG9v6CHyoT2R7DCBxvlJrbRqSoBm/C'; // hash of a random value nobody knows

const LoginSchema = z.object({
  username: z.string().max(200),
  password: z.string().max(500),
  code: z.string().max(12).optional(),
});

const generic = () => NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });

/**
 * POST /api/admin/login
 * Same-origin JSON only; rate-limited per IP and per account (shared across
 * instances); bcrypt always runs; generic errors; optional TOTP second factor
 * with replay protection; a fresh session id on success; audit-logged (never
 * the password or code).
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

  // Per IP: every attempt counts. Per account: only FAILED attempts count
  // (OWASP), so the owner's own successful sign-ins never lock the account.
  const store = getRateLimitStore();
  const accountKey = hashKey(['login-account', username.toLowerCase()]);
  const recordFailure = () => checkRateLimit(store, accountKey, PER_ACCOUNT_LIMIT, WINDOW_MS).catch(() => undefined);
  const [byIp, byAccount] = await Promise.all([
    checkRateLimit(store, hashKey(['login-ip', ip]), PER_IP_LIMIT, WINDOW_MS),
    peekRateLimit(store, accountKey, PER_ACCOUNT_LIMIT, WINDOW_MS),
  ]);
  if (!byIp.allowed || !byAccount.allowed) {
    await writeAudit({ action: 'login', result: 'failure', detail: 'rate-limited' }, ip);
    const retry = Math.max(byIp.retryAfterSeconds, byAccount.retryAfterSeconds);
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(retry) } },
    );
  }

  try {
    const config = await loadAdminConfig();
    if (!config) {
      console.error('[admin/login] internal/config missing or incomplete');
      await comparePasswords(body.password, DUMMY_HASH);
      return NextResponse.json({ error: 'Sign-in is not configured.' }, { status: 503 });
    }

    const userMatches = username === config.adminUser;
    // The password is compared exactly as typed (no trimming).
    const passMatches = await comparePasswords(body.password, userMatches ? config.adminPasswordHash : DUMMY_HASH);
    if (!userMatches || !passMatches) {
      await recordFailure();
      await writeAudit({ action: 'login', result: 'failure', detail: 'credentials' }, ip);
      return generic();
    }

    let mfa = false;
    if (config.totpEnabled && config.totpSecretSealed) {
      if (!body.code) {
        return NextResponse.json({ error: 'Enter the code from your authenticator app.', mfaRequired: true }, { status: 401 });
      }
      const secret = base32Decode(decryptSecret(config.totpSecretSealed, requireSecret('SESSION_SECRET')));
      const step = verifyTotp(secret, body.code, { lastUsedStep: config.totpLastStep });
      if (step === null || !(await consumeTotpStep(step))) {
        await recordFailure();
        await writeAudit({ action: 'login', result: 'failure', detail: 'second-factor' }, ip);
        return NextResponse.json({ error: 'Invalid code.', mfaRequired: true }, { status: 401 });
      }
      mfa = true;
    }

    await createSession({ mfa });
    await writeAudit({ action: 'login', result: 'success', detail: mfa ? 'with second factor' : 'password only' }, ip);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[admin/login]', error);
    return NextResponse.json({ error: 'Sign-in failed.' }, { status: 500 });
  }
}
