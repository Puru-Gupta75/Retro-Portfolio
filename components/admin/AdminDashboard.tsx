'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProjectEditor } from './ProjectEditor';
import { SiteConfigEditor } from './SiteConfigEditor';

type Tab = 'overview' | 'projects' | 'content' | 'security';
const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects & case studies' },
  { id: 'content', label: 'Site content' },
  { id: 'security', label: 'Security' },
];

async function api<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T }> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  // Session ended (idle timeout, signed out elsewhere): reload to the sign-in page.
  if (res.status === 401 && typeof window !== 'undefined') window.location.reload();
  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, data };
}

/**
 * Admin dashboard: a plain content-management UI, not a terminal. Tabs follow
 * the WAI-ARIA tabs pattern (arrow keys, Home/End).
 */
export function AdminDashboard({ mfa }: { mfa: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ overview: null, projects: null, content: null, security: null });
  const baseId = useId();

  const signOut = async () => {
    await api('/api/admin/logout', { method: 'POST', body: '{}' });
    router.refresh();
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    const index = TABS.findIndex((t) => t.id === tab);
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  return (
    <div className="admin-shell min-h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-primary/20 px-6 py-4">
        <p className="font-mono text-sm font-bold uppercase tracking-widest text-primary">AMBER_OS · Admin</p>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm text-primary underline underline-offset-4">
            View site
          </Link>
          <button type="button" onClick={signOut} className="min-h-11 border border-primary/50 px-4 text-sm text-primary hover:bg-primary/10">
            Sign out
          </button>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl p-6">
        <h1 className="mb-6 font-space text-3xl font-bold text-primary">Dashboard</h1>
        {!mfa && (
          <p className="mb-6 border border-primary/40 p-4 text-sm text-primary">
            Two-factor sign-in is off for this session. Turn it on under <strong>Security</strong> for stronger protection.
          </p>
        )}

        <div role="tablist" aria-label="Admin sections" className="mb-6 flex flex-wrap gap-2 border-b border-primary/20" onKeyDown={onTabKey}>
          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              role="tab"
              id={`${baseId}-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={tab === t.id ? `${baseId}-panel-${t.id}` : undefined}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              className={`min-h-11 px-4 text-sm ${tab === t.id ? 'border-b-2 border-primary font-bold text-primary' : 'text-primary/85 hover:text-primary'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`${baseId}-panel-${tab}`} aria-labelledby={`${baseId}-tab-${tab}`} tabIndex={0}>
          {tab === 'overview' && <Overview />}
          {tab === 'projects' && <ProjectEditor />}
          {tab === 'content' && <SiteConfigEditor />}
          {tab === 'security' && <Security onSignedOutEverywhere={() => router.refresh()} />}
        </div>
      </main>
    </div>
  );
}

interface OverviewData {
  projects: { total: number; published: number; hidden: number; outOfScope: number; featured: number; caseStudies: number };
  lastSync: { at: string | null; type: string | null; status: string | null; items: number | null; withdrawn: number } | null;
  audit: Array<{ action: string; result: string; target?: string; detail?: string; at: number }>;
}

function Overview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState('');
  const [syncState, setSyncState] = useState('');

  const load = useCallback(async () => {
    const res = await api<OverviewData & { error?: string }>('/api/admin/overview');
    if (res.ok) setData(res.data);
    else setError(res.data.error ?? 'Could not load the overview.');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const runSync = async () => {
    setSyncState('Syncing…');
    const res = await api<{ error?: string; itemsProcessed?: number }>('/api/admin/sync', { method: 'POST', body: '{}' });
    setSyncState(res.ok ? `Sync complete: ${res.data.itemsProcessed ?? 0} projects.` : `Sync failed: ${res.data.error ?? res.status}`);
    load();
  };

  if (error) return <p role="alert" className="text-red-300">{error}</p>;
  if (!data) return <p className="text-primary/85">Loading…</p>;

  const stats: Array<[string, number]> = [
    ['Published projects', data.projects.published],
    ['Hidden', data.projects.hidden],
    ['Withdrawn (not public on GitHub)', data.projects.outOfScope],
    ['Featured', data.projects.featured],
    ['Published case studies', data.projects.caseStudies],
  ];

  return (
    <div className="space-y-10">
      <section aria-labelledby="ov-content">
        <h2 id="ov-content" className="mb-4 text-lg font-bold text-primary">Content</h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map(([label, value]) => (
            <div key={label} className="border border-primary/30 p-4">
              <dt className="text-sm text-primary/85">{label}</dt>
              <dd className="text-2xl font-bold text-primary">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="ov-sync">
        <h2 id="ov-sync" className="mb-4 text-lg font-bold text-primary">GitHub sync</h2>
        <p className="mb-3 text-sm text-primary">
          {data.lastSync
            ? `Last sync: ${data.lastSync.at ? new Date(data.lastSync.at).toLocaleString() : 'unknown time'} · ${data.lastSync.type ?? ''} · ${data.lastSync.status ?? ''} · ${data.lastSync.items ?? 0} projects${data.lastSync.withdrawn ? ` · ${data.lastSync.withdrawn} withdrawn` : ''}`
            : 'No sync has run yet.'}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={runSync} className="min-h-11 border border-primary px-4 text-sm font-bold text-primary hover:bg-primary/10">
            Sync now
          </button>
          <p role="status" className="text-sm text-primary">
            {syncState}
          </p>
        </div>
      </section>

      <section aria-labelledby="ov-audit">
        <h2 id="ov-audit" className="mb-4 text-lg font-bold text-primary">Recent activity</h2>
        {data.audit.length === 0 ? (
          <p className="text-sm text-primary/85">No activity recorded yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Recent admin activity, newest first</caption>
            <thead>
              <tr className="border-b border-primary/30 text-primary/85">
                <th scope="col" className="py-2 pr-4">When</th>
                <th scope="col" className="py-2 pr-4">Action</th>
                <th scope="col" className="py-2 pr-4">Result</th>
                <th scope="col" className="py-2">Details</th>
              </tr>
            </thead>
            <tbody>
              {data.audit.map((a, i) => (
                <tr key={`${a.at}-${i}`} className="border-b border-primary/10 text-primary">
                  <td className="py-2 pr-4">{new Date(a.at).toLocaleString()}</td>
                  <td className="py-2 pr-4">{a.action}</td>
                  <td className="py-2 pr-4">{a.result}</td>
                  <td className="py-2">{[a.target, a.detail].filter(Boolean).join(' · ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function Security({ onSignedOutEverywhere }: { onSignedOutEverywhere: () => void }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api<{ enabled: boolean }>('/api/admin/mfa').then((r) => setEnabled(r.ok ? r.data.enabled : null));
  }, []);

  const post = async (body: object) => api<{ error?: string; secret?: string; uri?: string; enabled?: boolean }>('/api/admin/mfa', { method: 'POST', body: JSON.stringify(body) });

  const start = async () => {
    const r = await post({ action: 'setup', password });
    if (r.ok && r.data.secret && r.data.uri) {
      setSetup({ secret: r.data.secret, uri: r.data.uri });
      setMessage('');
    } else setMessage(r.data.error ?? 'Could not start setup.');
  };
  const confirm = async (action: 'enable' | 'disable') => {
    const r = await post({ action, code, password });
    setCode('');
    setPassword('');
    if (r.ok) {
      setEnabled(r.data.enabled ?? false);
      setSetup(null);
      setMessage(action === 'enable' ? 'Two-factor sign-in is now on.' : 'Two-factor sign-in is now off.');
    } else setMessage(r.data.error ?? 'That did not work.');
  };
  const revokeAll = async () => {
    const r = await api<{ revoked?: number }>('/api/admin/sessions', { method: 'DELETE', body: '{}' });
    if (r.ok) onSignedOutEverywhere();
    else setMessage('Could not sign out other sessions.');
  };

  const input = 'border border-primary/40 bg-background px-3 py-2 font-mono text-base text-primary';

  return (
    <div className="space-y-10">
      <section aria-labelledby="sec-mfa" className="space-y-4">
        <h2 id="sec-mfa" className="text-lg font-bold text-primary">Two-factor sign-in (authenticator app)</h2>
        <p className="text-sm text-primary">Status: {enabled === null ? 'unknown' : enabled ? 'on' : 'off'}</p>
        <div className="max-w-sm space-y-1">
          <label htmlFor="mfa-password" className="block text-sm text-primary">
            Current password (required for any two-factor change)
          </label>
          <input
            id="mfa-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
        </div>
        {!enabled && !setup && (
          <button type="button" onClick={start} className="min-h-11 border border-primary px-4 text-sm font-bold text-primary hover:bg-primary/10">
            Set up an authenticator app
          </button>
        )}
        {setup && (
          <div className="space-y-3 border border-primary/30 p-4">
            <p className="text-sm text-primary">
              Add this key to your authenticator app (manual entry, time-based), then enter the 6-digit code it shows.
            </p>
            <p className="break-all font-mono text-base text-primary">{setup.secret.replace(/(.{4})/g, '$1 ').trim()}</p>
            <details className="text-sm text-primary/90">
              <summary>Setup link (otpauth URI)</summary>
              <p className="break-all font-mono">{setup.uri}</p>
            </details>
          </div>
        )}
        {(setup || enabled) && (
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <label htmlFor="mfa-code" className="block text-sm text-primary">
                6-digit code
              </label>
              <input id="mfa-code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} className={input} />
            </div>
            <button
              type="button"
              onClick={() => confirm(setup ? 'enable' : 'disable')}
              className="min-h-11 border border-primary px-4 text-sm font-bold text-primary hover:bg-primary/10"
            >
              {setup ? 'Confirm and turn on' : 'Turn off two-factor sign-in'}
            </button>
          </div>
        )}
        <p role="status" className="text-sm text-primary">
          {message}
        </p>
      </section>

      <section aria-labelledby="sec-sessions" className="space-y-4">
        <h2 id="sec-sessions" className="text-lg font-bold text-primary">Sessions</h2>
        <p className="text-sm text-primary/90">Ends every admin session, including this one.</p>
        <button type="button" onClick={revokeAll} className="min-h-11 border border-red-400/70 px-4 text-sm font-bold text-red-300 hover:bg-red-500/10">
          Sign out everywhere
        </button>
      </section>
    </div>
  );
}
