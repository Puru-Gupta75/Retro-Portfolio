import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/server/session';
import { adminCsp, newNonce } from '@/lib/server/adminCsp';

/**
 * Next.js 16 proxy (formerly middleware).
 *
 * 1. /api/admin/*: optimistic gate. Requests without a session cookie are
 *    rejected early. This is NOT the security boundary; every admin route
 *    validates the session itself against the server-side store.
 * 2. /admin pages: a strict per-request nonce Content-Security-Policy. Admin
 *    pages are dynamic, so nonces cost nothing there; public pages keep their
 *    static header policy (next.config.ts) and stay statically rendered.
 * 3. APP_SURFACE=public (optional, split deployments, plan §11.3 option B)
 *    hides the admin entirely (404). For APP_SURFACE=admin, next.config.ts
 *    redirects every public page to /admin at build time (no proxy cost on
 *    public pages).
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminApi = pathname.startsWith('/api/admin/');
  const surface = process.env.APP_SURFACE;

  if (surface === 'public' && (isAdminPage || isAdminApi)) {
    return new NextResponse('Not found', { status: 404 });
  }

  if (isAdminApi) {
    const open = pathname === '/api/admin/login' || pathname === '/api/admin/logout';
    if (!open && !req.cookies.get(SESSION_COOKIE)?.value) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (isAdminPage) {
    const nonce = newNonce();
    const csp = adminCsp(nonce, process.env.NODE_ENV !== 'production');
    // Next.js reads the nonce from the request's CSP header and applies it to
    // its own scripts; the response header enforces the policy.
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-nonce', nonce);
    requestHeaders.set('content-security-policy', csp);
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.headers.set('Content-Security-Policy', csp);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
};
