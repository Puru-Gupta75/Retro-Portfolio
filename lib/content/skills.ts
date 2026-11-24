/**
 * Matching a profile skill ("React", "Tailwind", "Node.js") against the items
 * in a project's tech stack ("React 18.2.0", "TailwindCSS 3.3.5", "React Router").
 * Used by the About page skill matrix, which only marks a cell when the
 * project's own stack lists the skill. Pure and unit-tested.
 *
 * Conservative by design: a missed match shows "not listed" (true of the
 * stack text), while a false match would claim something the data doesn't say.
 */

/** Version-suffixed names that mean the same technology. */
const ALIASES: Record<string, string> = {
  html5: 'html',
  css3: 'css',
  es6: 'javascript',
  js: 'javascript',
  ts: 'typescript',
  postgres: 'postgresql',
};

/**
 * Canonical form: lower case, parentheticals and version numbers removed,
 * punctuation removed except `+` and `#` (so C, C++ and C# stay distinct), a
 * trailing "css"/"js" removed only when something remains ("Next.js" → "next",
 * but "CSS" stays "css").
 */
export function normaliseTech(value: string): string {
  let s = value
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+v?\d+(\.\d+)*\b/g, ' ')
    .replace(/[^a-z0-9+#]+/g, '');
  if (ALIASES[s]) return ALIASES[s];
  const stripped = s.replace(/(css|js)$/, '');
  if (stripped && stripped !== s) s = stripped;
  return ALIASES[s] ?? s;
}

/** True when the project's stack lists the skill (exact match after normalising). */
export function stackHasSkill(stack: string[], skill: string): boolean {
  const target = normaliseTech(skill);
  if (!target) return false;
  return stack.some((item) => normaliseTech(item) === target);
}
