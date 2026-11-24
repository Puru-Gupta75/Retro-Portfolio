import { isValidBearer, MissingSecretError, requireSecret } from './secrets.ts';

export type SyncAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; reason: 'unauthorized' | 'not-configured' };

/**
 * Decides whether a request may trigger the scheduled GitHub sync.
 *
 * Only `Authorization: Bearer <CRON_SECRET>` is accepted. Request headers such
 * as `x-github-event` are attacker-controlled and are never treated as proof of
 * origin. If CRON_SECRET is not configured, every request is refused.
 */
export function authorizeSyncRequest(
  headers: { get(name: string): string | null },
  env: Record<string, string | undefined> = process.env,
): SyncAuthResult {
  let secret: string;
  try {
    secret = requireSecret('CRON_SECRET', env);
  } catch (error) {
    if (error instanceof MissingSecretError) {
      return { ok: false, status: 503, reason: 'not-configured' };
    }
    throw error;
  }

  return isValidBearer(headers.get('authorization'), secret)
    ? { ok: true }
    : { ok: false, status: 401, reason: 'unauthorized' };
}
