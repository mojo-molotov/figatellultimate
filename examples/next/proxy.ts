/** The locale proxy: unprefixed URLs served in the default locale; a page's Markdown served at its URL with `.md`. */
import { createMarkdownProxy } from '@figatellultimate/next16/routes';
import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';

import { routing } from './i18n/routing';

// next-intl's locale routing: `/docs` is served by `app/[locale]` with the default locale.
const locales = createMiddleware(routing);

/** Rewrites `<page>.md` to its internal Markdown route, delegating every other page to next-intl. */
const proxy = createMarkdownProxy({
  locales: routing.locales,
  defaultLocale: routing.defaultLocale,
  fallback: locales,
});

export default function middleware(request: Parameters<typeof proxy>[0]): ReturnType<typeof proxy> {
  const defaultPrefix = `/${routing.defaultLocale}`;
  const { pathname } = request.nextUrl;

  if (pathname === defaultPrefix || pathname.startsWith(`${defaultPrefix}/`)) return NextResponse.next();

  return proxy(request);
}

export const config = {
  // Pages only: not Next's own files, the search bundles, nor files with an extension (sitemap.xml, images); but the
  // default locale's feed and llms files, served unprefixed like its pages, and each page's Markdown (`.md`).
  matcher: [
    '/((?!_next|pagefind|.*\\..*).*)',
    '/feed.xml',
    '/llms.txt',
    '/llms-full.txt',
    // Not the agent skill, a static file of its own (`public/skills`).
    '/((?!_next|pagefind|skills/).*\\.md)',
  ],
};
