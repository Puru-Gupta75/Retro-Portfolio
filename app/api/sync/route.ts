import { NextResponse } from 'next/server';
import { runSync } from '@/lib/sync/run';
import { authorizeSyncRequest } from '@/lib/server/syncAuth';
import { errorHandler } from '@/lib/safety/errorHandler';

export const dynamic = 'force-dynamic';

/**
 * Scheduled sync entry point.
 *
 * Requires `Authorization: Bearer <CRON_SECRET>`. This is the header Vercel Cron sends
 * when CRON_SECRET is set, and any external scheduler can send it too.
 * GET is accepted because Vercel Cron invokes with GET; POST keeps existing
 * schedulers working once they send the bearer header.
 * The admin dashboard does not call this route; it runs the pipeline directly.
 */
async function handle(req: Request) {
  const auth = authorizeSyncRequest(req.headers);
  if (!auth.ok) {
    if (auth.reason === 'not-configured') {
      console.error('[api/sync] CRON_SECRET is not configured; refusing all requests');
      return NextResponse.json({ error: 'Sync not configured' }, { status: 503 });
    }
    // Console only: a Firestore log write per anonymous request would let anyone
    // script database cost.
    console.warn('[api/sync] unauthorized sync attempt rejected');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return errorHandler.wrap(
    async () => {
      const result = await runSync('CRON');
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

export const GET = handle;
export const POST = handle;
