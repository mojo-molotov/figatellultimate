import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadArchiveBatch, loadSectionBatch } from '../section-batch-loader.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('loadSectionBatch and loadArchiveBatch', () => {
  it('validates heading and card items and rejects malformed payloads', async () => {
    const payload = [
      { kind: 'heading', key: 'guides', title: 'Guides' },
      { kind: 'card', key: '/docs/a', href: '/docs/a', title: 'A', description: 'Desc', image: '/a.png' },
      { kind: 'card', key: '/docs/b', href: '/docs/b', title: 'B' },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        Promise.resolve(
          new Response(JSON.stringify(url.includes('bad') ? [{ kind: 'unknown' }] : payload), { status: 200 }),
        ),
      ),
    );

    expect(await loadSectionBatch('/section-batches/docs/valid-1')).toEqual(payload);
    await expect(loadSectionBatch('/section-batches/docs/bad-1')).rejects.toThrow(/Invalid section batch payload/);
  });

  it('validates archive batch entries and rejects malformed archive payloads', async () => {
    const payload = [
      { year: 2026, url: '/blog/a', title: 'A', date: '2026-05-01', formattedDate: 'May 1' },
      { year: 2025, url: '/blog/b', title: 'B', date: '2025-11-12', formattedDate: 'November 12' },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        Promise.resolve(
          new Response(JSON.stringify(url.includes('bad') ? [{ year: 'not-a-year' }] : payload), { status: 200 }),
        ),
      ),
    );

    expect(await loadArchiveBatch('/archive-batches/valid-1')).toEqual(payload);
    await expect(loadArchiveBatch('/archive-batches/bad-1')).rejects.toThrow(/expected archive\.year/);
  });
});
