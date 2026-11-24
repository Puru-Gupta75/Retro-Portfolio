'use client';

import React, { useEffect } from 'react';
import { logEvent } from '@/lib/systemLogger';
import { COMMAND_REGISTRY } from '@/lib/command/registry';
import { SystemMetrics } from '@/components/SystemMetrics';
import { SystemLogs } from '@/components/SystemLogs';
import { CommandTerminal } from '@/components/CommandTerminal';
import { DisplaySettings } from '@/components/DisplaySettings';
import { SystemActions } from '@/components/SystemActions';
import { BuiltWithLink } from '@/components/BuiltWithLink';
import { PageHeader, Section } from '@/components/site/ui';

// Visible command reference (recognition rather than recall): generated from
// the registry, so it can never list a command that doesn't exist.
const COMMANDS = Object.values(COMMAND_REGISTRY)
  .filter((c) => !c.hidden && c.name !== 'fix')
  .map((c) => ({ name: c.name, description: c.description.toLowerCase().replace(/^\w/, (ch) => ch.toUpperCase()) }));

export default function LabPage() {
  useEffect(() => {
    logEvent('LAB ONLINE', 'INFO');
  }, []);

  return (
    <div>
      <PageHeader
        label="LAB/EXPERIMENTS"
        title="Lab"
        intro={
          <>
            <p>The experimental side of AMBER_OS: a command terminal, mini-games, live readings from your browser, and display settings.</p>
            <div className="mt-3">
              <BuiltWithLink />
            </div>
          </>
        }
      />

      <Section id="lab-display" title="Display">
        <div className="panel max-w-md p-5">
          <DisplaySettings compact />
        </div>
      </Section>

      <Section id="lab-terminal" title="Terminal">
        <p className="mb-4 font-mono text-sm text-meta md:hidden">The terminal needs a keyboard; open the Lab on a desktop to use it.</p>
        <div className="hidden grid-cols-1 items-start gap-8 md:grid md:grid-cols-2">
          <SystemLogs />
          <CommandTerminal />
        </div>
        <details className="panel mt-6 p-4">
          <summary className="min-h-6 font-mono text-sm uppercase tracking-[0.16em] text-primary">Command reference ({COMMANDS.length})</summary>
          <dl className="mt-4 grid gap-x-6 gap-y-2 font-mono text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
            {COMMANDS.map((c) => (
              <React.Fragment key={c.name}>
                <dt className="text-primary">{c.name}</dt>
                <dd className="text-meta">{c.description}</dd>
              </React.Fragment>
            ))}
          </dl>
        </details>
      </Section>

      <Section id="lab-diagnostics" title="Diagnostics">
        <p className="prose-text mb-5 text-base">Live readings from your browser. Each row says where its value comes from; nothing here is simulated.</p>
        <SystemMetrics />
      </Section>

      <section aria-label="Reset" className="border-t border-primary/15 pt-6">
        <SystemActions />
      </section>
    </div>
  );
}
