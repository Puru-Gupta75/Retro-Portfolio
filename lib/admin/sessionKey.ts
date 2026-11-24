import { requireSecret } from '../server/secrets.ts';

/** Name of the admin session cookie. */
export const COOKIE_NAME = 'amber_admin_token';

/**
 * HMAC key for admin session tokens, from SESSION_SECRET.
 * Throws if the secret is missing or shorter than 32 characters. There is no
 * fallback, so a misconfigured deployment rejects every session.
 */
export function getSessionKey(): Uint8Array {
  return new TextEncoder().encode(requireSecret('SESSION_SECRET'));
}
