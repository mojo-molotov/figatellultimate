import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadFolderBatch, loadListingBatch, loadListingChunk, loadListingIndex } from '../blog.js';

function stubFetch(payload: unknown): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(payload), { status: 200 }))),
  );
}

describe('@figatellultimate/facets-react/blog loaders', () => {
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
});
