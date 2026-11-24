/**
 * Sync scope reconciliation (SEC-03).
 *
 * The sync lists only the owner's public repositories. A project document whose
 * repository is no longer in that list (made private, deleted, transferred, or
 * a collaborator/org repo synced by older code) is marked `syncScope: 'out'`,
 * and the public DTO never returns it. `syncScope` is a sync-owned field, so the
 * admin-owned `isHidden` flag is never overwritten. If the repository comes
 * back into scope it is marked 'in' again, and its admin visibility still applies.
 *
 * Framework-free so it can be unit-tested with node --test.
 */
export type SyncScope = 'in' | 'out';

export interface ScopedDoc {
  id: string;
  syncScope?: unknown;
}

export function reconcileSyncScope(
  existing: readonly ScopedDoc[],
  fetchedIds: ReadonlySet<string>,
): { markOut: string[]; markIn: string[] } {
  const markOut: string[] = [];
  const markIn: string[] = [];
  for (const doc of existing) {
    const inScope = fetchedIds.has(doc.id);
    if (!inScope && doc.syncScope !== 'out') markOut.push(doc.id);
    if (inScope && doc.syncScope === 'out') markIn.push(doc.id);
  }
  return { markOut, markIn };
}
