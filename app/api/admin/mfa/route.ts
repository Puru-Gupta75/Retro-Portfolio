import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin/auth';
import { consumeTotpStep, loadAdminConfig, updateAdminConfig, writeAudit } from '@/lib/server/adminStore';
import { base32Decode, decryptSecret, encryptSecret, generateTotpSecret, otpauthUri, verifyTotp } from '@/lib/server/totp';
import { requireSecret } from '@/lib/server/secrets';
import { clientIp } from '@/lib/server/rateLimit';

export const dynamic = 'force-dynamic';

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('setup') }),
  z.object({ action: z.literal('enable'), code: z.string().max(12) }),
  z.object({ action: z.literal('disable'), code: z.string().max(12) }),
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
 * - setup: creates a pending authenticator secret (shown once, stored encrypted)
 * - enable: confirms it with a valid code; it then becomes required at sign-in
 * - disable: requires a valid current code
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
  const serverSecret = requireSecret('SESSION_SECRET');
  const config = await loadAdminConfig();
  if (!config) return NextResponse.json({ error: 'Admin is not configured.' }, { status: 503 });
  const ip = clientIp(req.headers);

  if (body.action === 'setup') {
    if (config.totpEnabled) return NextResponse.json({ error: 'Two-factor sign-in is already on.' }, { status: 409 });
    const secret = generateTotpSecret();
    await updateAdminConfig({ totpPendingSealed: encryptSecret(secret, serverSecret) });
    await writeAudit({ action: 'mfa.setup', result: 'success' }, ip);
    return NextResponse.json({ secret, uri: otpauthUri(secret, config.adminUser) });
  }

  if (body.action === 'enable') {
    if (!config.totpPendingSealed) return NextResponse.json({ error: 'Start setup first.' }, { status: 409 });
    const pending = decryptSecret(config.totpPendingSealed, serverSecret);
    const step = verifyTotp(base32Decode(pending), body.code, { lastUsedStep: config.totpLastStep });
    if (step === null || !(await consumeTotpStep(step))) {
      await writeAudit({ action: 'mfa.enable', result: 'failure' }, ip);
      return NextResponse.json({ error: 'That code is not valid. Check the time on your device and try again.' }, { status: 400 });
    }
    await updateAdminConfig({ totpEnabled: true, totpSecretSealed: config.totpPendingSealed, totpPendingSealed: undefined });
    await writeAudit({ action: 'mfa.enable', result: 'success' }, ip);
    return NextResponse.json({ ok: true, enabled: true });
  }

  // disable
  if (!config.totpEnabled || !config.totpSecretSealed) return NextResponse.json({ ok: true, enabled: false });
  const secret = base32Decode(decryptSecret(config.totpSecretSealed, serverSecret));
  const step = verifyTotp(secret, body.code, { lastUsedStep: config.totpLastStep });
  if (step === null || !(await consumeTotpStep(step))) {
    await writeAudit({ action: 'mfa.disable', result: 'failure' }, ip);
    return NextResponse.json({ error: 'That code is not valid.' }, { status: 400 });
  }
  await updateAdminConfig({ totpEnabled: false, totpSecretSealed: undefined });
  await writeAudit({ action: 'mfa.disable', result: 'success' }, ip);
  return NextResponse.json({ ok: true, enabled: false });
}
