import { NextResponse } from 'next/server';
import { getDb } from '@/utils/firestore';
import { toPublicProjects } from '@/lib/server/publicDto';

export const dynamic = 'force-dynamic';

/**
 * GET /api/projects
 * Public, allow-listed project list. Hidden and not-visible projects are
 * filtered out on the server; admin metadata is never included.
 */
export async function GET() {
  try {
    const snapshot = await getDb().collection('projects').get();
    const docs = snapshot.docs.map((doc) => ({ ...doc.data(), repoId: doc.id }));
    return NextResponse.json(toPublicProjects(docs));
  } catch (error) {
    console.error('[api/projects] fetch failed', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}
