import 'server-only';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  ABSOLUTE_TIMEOUT_MS,
  evaluateSession,
  isWellFormedSessionId,
  needsTouch,
  newSessionId,
  newSessionRecord,
  sessionDocId,
} from '@/lib/server/session';
import { deleteSession, loadSession, storeSession, touchSession } from '@/lib/server/adminStore';
import { checkSameOriginJson } from '@/lib/server/csrf';

/**
 * Admin session data-access layer. Every admin page, route handler and action
 * must call verifySession / requireAdmin itself. proxy.ts only does an
 * optimistic cookie-presence check (Next.js 16 guidance: the proxy is not the
 * security boundary).
 */
export interface AdminSession {
  actor: 'owner';
  sessionDocId: string;
  mfa: boolean;
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true, // required by the __Host- prefix; browsers treat localhost as secure
  sameSite: 'strict' as const,
  path: '/',
};

/** Issues a fresh session (new id on every login: no session fixation). */
export async function createSession({ mfa }: { mfa: boolean }): Promise<void> {
  const store = await cookies();
  // Signing in again replaces (not adds to) the session this browser already had.
  const previous = store.get(SESSION_COOKIE)?.value;
  if (isWellFormedSessionId(previous)) await deleteSession(sessionDocId(previous)).catch(() => undefined);
  const id = newSessionId();
  await storeSession(sessionDocId(id), newSessionRecord(Date.now(), mfa));
  store.set(SESSION_COOKIE, id, { ...COOKIE_OPTIONS, maxAge: Math.floor(ABSOLUTE_TIMEOUT_MS / 1000) });
}

async function resolve(cookieValue: string | undefined): Promise<AdminSession | null> {
  if (!isWellFormedSessionId(cookieValue)) return null;
  const docId = sessionDocId(cookieValue);
  try {
    const record = await loadSession(docId);
    if (!record) return null;
    const now = Date.now();
    const state = evaluateSession(record, now);
    if (state !== 'valid') {
      await deleteSession(docId).catch(() => undefined);
      return null;
    }
    if (needsTouch(record, now)) await touchSession(docId, now).catch(() => undefined);
    return { actor: 'owner', sessionDocId: docId, mfa: record.mfa };
  } catch (error) {
    console.error('[auth] session lookup failed', error);
    return null; // fail closed
  }
}

/** For route handlers. */
export async function verifySession(req: NextRequest): Promise<AdminSession | null> {
  return resolve(req.cookies.get(SESSION_COOKIE)?.value);
}

/** For server components (the admin page). */
export async function verifySessionFromCookies(): Promise<AdminSession | null> {
  return resolve((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Deletes the current session record and clears the cookie. */
export async function destroySession(req: NextRequest): Promise<void> {
  const value = req.cookies.get(SESSION_COOKIE)?.value;
  if (isWellFormedSessionId(value)) await deleteSession(sessionDocId(value)).catch(() => undefined);
  (await cookies()).set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });
}

/**
 * Guard for admin route handlers: same-origin JSON for mutations (CSRF), then
 * a valid session. Returns a response to send back, or the session.
 */
export async function requireAdmin(req: NextRequest): Promise<{ session: AdminSession } | { response: NextResponse }> {
  const csrf = checkSameOriginJson(req.method, req.headers, req.url);
  if (!csrf.ok) {
    return { response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  const session = await verifySession(req);
  if (!session) return { response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  return { session };
}
