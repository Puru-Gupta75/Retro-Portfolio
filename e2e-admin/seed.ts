import bcrypt from 'bcryptjs';

/** Emulator helpers for admin tests. Only ever talk to the local demo project. */
export const EMULATOR = 'http://127.0.0.1:8181';
export const PROJECT = 'demo-amber-os';
export const DOCS = `${EMULATOR}/v1/projects/${PROJECT}/databases/(default)/documents`;

export const ADMIN_USER = 'owner-test';
export const ADMIN_PASSWORD = 'correct horse battery staple 2026';

type Value = string | number | boolean | null | Value[] | { [k: string]: Value };

function toFirestore(value: Value): Record<string, unknown> {
  if (value === null) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestore) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toFirestore(v)])) } };
}

const owner = { Authorization: 'Bearer owner' }; // emulator admin access (bypasses rules)

export async function clearEmulator(): Promise<void> {
  const res = await fetch(`${EMULATOR}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`clear failed: ${res.status}`);
}

export async function setDoc(path: string, data: Record<string, Value>): Promise<void> {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toFirestore(v)]));
  const res = await fetch(`${DOCS}/${path}`, { method: 'PATCH', headers: { ...owner, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) });
  if (!res.ok) throw new Error(`setDoc ${path} failed: ${res.status} ${await res.text()}`);
}

export async function listDocs(collection: string): Promise<Array<{ name: string; fields: Record<string, Record<string, unknown>> }>> {
  const res = await fetch(`${DOCS}/${collection}?pageSize=300`, { headers: owner });
  const data = (await res.json()) as { documents?: Array<{ name: string; fields: Record<string, Record<string, unknown>> }> };
  return data.documents ?? [];
}

export async function seedAdmin(): Promise<void> {
  await clearEmulator();
  await setDoc('internal/config', {
    adminUser: ADMIN_USER,
    adminPasswordHash: bcrypt.hashSync(ADMIN_PASSWORD, 10),
    totpEnabled: false,
    totpLastStep: -1,
  });
  await setDoc('projects/101', {
    name: 'admin-fixture-project',
    displayName: 'Admin Fixture Project',
    customDesc: 'A fixture project for admin tests.',
    category: 'DATA',
    isHidden: false,
    isVisible: true,
    sortOrder: 1,
    showRepoLink: false,
    showWebsiteLink: false,
    techStack: { frontend: ['React'], backend: [], database: [], other: [] },
    features: ['FEATURE_A'],
    systemFlow: 'A -> B',
  });
  await setDoc('projects/102', { name: 'hidden-fixture', displayName: 'Hidden Fixture', isHidden: true, isVisible: true, sortOrder: 2 });
  await setDoc('siteConfig/identity', { systemName: 'ADMIN_TEST_PERSON', profileRole: 'TEST_ROLE' });
}
