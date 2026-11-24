import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { requireAdmin } from '@/lib/admin/auth';
import { deleteAllSessions, writeAudit } from '@/lib/server/adminStore';
import { clientIp } from '@/lib/server/rateLimit';
import { SESSION_COOKIE } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

/** DELETE /api/admin/sessions: "sign out everywhere" (deletes every session record). */
export async function DELETE(req: NextRequest) {
  const guard = await requireAdmin(req);
  if ('response' in guard) return guard.response;
  const count = await deleteAllSessions();
  (await cookies()).set(SESSION_COOKIE, '', { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 0 });
  await writeAudit({ action: 'sessions.revoke-all', result: 'success', detail: `${count} session(s)` }, clientIp(req.headers));
  return NextResponse.json({ ok: true, revoked: count });
}
