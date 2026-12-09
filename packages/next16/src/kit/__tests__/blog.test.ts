import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  blogListingLabelsFrom,
  formatBlogListingLabels,
  formatPaginationLabels,
  loadFolderBatch,
  loadListingBatch,
  loadListingChunk,
  loadListingIndex,
  paginationLabelsFrom,
} from '../blog.js';

function stubFetch(payload: unknown): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(payload), { status: 200 }))),
  );
}

describe('@figatellultimate/next16/kit/blog loaders', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('decodes whole and split listing indexes and rejects malformed payloads', async () => {
    const card = {
      href: '/blog/a',
      title: 'A',
      locale: 'en',
      tags: [{ key: 'ts', label: 'TS' }],
      authors: [{ key: 'ada', name: 'Ada' }],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    };

    stubFetch({
      strategy: 'whole',
      items: [{ url: '/blog/a', tags: ['ts'], authors: ['ada'], byDate: 0, byTitle: 0 }],
      cards: { '/blog/a': card },
    });
    const whole = await loadListingIndex('/test/whole');

    expect(whole.items).toHaveLength(1);
    expect(whole.cards['/blog/a']?.title).toBe('A');

    stubFetch({
      strategy: 'split',
      base: '/blog/',
      chunk: 30,
      terms: { tags: ['ts'], authors: ['ada'] },
      items: [['a', [0], [0], 0, 0]],
    });
    const split = await loadListingIndex('/test/split');

    expect(split.chunk).toBe(30);
    expect(split.items[0]).toEqual({ url: '/blog/a', tags: ['ts'], authors: ['ada'], byDate: 0, byTitle: 0 });

    stubFetch({ strategy: 'unknown' });
    await expect(loadListingIndex('/test/bad')).rejects.toThrow(TypeError);
  });

  it('validates chunks, listing batches and folder batches', async () => {
    const card = {
      href: '/blog/a',
      title: 'A',
      locale: 'en',
      tags: [],
      authors: [],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    };

    stubFetch({ cards: { '/blog/a': card } });
    expect((await loadListingChunk('/test/chunk/0')).cards['/blog/a']?.href).toBe('/blog/a');

    stubFetch({ keys: ['/blog/a'], cards: { '/blog/a': card } });
    expect((await loadListingBatch('/test/batch/1')).keys).toEqual(['/blog/a']);

    stubFetch({ keys: ['cat'], sections: { cat: { title: 'Cat', posts: [card] } } });
    expect((await loadFolderBatch('/test/folder/1')).sections['cat']?.title).toBe('Cat');
  });

  it('formats serialized pagination and blog listing labels through one formatter', () => {
    const fmt = (template: string, values: Readonly<Record<string, number>>): string =>
      template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

    const pagination = {
      nav: 'Pages',
      previous: 'Prev',
      next: 'Next',
      page: 'Page {page}',
      current: 'Page {page} of {pages}',
      more: 'Pages {from}-{to}',
      jump: 'Jump',
      short: '{page}/{pages}',
      spoken: 'Page {page} of {pages}',
    };

    const formatted = formatPaginationLabels(pagination, fmt);

    expect(formatted.pageSelect.current(2, 5)).toBe('2/5');
    expect(formatted.pagination.more([3, 4, 5])).toBe('Pages 3-5');

    const facet = {
      trigger: 'Facet ({count})',
      filter: 'Filter',
      list: 'List',
      empty: 'None',
      clear: 'Clear',
      unavailable: 'Offline',
      unit: '{count} posts',
      terms: { ts: 'TypeScript' },
    };

    const listing = formatBlogListingLabels(
      {
        facets: { tags: facet, authors: facet },
        sort: { trigger: 'Sort', names: { 'date-desc': 'Newest' }, spoken: {} },
        reset: 'Reset',
        failure: { unavailable: 'Offline', retry: 'Retry', more: 'More' },
        options: { trigger: 'Options ({count})', content: 'Filters' },
        total: '{count} posts',
        pagination,
      },
      fmt,
    );

    expect(listing.total(4)).toBe('4 posts');
    expect(listing.facets.tags.term('ts')).toBe('TypeScript');
    expect(listing.sort.spoken?.('date-desc')).toBe('Newest');
    expect(listing.options.trigger(2)).toBe('Options (2)');

    // Heterogeneous per-key message types work with a single generic callable formatter (like createPrecompiledFormatter).
    type Tagged<K extends string> = { readonly key: K; readonly tpl: string };
    type Args<K extends string> = K extends 'count'
      ? { readonly count: number }
      : K extends 'page'
        ? { readonly page: number }
        : K extends 'pageOf'
          ? { readonly page: number; readonly pages: number }
          : { readonly from: number; readonly to: number };

    const typedFmt = <K extends 'count' | 'page' | 'pageOf' | 'range'>(msg: Tagged<K>, values: Args<K>): string =>
      fmt(msg.tpl, values);

    const typedPagination = {
      ...pagination,
      page: { key: 'page' as const, tpl: 'Page {page}' },
      current: { key: 'pageOf' as const, tpl: '{page}/{pages}' },
      more: { key: 'range' as const, tpl: '{from}-{to}' },
      short: { key: 'pageOf' as const, tpl: '{page}/{pages}' },
      spoken: { key: 'pageOf' as const, tpl: 'Page {page} of {pages}' },
    };

    expect(formatPaginationLabels(typedPagination, typedFmt).pagination.page(3)).toBe('Page 3');
  });

  it('builds serialized pagination and blog listing labels from conventional ui.* keys', () => {
    const t = (key: string): string => `t:${key}`;
    const compile = <K extends string>(key: K): { readonly key: K } => ({ key });
    const pagination = paginationLabelsFrom({ t, compile });

    expect(pagination.nav).toBe('t:ui.pagination.nav');
    expect(pagination.page).toEqual({ key: 'ui.pagination.page' });
    expect(pagination.more).toEqual({ key: 'ui.pagination.more' });

    const listing = blogListingLabelsFrom({
      t,
      compile,
      tags: { ts: 'TypeScript' },
      authors: { ada: 'Ada' },
    });

    expect(listing.facets.tags.terms['ts']).toBe('TypeScript');
    expect(listing.facets.authors.terms['ada']).toBe('Ada');
    expect(listing.sort.names['date-desc']).toBe('t:ui.sort.date-desc');
    expect(listing.sort.spoken['title-asc']).toBe('t:ui.sort.spoken.title-asc');
    expect(listing.total).toEqual({ key: 'ui.listing.total' });
    expect(listing.pagination.nav).toBe('t:ui.pagination.nav');
  });
});
