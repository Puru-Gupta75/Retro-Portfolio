import { z } from 'zod';

/**
 * Contact form payload (validated on the server; the client mirrors the
 * same limits). `website` is a honeypot that people never see or fill;
 * `elapsedMs` is how long the form was open before sending.
 */
export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  subject: 150,
  messageMin: 10,
  message: 5000,
} as const;

/** Submissions faster than this are treated as automated. */
export const MIN_FILL_TIME_MS = 2500;

export const ContactSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(CONTACT_LIMITS.name, `Use at most ${CONTACT_LIMITS.name} characters.`),
  email: z
    .string()
    .trim()
    .max(CONTACT_LIMITS.email, 'That email address is too long.')
    .pipe(z.email('Enter a valid email address, like name@example.com.')),
  subject: z.string().trim().max(CONTACT_LIMITS.subject, `Use at most ${CONTACT_LIMITS.subject} characters.`).optional().default(''),
  message: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.messageMin, `Write at least ${CONTACT_LIMITS.messageMin} characters.`)
    .max(CONTACT_LIMITS.message, `Use at most ${CONTACT_LIMITS.message} characters.`),
  website: z.string().optional().default(''),
  elapsedMs: z.number().int().nonnegative().optional(),
});

export type ContactInput = z.infer<typeof ContactSchema>;

export type ContactFieldErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;

/** Validates a payload, returning data or per-field error messages. */
export function parseContact(body: unknown): { ok: true; data: ContactInput } | { ok: false; errors: ContactFieldErrors } {
  const result = ContactSchema.safeParse(body);
  if (result.success) return { ok: true, data: result.data };
  const errors: ContactFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if ((field === 'name' || field === 'email' || field === 'subject' || field === 'message') && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  if (Object.keys(errors).length === 0) errors.message = 'The form could not be read. Please try again.';
  return { ok: false, errors };
}

/** True when a submission looks automated (honeypot filled or sent too fast). */
export function looksAutomated(data: Pick<ContactInput, 'website' | 'elapsedMs'>): boolean {
  return (data.website ?? '').trim() !== '' || (typeof data.elapsedMs === 'number' && data.elapsedMs < MIN_FILL_TIME_MS);
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
