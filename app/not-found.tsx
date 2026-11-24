'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { systemStore } from '@/store/useSystemStore';
import { logEvent } from '@/lib/systemLogger';

/**
 * Unknown routes switch the shell into ANOMALY mode (AppShell renders the
 * emergency terminal plus visible exit links). Leaving the route by any means
 * (nav link, exit link, back button) restores NORMAL mode.
 */
export default function NotFound() {
  const pathname = usePathname();

  useEffect(() => {
    // Don't re-trigger during the BOOT → NORMAL recovery transition.
    if (systemStore.getState().systemMode === 'NORMAL') {
      logEvent(`404 ERROR → INVALID ROUTE → ${pathname}`, 'ERROR');
      systemStore.setSystemMode('ANOMALY', pathname);
    }
    return () => {
      if (systemStore.getState().systemMode === 'ANOMALY') {
        systemStore.resetAnomalyState();
      }
    };
  }, [pathname]);

  return null;
}
