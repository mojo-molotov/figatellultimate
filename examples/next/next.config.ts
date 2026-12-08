/**
 * Next's configuration: static generation, the security headers of every response, and next-intl's plugin.
 *
 * Key design decision: every response, the static files included, carries the security headers: no sniffing, no
 * framing, the referrer's origin only, no device API, HTTPS only, and a Content-Security-Policy limited to the site
 * itself, Vercel Analytics and Speed Insights, and the inline scripts and styles that run before the first paint.
 * `scripts/browse.ts` checks them on a page, a 404 and a static file. In development only, scripts may also call
 * `eval()`: React's development build uses it to rebuild the call stacks of server components, and production never.
 */
import { withFigatellultimateNext } from '@figatellultimate/cli/next';
import { withPrecompiledMessages } from '@figatellultimate/next16/config';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

/** `next dev` runs with `NODE_ENV=development`; `next build` and `next start`, with `production`. */
const DEVELOPMENT = process.env['NODE_ENV'] === 'development';

/** Every response's security headers. */
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${DEVELOPMENT ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self' https://vitals.vercel-insights.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
    ].join('; '),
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
    // Keep `imageSizes` and `deviceSizes` disjoint (Next.js concatenates both into `srcset` without deduplicating)
    // and move `256`/`384` into `deviceSizes` so `sizes` rules containing `100vw` for phones still serve compact
    // `256w`/`384w` thumbnails on desktop instead of falling back to the default `640w` floor.
    imageSizes: [16, 32, 48, 64, 96, 128],
    deviceSizes: [256, 384, 640, 750, 828, 1080, 1200, 1920],
  },
  experimental: {
    agentUpgrade: 'security',
  },
  // next dev, run by an AI coding agent, writes AGENTS.md beside the app: it sends the agent to the docs of the
  // installed Next (`node_modules/next/dist/docs/`) rather than to what it learned of older versions. Generated, so
  // ignored by git, as `.figatellultimate/` is.
  agentRules: true,
};

// Every message is precompiled (`i18n/labels.ts`): next-intl formats them with its `format-only` runtime, and no
// page ships the ICU parser. `next dev` runs figatellultimate's watch in the same terminal; `next build` builds the
// content first.
export default withFigatellultimateNext(createNextIntlPlugin('./i18n/request.ts')(withPrecompiledMessages(nextConfig)));
