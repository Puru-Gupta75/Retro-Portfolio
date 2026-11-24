'use client';

import React, { useCallback, useEffect, useId, useState } from 'react';
import { useSystem } from '@/context/SystemContext';
import { systemStore } from '@/store/useSystemStore';
import { logEvent } from '@/lib/systemLogger';

type CtxMode = 'auto' | 'high' | 'low';
const MODE_LABEL: Record<CtxMode, string> = { auto: 'Auto', high: 'High', low: 'Low' };

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { effectiveType?: string };
};

interface Snapshot {
  viewport: string;
  dpr: string;
  pointer: string;
  motionPref: string;
  memory: string;
  threads: string;
  network: string;
}

function readSnapshot(): Snapshot {
  const nav = navigator as NavigatorExtras;
  const mq = (q: string) => window.matchMedia?.(q).matches ?? false;
  return {
    viewport: `${window.innerWidth} × ${window.innerHeight} px`,
    dpr: `${Math.round(window.devicePixelRatio * 100) / 100}×`,
    pointer: mq('(pointer: coarse)') ? 'Touch (coarse)' : mq('(pointer: fine)') ? 'Mouse / trackpad (fine)' : 'None reported',
    motionPref: mq('(prefers-reduced-motion: reduce)') ? 'Reduce' : 'No preference',
    memory: typeof nav.deviceMemory === 'number' ? `≈ ${nav.deviceMemory} GB` : 'Not reported',
    threads: typeof nav.hardwareConcurrency === 'number' ? String(nav.hardwareConcurrency) : 'Not reported',
    network: nav.connection?.effectiveType ? nav.connection.effectiveType.toUpperCase() : 'Not reported',
  };
}

/**
 * Browser diagnostics: every value is a real reading from this browser, and
 * each row names where it comes from. Nothing is simulated or estimated by the
 * site. Readings that update (frame rate, session time) can be paused
 * (WCAG 2.2.2), and pause automatically with Reduce motion.
 */
export const SystemMetrics: React.FC = () => {
  const { performanceMode, setPerformanceMode, actualPerformance, reducedMotion } = useSystem();
  const ids = useId();
  const [paused, setPaused] = useState(false);
  const live = !paused && !reducedMotion;
  const [fps, setFps] = useState<number | null>(null);
  const [session, setSession] = useState(0);
  const [snap, setSnap] = useState<Snapshot | null>(null);

  // Static readings, refreshed on resize (read after mount: the server can't know them).
  useEffect(() => {
    const update = () => setSnap(readSnapshot());
    update();
    window.addEventListener('resize', update);
    // OS preferences can change while the page is open.
    const queries = ['(prefers-reduced-motion: reduce)', '(pointer: coarse)'].map((q) => window.matchMedia?.(q)).filter(Boolean) as MediaQueryList[];
    queries.forEach((mq) => mq.addEventListener('change', update));
    return () => {
      window.removeEventListener('resize', update);
      queries.forEach((mq) => mq.removeEventListener('change', update));
    };
  }, []);

  // Frame rate: frames counted with requestAnimationFrame over each second.
  useEffect(() => {
    if (!live) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const loop = () => {
      frames++;
      const now = performance.now();
      if (now >= last + 1000) {
        const measured = Math.round((frames * 1000) / (now - last));
        setFps(measured);
        systemStore.setFPS(measured);
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [live]);

  // Session time: seconds since this tab opened the site.
  useEffect(() => {
    const update = () => setSession(systemStore.getUptime());
    update();
    if (!live) return;
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [live]);

  const handleMode = useCallback(
    (m: CtxMode) => {
      setPerformanceMode(m);
      logEvent(`PERFORMANCE MODE → ${m.toUpperCase()}`, 'ACTION');
    },
    [setPerformanceMode],
  );

  const hms = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');

  const rows: Array<{ label: string; value: string; source: string }> = [
    { label: 'Frame rate', value: fps === null ? '—' : `${fps} fps`, source: 'Measured: animation frames per second (capped by your display)' },
    { label: 'Session', value: hms(session), source: 'Measured: time since this tab opened the site' },
    { label: 'Viewport', value: snap?.viewport ?? '—', source: 'Browser: window size in CSS pixels' },
    { label: 'Pixel ratio', value: snap?.dpr ?? '—', source: 'Browser: devicePixelRatio' },
    { label: 'Pointer', value: snap?.pointer ?? '—', source: 'Browser: pointer media query' },
    { label: 'Motion setting', value: snap?.motionPref ?? '—', source: 'Your OS: prefers-reduced-motion' },
    { label: 'Logical processors', value: snap?.threads ?? '—', source: 'Browser: hardwareConcurrency' },
    { label: 'Device memory', value: snap?.memory ?? '—', source: 'Browser: deviceMemory (rounded on purpose; Chromium only)' },
    { label: 'Network type', value: snap?.network ?? '—', source: 'Browser estimate: connection.effectiveType (Chromium only)' },
    { label: 'Effects quality', value: `${MODE_LABEL[performanceMode]} → ${actualPerformance === 'low' ? 'Low' : 'High'}`, source: 'Site setting below' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={live ? 'status status-ok' : 'status status-idle'}>{live ? 'Live' : reducedMotion ? 'Paused (reduce motion)' : 'Paused'}</p>
        <button type="button" className="btn" onClick={() => setPaused((p) => !p)} disabled={reducedMotion} aria-pressed={paused}>
          Pause readings
        </button>
      </div>

      <div className="panel overflow-hidden">
        <dl className="divide-y divide-primary/10">
          {rows.map((r) => (
            <div key={r.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_9rem_minmax(0,1fr)] sm:items-baseline sm:gap-4">
              <dt className="font-mono text-xs uppercase tracking-[0.16em] text-meta">{r.label}</dt>
              <dd className="font-mono text-sm font-bold tabular-nums text-primary">{r.value}</dd>
              <dd className="font-mono text-xs text-meta">{r.source}</dd>
            </div>
          ))}
        </dl>
      </div>

      <fieldset>
        <legend className="sys-label mb-3">
          <span aria-hidden="true">&gt; </span>Effects quality
        </legend>
        <div className="segmented">
          {(['auto', 'high', 'low'] as CtxMode[]).map((m) => (
            <React.Fragment key={m}>
              <input type="radio" id={`${ids}-${m}`} name={`${ids}-mode`} checked={performanceMode === m} onChange={() => handleMode(m)} />
              <label htmlFor={`${ids}-${m}`}>{MODE_LABEL[m]}</label>
            </React.Fragment>
          ))}
        </div>
        <p className="mt-2 font-mono text-xs text-meta">Low turns off the phosphor glow and lightens the scanlines. Auto picks Low on screens under 1024 px, touch devices, or devices reporting under 4 GB of memory.</p>
      </fieldset>
    </div>
  );
};
