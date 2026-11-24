'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { systemStore } from '@/store/useSystemStore';
import { DisplaySettings } from './DisplaySettings';

const CRITICAL_MESSAGES = ['SYSTEM FAILURE', 'CORE BREACH', 'MEMORY LEAK', 'STACK OVERFLOW', 'KERNEL PANIC'];

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => n.toString().padStart(2, '0')).join(':');
}

/**
 * Top status bar (banner landmark). It holds the site identity (a link home), a
 * decorative clock and session timer (the visitor's own clock, not system
 * telemetry), and the Display settings disclosure.
 */
export const HUD: React.FC = () => {
  const [time, setTime] = useState('--:--:--');
  const [uptime, setUptime] = useState(0);
  const [systemMode, setSystemMode] = useState(() => systemStore.getState().systemMode);
  const [anomalyRoute, setAnomalyRoute] = useState(() => systemStore.getState().anomalyRoute);
  const [traceId, setTraceId] = useState('ERR_000000');
  const [criticalMessage, setCriticalMessage] = useState(CRITICAL_MESSAGES[0]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const prevModeRef = useRef(systemStore.getState().systemMode);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => {
      setTime(new Date().toLocaleTimeString('en-GB', { hour12: false }));
      setUptime(systemStore.getUptime());
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const sync = () => {
      const state = systemStore.getState();
      setAnomalyRoute(state.anomalyRoute);
      if (state.systemMode === 'ANOMALY' && prevModeRef.current !== 'ANOMALY') {
        setTraceId(`ERR_${Math.random().toString(36).substring(2, 8).toUpperCase()}`);
        setCriticalMessage(CRITICAL_MESSAGES[Math.floor(Math.random() * CRITICAL_MESSAGES.length)]);
      }
      prevModeRef.current = state.systemMode;
      setSystemMode(state.systemMode);
    };
    const unsubscribe = systemStore.subscribe(sync);
    sync(); // catch changes made by child effects before this subscription existed
    return unsubscribe;
  }, []);

  // Close the settings panel on Escape (focus returns to the button) or outside click.
  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      // Only when focus is in the panel or on its button, so Escape keeps working
      // for other UI (e.g. the command palette).
      const active = document.activeElement;
      const withinDisclosure = !!active && (panelRef.current?.contains(active) || buttonRef.current === active);
      if (e.key === 'Escape' && withinDisclosure) {
        setSettingsOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [settingsOpen]);

  const anomaly = systemMode === 'ANOMALY';

  return (
    <header
      className={[
        'hud-bar fixed inset-x-0 top-0 z-110 flex h-12 items-center justify-between gap-4 border-b px-4 font-mono text-xs uppercase tracking-widest',
        'bg-background/90 backdrop-blur-sm md:px-6',
        anomaly ? 'border-red-500/30 text-red-400' : 'border-primary/15 text-primary',
      ].join(' ')}
    >
      <Link href="/" className="hud-brand flex min-h-11 items-center gap-2 font-bold">
        <span>PURU_GUPTA</span>
        <span aria-hidden="true" className="hidden sm:inline">
          {'// AMBER_OS'}
        </span>
      </Link>

      <div aria-hidden="true" className="hidden flex-1 justify-center gap-6 lg:flex">
        {anomaly ? (
          <>
            <span>TRACE: {traceId}</span>
            <span>ROUTE: {anomalyRoute || 'UNKNOWN'}</span>
            <span>{criticalMessage}</span>
          </>
        ) : (
          <>
            <span>LOC: DELHI_IN</span>
            <span>TIME: {time}</span>
            <span>SESSION: {formatUptime(uptime)}</span>
          </>
        )}
      </div>

      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={settingsOpen}
          aria-controls="display-settings-panel"
          onClick={() => setSettingsOpen((open) => !open)}
          className="hud-button min-h-11 border border-current/40 px-3 text-xs uppercase tracking-widest hover:bg-primary/10"
        >
          Display
        </button>
        {settingsOpen && (
          <div
            ref={panelRef}
            id="display-settings-panel"
            className="absolute right-0 top-full mt-2 w-72 border border-primary/30 bg-background p-4 normal-case tracking-normal text-primary shadow-lg"
          >
            <DisplaySettings />
          </div>
        )}
      </div>
    </header>
  );
};
