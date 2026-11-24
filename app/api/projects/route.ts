import { NextResponse } from 'next/server';
import { toPublicProjects } from '@/lib/server/publicDto';
import { loadProjectDocs } from '@/lib/server/contentSource';

export const dynamic = 'force-dynamic';

/**
 * GET /api/projects
 * Public, allow-listed project list. Hidden, not-visible and out-of-scope
 * projects are filtered out on the server; admin metadata is never included.
 */
export async function GET() {
  try {
    return NextResponse.json(toPublicProjects(await loadProjectDocs()));
  } catch (error) {
    console.error('[api/projects] fetch failed', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}
