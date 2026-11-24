'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_LIMITS, type ContactFieldErrors } from '@/lib/contact/schema';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string };

const FIELDS = ['name', 'email', 'subject', 'message'] as const;
type Field = (typeof FIELDS)[number];

function validate(values: Record<Field, string>): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!/^\S+@\S+\.\S{2,}$/.test(values.email.trim())) errors.email = 'Enter a valid email address, like name@example.com.';
  if (values.message.trim().length < CONTACT_LIMITS.messageMin) errors.message = `Write at least ${CONTACT_LIMITS.messageMin} characters.`;
  return errors;
}

/**
 * Accessible contact form: visible labels, inline errors tied to their
 * fields (aria-describedby / aria-invalid), focus moved to the first invalid
 * field, and status announced in a polite live region. The server validates
 * again and never reports a failure as success.
 */
export function ContactForm({ fallbackEmail }: { fallbackEmail?: string }) {
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const firstInputAt = useRef<number | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const fieldRefs = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  useEffect(() => {
    // Until hydration the submit button is disabled, so nothing can be sent as a
    // native form post with personal data in the URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
  }, []);

  const focusFirstError = (errs: ContactFieldErrors) => {
    const first = FIELDS.find((f) => errs[f]);
    if (first) fieldRefs.current[first]?.focus();
  };

  const onChange = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (firstInputAt.current === null) firstInputAt.current = Date.now();
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status.kind === 'sending') return;
    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setStatus({ kind: 'error', message: 'Please fix the highlighted fields.' });
      focusFirstError(clientErrors);
      return;
    }

    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website: honeypot.current?.value ?? '',
          elapsedMs: firstInputAt.current === null ? 0 : Date.now() - firstInputAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: ContactFieldErrors };
      if (res.ok) {
        setStatus({ kind: 'sent' });
        setValues({ name: '', email: '', subject: '', message: '' });
        firstInputAt.current = null;
        setErrors({});
        return;
      }
      if (data.fields) {
        setErrors(data.fields);
        focusFirstError(data.fields);
      }
      setStatus({ kind: 'error', message: data.error ?? 'The message could not be sent. Please try again.' });
    } catch {
      setStatus({ kind: 'error', message: 'Network error: the message was not sent. Please check your connection and try again.' });
    }
  };

  const inputClass = (field: Field) =>
    `w-full border bg-background px-3 py-3 font-mono text-base text-primary placeholder:text-primary/60 ${
      errors[field] ? 'border-red-400' : 'border-primary/40 focus:border-primary'
    }`;

  const describedBy = (field: Field, hint?: string) => [hint, errors[field] ? `${field}-error` : ''].filter(Boolean).join(' ') || undefined;

  return (
    <form method="post" noValidate onSubmit={onSubmit} aria-describedby="contact-form-note" className="space-y-6">
      <p id="contact-form-note" className="text-sm text-primary/85">
        All fields except subject are required.
      </p>
      <noscript>
        <p className="text-sm text-primary">The form needs JavaScript.{fallbackEmail ? ` Please email ${fallbackEmail} instead.` : ''}</p>
      </noscript>

      {(['name', 'email'] as const).map((field) => (
        <div key={field} className="space-y-2">
          <label htmlFor={`contact-${field}`} className="block font-mono text-sm uppercase tracking-widest text-primary">
            {field === 'name' ? 'Name' : 'Email'}
          </label>
          <input
            ref={(el) => {
              fieldRefs.current[field] = el;
            }}
            id={`contact-${field}`}
            name={field}
            type={field === 'email' ? 'email' : 'text'}
            autoComplete={field === 'email' ? 'email' : 'name'}
            required
            maxLength={field === 'email' ? CONTACT_LIMITS.email : CONTACT_LIMITS.name}
            value={values[field]}
            onChange={onChange(field)}
            aria-invalid={errors[field] ? true : undefined}
            aria-describedby={describedBy(field)}
            className={inputClass(field)}
          />
          {errors[field] && (
            <p id={`${field}-error`} className="text-sm text-red-300">
              {errors[field]}
            </p>
          )}
        </div>
      ))}

      <div className="space-y-2">
        <label htmlFor="contact-subject" className="block font-mono text-sm uppercase tracking-widest text-primary">
          Subject <span className="normal-case tracking-normal text-primary/85">(optional)</span>
        </label>
        <input
          ref={(el) => {
            fieldRefs.current.subject = el;
          }}
          id="contact-subject"
          name="subject"
          type="text"
          maxLength={CONTACT_LIMITS.subject}
          value={values.subject}
          onChange={onChange('subject')}
          aria-invalid={errors.subject ? true : undefined}
          aria-describedby={describedBy('subject')}
          className={inputClass('subject')}
        />
        {errors.subject && (
          <p id="subject-error" className="text-sm text-red-300">
            {errors.subject}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="contact-message" className="block font-mono text-sm uppercase tracking-widest text-primary">
          Message
        </label>
        <textarea
          ref={(el) => {
            fieldRefs.current.message = el;
          }}
          id="contact-message"
          name="message"
          required
          rows={7}
          minLength={CONTACT_LIMITS.messageMin}
          maxLength={CONTACT_LIMITS.message}
          value={values.message}
          onChange={onChange('message')}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy('message', 'message-hint')}
          className={inputClass('message')}
        />
        <p id="message-hint" className="text-sm text-primary/85">
          {values.message.length}/{CONTACT_LIMITS.message} characters
        </p>
        {errors.message && (
          <p id="message-error" className="text-sm text-red-300">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive technology; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input ref={honeypot} id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!hydrated}
          aria-disabled={status.kind === 'sending'}
          className="inline-flex min-h-11 items-center border border-primary bg-primary px-6 font-mono text-sm font-bold uppercase tracking-widest text-black hover:bg-glow aria-disabled:opacity-80"
        >
          {status.kind === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <p role="status" aria-live="polite" className="text-base">
          {status.kind === 'sent' && <span className="text-primary">Message sent. Thank you, I&apos;ll reply by email.</span>}
          {status.kind === 'error' && (
            <span className="text-red-300">
              {status.message}
              {fallbackEmail && (
                <>
                  {' '}
                  You can also email{' '}
                  <a href={`mailto:${fallbackEmail}`} className="underline underline-offset-4">
                    {fallbackEmail}
                  </a>
                  .
                </>
              )}
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
