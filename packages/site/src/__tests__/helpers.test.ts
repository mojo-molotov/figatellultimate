import { describe, expect, it } from 'vitest';

import {
  absoluteUrl,
  cssString,
  formatTitle,
  pagedAlternatesOf,
  parsePagedSegments,
  searchableCollectionsOf,
  sectionBatchParamsOf,
  sectionListingLocalesOf,
  sectionPageParamsOf,
  translateNavigation,
  type NavigationNode,
} from '../index.js';

describe('formatTitle and absoluteUrl', () => {
  it('keeps placeholder-like text and replacement patterns in titles and names', () => {
    expect(
      formatTitle('A {name} example $&', {
        origin: 'https://example.dev',
        defaultLocale: 'en',
        name: 'Acme {title}',
        titleTemplate: '{name} | {title}',
      }),
    ).toBe('Acme {title} | A {name} example $&');
  });

  it('formats page titles with the site name or template and handles missing names/titles', () => {
    expect(formatTitle('Not found', { origin: 'https://example.dev', defaultLocale: 'en', name: 'Acme' })).toBe(
      'Not found · Acme',
    );
    expect(
      formatTitle('Pricing ($100)', {
        origin: 'https://example.dev',
        defaultLocale: 'en',
        name: 'Acme',
        titleTemplate: '{title} | {name}',
      }),
    ).toBe('Pricing ($100) | Acme');
    expect(formatTitle(undefined, { origin: 'https://example.dev', defaultLocale: 'en', name: 'Acme' })).toBe('Acme');
    expect(formatTitle('Alone', { origin: 'https://example.dev', defaultLocale: 'en' })).toBe('Alone');
  });

  it('accepts a function as the title template, with literal braces and no escaping', () => {
    expect(
      formatTitle('Pricing ($100)', {
        origin: 'https://example.dev',
        defaultLocale: 'en',
        name: 'Acme',
        titleTemplate: ({ title, name }) => `${title} | ${name} · {{ beta }}`,
      }),
    ).toBe('Pricing ($100) | Acme · {{ beta }}');
  });

  it('builds absolute URLs without doubling slashes and leaves http(s) URLs unchanged while neutralizing non-http schemes @allure.label.severity:critical @allure.label.tag:security', () => {
    const site = { origin: 'https://example.dev///', defaultLocale: 'en' };

    expect(absoluteUrl(site, '/docs/cli')).toBe('https://example.dev/docs/cli');
    expect(absoluteUrl(site, 'docs/cli')).toBe('https://example.dev/docs/cli');
    expect(absoluteUrl(site, 'https://other.dev/a')).toBe('https://other.dev/a');
    expect(absoluteUrl(site, 'javascript:alert(1)')).toBe('https://example.dev/javascript:alert(1)');
    expect(absoluteUrl(site, '//evil.dev/x')).toBe('https://example.dev/evil.dev/x');
  });

  it('escapes quotes, backslashes, angle brackets, line breaks, form feeds and NUL bytes in cssString @allure.label.severity:critical @allure.label.tag:security', () => {
    expect(cssString('A\fB\nC\u0000"\\</style>')).toBe('"A B C \\"\\\\\\3C /style>"');
  });
});

describe('translateNavigation and searchableCollectionsOf', () => {
  it('recursively translates section labels while preserving entries', () => {
    const tree: readonly NavigationNode<'nav.docs' | 'nav.guides'>[] = [
      { kind: 'entry', key: '', title: 'Home', url: '/' },
      {
        kind: 'section',
        label: 'nav.docs',
        url: '/docs',
        children: [
          { kind: 'entry', key: 'docs/cli', title: 'CLI', url: '/docs/cli' },
          { kind: 'section', label: 'nav.guides', children: [] },
        ],
      },
    ];

    const translated = translateNavigation(tree, (key) => (key === 'nav.docs' ? 'Documentation' : 'Guides'));

    expect(translated).toEqual([
      { kind: 'entry', key: '', title: 'Home', url: '/' },
      {
        kind: 'section',
        label: 'Documentation',
        url: '/docs',
        children: [
          { kind: 'entry', key: 'docs/cli', title: 'CLI', url: '/docs/cli' },
          { kind: 'section', label: 'Guides', children: [] },
        ],
      },
    ]);
    expect(Object.isFrozen(translated)).toBe(true);
  });

  it('collects unique searchable collections in declaration order', () => {
    const urls = [
      { kind: 'entry', collection: 'pages', locale: 'fr', url: '/docs', searchable: true },
      { kind: 'entry', collection: 'pages', locale: 'en', url: '/en/docs', searchable: true },
      { kind: 'entry', collection: 'landing', locale: 'fr', url: '/lp/v1', searchable: false },
      { kind: 'entry', collection: 'blog', locale: 'fr', url: '/blog/a', searchable: true },
      { kind: 'folder', collection: 'blog', locale: 'fr', url: '/blog' },
    ];

    expect(searchableCollectionsOf(urls)).toEqual(['pages', 'blog']);
  });
});

