import type { NextConfig } from "next";
import { LEGACY_REDIRECTS } from "./lib/navigation.ts";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy for the (static) public site.
 *
 * Next.js inlines its bootstrap scripts, and a nonce-based policy would force
 * every page to render dynamically, so `script-src` allows 'unsafe-inline'
 * from this origin only. Everything the site loads is same-origin: fonts are
 * self-hosted by next/font, and Vercel Analytics is served from /_vercel/insights.
 * The other directives (framing, plugins, base URI, form targets) are strict.
 * A nonce-based policy for the admin area is planned in Phase 5.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Old route names keep working (shared links, the résumé, search results).
    // Exact paths only: the old routes had no sub-pages, and a wildcard would also
    // catch static files such as /profile/puru.jpeg.
    const legacy = LEGACY_REDIRECTS.map(({ source, destination }) => ({ source, destination, permanent: true }));
    // Admin-only deployment (APP_SURFACE=admin, plan §11.3 option B): every
    // public page redirects to the admin.
    if (process.env.APP_SURFACE === 'admin') {
      return [...legacy, { source: '/((?!admin(?:/|$)|api/admin/|_next/|favicon\\.ico$).*)', destination: '/admin', permanent: false }];
    }
    return legacy;
  },
  async headers() {
    return [
      // Admin pages get a strict per-request nonce policy from proxy.ts instead.
      { source: "/((?!admin(?:/|$)).*)", headers: securityHeaders },
      { source: "/admin/:path*", headers: securityHeaders.filter((h) => h.key !== "Content-Security-Policy") },
      { source: "/admin", headers: securityHeaders.filter((h) => h.key !== "Content-Security-Policy") },
    ];
  },
};

export default nextConfig;
