'use client';

import React, { useEffect } from 'react';
import { logEvent } from '@/lib/systemLogger';
import { SystemMetrics } from '@/components/SystemMetrics';
import { SystemLogs } from '@/components/SystemLogs';
import { CommandTerminal } from '@/components/CommandTerminal';
import { DisplaySettings } from '@/components/DisplaySettings';
import { SystemActions } from '@/components/SystemActions';
import { SystemPanel } from '@/components/system/SystemPanel';

export default function LabPage() {
  useEffect(() => {
    logEvent('LAB ONLINE', 'INFO');
  }, []);

  return (
    <div className="space-y-12">
      <header className="space-y-3">
        <h1 className="font-space text-4xl font-bold uppercase tracking-[-0.04em] text-glow md:text-6xl">&gt; LAB</h1>
        <p className="max-w-2xl font-mono text-base leading-relaxed text-primary/90">
          The experimental side of AMBER_OS: a command terminal, mini-games, live readings from your browser, and display
          settings.
        </p>
      </header>

      <section aria-labelledby="lab-display" className="space-y-4">
        <h2 id="lab-display" className="font-mono text-sm uppercase tracking-[0.3em] text-primary/90">
          Display
        </h2>
        <div className="max-w-md border border-primary/20 p-5">
          <DisplaySettings compact />
        </div>
      </section>

      <section aria-labelledby="lab-terminal" className="space-y-4">
        <h2 id="lab-terminal" className="font-mono text-sm uppercase tracking-[0.3em] text-primary/90">
          Terminal
        </h2>
        <p className="font-mono text-sm text-primary/80 md:hidden">The terminal needs a keyboard; open the Lab on a desktop to use it.</p>
        <div className="hidden grid-cols-1 items-start gap-8 md:grid md:grid-cols-2">
          <SystemLogs />
          <CommandTerminal />
        </div>
      </section>

      <section aria-labelledby="lab-diagnostics" className="space-y-4">
        <h2 id="lab-diagnostics" className="font-mono text-sm uppercase tracking-[0.3em] text-primary/90">
          Diagnostics <span className="normal-case tracking-normal text-primary/75">(live readings from your browser)</span>
        </h2>
        <SystemMetrics />
      </section>

      <section aria-labelledby="lab-sync" className="space-y-4">
        <h2 id="lab-sync" className="font-mono text-sm uppercase tracking-[0.3em] text-primary/90">
          Sync engine
        </h2>
        <SystemPanel />
      </section>

      <section className="border-t border-primary/10 pt-6">
        <SystemActions />
      </section>
    </div>
  );
}
