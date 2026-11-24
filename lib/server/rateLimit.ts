import { createHash } from 'node:crypto';

/**
 * Fixed-window rate limiting shared across serverless instances.
 *
 * Production uses Firestore (a transaction on one counter document per key
 * and window, with an `expiresAt` field for a TTL policy). Without Firestore
 * credentials (local development, tests) an in-memory store is used. Keys
 * are SHA-256 hashed, so raw IP addresses are never stored.
 */
export interface RateLimitStore {
  /** Increments the counter for `key` in the window starting at `windowStart`; returns the new count. */
  increment(key: string, windowStart: number, windowMs: number): Promise<number>;
}

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  retryAfterSeconds: number;
}

export function hashKey(parts: string[]): string {
  return createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 40);
}

export async function checkRateLimit(
  store: RateLimitStore,
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): Promise<RateLimitResult> {
  const windowStart = now - (now % windowMs);
  const count = await store.increment(key, windowStart, windowMs);
  return {
    allowed: count <= limit,
    count,
    limit,
    retryAfterSeconds: Math.ceil((windowStart + windowMs - now) / 1000),
  };
}

export class MemoryRateLimitStore implements RateLimitStore {
  private counts = new Map<string, { count: number; expiresAt: number }>();

  async increment(key: string, windowStart: number, windowMs: number): Promise<number> {
    const id = `${key}:${windowStart}`;
    // Drop windows that ended before this one (clock-independent, so tests can pass a fixed time).
    for (const [k, v] of this.counts) if (v.expiresAt <= windowStart) this.counts.delete(k);
    const entry = this.counts.get(id) ?? { count: 0, expiresAt: windowStart + windowMs };
    entry.count += 1;
    this.counts.set(id, entry);
    return entry.count;
  }
}

class FirestoreRateLimitStore implements RateLimitStore {
  async increment(key: string, windowStart: number, windowMs: number): Promise<number> {
    const { getDb } = await import('@/utils/firestore');
    const { Timestamp } = await import('firebase-admin/firestore');
    const db = getDb();
    const ref = db.collection('rateLimits').doc(`${key}_${windowStart}`);
    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const count = ((snap.exists ? (snap.get('count') as number) : 0) || 0) + 1;
      tx.set(ref, { count, expiresAt: Timestamp.fromMillis(windowStart + windowMs * 2) });
      return count;
    });
  }
}

const memoryStore = new MemoryRateLimitStore();
const firestoreStore = new FirestoreRateLimitStore();

export function getRateLimitStore(): RateLimitStore {
  return process.env.FIREBASE_SERVICE_ACCOUNT ? firestoreStore : memoryStore;
}

/** Best-effort client IP from Vercel/standard proxy headers. */
export function clientIp(headers: { get(name: string): string | null }): string {
  return headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}
