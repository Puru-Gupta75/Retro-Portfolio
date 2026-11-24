/**
 * Presentation helpers for owner-entered content. They change how text is
 * displayed, never what it says: SNAKE_CASE separators become spaces, and
 * the wording and capitalisation stay as the owner wrote them.
 */

/** "FULL_STACK_ENGINEER AI/ML" → "FULL STACK ENGINEER AI/ML". */
export function displayText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/_+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

/** URL slug for a project ("Social-Lens" → "social-lens"). */
export function slugify(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Splits an architecture flow ("A → B -> C") into its steps. */
export function flowSteps(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  return value
    .split(/\s*(?:→|->|=>)\s*/)
    .map((step) => step.trim())
    .filter(Boolean);
}

// Local part: common safe characters; domain: letters, digits, dots and hyphens only
// (so no `?`/`&` can smuggle extra mailto: parameters).
const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

/** True for a plain email address ("name@example.com"). */
export function isEmailAddress(value: unknown): value is string {
  return typeof value === 'string' && EMAIL_PATTERN.test(value.trim());
}
