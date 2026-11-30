/** The locale proxy: unprefixed URLs served in the default locale; a page's Markdown served at its URL with `.md`. */
import { pageUrlOfMarkdown } from '@figatellultimate/site';
import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';

import { routing } from './i18n/routing';

// next-intl's locale routing: `/docs` is served by `app/[locale]` with the default locale.
const locales = createMiddleware(routing);

/**
 * The route serving a page's Markdown (`app/[locale]/llms`), from the URL llms.txt links (`markdownUrlOf` of
 * `@figatellultimate/site`, undone by `pageUrlOfMarkdown`): `/en/docs/cli.md`, or `index.md` for the home.
 *
 * @param page - The page the Markdown is of.
 * @returns The route's path, under the page's locale (the default one when unprefixed).
 */
function markdownRoute(page: string): string {
  const segments = page.split('/').filter((segment) => segment !== '');
  const [first, ...rest] = segments;
  const prefixed = routing.locales.find((locale) => locale === first);
  const path = prefixed === undefined ? segments : rest;

  return `/${prefixed ?? routing.defaultLocale}/llms${path.length === 0 ? '' : `/${path.join('/')}`}`;
}

/**
 * The proxy: a page's Markdown to its route, every other page to next-intl.
 *
 * @param request - The request.
 * @returns A rewrite to the Markdown route, or next-intl's answer.
 */
export default function proxy(request: NextRequest): Response {
  const page = pageUrlOfMarkdown(request.nextUrl.pathname);

  if (page === undefined) return locales(request);

  const url = request.nextUrl.clone();

  url.pathname = markdownRoute(page);

  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: not Next's own files, the search bundles, nor files with an extension (sitemap.xml, images); but the
  // default locale's feed and llms files, served unprefixed like its pages, and each page's Markdown (`.md`).
  matcher: [
    '/((?!_next|pagefind|.*\\..*).*)',
    '/feed.xml',
    '/llms.txt',
    '/llms-full.txt',
    // Not the agent skill, a file of its own (`app/skills`).
    '/((?!_next|pagefind|skills/).*\\.md)',
  ],
};
