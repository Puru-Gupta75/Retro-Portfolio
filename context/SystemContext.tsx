'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { sounds } from '@/lib/soundEngine';
import {
  type DisplaySettings,
  DEFAULT_SETTINGS,
  readSettings,
  writeSettings,
  applySettingsToDocument,
} from '@/lib/settings';

export type PerformanceMode = 'high' | 'low' | 'auto';

interface SystemState {
  /** Visitor display settings (persisted). */
  settings: DisplaySettings;
  updateSettings: (patch: Partial<DisplaySettings>) => void;
  /** True when motion must be minimised (setting OR OS preference). */
  reducedMotion: boolean;

  performanceMode: PerformanceMode;
  actualPerformance: 'high' | 'low';
  setPerformanceMode: (mode: PerformanceMode) => void;

  isBooting: boolean;
  setIsBooting: (booting: boolean) => void;

  /** Restores default display settings. */
  resetSystem: () => void;
}

const SystemContext = createContext<SystemState | undefined>(undefined);

function detectPerformance(): 'high' | 'low' {
  try {
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const smallScreen = window.matchMedia('(max-width: 1023px)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    return memory < 4 || smallScreen || coarse ? 'low' : 'high';
  } catch {
    return 'high';
  }
}

export const SystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Server render and first client render use defaults; stored settings are
  // applied to <html> by the inline bootstrap script before paint, then
  // loaded into React state here.
  const [settings, setSettings] = useState<DisplaySettings>(DEFAULT_SETTINGS);
  // False until stored settings are loaded, so the defaults never overwrite
  // the attributes the pre-paint script already set on <html>.
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [performanceMode, setPerformanceMode] = useState<PerformanceMode>('auto');
  const [detectedPerformance, setDetectedPerformance] = useState<'high' | 'low'>('high');
  const [isBooting, setIsBooting] = useState(false);

  useEffect(() => {
    // Hydrate from storage after mount (storage is unavailable during SSR).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(readSettings());
    setSettingsLoaded(true);
    setDetectedPerformance(detectPerformance());

    let mq: MediaQueryList | null = null;
    try {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    } catch {
      return;
    }
    const update = () => setOsReducedMotion(mq!.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq!.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    applySettingsToDocument(settings);
    sounds.setEnabled(settings.audio);
  }, [settings, settingsLoaded]);

  const actualPerformance = performanceMode === 'auto' ? detectedPerformance : performanceMode;

  useEffect(() => {
    document.documentElement.setAttribute('data-performance', actualPerformance);
  }, [actualPerformance]);

  const updateSettings = useCallback((patch: Partial<DisplaySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      writeSettings(next);
      return next;
    });
  }, []);

  const resetSystem = useCallback(() => {
    setPerformanceMode('auto');
    setSettings(() => {
      writeSettings(DEFAULT_SETTINGS);
      return { ...DEFAULT_SETTINGS };
    });
  }, []);

  // State-based (not a render-time matchMedia call) so server and client renders match.
  const reducedMotion = osReducedMotion || settings.motion === 'reduced';

  const value = useMemo<SystemState>(
    () => ({
      settings,
      updateSettings,
      reducedMotion,
      performanceMode,
      actualPerformance,
      setPerformanceMode,
      isBooting,
      setIsBooting,
      resetSystem,
    }),
    [settings, updateSettings, reducedMotion, performanceMode, actualPerformance, isBooting, resetSystem],
  );

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
};

export const useSystem = () => {
  const context = useContext(SystemContext);
  if (!context) throw new Error('useSystem must be used within SystemProvider');
  return context;
};
