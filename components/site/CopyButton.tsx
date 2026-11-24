'use client';

import React, { useEffect, useRef, useState } from 'react';

/** Copies text to the clipboard and announces the result (WCAG 4.1.3). */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    if (timer.current) clearTimeout(timer.current);
    // Reset first so a repeated "Copied" is announced again.
    setState('idle');
    let result: 'copied' | 'failed' = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      result = 'failed';
    }
    setState(result);
    timer.current = setTimeout(() => setState('idle'), 2500);
  };

  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-11 items-center border border-primary/60 px-4 font-mono text-sm uppercase tracking-widest text-primary hover:bg-primary/10"
      >
        {label}
      </button>
      <span role="status" aria-live="polite" className="font-mono text-sm text-primary">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed. Select the address instead.' : ''}
      </span>
    </span>
  );
}
