/**
 * Next's configuration: static generation, the security headers of every response, and next-intl's plugin.
 *
 * Key design decision: every response, the static files included, carries the security headers: no sniffing, no
 * framing, the referrer's origin only, no device API, HTTPS only, and a Content-Security-Policy limited to the site
 * itself, Vercel Analytics and Speed Insights, and the inline scripts and styles that run before the first paint.
 * `scripts/browse.ts` checks them on a page, a 404 and a static file. In development only, scripts may also call
 * `eval()`: React's development build uses it to rebuild the call stacks of server components, and production never.
 *
 * Pictures come in 7 widths, not the 14 of `FIGATELLULTIMATE_IMAGES`: the host counts each width it converts against a
 * monthly quota, and a single crawl of the site can ask for all of them. `scripts/verify.ts` holds the total.
 *
 * The addresses of renamed articles are redirected from `redirects.json`, which `figatellultimate build` checks.
 */
import { withFigatellultimateNext } from '@figatellultimate/cli/next';
import { toNextRedirects } from '@figatellultimate/next16';
import {
  createSecurityHeaders,
  FIGATELLULTIMATE_IMAGES,
  withPrecompiledMessages,
} from '@figatellultimate/next16/config';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import redirects from './redirects.json' with { type: 'json' };

/** Every response's security headers, extended for Vercel Analytics and Speed Insights. */
const SECURITY_HEADERS = createSecurityHeaders({
  csp: {
    scriptSrc: ['https://va.vercel-scripts.com'],
    connectSrc: ['https://vitals.vercel-insights.com'],
  },
});

const APP_REVISION = process.env['VERCEL_GIT_COMMIT_SHA'] ?? process.env['APP_REVISION'];

const RESPONSE_HEADERS =
  APP_REVISION !== undefined && /^[0-9a-f]{7,40}$/i.test(APP_REVISION)
    ? [...SECURITY_HEADERS, { key: 'X-App-Revision', value: APP_REVISION }]
    : SECURITY_HEADERS;

const BUILD_NOW = new Date();

// Every route is prerendered at build time, and an unknown URL is a real 404, rendered on demand in its locale's layout
// (`app/[locale]/not-found.tsx`), with and without Cache Components: the same route files serve both. The site is
// published without them; `CACHE_COMPONENTS=1` turns them on, for `example:verify` and `example:browse` to check it in
// both modes. next-intl routes by locale.
const nextConfig: NextConfig = {
  cacheComponents: process.env['CACHE_COMPONENTS'] === '1',
  env: {
    NEXT_PUBLIC_BUILD_YEAR: String(BUILD_NOW.getUTCFullYear()),
    NEXT_PUBLIC_BUILD_MONTH: String(BUILD_NOW.getUTCMonth() + 1),
  },
  headers: () => Promise.resolve([{ source: '/:path*', headers: RESPONSE_HEADERS }]),
  redirects: () => Promise.resolve(toNextRedirects(redirects)),
  images: { ...FIGATELLULTIMATE_IMAGES, imageSizes: [48, 128], deviceSizes: [256, 384, 828, 1200, 1920] },
  experimental: {
    agentUpgrade: 'security',
  },
  // next dev, run by an AI coding agent, writes AGENTS.md beside the app: it sends the agent to the docs of the
  // installed Next (`node_modules/next/dist/docs/`) rather than to what it learned of older versions. Generated, so
  // ignored by git, as `.figatellultimate/` is.
  agentRules: true,
};

// Every message is precompiled (`i18n/precompiled.ts`): next-intl formats them with its `format-only` runtime, and no
// page ships the ICU parser. `next dev` runs figatellultimate's watch in the same terminal; `next build` builds the
// content first (skippable via `FIGATELLULTIMATE_SKIP_NEXT_PLUGIN=1` for controlled Next-only baseline benchmarks).
const baseConfig = createNextIntlPlugin('./i18n/request.ts')(withPrecompiledMessages(nextConfig));

export default process.env['FIGATELLULTIMATE_SKIP_NEXT_PLUGIN'] === '1'
  ? baseConfig
  : withFigatellultimateNext(baseConfig);
