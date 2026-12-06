import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadSectionBatch } from '../section-batch-loader.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('loadSectionBatch', () => {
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
});
