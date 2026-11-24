import { createHash, randomBytes } from 'node:crypto';
import { SETTINGS_BOOTSTRAP_SCRIPT } from '../settings.ts';

/**
 * Strict Content-Security-Policy for /admin (no 'unsafe-inline' scripts).
 * Next.js scripts carry the per-request nonce. The one static inline script in
 * the root layout (the display-settings pre-paint script) is allowed by its
 * SHA-256 hash.
 */
export function newNonce(): string {
  return randomBytes(16).toString('base64');
}

export const BOOTSTRAP_SCRIPT_HASH = `'sha256-${createHash('sha256').update(SETTINGS_BOOTSTRAP_SCRIPT).digest('base64')}'`;

export function adminCsp(nonce: string, dev = false): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${BOOTSTRAP_SCRIPT_HASH} 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}
