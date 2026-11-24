import { NextRequest, NextResponse } from 'next/server';
import { refreshPublicContent } from '@/lib/server/revalidate';
import { getDb } from '@/utils/firestore';
import { findUnsafeUrls } from '@/lib/safeUrl';
import { requireAdmin } from '@/lib/admin/auth';
import { writeAudit } from '@/lib/server/adminStore';
import { clientIp } from '@/lib/server/rateLimit';
import { FieldValue } from 'firebase-admin/firestore';
import { safetyLogger } from '@/lib/safety/logger';

const ALLOWED_DOCS = [
  'identity',
  'skills',
  'experience',
  'education',
  'achievements',
  'uplink',
] as const;

type AllowedDoc = (typeof ALLOWED_DOCS)[number];

/**
 * GET /api/admin/site-config?doc=identity
 * Returns a single siteConfig document. Requires admin session.
 */
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdmin(req);
    if ('response' in guard) return guard.response;

    const doc = req.nextUrl.searchParams.get('doc') as AllowedDoc | null;
    if (!doc || !ALLOWED_DOCS.includes(doc)) {
      return NextResponse.json({ error: 'Invalid or missing doc param' }, { status: 400 });
    }

    const snap = await getDb().collection('siteConfig').doc(doc).get();
    return NextResponse.json(snap.exists ? snap.data() : {});
  } catch (error) {
    console.error('[api/admin/site-config]', error);
    return NextResponse.json({ error: 'Fetch failed' }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/site-config
 * Body: { doc: AllowedDoc, updates: object }
 * Merges updates into the specified siteConfig document.
 */
export async function PATCH(req: NextRequest) {
  try {
    const guard = await requireAdmin(req);
    if ('response' in guard) return guard.response;

    const body = await req.json();
    const { doc, updates } = body as { doc: AllowedDoc; updates: Record<string, any> };

    if (!doc || !ALLOWED_DOCS.includes(doc)) {
      return NextResponse.json({ error: 'Invalid or missing doc param' }, { status: 400 });
    }
    if (!updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'Missing updates payload' }, { status: 400 });
    }

    // statusMsgs and errors on the uplink doc are manual-edit-only — strip them from API writes
    if (doc === 'uplink') {
      delete updates.statusMsgs;
      delete updates.errors;
    }

    // Reject javascript:/data: and other unsafe links anywhere in the payload.
    const unsafe = findUnsafeUrls(updates);
    if (unsafe.length > 0) {
      return NextResponse.json({ error: 'Unsafe URL', fields: unsafe }, { status: 400 });
    }

    await getDb().collection('siteConfig').doc(doc).set(
      { ...updates, lastModifiedAt: FieldValue.serverTimestamp(), modifiedBy: 'owner' },
      { merge: true }
    );

    // Public pages are statically rendered; refresh them now.
    refreshPublicContent();
    await writeAudit({ action: 'site-config.update', result: 'success', target: doc, detail: Object.keys(updates).join(', ') }, clientIp(req.headers));

    await safetyLogger.action(`Admin siteConfig update: ${doc}`, {
      fields: Object.keys(updates),
      admin: 'owner',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[api/admin/site-config]', error);
    await safetyLogger.error('Admin siteConfig update failure', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
