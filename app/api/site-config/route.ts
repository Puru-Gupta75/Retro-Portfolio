import { NextResponse } from 'next/server';
import { toPublicSiteConfig } from '@/lib/server/publicDto';
import { loadSiteConfigDocs } from '@/lib/server/contentSource';

export const dynamic = 'force-dynamic';

/**
 * GET /api/site-config
 * Public site configuration. Admin metadata (modifiedBy, lastModifiedAt) is
 * stripped before responding.
 */
export async function GET() {
  try {
    return NextResponse.json(toPublicSiteConfig(await loadSiteConfigDocs()));
  } catch (error) {
    console.error('[api/site-config] fetch failed', error);
    return NextResponse.json({ error: 'Failed to fetch site config' }, { status: 500 });
  }
}
