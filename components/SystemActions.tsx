'use client';

import React, { useState } from 'react';
import { useSystem } from '@/context/SystemContext';

export const SystemActions: React.FC = () => {
  const { resetSystem, setIsBooting } = useSystem();

  const handleRestartBoot = () => {
    setIsBooting(true);
  };

  // Wiping is two-step: the first press asks, the second (Confirm) wipes.
  const [confirmingWipe, setConfirmingWipe] = useState(false);

  const handleClearState = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // Storage blocked (private mode, site data disabled): nothing to wipe.
    }
    window.location.reload();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-mono tracking-[0.3em] opacity-80 uppercase">
        &gt; SYSTEM_OPERATIONS
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <button
          onClick={resetSystem}
          className="py-3 px-4 font-mono text-xs border border-primary/20 hover:border-primary hover:bg-primary/5 transition-colors uppercase"
        >
          [ RESET_SYSTEM ]
        </button>
        <button
          onClick={handleRestartBoot}
          className="py-3 px-4 font-mono text-xs border border-primary/20 hover:border-primary hover:bg-primary/5 transition-colors uppercase"
        >
          [ RESTART_BOOT ]
        </button>
        {!confirmingWipe && (
          <button
            type="button"
            onClick={() => setConfirmingWipe(true)}
            className="py-3 px-4 font-mono text-xs border border-red-400/60 text-red-300 hover:border-red-500 hover:bg-red-500/5 transition-colors uppercase"
          >
            [ WIPE_ALL_DATA ]
          </button>
        )}
      </div>
      {confirmingWipe && (
        <div role="alertdialog" aria-labelledby="wipe-confirm-text" className="border border-red-400/60 p-3 font-mono text-xs space-y-3">
          <p id="wipe-confirm-text" className="text-red-300">
            Clear this site&apos;s saved settings, handle and progress from this browser? This can&apos;t be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirmingWipe(false)}
              className="py-2 px-4 border border-primary/40 hover:border-primary uppercase"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleClearState}
              className="py-2 px-4 border border-red-400/60 text-red-300 hover:border-red-500 hover:bg-red-500/5 uppercase"
            >
              Confirm wipe
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
