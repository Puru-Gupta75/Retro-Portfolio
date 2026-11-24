/**
 * URL safety helpers shared by admin write routes (server) and link-opening
 * code (client). Admin-entered links are rendered as `href`s and opened with
 * `window.open`, so anything other than these schemes (e.g. `javascript:`,
 * `data:`) is rejected. Framework-free, so it can be unit-tested with node --test.
 */

const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

/** True for https/http/mailto URLs and same-site absolute paths ("/resume.pdf"). */
export function isSafeLinkUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const url = value.trim();
  if (url === '') return false;
  // Same-site path, but not protocol-relative ("//evil.example").
  if (url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/\\')) return true;
  try {
    return ALLOWED_PROTOCOLS.has(new URL(url).protocol);
  } catch {
    return false;
  }
}

const URL_KEY = /(url|href|link)$/i;

/**
 * Walks an admin payload and returns the path of every non-empty string stored
 * under a URL-like key (`url`, `repoUrl`, `websiteUrl`, `href`, …) that is not a
 * safe link. An empty result means the payload is acceptable.
 */
export function findUnsafeUrls(value: unknown, path = '$', key = ''): string[] {
  if (typeof value === 'string') {
    return URL_KEY.test(key) && value.trim() !== '' && !isSafeLinkUrl(value) ? [path] : [];
  }
  if (Array.isArray(value)) return value.flatMap((v, i) => findUnsafeUrls(v, `${path}[${i}]`, key));
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) =>
      findUnsafeUrls(v, `${path}.${k}`, k),
    );
  }
  return [];
}

/** Opens a link in a new tab without giving the new page access to this one. */
export function openExternal(url: unknown): void {
  if (!isSafeLinkUrl(url)) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}
