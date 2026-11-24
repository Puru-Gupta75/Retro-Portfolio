import { fetchUserRepos, fetchLatestCommit, fetchRepoEvents } from '@/lib/sync/fetch';
import { transformRepo } from '@/lib/sync/transform';
import { transformEvent } from '@/lib/sync/transformActivity';
import { storeProject, storeActivities } from '@/lib/sync/store';
import { hasApiBudget } from '@/utils/github';
import { getDb } from '@/utils/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { safetyLogger } from '@/lib/safety/logger';
import { reconcileSyncScope } from '@/lib/sync/scope';
import { refreshPublicContent } from '@/lib/server/revalidate';

export type SyncTrigger = 'ADMIN' | 'CRON';

export type SyncResult =
  | {
      ok: true;
      syncId: string;
      itemsProcessed: number;
      activitiesCreated: number;
      /** Projects newly marked out of scope (no longer public owner repos). */
      projectsOutOfScope: number;
      duration: number;
    }
  | { ok: false; reason: 'budget-exhausted' };

/**
 * GitHub → Firestore sync pipeline.
 *
 * Called directly by the authorised entry points (the cron route and the
 * admin route). It is never reached over HTTP with a forwarded secret.
 * The pipeline is idempotent, so a duplicated or delayed scheduled run is harmless.
 */
export async function runSync(trigger: SyncTrigger): Promise<SyncResult> {
  const startTime = Date.now();
  const syncId = `sync_${startTime}`;

  if (!(await hasApiBudget())) {
    await safetyLogger.error('Sync aborted: GitHub API budget exhausted');
    return { ok: false, reason: 'budget-exhausted' };
  }

  const repos = await fetchUserRepos();
  let itemsProcessed = 0;
  let activitiesCreated = 0;
  let apiCallsUsed = 1;

  for (const repo of repos) {
    let latestCommitDate = null;
    if (itemsProcessed < 15) {
      const commit = await fetchLatestCommit(repo.owner.login, repo.name);
      latestCommitDate = commit?.commit?.committer?.date || null;
      apiCallsUsed++;

      const events = await fetchRepoEvents(repo.owner.login, repo.name);
      const activities = events
        .map((e) => transformEvent(e, repo.id.toString(), repo.html_url))
        .filter((a): a is NonNullable<typeof a> => a !== null);
      activitiesCreated += await storeActivities(activities);
      apiCallsUsed++;
    }

    const projectData = transformRepo(repo, latestCommitDate);
    await storeProject(projectData);
    itemsProcessed++;
  }

  // Reconcile scope: projects whose repository is no longer among the owner's
  // public repos are withdrawn from the public API. Skipped when the listing is
  // empty, so a transient empty response can never withdraw everything.
  let projectsOutOfScope = 0;
  if (repos.length > 0) {
    const fetchedIds = new Set(repos.map((r) => r.id.toString()));
    const existing = await getDb().collection('projects').select('syncScope').get();
    const { markOut, markIn } = reconcileSyncScope(
      existing.docs.map((d) => ({ id: d.id, syncScope: d.get('syncScope') })),
      fetchedIds,
    );
    const updates = [
      ...markOut.map((id) => ({ id, syncScope: 'out' as const })),
      ...markIn.map((id) => ({ id, syncScope: 'in' as const })),
    ];
    for (let i = 0; i < updates.length; i += 450) {
      const batch = getDb().batch();
      for (const u of updates.slice(i, i + 450)) {
        // merge-set (not update) so a project deleted mid-sync can't fail the batch.
        batch.set(
          getDb().collection('projects').doc(u.id),
          { syncScope: u.syncScope, syncScopeChangedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
      }
      await batch.commit();
    }
    projectsOutOfScope = markOut.length;
    if (markOut.length > 0) {
      await safetyLogger.action(`Sync scope: ${markOut.length} project(s) withdrawn from public listing`);
    }
  }

  const duration = Date.now() - startTime;
  await getDb().collection('syncHistory').doc(syncId).set({
    syncId,
    type: trigger,
    status: 'SUCCESS',
    duration,
    itemsProcessed,
    activitiesCreated,
    projectsOutOfScope,
    apiCallsUsed,
    timestamp: FieldValue.serverTimestamp(),
  });

  // Refresh the public pages with the synced data (after the history write, never throws).
  refreshPublicContent();

  await safetyLogger.action(`Sync completed: ${itemsProcessed} projects, ${activitiesCreated} activities.`);

  return { ok: true, syncId, itemsProcessed, activitiesCreated, projectsOutOfScope, duration };
}
