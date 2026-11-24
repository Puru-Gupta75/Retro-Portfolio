import { fetchUserRepos, fetchLatestCommit, fetchRepoEvents } from '@/lib/sync/fetch';
import { transformRepo } from '@/lib/sync/transform';
import { transformEvent } from '@/lib/sync/transformActivity';
import { storeProject, storeActivities } from '@/lib/sync/store';
import { hasApiBudget } from '@/utils/github';
import { getDb } from '@/utils/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { safetyLogger } from '@/lib/safety/logger';

export type SyncTrigger = 'ADMIN' | 'CRON';

export type SyncResult =
  | { ok: true; syncId: string; itemsProcessed: number; activitiesCreated: number; duration: number }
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

  const duration = Date.now() - startTime;
  await getDb().collection('syncHistory').doc(syncId).set({
    syncId,
    type: trigger,
    status: 'SUCCESS',
    duration,
    itemsProcessed,
    activitiesCreated,
    apiCallsUsed,
    timestamp: FieldValue.serverTimestamp(),
  });

  await safetyLogger.action(`Sync completed: ${itemsProcessed} projects, ${activitiesCreated} activities.`);

  return { ok: true, syncId, itemsProcessed, activitiesCreated, duration };
}
