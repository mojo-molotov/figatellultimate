import { NextRequest } from 'next/server.js';
import { describe, expect, it, vi } from 'vitest';

import {
  CONTENT_TYPES,
  createMarkdownProxy,
  createPageResolver,
  llmsMarkdownRoute,
  localeTextRoute,
} from '../routes.js';

describe('localeTextRoute', () => {
  it('generates params per locale, returns 200 with content-type for valid locales, and 404 otherwise', async () => {
    const build = vi.fn((locale: 'fr' | 'en') => (locale === 'fr' ? '# FR\n' : undefined));
    const route = localeTextRoute({ locales: ['fr', 'en'] as const, contentType: CONTENT_TYPES.text, build });

    expect(route.generateStaticParams()).toEqual([{ locale: 'fr' }, { locale: 'en' }]);

    const ok = await route.GET(new Request('https://example.dev/fr/llms.txt'), {
      params: Promise.resolve({ locale: 'fr' }),
    });

    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(await ok.text()).toBe('# FR\n');

    const missing = await route.GET(new Request('https://example.dev/en/llms.txt'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    expect(missing.status).toBe(404);

    const unknown = await route.GET(new Request('https://example.dev/de/llms.txt'), {
      params: Promise.resolve({ locale: 'de' }),
    });

    expect(unknown.status).toBe(404);
    expect(build).toHaveBeenCalledTimes(2);
  });
});

describe('llmsMarkdownRoute', () => {
  it('generates params for llms-exposed URLs and serves Markdown or 404', async () => {
    const urls = [
      { url: '/docs/cli', locale: 'fr', collection: 'pages', key: 'docs/cli', alternates: {}, llms: true },
      { url: '/about', locale: 'fr', collection: 'pages', key: 'about', alternates: {}, llms: false },
      { url: '/en/docs/cli', locale: 'en', collection: 'pages', key: 'docs/cli', alternates: {}, llms: true },
    ];
    const route = llmsMarkdownRoute({
      locales: ['fr', 'en'] as const,
      urls,
      segmentsOf: (url, locale) => url.split('/').filter((part) => part !== '' && part !== locale),
      urlOf: (locale, segments) => (locale === 'fr' ? `/${segments.join('/')}` : `/${locale}/${segments.join('/')}`),
      read: (url) => (url === '/docs/cli' ? '# CLI\n' : undefined),
    });

    expect(route.generateStaticParams()).toEqual([
      { locale: 'fr', url: ['docs', 'cli'] },
      { locale: 'en', url: ['docs', 'cli'] },
    ]);

    const ok = await route.GET(new Request('https://example.dev/fr/llms/docs/cli'), {
      params: Promise.resolve({ locale: 'fr', url: ['docs', 'cli'] }),
    });

    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
    expect(await ok.text()).toBe('# CLI\n');

    const unknownLocale = await route.GET(new Request('https://example.dev/de/llms/docs/cli'), {
      params: Promise.resolve({ locale: 'de', url: ['docs', 'cli'] }),
    });

    expect(unknownLocale.status).toBe(404);
  });
});

describe('createMarkdownProxy', () => {
  it('rewrites .md requests to the locale-prefixed Markdown route and delegates everything else', async () => {
    const fallback = vi.fn(() => new Response('fallback'));
    const proxy = createMarkdownProxy({ locales: ['fr', 'en'], defaultLocale: 'fr', fallback });

    const html = await proxy(new NextRequest('https://example.dev/docs/cli'));

    expect(fallback).toHaveBeenCalledTimes(1);
    expect(await html.text()).toBe('fallback');

    const md = await proxy(new NextRequest('https://example.dev/docs/cli.md'));

    expect(md.headers.get('x-middleware-rewrite')).toBe('https://example.dev/fr/llms/docs/cli');

    const enMd = await proxy(new NextRequest('https://example.dev/en/index.md'));

    expect(enMd.headers.get('x-middleware-rewrite')).toBe('https://example.dev/en/llms');
  });
});

describe('createPageResolver', () => {
  it('validates the locale, prepends base segments, and looks up the built URL', async () => {
    const findByUrl = vi.fn((url: string) => (url === '/blog/post' ? { id: 1 } : undefined));
    const pageAt = createPageResolver<'fr' | 'en', { readonly id: number }>({
      locales: ['fr', 'en'] as const,
      urlOf: (locale, segments) => (locale === 'fr' ? `/${segments.join('/')}` : `/${locale}/${segments.join('/')}`),
      findByUrl,
    });

    expect(await pageAt(Promise.resolve({ locale: 'fr', url: ['post'] }), 'blog')).toEqual({ id: 1 });
    expect(await pageAt(Promise.resolve({ locale: 'de', url: ['post'] }), 'blog')).toBeUndefined();
    expect(findByUrl).toHaveBeenCalledTimes(1);
  });
});
