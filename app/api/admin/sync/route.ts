import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/admin/auth';
import { getDb } from '@/utils/firestore';
import { runSync } from '@/lib/sync/run';
import { errorHandler } from '@/lib/safety/errorHandler';

/**
 * GET /api/admin/sync
 * Returns the most recent sync record from syncHistory.
 */
export async function GET(req: NextRequest) {
  const session = await verifySession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const snap = await getDb()
      .collection('syncHistory')
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    if (snap.empty) {
      return NextResponse.json({ lastHandshake: null });
    }

    const doc = snap.docs[0].data();
    const timestamp = doc.timestamp?.toDate?.()?.toISOString() ?? null;

    return NextResponse.json({
      lastHandshake: {
        timestamp,
        duration: doc.duration ?? null,
        itemsProcessed: doc.itemsProcessed ?? null,
        activitiesCreated: doc.activitiesCreated ?? null,
        type: doc.type ?? null,
        status: doc.status ?? null,
      },
    });
  } catch (error) {
    console.error('[api/admin/sync] history fetch failed', error);
    return NextResponse.json({ error: 'Fetch failed' }, { status: 500 });
  }
}

/**
 * POST /api/admin/sync
 * Admin-authenticated trigger. Runs the sync pipeline in-process, so no
 * secret is forwarded over HTTP.
 */
export async function POST(req: NextRequest) {
  const session = await verifySession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return errorHandler.wrap(
    async () => {
      const result = await runSync('ADMIN');
      if (!result.ok) {
        return NextResponse.json({ error: 'GitHub API budget exhausted' }, { status: 429 });
      }
      const { syncId, itemsProcessed, activitiesCreated, projectsOutOfScope, duration } = result;
      return NextResponse.json({ success: true, syncId, itemsProcessed, activitiesCreated, projectsOutOfScope, duration });
    },
    'SYNC_ENGINE',
    NextResponse.json({ error: 'Sync failed' }, { status: 500 })
  );
}