describe('paged section helpers', () => {
  it('parses trailing paged segments and rejects invalid or page-1 paths', () => {
    expect(parsePagedSegments(['docs', 'page', '2'], 'page')).toEqual({ base: ['docs'], page: 2 });
    expect(parsePagedSegments(['docs', 'guides', 'page', '12'], 'page')).toEqual({
      base: ['docs', 'guides'],
      page: 12,
    });
    expect(parsePagedSegments(['docs', 'page', '1'], 'page')).toBeUndefined();
    expect(parsePagedSegments(['docs', 'page', '0'], 'page')).toBeUndefined();
    expect(parsePagedSegments(['docs', 'page', '02'], 'page')).toBeUndefined();
    expect(parsePagedSegments(['docs', 'page', '1000000000'], 'page')).toEqual({
      base: ['docs'],
      page: 1000000000,
    });
    expect(parsePagedSegments(['docs', 'page', '9007199254740992'], 'page')).toBeUndefined();
    expect(parsePagedSegments(['page', '2'], 'page')).toEqual({ base: [], page: 2 });
    expect(parsePagedSegments(['page', '1'], 'page')).toBeUndefined();
    expect(parsePagedSegments(['docs', 'other', '2'], 'page')).toBeUndefined();
  });

  it('rewrites paged alternates per locale and builds listing locales and static params', () => {
    const nav: Record<'fr' | 'en', readonly NavigationNode[]> = {
      fr: [
        {
          kind: 'section',
          label: 'Docs',
          url: '/docs',
          children: [
            { kind: 'entry', key: '1', title: '1', url: '/docs/1' },
            { kind: 'entry', key: '2', title: '2', url: '/docs/2' },
            { kind: 'entry', key: '3', title: '3', url: '/docs/3' },
            { kind: 'entry', key: '4', title: '4', url: '/docs/4' },
            { kind: 'entry', key: '5', title: '5', url: '/docs/5' },
          ],
        },
      ],
      en: [
        {
          kind: 'section',
          label: 'Docs',
          url: '/en/docs',
          children: [
            { kind: 'entry', key: '1', title: '1', url: '/en/docs/1' },
            { kind: 'entry', key: '2', title: '2', url: '/en/docs/2' },
            { kind: 'entry', key: '3', title: '3', url: '/en/docs/3' },
          ],
        },
      ],
    };

    const pagesOf = (locale: string, first: string): number =>
      locale === 'fr' && first === '/docs' ? 3 : locale === 'en' && first === '/en/docs' ? 2 : 0;

    expect(
      pagedAlternatesOf({ fr: '/docs', en: '/en/docs', de: undefined }, 3, {
        pagesOf,
        urlOfPage: (first, page) => `${first}/page/${String(page)}`,
      }),
    ).toEqual({ fr: '/docs/page/3', en: '/en/docs' });

    expect(
      sectionListingLocalesOf({ fr: '/docs', en: '/en/docs' }, { locales: ['fr', 'en'] as const, pagesOf }),
    ).toEqual({
      fr: { first: '/docs', pages: 3 },
      en: { first: '/en/docs', pages: 2 },
    });
    expect(
      sectionListingLocalesOf({ fr: '/about' }, { locales: ['fr', 'en'] as const, pagesOf: () => 0 }),
    ).toBeUndefined();

    const segmentsOf = (url: string, locale: 'fr' | 'en'): string[] =>
      url.split('/').filter((part) => part !== '' && part !== locale);

    expect(
      sectionBatchParamsOf({
        locales: ['fr', 'en'] as const,
        navigationOf: (locale) => nav[locale],
        segmentsOf,
        batchSize: 2,
      }),
    ).toEqual([
      { locale: 'fr', slug: ['docs', '0'] },
      { locale: 'fr', slug: ['docs', '1'] },
      { locale: 'fr', slug: ['docs', '2'] },
      { locale: 'en', slug: ['docs', '0'] },
      { locale: 'en', slug: ['docs', '1'] },
    ]);

    expect(
      sectionPageParamsOf({
        locales: ['fr', 'en'] as const,
        navigationOf: (locale) => nav[locale],
        segmentsOf,
        batchSize: 2,
        pageSegment: 'page',
      }),
    ).toEqual([
      { locale: 'fr', url: ['docs', 'page', '2'] },
      { locale: 'fr', url: ['docs', 'page', '3'] },
      { locale: 'en', url: ['docs', 'page', '2'] },
    ]);
  });
});
