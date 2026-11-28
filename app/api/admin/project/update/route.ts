import { NextRequest, NextResponse } from 'next/server';
import { refreshPublicContent } from '@/lib/server/revalidate';
import { getDb } from '@/utils/firestore';
import { findUnsafeUrls } from '@/lib/safeUrl';
import { requireAdmin } from '@/lib/admin/auth';
import { writeAudit } from '@/lib/server/adminStore';
import { CaseStudyInputSchema } from '@/lib/content/caseStudySchema';
import { clientIp } from '@/lib/server/rateLimit';
import { FieldValue } from 'firebase-admin/firestore';
import { writeGuard } from '@/lib/safety/writeGuard';
import { safetyLogger } from '@/lib/safety/logger';
import { isBuiltDate } from '@/lib/content/model';

export async function PATCH(req: NextRequest) {
  try {
    // 1. Verify admin session
    const guard = await requireAdmin(req);
    if ('response' in guard) return guard.response;

    const { id, updates } = await req.json();

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid project ID' }, { status: 400 });
    }

    if (!updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'Missing updates payload' }, { status: 400 });
    }

    // 2. Whitelist-filter: only manual project fields pass through.
    //    GitHub fields are silently dropped — admin cannot overwrite them.
    const filteredUpdates = writeGuard.filterAdminProjectPayload(updates);

    if (Object.keys(filteredUpdates).length === 0) {
      return NextResponse.json(
        { error: 'No valid manual fields provided' },
        { status: 400 }
      );
    }

    // Case studies must match the schema (status, bounded text fields).
    if (filteredUpdates.caseStudy !== undefined) {
      const parsed = CaseStudyInputSchema.safeParse(filteredUpdates.caseStudy);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid case study', issues: parsed.error.issues.map((i) => i.path.join('.') + ': ' + i.message) }, { status: 400 });
      }
      filteredUpdates.caseStudy = parsed.data;
    }

    // Built date: owner-entered month or day ("YYYY-MM" / "YYYY-MM-DD"), or empty to clear.
    if (filteredUpdates.builtDate !== undefined) {
      const value = filteredUpdates.builtDate;
      if (typeof value !== 'string' || (value !== '' && !isBuiltDate(value))) {
        return NextResponse.json({ error: 'Invalid built date (use YYYY-MM or YYYY-MM-DD)' }, { status: 400 });
      }
    }

    // Links must be https/http/mailto or a same-site path.
    const unsafe = findUnsafeUrls(filteredUpdates);
    if (unsafe.length > 0) {
      return NextResponse.json({ error: 'Unsafe URL', fields: unsafe }, { status: 400 });
    }

    // 3. Update Firestore — use update() not set() to preserve all other fields
    const docRef = getDb().collection('projects').doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await docRef.update({
      ...filteredUpdates,
      lastModifiedAt: FieldValue.serverTimestamp(),
      modifiedBy: 'owner',
    });

    // Public pages are statically rendered; refresh them now.
    refreshPublicContent();

    await writeAudit({ action: 'project.update', result: 'success', target: id, detail: Object.keys(filteredUpdates).join(', ') }, clientIp(req.headers));

    await safetyLogger.action(`Admin project update: ${id}`, {
      fields: Object.keys(filteredUpdates),
      admin: 'owner',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[api/admin/project/update]', error);
    await safetyLogger.error(`Admin project update failure`, error);
    return NextResponse.json(
      { error: 'Update failed' },
      { status: 500 }
    );
  }
}
