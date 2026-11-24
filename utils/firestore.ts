import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue, type Firestore } from 'firebase-admin/firestore';

let firestore: Firestore | null = null;

/**
 * Returns the Firestore Admin client, initialising it on first use.
 *
 * Initialisation is lazy so that `next build` (and CI) can import server
 * modules without production credentials. A missing or malformed
 * FIREBASE_SERVICE_ACCOUNT throws here, at request time, with a clear message.
 */
export function getDb(): Firestore {
  if (firestore) return firestore;

  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not configured');
    let serviceAccount: Record<string, string>;
    try {
      serviceAccount = JSON.parse(raw);
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON');
    }
    initializeApp({ credential: cert(serviceAccount) });
  }

  firestore = getFirestore();
  return firestore;
}

/**
 * Safe activity creation using doc.create() to prevent overwrites.
 * Returns false if the activity already exists.
 */
export async function createActivityIdempotent(
  activityId: string,
  data: Record<string, unknown>
): Promise<boolean> {
  try {
    await getDb()
      .collection('activities')
      .doc(activityId)
      .create({ ...data, createdAt: FieldValue.serverTimestamp() });
    return true;
  } catch (error) {
    // 6 = ALREADY_EXISTS in gRPC
    if ((error as { code?: number }).code === 6) return false;
    throw error;
  }
}
