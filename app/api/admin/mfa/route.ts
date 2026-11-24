import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSession, requireAdmin } from '@/lib/admin/auth';
import { comparePasswords } from '@/lib/admin/hash';
import { consumeTotpStep, deleteOtherSessions, deleteSession, loadAdminConfig, updateAdminConfig, writeAudit } from '@/lib/server/adminStore';
import { base32Decode, generateTotpSecret, otpauthUri, verifyTotp } from '@/lib/server/totp';
import { openTotpSecret, sealTotpSecret } from '@/lib/server/totpKey';
import { checkRateLimit, clientIp, getRateLimitStore, hashKey } from '@/lib/server/rateLimit';

export const dynamic = 'force-dynamic';

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('setup'), password: z.string().max(500) }),
  z.object({ action: z.literal('enable'), password: z.string().max(500), code: z.string().max(12) }),
  z.object({ action: z.literal('disable'), password: z.string().max(500), code: z.string().max(12) }),
]);

/** GET /api/admin/mfa: whether a second factor is enabled. */
export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if ('response' in guard) return guard.response;
  const config = await loadAdminConfig();
  return NextResponse.json({ enabled: config?.totpEnabled === true });
}

/**
 * POST /api/admin/mfa
 * Every change to the second factor needs the CURRENT PASSWORD (re-authentication,
 * OWASP ASVS), so a hijacked session can't swap in an attacker's authenticator.
 * - setup: creates a pending authenticator secret (shown once, stored encrypted)
 * - enable: confirms it with a valid code; it then becomes required at sign-in
 * - disable: also needs a valid current code
 * enable/disable end every other session and rotate this session's id.
 * Attempts are rate-limited.
 */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if ('response' in guard) return guard.response;

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const ip = clientIp(req.headers);
  const limit = await checkRateLimit(getRateLimitStore(), hashKey(['mfa-change']), 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });
  }

  const config = await loadAdminConfig();
  if (!config) return NextResponse.json({ error: 'Admin is not configured.' }, { status: 503 });
  if (!(await comparePasswords(body.password, config.adminPasswordHash))) {
    await writeAudit({ action: `mfa.${body.action}`, result: 'failure', detail: 'password' }, ip);
    return NextResponse.json({ error: 'Your current password is required, and it did not match.' }, { status: 400 });
  }

  if (body.action === 'setup') {
    if (config.totpEnabled) return NextResponse.json({ error: 'Two-factor sign-in is already on.' }, { status: 409 });
    let sealed: string;
    const secret = generateTotpSecret();
    try {
      sealed = sealTotpSecret(secret);
    } catch {
      return NextResponse.json({ error: 'TOTP_ENCRYPTION_KEY is not configured on the server.' }, { status: 503 });
    }
    await updateAdminConfig({ totpPendingSealed: sealed });
    await writeAudit({ action: 'mfa.setup', result: 'success' }, ip);
    return NextResponse.json({ secret, uri: otpauthUri(secret, config.adminUser) });
  }

  const finish = async (action: string, detail: string) => {
    // Security setting changed: end every other session, then rotate this one.
    const ended = await deleteOtherSessions(guard.session.sessionDocId);
    await deleteSession(guard.session.sessionDocId);
    await createSession({ mfa: action === 'mfa.enable' });
    await writeAudit({ action, result: 'success', detail: `${detail}; ${ended} other session(s) ended` }, ip);
  };

  if (body.action === 'enable') {
    if (!config.totpPendingSealed) return NextResponse.json({ error: 'Start setup first.' }, { status: 409 });
    const pending = openTotpSecret(config.totpPendingSealed);
    if (!pending.ok) return NextResponse.json({ error: 'The pending secret cannot be read; start setup again.' }, { status: 409 });
    const step = verifyTotp(base32Decode(pending.secret), body.code, { lastUsedStep: config.totpLastStep });
    if (step === null || !(await consumeTotpStep(step))) {
      await writeAudit({ action: 'mfa.enable', result: 'failure', detail: 'code' }, ip);
      return NextResponse.json({ error: 'That code is not valid. Check the time on your device and try again.' }, { status: 400 });
    }
    await updateAdminConfig({ totpEnabled: true, totpSecretSealed: config.totpPendingSealed, totpPendingSealed: undefined });
    await finish('mfa.enable', 'enabled');
    return NextResponse.json({ ok: true, enabled: true });
  }

  // disable
  if (!config.totpEnabled) return NextResponse.json({ ok: true, enabled: false });
  if (!config.totpSecretSealed) {
    // Inconsistent state; resolve it explicitly (password already verified).
    await updateAdminConfig({ totpEnabled: false });
    await finish('mfa.disable', 'repaired inconsistent state');
    return NextResponse.json({ ok: true, enabled: false });
  }
  const current = openTotpSecret(config.totpSecretSealed);
  if (!current.ok) return NextResponse.json({ error: 'Two-factor sign-in is misconfigured. See the recovery steps in the docs.' }, { status: 503 });
  const step = verifyTotp(base32Decode(current.secret), body.code, { lastUsedStep: config.totpLastStep });
  if (step === null || !(await consumeTotpStep(step))) {
    await writeAudit({ action: 'mfa.disable', result: 'failure', detail: 'code' }, ip);
    return NextResponse.json({ error: 'That code is not valid.' }, { status: 400 });
  }
  await updateAdminConfig({ totpEnabled: false, totpSecretSealed: undefined });
  await finish('mfa.disable', 'disabled');
  return NextResponse.json({ ok: true, enabled: false });
}
