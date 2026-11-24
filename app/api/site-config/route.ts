import { NextResponse } from 'next/server';
import { getDb } from '@/utils/firestore';
import { toPublicSiteConfig } from '@/lib/server/publicDto';

export const dynamic = 'force-dynamic';

/**
 * GET /api/site-config
 * Returns all static site configuration from Firestore siteConfig collection.
 * Fetches all documents in parallel and returns them as a single merged object.
 */
export async function GET() {
  try {
    const siteConfig = getDb().collection('siteConfig');

    const [
      identitySnap,
      navigationSnap,
      systemStatsSnap,
      skillsSnap,
      experienceSnap,
      educationSnap,
      achievementsSnap,
      uplinkSnap,
      labModulesSnap,
    ] = await Promise.all([
      siteConfig.doc('identity').get(),
      siteConfig.doc('navigation').get(),
      siteConfig.doc('systemStats').get(),
      siteConfig.doc('skills').get(),
      siteConfig.doc('experience').get(),
      siteConfig.doc('education').get(),
      siteConfig.doc('achievements').get(),
      siteConfig.doc('uplink').get(),
      siteConfig.doc('labModules').get(),
    ]);

    // Admin metadata (modifiedBy, lastModifiedAt) is stripped before responding.
    return NextResponse.json(
      toPublicSiteConfig({
        identity: identitySnap.data(),
        navigation: navigationSnap.data(),
        systemStats: systemStatsSnap.data(),
        skills: skillsSnap.data(),
        experience: experienceSnap.data(),
        education: educationSnap.data(),
        achievements: achievementsSnap.data(),
        uplink: uplinkSnap.data(),
        labModules: labModulesSnap.data(),
      })
    );
  } catch (error) {
    console.error('[api/site-config] fetch failed', error);
    return NextResponse.json({ error: 'Failed to fetch site config' }, { status: 500 });
  }
}
