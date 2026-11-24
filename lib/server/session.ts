import { createHash, randomBytes } from 'node:crypto';

/**
 * Admin session model (MODERNISATION_PLAN §11.4), replacing the stateless JWT.
 *
 * - The cookie holds an opaque random id (32 bytes). The server stores only its
 *   SHA-256, so a database leak can't be replayed as a cookie.
 * - Idle timeout 30 min (sliding), absolute timeout 8 h; enforced in code. The
 *   Firestore TTL field is only clean-up.
 * - New id on every login; logout deletes the record; "sign out everywhere"
 *   deletes all records.
 * Pure policy functions here; storage in sessionStore.ts.
 */
export const SESSION_COOKIE = '__Host-amber_admin';
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const ABSOLUTE_TIMEOUT_MS = 8 * 60 * 60 * 1000;
/** lastSeenAt is written at most this often (keeps Firestore writes low). */
export const TOUCH_INTERVAL_MS = 60 * 1000;

export interface SessionRecord {
  actor: 'owner';
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  mfa: boolean;
}

export type SessionState = 'valid' | 'idle-expired' | 'expired';

export function newSessionId(): string {
  return randomBytes(32).toString('base64url');
}

export function sessionDocId(sessionId: string): string {
  return createHash('sha256').update(sessionId).digest('hex');
}

export function newSessionRecord(now: number, mfa: boolean): SessionRecord {
  return { actor: 'owner', createdAt: now, lastSeenAt: now, expiresAt: now + ABSOLUTE_TIMEOUT_MS, mfa };
}

export function evaluateSession(record: SessionRecord, now: number): SessionState {
  if (now >= record.expiresAt) return 'expired';
  if (now - record.lastSeenAt >= IDLE_TIMEOUT_MS) return 'idle-expired';
  return 'valid';
}

export function needsTouch(record: SessionRecord, now: number): boolean {
  return now - record.lastSeenAt >= TOUCH_INTERVAL_MS;
}

/** Cookie value shape check before any database read (cheap rejection of junk). */
export function isWellFormedSessionId(value: string | undefined): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
}
