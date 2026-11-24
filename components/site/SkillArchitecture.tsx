'use client';

import React, { useId, useState } from 'react';
import type { SkillGroup } from '@/lib/content/model';
import { stackHasSkill } from '@/lib/content/skills';

type Mode = 'tree' | 'matrix';

/**
 * Skills as a file tree (grouped) or a matrix against projects. The matrix
 * marks a cell only when that project's own tech stack lists the skill
 * (lib/content/skills.ts), so it is derived from data, never estimated.
 * The view switch is a native radio group; the matrix is a real table
 * (row and column headers) that may scroll sideways on small screens
 * (WCAG 1.4.10 allows two-dimensional scrolling for data tables).
 */
export function SkillArchitecture({ skills, projects }: { skills: SkillGroup[]; projects: Array<{ name: string; slug: string; stack: string[] }> }) {
  const [mode, setMode] = useState<Mode>('tree');
  const ids = useId();
  const canMatrix = projects.length > 0;

  return (
    <div>
      {canMatrix && (
        <fieldset className="mb-6">
          <legend className="sys-label mb-3">
            <span aria-hidden="true">&gt; </span>View
          </legend>
          <div className="segmented">
            {(['tree', 'matrix'] as const).map((m) => (
              <React.Fragment key={m}>
                <input type="radio" id={`${ids}-${m}`} name={`${ids}-mode`} checked={mode === m} onChange={() => setMode(m)} />
                <label htmlFor={`${ids}-${m}`}>{m === 'tree' ? 'Tree' : 'Matrix'}</label>
              </React.Fragment>
            ))}
          </div>
        </fieldset>
      )}

      {mode === 'tree' || !canMatrix ? (
        <dl className="grid gap-6 sm:grid-cols-2">
          {skills.map((group) => (
            <div key={group.group} className="panel p-5">
              <dt className="mb-3 font-mono text-sm font-bold uppercase tracking-[0.18em] text-primary">
                <span aria-hidden="true" className="text-meta">
                  [-]{' '}
                </span>
                {group.group}
                <span aria-hidden="true">/</span>
              </dt>
              <dd>
                <ul className="space-y-1 font-mono text-sm text-body">
                  {group.items.map((skill, i) => (
                    <li key={skill}>
                      <span aria-hidden="true" className="text-meta">
                        {i === group.items.length - 1 ? '└── ' : '├── '}
                      </span>
                      {skill}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <div>
          <div role="region" aria-label="Skill matrix" tabIndex={0} className="panel overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse font-mono text-sm">
              <caption className="sr-only">Skills against projects. A mark means the project lists that technology in its stack.</caption>
              <thead>
                <tr className="border-b border-primary/25">
                  <th scope="col" className="p-3 text-left text-xs uppercase tracking-[0.16em] text-meta">
                    Skill
                  </th>
                  {projects.map((p) => (
                    <th key={p.slug} scope="col" className="max-w-[14ch] break-words p-3 text-left align-bottom text-xs uppercase tracking-[0.12em] text-primary">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              {skills.map((group) => (
                <tbody key={group.group}>
                  <tr>
                    <th scope="rowgroup" colSpan={projects.length + 1} className="bg-primary/5 p-2 px-3 text-left text-xs uppercase tracking-[0.18em] text-meta">
                      {group.group}
                    </th>
                  </tr>
                  {group.items.map((skill) => (
                    <tr key={skill} className="border-t border-primary/10">
                      <th scope="row" className="p-2 px-3 text-left font-normal text-body">
                        {skill}
                      </th>
                      {projects.map((p) => {
                        const used = stackHasSkill(p.stack, skill);
                        return (
                          <td key={p.slug} className="p-2 px-3 text-primary">
                            {used ? (
                              <>
                                <span aria-hidden="true">■</span>
                                <span className="sr-only">Used</span>
                              </>
                            ) : (
                              <>
                                <span aria-hidden="true" className="text-faint">
                                  ·
                                </span>
                                <span className="sr-only">Not listed</span>
                              </>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
          <p className="mt-3 font-mono text-xs text-meta">■ = listed in that project&apos;s tech stack. Skills used outside these projects show no mark.</p>
        </div>
      )}
    </div>
  );
}
