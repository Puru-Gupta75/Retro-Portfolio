'use client';

import React, { useEffect, useRef } from 'react';
import { useBootSequence } from '@/hooks/useBootSequence';
import { CrtOverlay } from './CrtOverlay';

interface BootScreenProps {
  onComplete: () => void;
}

/**
 * First-visit boot overlay (home page only, never under reduced motion;
 * gated in AppShell). About 2.4 s long. The visible SKIP button takes focus,
 * and any key, click or tap also skips.
 */
export const BootScreen: React.FC<BootScreenProps> = ({ onComplete }) => {
  const { displayedLogs, isSkipping, bootComplete, skipBoot } = useBootSequence(onComplete);
  const skipRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    skipRef.current?.focus();
  }, []);

  return (
    <div
      className={`boot-screen fixed inset-0 z-999 flex flex-col bg-background p-6 font-mono md:p-12 ${bootComplete ? 'animate-boot-exit' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="AMBER_OS start-up"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="phosphor-glow text-sm uppercase tracking-[0.3em] text-primary">AMBER_OS // BOOT</p>
          <p className="text-xs uppercase tracking-widest text-primary/75">Personal portfolio of Puru Gupta</p>
        </div>
        <button
          ref={skipRef}
          type="button"
          onClick={skipBoot}
          className="min-h-11 border border-primary/50 px-4 text-xs uppercase tracking-widest text-primary hover:bg-primary/10"
        >
          Skip [Esc]
        </button>
      </div>

      <div className="flex-1 space-y-1" role="log" aria-live="polite" aria-label="Boot log">
        {displayedLogs.map((log, i) => (
          <p
            key={i}
            className={`text-sm tracking-wide md:text-base ${log === 'ACCESS_GRANTED' ? 'text-glow font-bold tracking-widest text-primary' : 'text-primary/90'}`}
          >
            {log}
          </p>
        ))}
        {!bootComplete && <span aria-hidden="true" className="boot-cursor inline-block h-4 w-2 bg-primary" />}
      </div>

      <p className="mt-6 text-xs uppercase tracking-widest text-primary/75">
        {isSkipping ? ':: Skipped' : 'Press any key or tap to skip'}
      </p>

      <CrtOverlay />
    </div>
  );
};

export default BootScreen;
