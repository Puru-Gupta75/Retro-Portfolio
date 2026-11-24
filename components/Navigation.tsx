'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sounds } from '@/lib/soundEngine';
import { logEvent } from '@/lib/systemLogger';
import { systemStore } from '@/store/useSystemStore';
import { PRIMARY_NAV, isActivePath, type NavItem } from '@/lib/navigation';

/**
 * Primary navigation: one <nav> landmark, laid out by CSS breakpoint.
 * - < md: fixed bottom tab bar with visible labels and 48px+ targets, padded for
 *   the device safe area.
 * - ≥ md: fixed left rail.
 * There are no single-key shortcuts (WCAG 2.1.4). Ctrl/Cmd+K opens the command palette.
 * In anomaly mode the links keep their real labels and still work, so a
 * visitor on a 404 always has a visible way out.
 */
export const Navigation: React.FC = () => {
  const pathname = usePathname();
  const [systemMode, setSystemMode] = useState(() => systemStore.getState().systemMode);
  const [isAdminActive, setIsAdminActive] = useState(() => systemStore.getState().adminModuleActive);

  useEffect(() => {
    const sync = () => {
      const state = systemStore.getState();
      setSystemMode(state.systemMode);
      setIsAdminActive(state.adminModuleActive);
    };
    const unsubscribe = systemStore.subscribe(sync);
    sync(); // catch changes made by child effects before this subscription existed
    return unsubscribe;
  }, []);

  useEffect(() => {
    logEvent(`NAVIGATED → ${pathname}`, 'ACTION');
  }, [pathname]);

  const anomaly = systemMode === 'ANOMALY';
  const items: NavItem[] = isAdminActive
    ? [...PRIMARY_NAV, { id: '06', label: 'ADMIN', path: '/admin', description: 'Site administration' }]
    : [...PRIMARY_NAV];

  return (
    <nav
      aria-label="Main"
      className={[
        'nav-shell fixed z-100 font-mono',
        // Mobile: bottom tab bar
        'inset-x-0 bottom-0 border-t bg-background/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]',
        // Desktop: left rail
        'md:inset-x-auto md:bottom-auto md:left-0 md:top-0 md:h-dvh md:w-48 md:border-t-0 md:border-r md:bg-transparent md:backdrop-blur-none md:pb-0',
        anomaly ? 'border-red-500/30' : 'border-primary/20',
      ].join(' ')}
    >
      <ul className="flex md:h-full md:flex-col md:justify-center md:gap-1 md:px-4">
        {items.map((item) => {
          const active = !anomaly && isActivePath(pathname, item.path);
          return (
            <li key={item.id} className="flex-1 md:flex-none">
              <Link
                href={item.path}
                aria-current={active ? 'page' : undefined}
                onMouseEnter={() => !anomaly && sounds.playHover()}
                onClick={() => sounds.playClick()}
                className={[
                  'nav-link group flex min-h-12 flex-col items-center justify-center gap-0.5 px-1 py-2 text-xs uppercase tracking-widest',
                  'md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-2 md:text-sm',
                  anomaly
                    ? 'text-red-400 hover:text-red-300'
                    : active
                      ? 'text-primary'
                      : 'text-primary/75 hover:text-primary',
                ].join(' ')}
              >
                <span aria-hidden="true" className="hidden text-xs md:inline">
                  [{item.id}]
                </span>
                <span
                  className={[
                    'nav-label relative px-1.5 py-0.5',
                    active ? 'bg-primary text-black phosphor-glow' : 'group-hover:bg-primary/10',
                  ].join(' ')}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="absolute bottom-6 left-4 hidden text-xs uppercase tracking-wide text-primary/70 md:block">
        <kbd className="font-mono">Ctrl</kbd>+<kbd className="font-mono">K</kbd> · command
      </p>
    </nav>
  );
};
