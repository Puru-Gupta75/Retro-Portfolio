import { getDb } from '@/utils/firestore';
import { safetyLogger } from './logger';

const MAX_ACTIVITIES_PER_PROJECT = 50;
const MAX_SYSTEM_LOGS = 500;

/**
 * limitsManager
 * Enforces bounded growth rules for Firestore collections.
 */
export const limitsManager = {
  /**
   * Prunes project activities to stay under the limit.
   * Deletes oldest entries.
   */
  async pruneActivities(projectId: string) {
    // Read only this project's activities (single-field filter, no composite
    // index needed) instead of the whole collection; sort in memory.
    const snapshot = await getDb().collection('activities').where('projectId', '==', projectId).get();
    const projectDocs = [...snapshot.docs].sort(
      (a, b) => (Number(b.get('timestamp')) || 0) - (Number(a.get('timestamp')) || 0)
    );

    if (projectDocs.length > MAX_ACTIVITIES_PER_PROJECT) {
      const toDelete = projectDocs.slice(MAX_ACTIVITIES_PER_PROJECT);
      const batch = getDb().batch();
      toDelete.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
      safetyLogger.log(`[LIMITS] Pruned ${toDelete.length} activities for project: ${projectId}`, 'INFO');
    }
  },

  /**
   * Prunes global system logs down to MAX_SYSTEM_LOGS.
   * Uses a count() aggregation (about 1 read per 1,000 entries) and then reads
   * only the excess oldest docs, instead of reading the whole collection on
   * every log write.
   */
  async pruneLogs() {
    const logs = getDb().collection('systemLogs');
    const total = (await logs.count().get()).data().count;
    const excess = total - MAX_SYSTEM_LOGS;
    if (excess <= 0) return;

    const oldest = await logs.orderBy('timestamp', 'asc').limit(Math.min(excess, 400)).get();
    const batch = getDb().batch();
    oldest.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    console.log(`[LIMITS] Pruned ${oldest.size} system logs.`);
  }
};
