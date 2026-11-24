import { decryptSecret, encryptSecret } from './totp.ts';
import { MissingSecretError, requireSecret } from './secrets.ts';

/**
 * Encryption key for authenticator secrets: a dedicated TOTP_ENCRYPTION_KEY
 * (≥ 32 chars), separate from SESSION_SECRET, so rotating the session secret
 * never breaks sign-in.
 *
 * Recovery if the key is lost or changed: in Firestore `internal/config`, set
 * `totpEnabled` to false and delete `totpSecretSealed`, sign in with the
 * password, then set up the authenticator again.
 */
const KEY_NAME = 'TOTP_ENCRYPTION_KEY';

export function sealTotpSecret(secret: string): string {
  return encryptSecret(secret, requireSecret(KEY_NAME));
}

export function openTotpSecret(sealed: string): { ok: true; secret: string } | { ok: false; reason: 'no-key' | 'undecryptable' } {
  let key: string;
  try {
    key = requireSecret(KEY_NAME);
  } catch (error) {
    if (error instanceof MissingSecretError) {
      console.error(`[totp] ${KEY_NAME} is not configured`);
      return { ok: false, reason: 'no-key' };
    }
    throw error;
  }
  try {
    return { ok: true, secret: decryptSecret(sealed, key) };
  } catch {
    console.error(`[totp] stored secret cannot be decrypted with ${KEY_NAME} (key changed?). See recovery steps in lib/server/totpKey.ts`);
    return { ok: false, reason: 'undecryptable' };
  }
}
