import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getDb } from '@/utils/firestore';

/**
 * Raw content access for public routes: Firestore in every real deployment.
 *
 * For local development and automated UI checks without database credentials,
 * a JSON fixture directory can be supplied with CONTENT_FIXTURE_DIR. It is used
 * only when FIREBASE_SERVICE_ACCOUNT is NOT set, so a configured deployment can
 * never read fixtures. Fixture data still passes through the public DTOs.
 *
 *   <dir>/projects.json     array of project docs (with repoId)
 *   <dir>/site-config.json  { identity: {...}, skills: {...}, ... }
 */
function fixtureDir(): string | null {
  // Never on a configured or production deployment (defence in depth).
  if (process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIRESTORE_EMULATOR_HOST || process.env.VERCEL_ENV === 'production') return null;
  const dir = process.env.CONTENT_FIXTURE_DIR;
  return dir ? path.resolve(dir) : null;
}

async function readFixture<T>(file: string): Promise<T> {
  const dir = fixtureDir()!;
  // Dev/test-only path: excluded from output file tracing so deployments don't bundle the project.
  return JSON.parse(await readFile(path.join(/* turbopackIgnore: true */ dir, file), 'utf8')) as T;
}

export const SITE_CONFIG_SECTIONS = [
  'identity',
  'navigation',
  'systemStats',
  'skills',
  'experience',
  'education',
  'achievements',
  'uplink',
  'labModules',
] as const;

export type RawDoc = Record<string, unknown>;

export async function loadProjectDocs(): Promise<RawDoc[]> {
  if (fixtureDir()) return readFixture<RawDoc[]>('projects.json');
  const snapshot = await getDb().collection('projects').get();
  return snapshot.docs.map((doc) => ({ ...doc.data(), repoId: doc.id }));
}

export async function loadSiteConfigDocs(): Promise<Record<string, RawDoc | undefined>> {
  if (fixtureDir()) return readFixture<Record<string, RawDoc | undefined>>('site-config.json');
  const collection = getDb().collection('siteConfig');
  const snaps = await Promise.all(SITE_CONFIG_SECTIONS.map((name) => collection.doc(name).get()));
  return Object.fromEntries(SITE_CONFIG_SECTIONS.map((name, i) => [name, snaps[i].data()]));
}
