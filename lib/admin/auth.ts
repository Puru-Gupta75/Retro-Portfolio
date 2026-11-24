import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { COOKIE_NAME, getSessionKey } from './sessionKey';

export interface AdminSession {
  username: string;
}

/**
 * Creates a signed HttpOnly JWT session cookie.
 * Called after successful credential verification. Throws (and the login route
 * returns 500) if SESSION_SECRET is not configured.
 */
export async function createSession(username: string): Promise<void> {
  const token = await new SignJWT({ username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(getSessionKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 2, // 2 hours
    path: '/',
  });
}

/**
 * Verifies the session cookie and returns the admin session payload.
 * Returns null if the token is missing, invalid or expired, or if the session
 * key is not configured (fail closed).
 */
export async function verifySession(req: NextRequest): Promise<AdminSession | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;

  let key: Uint8Array;
  try {
    key = getSessionKey();
  } catch (error) {
    console.error('[auth] admin session key unavailable', error);
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    const username = payload.username;
    if (typeof username !== 'string' || !username) return null;
    return { username };
  } catch {
    return null;
  }
}
