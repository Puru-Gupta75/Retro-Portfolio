import { createHash, createHmac } from 'node:crypto';
import { isIPv4, isIPv6 } from 'node:net';

/**
 * Fixed-window rate limiting shared across serverless instances.
 *
 * Production uses Firestore (a transaction on one counter document per key
 * and window, with an `expiresAt` field for a TTL policy). Without Firestore
 * credentials (local development, tests), or if Firestore errors, an in-memory
 * store is used, so there is always at least a per-instance limit. Keys are
 * HMAC-SHA-256 with a server secret (a plain hash of an IPv4 address could be
 * reversed by brute force), so raw IP addresses are never stored.
 */
export interface RateLimitStore {
  /** Increments the counter for `key` in the window starting at `windowStart`; returns the new count. */
  increment(key: string, windowStart: number, windowMs: number): Promise<number>;
  /** Current count without incrementing. */
  peek(key: string, windowStart: number): Promise<number>;
  /** Clears the counter for `key` in the window. */
  reset(key: string, windowStart: number): Promise<void>;
}

/** Clears a limit's counter for the current window (e.g. after a successful sign-in). */
export async function resetRateLimit(store: RateLimitStore, key: string, windowMs: number, now: number = Date.now()): Promise<void> {
  await store.reset(key, now - (now % windowMs));
}

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  retryAfterSeconds: number;
}

let warnedNoSecret = false;

export function hashKey(parts: string[], secret: string | undefined = process.env.SESSION_SECRET): string {
  const data = parts.join('|');
  // Domain-separated key derived from the server secret; plain hash only when no
  // secret exists (local development).
  if (!secret && process.env.VERCEL_ENV === 'production' && !warnedNoSecret) {
    warnedNoSecret = true;
    console.warn('[rateLimit] SESSION_SECRET missing: rate-limit keys fall back to a plain hash');
  }
  const digest = secret
    ? createHmac('sha256', `rate-limit:${secret}`).update(data).digest('hex')
    : createHash('sha256').update(data).digest('hex');
  return digest.slice(0, 40);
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

/**
 * Checks a limit without consuming it (e.g. per-account login failures are only
 * counted when an attempt fails; see recordFailure).
 */
export async function peekRateLimit(
  store: RateLimitStore,
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): Promise<RateLimitResult> {
  const windowStart = now - (now % windowMs);
  const count = await store.peek(key, windowStart);
  return { allowed: count < limit, count, limit, retryAfterSeconds: Math.ceil((windowStart + windowMs - now) / 1000) };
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

  async peek(key: string, windowStart: number): Promise<number> {
    return this.counts.get(`${key}:${windowStart}`)?.count ?? 0;
  }

  async reset(key: string, windowStart: number): Promise<void> {
    this.counts.delete(`${key}:${windowStart}`);
  }
}

class FirestoreRateLimitStore implements RateLimitStore {
  async reset(key: string, windowStart: number): Promise<void> {
    const { getDb } = await import('@/utils/firestore');
    await getDb().collection('rateLimits').doc(`${key}_${windowStart}`).delete();
  }

  async peek(key: string, windowStart: number): Promise<number> {
    const { getDb } = await import('@/utils/firestore');
    const snap = await getDb().collection('rateLimits').doc(`${key}_${windowStart}`).get();
    return snap.exists ? Number(snap.get('count')) || 0 : 0;
  }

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

/** Firestore when configured, with an in-memory fallback if a Firestore call fails. */
class ResilientStore implements RateLimitStore {
  async increment(key: string, windowStart: number, windowMs: number): Promise<number> {
    try {
      return await firestoreStore.increment(key, windowStart, windowMs);
    } catch (error) {
      console.error('[rateLimit] Firestore unavailable; using per-instance limit', error);
      return memoryStore.increment(key, windowStart, windowMs);
    }
  }

  async reset(key: string, windowStart: number): Promise<void> {
    await memoryStore.reset(key, windowStart);
    try {
      await firestoreStore.reset(key, windowStart);
    } catch (error) {
      console.error('[rateLimit] Firestore unavailable; reset only per-instance', error);
    }
  }

  async peek(key: string, windowStart: number): Promise<number> {
    try {
      return await firestoreStore.peek(key, windowStart);
    } catch (error) {
      console.error('[rateLimit] Firestore unavailable; using per-instance limit', error);
      return memoryStore.peek(key, windowStart);
    }
  }
}
const resilientStore = new ResilientStore();

export function getRateLimitStore(): RateLimitStore {
  return process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIRESTORE_EMULATOR_HOST ? resilientStore : memoryStore;
}

/** Network bucket for per-account limits: IPv4 /24, IPv6 /64 (as from clientIp). */
export function networkBucket(ip: string): string {
  if (isIPv4(ip)) return ip.split('.').slice(0, 3).join('.') + '.0/24';
  return ip; // clientIp already reduced IPv6 to /64; anything else is keyed whole
}

/** Reduces an IPv6 address to its /64 prefix ("2001:db8:1:2:a:b:c:d" → "2001:db8:1:2::/64"). */
export function ipv6Prefix64(ip: string): string {
  const address = ip.split('%')[0].toLowerCase();
  const [head, tail] = address.split('::');
  const headGroups = head ? head.split(':') : [];
  const tailGroups = tail ? tail.split(':') : [];
  const zeros = tail === undefined ? [] : Array(Math.max(0, 8 - headGroups.length - tailGroups.length)).fill('0');
  const groups = [...headGroups, ...zeros, ...tailGroups].slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '') || '0');
  return `${groups.join(':')}::/64`;
}

/**
 * Best-effort client identity from Vercel/standard proxy headers. IPv6
 * addresses are reduced to their /64 prefix, because one client can rotate
 * through many addresses inside it.
 */
export function clientIp(headers: { get(name: string): string | null }): string {
  let ip = headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  // Strip ports some proxies append: "[2001:db8::1]:443" and "203.0.113.7:51000".
  const bracketed = /^\[([^\]]+)\](?::\d+)?$/.exec(ip);
  if (bracketed) ip = bracketed[1];
  else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(ip)) ip = ip.slice(0, ip.lastIndexOf(':'));
  // IPv4-mapped / IPv4-compatible IPv6 ("::ffff:203.0.113.7"): key by the IPv4 address,
  // otherwise every such client would collapse into one shared /64 bucket.
  const embedded = /^(?:::ffff:|::)(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
  if (embedded && isIPv4(embedded[1])) return embedded[1];
  if (isIPv4(ip)) return ip;
  // Only well-formed native IPv6 is grouped by /64; anything unparseable is keyed whole.
  if (isIPv6(ip.split('%')[0])) return ipv6Prefix64(ip);
  return ip;
}
