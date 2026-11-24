'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BootScreen from './BootScreen';
import { HUD } from './HUD';
import { Navigation } from './Navigation';
import { CommandPalette } from './CommandPalette';
import AnomalyTerminal from './AnomalyTerminal';
import { CrtOverlay, CrtLensFilter } from './CrtOverlay';
import { systemStore } from '@/store/useSystemStore';
import { useSystem } from '@/context/SystemContext';
import { sounds } from '@/lib/soundEngine';
import { VISITED_STORAGE_KEY } from '@/lib/settings';

function markVisited(): void {
  try {
    window.localStorage.setItem(VISITED_STORAGE_KEY, 'true');
  } catch {
    /* not persisted; fine */
  }
}

function osPrefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * Application shell: skip link, HUD (banner), primary navigation, main content,
 * CRT presentation layers and the boot / anomaly modes.
 *
 * Layout comes from CSS breakpoints only (no JS device detection), and the
 * document itself scrolls (no inner scroll container), which keeps browser
 * zoom, find-in-page, keyboard scrolling and mobile URL-bar behaviour native.
 * Page content is always rendered, including on the server. The boot screen
 * is an overlay; the app underneath is `inert` while it shows.
 */
export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isBooting, setIsBooting, reducedMotion, settings } = useSystem();
  const [systemMode, setSystemMode] = useState(() => systemStore.getState().systemMode);
  const [showAnomalyFlash, setShowAnomalyFlash] = useState(false);
  const pathname = usePathname();

  // Readiness marker: parent effects run after their children's within one
  // commit, so once this runs the shell and its direct children (the palette
  // shortcut) are hydrated. Route content behind a Suspense boundary may
  // hydrate later; ContactForm has its own gate (submit disabled until
  // hydrated). The e2e helper `gotoReady` waits for this marker.
  useEffect(() => {
    document.documentElement.dataset.hydrated = 'true';
  }, []);

  // System mode subscription (anomaly flash + recovery boot).
  const prevModeRef = useRef(systemMode);
  useEffect(() => {
    let flashTimer: ReturnType<typeof setTimeout> | undefined;
    const sync = () => {
      const next = systemStore.getState().systemMode;
      if (next === 'ANOMALY' && prevModeRef.current !== 'ANOMALY' && !reducedMotion && settings.effects) {
        setShowAnomalyFlash(true);
        flashTimer = setTimeout(() => setShowAnomalyFlash(false), 300);
      }
      prevModeRef.current = next;
      setSystemMode(next);
      if (next === 'BOOT') {
        // Recovery reboot. With reduced motion, skip the animation and reload home.
        if (osPrefersReducedMotion() || document.documentElement.dataset.motion === 'reduced') {
          systemStore.resetAnomalyState();
          // A full reload is intended: recovery restarts the whole app.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = '/';
        } else {
          setIsBooting(true);
        }
      }
    };
    const unsubscribe = systemStore.subscribe(sync);
    // Child effects (e.g. not-found switching to ANOMALY) run before this parent
    // effect subscribes, so pick up any change that already happened.
    sync();
    return () => {
      unsubscribe();
      if (flashTimer) clearTimeout(flashTimer);
    };
  }, [setIsBooting, reducedMotion, settings.effects]);

  // First-visit boot. The pre-paint script decided (home page, first visit, no
  // reduced motion) and set data-boot="pending", so CSS already hides the page.
  useEffect(() => {
    markVisited();
    if (document.documentElement.dataset.boot === 'pending') {
      setIsBooting(true);
      sounds.playStartup();
    }
  }, [setIsBooting]);

  // When the boot overlay closes, start keyboard focus at the content (the Skip
  // button unmounted with it). Runs after the commit that removed `inert`, so the
  // focus call can't land while <main> is still inert.
  const wasBootingRef = useRef(isBooting);
  useEffect(() => {
    if (wasBootingRef.current && !isBooting) document.getElementById('main')?.focus({ preventScroll: true });
    wasBootingRef.current = isBooting;
  }, [isBooting]);

  // Theme attribute for anomaly mode.
  useEffect(() => {
    const root = document.documentElement;
    if (systemMode === 'ANOMALY') root.setAttribute('data-theme', 'anomaly');
    else root.removeAttribute('data-theme');
    return () => root.removeAttribute('data-theme');
  }, [systemMode]);

  const handleBootComplete = () => {
    delete document.documentElement.dataset.boot;
    setIsBooting(false);
    // Recovery from anomaly mode ends with a clean load of the home page.
    if (systemStore.getState().systemMode === 'BOOT') {
      systemStore.resetAnomalyState();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = '/';
    }
  };

  const anomaly = systemMode === 'ANOMALY';

  // The admin is a plain content-management UI with its own layout: no HUD,
  // navigation, CRT layers or boot screen.
  if (pathname === '/admin' || pathname?.startsWith('/admin/')) {
    return (
      <>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </>
    );
  }

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {isBooting && <BootScreen onComplete={handleBootComplete} />}

      {/* `inert` keeps keyboard and screen readers out of the app while the boot overlay shows. */}
      <div className="app-root" inert={isBooting || undefined}>
        <HUD />
        <Navigation />
        {!anomaly && <CommandPalette />}

        <div className="crt-lens-target">
          <main id="main" tabIndex={-1} className="app-main">
            {/* `children` keeps the same position and wrapper in both modes, so a
                mode switch never remounts the route tree (remounting not-found would
                end anomaly mode and re-enter it). */}
            {anomaly && (
              <div className="mx-auto flex max-w-5xl flex-col">
                <div className="mb-8">
                  <div className="mb-4 flex items-center gap-4">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                    <h1 className="anomaly-glow font-mono text-2xl font-bold tracking-wider text-red-400 md:text-3xl">
                      SYSTEM ANOMALY DETECTED
                    </h1>
                  </div>
                  <p className="font-mono text-sm uppercase tracking-widest text-red-300">
                    This page doesn&apos;t exist. Use the links below or the emergency terminal.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href="/" className="anomaly-exit">
                      [ RETURN HOME ]
                    </Link>
                    <Link href="/work" className="anomaly-exit">
                      [ VIEW WORK ]
                    </Link>
                    <button
                      type="button"
                      className="anomaly-exit"
                      onClick={() => document.getElementById('anomaly-terminal-input')?.focus()}
                    >
                      [ USE THE TERMINAL ↓ ]
                    </button>
                  </div>
                </div>
                <AnomalyTerminal />
              </div>
            )}
            {/* Stable slot in both modes (the route fade lives in app/template.tsx). */}
            <div className={anomaly ? 'route-slot' : 'route-slot mx-auto max-w-6xl'}>{children}</div>
          </main>
        </div>

        <CrtOverlay />
        <CrtLensFilter />

        {anomaly && <div className="anomaly-vignette" aria-hidden="true" />}
        {showAnomalyFlash && <div className="anomaly-flash" aria-hidden="true" />}
      </div>
    </>
  );
};
