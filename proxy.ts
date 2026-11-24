import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { COOKIE_NAME, getSessionKey } from '@/lib/admin/sessionKey';

/**
 * Optimistic gate for admin API routes (Next 16 `proxy`, formerly `middleware`).
 *
 * This is not the security boundary. Every admin route handler re-checks the
 * session with verifySession(). The gate fails closed: a missing or weak
 * SESSION_SECRET rejects every request.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === '/api/admin/login' || pathname === '/api/admin/logout') {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let key: Uint8Array;
  try {
    key = getSessionKey();
  } catch (error) {
    console.error('[proxy] admin session key unavailable', error);
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await jwtVerify(token, key, { algorithms: ['HS256'] });
    return NextResponse.next();
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}

export const config = {
  matcher: ['/api/admin/:path*'],
};
