import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { parseContact, isHoneypotFilled, isTooFast, escapeHtml } from '@/lib/contact/schema';
import { checkRateLimit, clientIp, getRateLimitStore, hashKey } from '@/lib/server/rateLimit';
import { isEmailAddress } from '@/lib/text';

export const dynamic = 'force-dynamic';

const LIMIT_PER_HOUR = 5;
const HOUR_MS = 60 * 60 * 1000;

let resendClient: Resend | null = null;
function getResend(apiKey: string): Resend {
  if (!resendClient) resendClient = new Resend(apiKey);
  return resendClient;
}

/**
 * POST /api/contact
 *
 * Validates the message on the server, filters bots (honeypot and minimum fill
 * time), rate-limits per hashed client IP across instances, and sends the
 * message with Resend. Responses:
 * 200 sent (or silently dropped honeypot bot) · 400 invalid or sent too fast · 429 too many ·
 * 502 email provider failed · 503 contact email not configured.
 * Failures are never reported as success.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = parseContact(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: 'Please fix the highlighted fields.', fields: parsed.errors }, { status: 400 });
  }
  const data = parsed.data;

  // Honeypot filled: a bot. It gets a normal-looking success so it learns nothing.
  if (isHoneypotFilled(data)) {
    return NextResponse.json({ ok: true });
  }
  // Implausibly fast: never drop silently (a person might have pasted a message);
  // ask them to send again.
  if (isTooFast(data)) {
    return NextResponse.json({ error: 'That was very quick. Please wait a moment and send again.' }, { status: 400 });
  }

  try {
    const limit = await checkRateLimit(getRateLimitStore(), hashKey(['contact', clientIp(req.headers)]), LIMIT_PER_HOUR, HOUR_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many messages from this connection. Please try again later or email directly.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
      );
    }
  } catch (error) {
    // The limiter failing must not block legitimate messages; log and continue.
    console.error('[api/contact] rate limiter unavailable', error);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_EMAIL;
  if (!apiKey || !isEmailAddress(recipient)) {
    console.error('[api/contact] RESEND_API_KEY or CONTACT_EMAIL not configured');
    return NextResponse.json({ error: 'The contact form is not available right now. Please use email instead.' }, { status: 503 });
  }

  const subject = data.subject ? `Portfolio contact: ${data.subject}` : `Portfolio contact from ${data.name}`;
  const text = `Name: ${data.name}\nEmail: ${data.email}\nSubject: ${data.subject || '(none)'}\n\n${data.message}`;
  const html = `<p><strong>Name:</strong> ${escapeHtml(data.name)}<br><strong>Email:</strong> ${escapeHtml(data.email)}<br><strong>Subject:</strong> ${escapeHtml(data.subject || '(none)')}</p><pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(data.message)}</pre>`;

  try {
    const { error } = await getResend(apiKey).emails.send({
      from: 'Portfolio contact <onboarding@resend.dev>',
      to: recipient,
      replyTo: data.email,
      subject: subject.slice(0, 200),
      text,
      html,
    });
    if (error) {
      console.error('[api/contact] Resend error', error);
      return NextResponse.json({ error: 'The message could not be sent. Please try again or use email instead.' }, { status: 502 });
    }
  } catch (error) {
    console.error('[api/contact] send failed', error);
    return NextResponse.json({ error: 'The message could not be sent. Please try again or use email instead.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
