import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import { CONTENT_TAG } from './content';

/**
 * Refreshes the public site after content changes (admin save, sync): the
 * cross-request data cache and the statically rendered pages. Never throws:
 * a failed refresh must not fail the write that triggered it (pages still
 * refresh on their 5-minute revalidate).
 */
export function refreshPublicContent(): void {
  try {
    revalidateTag(CONTENT_TAG, { expire: 0 });
    revalidatePath('/', 'layout');
  } catch (error) {
    console.error('[revalidate] refresh failed', error);
  }
}
