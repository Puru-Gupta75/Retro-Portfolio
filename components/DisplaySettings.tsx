'use client';

import React, { useId } from 'react';
import { useSystem } from '@/context/SystemContext';

/**
 * Visitor display controls (MODERNISATION_PLAN §9.4). Native checkboxes with
 * visible labels: keyboard and screen-reader support come from the platform.
 * The OS "reduce motion" preference always applies, even with Motion = full.
 */
export const DisplaySettings: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { settings, updateSettings, reducedMotion } = useSystem();
  const baseId = useId();
  const osForcesReduced = reducedMotion && settings.motion !== 'reduced';

  const rows: Array<{
    key: 'effects' | 'motion' | 'lens' | 'audio';
    label: string;
    hint: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
  }> = [
    {
      key: 'effects',
      label: 'CRT effects',
      hint: 'Scanlines, glow and glitch effects.',
      checked: settings.effects,
      onChange: (v) => updateSettings({ effects: v }),
    },
    {
      key: 'motion',
      label: 'Reduce motion',
      hint: osForcesReduced
        ? 'Already on: your device asks for reduced motion.'
        : 'Stops animations and transitions.',
      checked: settings.motion === 'reduced' || osForcesReduced,
      disabled: osForcesReduced,
      onChange: (v) => updateSettings({ motion: v ? 'reduced' : 'full' }),
    },
    {
      key: 'lens',
      label: 'Lens distortion',
      hint: settings.effects
        ? 'Curved-glass distortion. Softens text; off by default.'
        : 'Needs CRT effects turned on.',
      checked: settings.effects && settings.lens,
      disabled: !settings.effects,
      onChange: (v) => updateSettings({ lens: v }),
    },
    {
      key: 'audio',
      label: 'Interface sounds',
      hint: 'Clicks and tones on interaction.',
      checked: settings.audio,
      onChange: (v) => updateSettings({ audio: v }),
    },
  ];

  return (
    <fieldset className="space-y-3 font-mono">
      <legend className={compact ? 'sr-only' : 'mb-3 text-sm uppercase tracking-widest text-primary'}>
        Display settings
      </legend>
      {rows.map((row) => {
        const id = `${baseId}-${row.key}`;
        return (
          <div key={row.key} className="flex items-start gap-3">
            <input
              id={id}
              type="checkbox"
              className="settings-checkbox mt-0.5 h-5 w-5 shrink-0"
              checked={row.checked}
              disabled={row.disabled}
              aria-describedby={`${id}-hint`}
              onChange={(e) => row.onChange(e.target.checked)}
            />
            <div>
              <label htmlFor={id} className="block text-sm text-primary">
                {row.label}
              </label>
              <p id={`${id}-hint`} className="text-xs text-primary/75">
                {row.hint}
              </p>
            </div>
          </div>
        );
      })}
    </fieldset>
  );
};
