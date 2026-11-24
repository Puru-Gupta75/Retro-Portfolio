'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PRIMARY_NAV, resolvePageAlias } from '@/lib/navigation';
import { useSystem } from '@/context/SystemContext';
import { mapProject } from '@/lib/content/model';

interface PaletteItem {
  id: string;
  label: string;
  hint: string;
  group: 'Pages' | 'Projects' | 'Display';
  run: () => void;
}

/**
 * Command palette (Ctrl/Cmd+K): a native modal <dialog> (focus trap, Escape and
 * inert background come from the platform) containing a WAI-ARIA combobox
 * with a listbox of results: pages, projects and display actions. Typing
 * "go <page>" also works. Focus returns to where it was when the palette closes.
 */
export const CommandPalette: React.FC = () => {
  const router = useRouter();
  const { settings, updateSettings } = useSystem();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [projects, setProjects] = useState<Array<{ name: string; slug: string }>>([]);
  const baseId = useId();
  const listId = `${baseId}-list`;

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  // Ctrl/Cmd+K toggles (a modifier shortcut, so WCAG 2.1.4 doesn't apply).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (dialogRef.current?.open) close();
        else {
          returnFocusRef.current = document.activeElement as HTMLElement | null;
          setOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  // Opening reacts to `open` only. It must not re-run on other state (e.g. the
  // project list arriving): between Escape closing the dialog and its async
  // `close` event, `open` is still true, and a re-run would call showModal()
  // again, steal focus into the input and then lose it to <body>.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open || dialog.open) return;
    dialog.showModal();
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
  }, [open]);

  // Project list: fetched the first time the palette opens; a failed request
  // is retried on the next open.
  const projectsRequestedRef = useRef(false);
  useEffect(() => {
    if (!open || projectsRequestedRef.current) return;
    projectsRequestedRef.current = true;
    fetch('/api/projects')
      .then((r) => {
        if (!r.ok) throw new Error(`projects ${r.status}`);
        return r.json();
      })
      .then((data: unknown) => {
        // Same mapping and de-duplication as the server (lib/server/content.ts),
        // so palette links always match the real /work/<slug> pages.
        const seen = new Set<string>();
        setProjects(
          (Array.isArray(data) ? data : [])
            .map((doc) => mapProject(doc as Record<string, unknown>))
            .filter((p) => p.slug && p.name && !seen.has(p.slug) && seen.add(p.slug))
            .map((p) => ({ name: p.name, slug: p.slug })),
        );
      })
      .catch(() => {
        projectsRequestedRef.current = false; // pages and settings still work
      });
  }, [open]);

  // The native dialog emits `close` for Escape, the backdrop and close() alike.
  const onDialogClose = () => {
    setOpen(false);
    returnFocusRef.current?.focus?.();
  };

  const go = useCallback(
    (path: string) => {
      close();
      router.push(path);
    },
    [close, router],
  );

  const items = useMemo<PaletteItem[]>(() => {
    const all: PaletteItem[] = [
      ...PRIMARY_NAV.map((n) => ({ id: `page-${n.id}`, label: n.label, hint: n.description, group: 'Pages' as const, run: () => go(n.path) })),
      ...projects.map((p) => ({ id: `project-${p.slug}`, label: p.name, hint: 'Case study', group: 'Projects' as const, run: () => go(`/work/${p.slug}`) })),
      {
        id: 'display-effects',
        label: settings.effects ? 'Turn CRT effects off' : 'Turn CRT effects on',
        hint: 'Display',
        group: 'Display',
        run: () => updateSettings({ effects: !settings.effects }),
      },
      {
        id: 'display-motion',
        label: settings.motion === 'reduced' ? 'Allow motion' : 'Reduce motion',
        hint: 'Display',
        group: 'Display',
        run: () => updateSettings({ motion: settings.motion === 'reduced' ? 'full' : 'reduced' }),
      },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    const goTarget = q.startsWith('go ') ? resolvePageAlias(q.slice(3)) : undefined;
    const matches = all.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(q));
    if (goTarget) matches.unshift({ id: 'go-command', label: `Go to ${goTarget}`, hint: 'Command', group: 'Pages', run: () => go(goTarget) });
    return matches;
  }, [projects, settings, query, go, updateSettings]);

  useEffect(() => {
    setActive((i) => Math.min(i, Math.max(items.length - 1, 0)));
  }, [items.length]);

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(Math.max(items.length - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[active]?.run();
    }
  };

  const activeId = items[active] ? `${baseId}-opt-${items[active].id}` : undefined;

  // Focus stays in the input, so keep the active option visible ourselves.
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onDialogClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) close(); // backdrop click
      }}
      aria-label="Command palette"
      className="command-palette m-auto w-[min(36rem,calc(100vw-2rem))] border border-primary/50 bg-background p-0 text-primary backdrop:bg-black/80"
    >
      {open && (
        <div className="p-4">
          <label htmlFor={`${baseId}-input`} className="sr-only">
            Search pages, projects and settings
          </label>
          <input
            ref={inputRef}
            id={`${baseId}-input`}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search, or type go work…"
            className="w-full border border-primary/40 bg-background px-3 py-3 font-mono text-base text-primary placeholder:text-primary/70"
          />
          <ul id={listId} role="listbox" aria-label="Results" className="mt-3 max-h-80 overflow-y-auto">
            {items.length === 0 && (
              <li role="presentation" className="px-3 py-2 text-sm text-primary/85">
                No results.
              </li>
            )}
            {items.map((item, index) => (
              <li
                key={item.id}
                id={`${baseId}-opt-${item.id}`}
                role="option"
                aria-selected={index === active}
                onMouseMove={() => setActive(index)}
                onClick={() => item.run()}
                className={`flex cursor-pointer items-center justify-between gap-4 px-3 py-2 font-mono text-sm ${index === active ? 'bg-primary text-black' : 'text-primary'}`}
              >
                <span>{item.label}</span>
                <span className={index === active ? 'text-black/80' : 'text-primary/85'}>{item.group === 'Projects' ? item.hint : item.group}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-primary/85">↑↓ to choose · Enter to open · Esc to close</p>
        </div>
      )}
    </dialog>
  );
};
