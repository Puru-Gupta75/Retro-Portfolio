/**
 * Cross-site request forgery guard for admin mutations (defence in depth on
 * top of the SameSite=Strict session cookie). A mutating request must:
 * - come from this origin (Origin header equals the request host, or
 *   Sec-Fetch-Site is "same-origin"; "same-site" is NOT enough, because
 *   sibling subdomains are same-site);
 * - send JSON (a cross-site form can't send application/json without a
 *   CORS preflight).
 * Framework-free, so it can be unit-tested.
 */
export type CsrfResult = { ok: true } | { ok: false; reason: 'origin' | 'content-type' };

export function checkSameOriginJson(
  method: string,
  headers: { get(name: string): string | null },
  requestUrl: string,
): CsrfResult {
  if (['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) return { ok: true };

  const fetchSite = headers.get('sec-fetch-site');
  const origin = headers.get('origin');
  let sameOrigin = false;
  if (origin) {
    try {
      const expected = new URL(requestUrl);
      const host = headers.get('x-forwarded-host') || headers.get('host') || expected.host;
      sameOrigin = new URL(origin).host === host;
    } catch {
      sameOrigin = false;
    }
  } else {
    // Browsers always send Origin on cross-origin POSTs; fall back to Fetch Metadata.
    sameOrigin = fetchSite === 'same-origin';
  }
  if (!sameOrigin || (fetchSite !== null && fetchSite !== 'same-origin' && fetchSite !== 'none')) {
    return { ok: false, reason: 'origin' };
  }

  const contentType = headers.get('content-type') || '';
  if (!/^application\/json\b/i.test(contentType)) return { ok: false, reason: 'content-type' };
  return { ok: true };
}
