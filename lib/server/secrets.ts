import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Server-only secret helpers. There is deliberately no fallback value:
 * a missing or weak secret makes the caller fail closed.
 */

export const MIN_SECRET_LENGTH = 32;

export class MissingSecretError extends Error {
  constructor(name: string) {
    super(`${name} is missing or shorter than ${MIN_SECRET_LENGTH} characters`);
    this.name = 'MissingSecretError';
  }
}

type Env = Record<string, string | undefined>;

/** Returns the named secret, or throws if it is unset or too short. */
export function requireSecret(name: string, env: Env = process.env): string {
  const value = env[name];
  if (typeof value !== 'string' || value.length < MIN_SECRET_LENGTH) {
    throw new MissingSecretError(name);
  }
  return value;
}

/** Constant-time string comparison (hashing first makes the lengths equal). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a, 'utf8').digest();
  const hb = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(ha, hb);
}

/** True only for an exact `Bearer <secret>` Authorization header. */
export function isValidBearer(header: string | null | undefined, secret: string): boolean {
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return false;
  return safeEqual(header.slice('Bearer '.length), secret);
}
