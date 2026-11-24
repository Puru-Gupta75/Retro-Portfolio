import 'server-only';
import { hashKey } from './rateLimit.ts';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getDb } from '@/utils/firestore';
import type { SessionRecord } from './session';

/**
 * Firestore persistence for admin sessions, admin configuration and the audit
 * log. Every collection here is server-only: deny-all security rules, and
 * never exposed through public APIs.
 */

// ── Sessions: adminSessions/{sha256(sessionId)} ─────────────────────────────
const sessions = () => getDb().collection('adminSessions');

export async function storeSession(docId: string, record: SessionRecord): Promise<void> {
  // `ttlAt` lets a Firestore TTL policy delete expired sessions (clean-up only).
  await sessions().doc(docId).set({ ...record, ttlAt: Timestamp.fromMillis(record.expiresAt) });
}

export async function loadSession(docId: string): Promise<SessionRecord | null> {
  const snap = await sessions().doc(docId).get();
  if (!snap.exists) return null;
  const d = snap.data()!;
  // Fail closed on malformed records (e.g. a partial document).
  const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
  if (!finite(d.createdAt) || !finite(d.lastSeenAt) || !finite(d.expiresAt) || d.actor !== 'owner') return null;
  return { actor: 'owner', createdAt: d.createdAt, lastSeenAt: d.lastSeenAt, expiresAt: d.expiresAt, mfa: d.mfa === true };
}

/** update() (not merge-set): it fails if the session was deleted, so a touch can never resurrect it. */
export async function touchSession(docId: string, now: number): Promise<void> {
  await sessions().doc(docId).update({ lastSeenAt: now });
}


/** Deletes every session except `keepDocId` (used when security settings change). */
export async function deleteOtherSessions(keepDocId: string): Promise<number> {
  const snap = await sessions().get();
  const others = snap.docs.filter((d) => d.id !== keepDocId);
  for (let i = 0; i < others.length; i += 450) {
    const batch = getDb().batch();
    others.slice(i, i + 450).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  return others.length;
}

export async function deleteSession(docId: string): Promise<void> {
  await sessions().doc(docId).delete();
}

export async function deleteAllSessions(): Promise<number> {
  const snap = await sessions().get();
  for (let i = 0; i < snap.docs.length; i += 450) {
    const batch = getDb().batch();
    snap.docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  return snap.size;
}

// ── Admin configuration: internal/config ────────────────────────────────────
export interface AdminConfig {
  adminUser: string;
  adminPasswordHash: string;
  totpEnabled: boolean;
  totpSecretSealed?: string;
  totpPendingSealed?: string;
  totpLastStep: number;
}

const configRef = () => getDb().collection('internal').doc('config');

export async function loadAdminConfig(): Promise<AdminConfig | null> {
  const snap = await configRef().get();
  if (!snap.exists) return null;
  const d = snap.data()!;
  if (typeof d.adminUser !== 'string' || typeof d.adminPasswordHash !== 'string') return null;
  return {
    adminUser: d.adminUser,
    adminPasswordHash: d.adminPasswordHash,
    totpEnabled: d.totpEnabled === true,
    totpSecretSealed: typeof d.totpSecretSealed === 'string' ? d.totpSecretSealed : undefined,
    totpPendingSealed: typeof d.totpPendingSealed === 'string' ? d.totpPendingSealed : undefined,
    totpLastStep: typeof d.totpLastStep === 'number' ? d.totpLastStep : -1,
  };
}

export async function updateAdminConfig(fields: Partial<Omit<AdminConfig, 'adminUser'>> & Record<string, unknown>): Promise<void> {
  const update: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) update[k] = v === undefined ? FieldValue.delete() : v;
  await configRef().set(update, { merge: true });
}

/**
 * Records a TOTP step as used, atomically, so the same code can't be accepted
 * twice even by concurrent requests. Returns false if the step was already used.
 */
export async function consumeTotpStep(step: number): Promise<boolean> {
  return getDb().runTransaction(async (tx) => {
    const snap = await tx.get(configRef());
    const last = typeof snap.get('totpLastStep') === 'number' ? (snap.get('totpLastStep') as number) : -1;
    if (step <= last) return false;
    tx.set(configRef(), { totpLastStep: step }, { merge: true });
    return true;
  });
}

// ── Audit log: auditLog/{auto} ──────────────────────────────────────────────
export interface AuditEntry {
  action: string;
  result: 'success' | 'failure';
  target?: string;
  detail?: string;
}

/**
 * Appends an audit event. Never stores passwords, codes, tokens, session ids or
 * message bodies; the client IP is stored only as a truncated hash.
 */
export async function writeAudit(entry: AuditEntry, ip?: string): Promise<void> {
  try {
    await getDb()
      .collection('auditLog')
      .add({
        ...entry,
        actor: 'owner',
        at: Date.now(),
        // Keyed hash (HMAC with a server secret): a plain hash of an IPv4 address is reversible.
        ipHash: ip ? hashKey(['audit', ip]).slice(0, 16) : null,
        ttlAt: Timestamp.fromMillis(Date.now() + 365 * 24 * 60 * 60 * 1000),
      });
  } catch (error) {
    console.error('[audit] write failed', error);
  }
}

export async function recentAudit(limit = 20): Promise<Array<AuditEntry & { at: number }>> {
  const snap = await getDb().collection('auditLog').orderBy('at', 'desc').limit(limit).get();
  return snap.docs.map((d) => {
    const x = d.data();
    return { action: x.action, result: x.result, target: x.target, detail: x.detail, at: x.at };
  });
}
