/**
 * Matching a profile skill ("React", "Tailwind", "Node.js") against the items
 * in a project's tech stack ("React 18.2.0", "TailwindCSS 3.3.5", "React Router").
 * Used by the About page skill matrix, which only marks a cell when the
 * project's own stack lists the skill. Pure and unit-tested.
 */

/** Canonical form: lower case, no parentheticals or versions, no punctuation, no trailing "css"/"js". */
export function normaliseTech(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\bv?\d+(\.\d+)*\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '')
    .replace(/(css|js)$/, '');
}

/** True when the project's stack lists the skill (exact match after normalising). */
export function stackHasSkill(stack: string[], skill: string): boolean {
  const target = normaliseTech(skill);
  if (!target) return false;
  return stack.some((item) => normaliseTech(item) === target);
}
