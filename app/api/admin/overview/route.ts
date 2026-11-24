import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin/auth';
import { getDb } from '@/utils/firestore';
import { recentAudit } from '@/lib/server/adminStore';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/overview: real figures only (no invented "health" metrics):
 * project counts by visibility, the last sync record and recent audit events.
 */
export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if ('response' in guard) return guard.response;
  try {
    const [projects, lastSync, audit] = await Promise.all([
      getDb().collection('projects').select('isHidden', 'isVisible', 'syncScope', 'isFeatured', 'caseStudy.status').get(),
      getDb().collection('syncHistory').orderBy('timestamp', 'desc').limit(1).get(),
      recentAudit(15),
    ]);
    let published = 0;
    let hidden = 0;
    let outOfScope = 0;
    let featured = 0;
    let caseStudies = 0;
    for (const doc of projects.docs) {
      const d = doc.data();
      if (d.syncScope === 'out') outOfScope++;
      else if (d.isHidden === true || d.isVisible === false) hidden++;
      else published++;
      if (d.isFeatured === true) featured++;
      if (d.caseStudy?.status === 'published') caseStudies++;
    }
    const sync = lastSync.docs[0]?.data();
    return NextResponse.json({
      projects: { total: projects.size, published, hidden, outOfScope, featured, caseStudies },
      lastSync: sync
        ? {
            at: sync.timestamp?.toDate?.()?.toISOString() ?? null,
            type: sync.type ?? null,
            status: sync.status ?? null,
            items: sync.itemsProcessed ?? null,
            withdrawn: sync.projectsOutOfScope ?? 0,
          }
        : null,
      audit,
    });
  } catch (error) {
    console.error('[admin/overview]', error);
    return NextResponse.json({ error: 'Overview unavailable.' }, { status: 500 });
  }
}
