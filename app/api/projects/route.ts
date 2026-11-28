import { NextResponse } from 'next/server';
import { toPublicProjects } from '@/lib/server/publicDto';
import { loadProjectDocs } from '@/lib/server/contentSource';
import { EXTERNAL_PROJECT_DOCS } from '@/lib/content/external';

export const dynamic = 'force-dynamic';

/**
 * GET /api/projects
 * Public, allow-listed project list. Hidden, not-visible and out-of-scope
 * projects are filtered out on the server; admin metadata is never included.
 * Client projects (content/external-projects.json) are appended.
 */
export async function GET() {
  try {
    // Client work without a public repository is curated in the repo and already public.
    return NextResponse.json([...toPublicProjects(await loadProjectDocs()), ...EXTERNAL_PROJECT_DOCS]);
  } catch (error) {
    console.error('[api/projects] fetch failed', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}
