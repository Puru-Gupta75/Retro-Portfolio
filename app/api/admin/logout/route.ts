import { NextRequest, NextResponse } from 'next/server';
import { destroySession, verifySession } from '@/lib/admin/auth';
import { checkSameOriginJson } from '@/lib/server/csrf';
import { writeAudit } from '@/lib/server/adminStore';
import { clientIp } from '@/lib/server/rateLimit';

export const dynamic = 'force-dynamic';

/** POST /api/admin/logout: deletes the server-side session (revocation), then the cookie. */
export async function POST(req: NextRequest) {
  const csrf = checkSameOriginJson(req.method, req.headers, req.url);
  if (!csrf.ok) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const session = await verifySession(req);
  await destroySession(req);
  if (session) await writeAudit({ action: 'logout', result: 'success' }, clientIp(req.headers));
  return NextResponse.json({ ok: true });
}
