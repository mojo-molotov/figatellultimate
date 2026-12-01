/**
 * Next's configuration: static generation, the security headers of every response, and next-intl's plugin.
 *
 * Key design decision: the security headers that no page's working depends on (no sniffing, no framing, the
 * referrer's origin only, no device API, HTTPS only), written for every response, the static files included. No
 * `script-src`: the pages' inline scripts run before the first paint (the appearance, the table of contents, the
 * navbar), and a policy of their hashes would have to follow every change of them; the policy keeps the directives
 * that touch no script. Checked on a page, a 404 and a static file by `scripts/browse.ts`.
 */
import { withPrecompiledMessages } from '@figatellultimate/next16/config';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

/** Every response's security headers. */
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

// Classic static generation: every route prerendered at build time; an unknown URL is a real 404, rendered on demand
// in its locale's layout (`app/[locale]/not-found.tsx`). Cache Components (`cacheComponents: true`) are optional in
// Next 16.4 and become the default in Next 17; see the README to enable them. next-intl routes by locale.
const nextConfig: NextConfig = {
  headers: () => Promise.resolve([{ source: '/:path*', headers: SECURITY_HEADERS }]),
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    agentUpgrade: 'security',
  },
};

// Every message is precompiled (`i18n/labels.ts`): next-intl formats them with its `format-only` runtime, and no
// page ships the ICU parser.
export default createNextIntlPlugin('./i18n/request.ts')(withPrecompiledMessages(nextConfig));
