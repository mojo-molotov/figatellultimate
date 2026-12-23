import { describe, expect, it } from 'vitest';

import {
  extractExternalUrls,
  nextRetryDelayMs,
  readCachedLink,
  shouldRetryStatus,
  writeCachedLink,
} from '../link-check-cache.ts';
import type { LinkCheckCache, LinkCheckCacheEntry } from '../link-check-cache.ts';

describe('link-check-cache', () => {
  it('stores immutable entries and expires them once ttlMs has elapsed', () => {
    const entry: LinkCheckCacheEntry = {
      url: 'https://example.com/docs',
      status: 200,
      ok: true,
      checkedAtMs: 1_000,
    };

    const initial: LinkCheckCache = {};
    const updated = writeCachedLink(initial, entry);

    expect(initial).toEqual({});
    expect(Object.isFrozen(updated)).toBe(true);
    expect(readCachedLink(updated, entry.url, 5_000, 5_999)).toEqual(entry);
    expect(readCachedLink(updated, entry.url, 5_000, 6_000)).toBeUndefined();
    expect(readCachedLink(updated, 'https://other.example', 5_000, 1_500)).toBeUndefined();
  });

  it('caps exponential retry backoff at maxDelayMs and rejects invalid bounds', () => {
    expect(nextRetryDelayMs(0, 250, 2_000)).toBe(250);
    expect(nextRetryDelayMs(1, 250, 2_000)).toBe(500);
    expect(nextRetryDelayMs(3, 250, 2_000)).toBe(2_000);
    expect(nextRetryDelayMs(10, 250, 2_000)).toBe(2_000);
    expect(() => nextRetryDelayMs(-1, 250, 2_000)).toThrow(RangeError);
    expect(() => nextRetryDelayMs(0, 0, 2_000)).toThrow(RangeError);
    expect(() => nextRetryDelayMs(0, 500, 200)).toThrow(RangeError);
  });

  it.each([
    ['a title', '[a](https://a.example/b "Title")', 'https://a.example/b'],
    ['parentheses in its address', '[a](https://a.example/b_(c)).', 'https://a.example/b_(c)'],
    ['angle brackets', '[a](<https://a.example/b>)', 'https://a.example/b'],
    ['an image', '![a](https://a.example/b.png)', 'https://a.example/b.png'],
    ['a reference', '[a][b]\n\n[b]: https://a.example/b', 'https://a.example/b'],
    ['the address alone', 'See <https://a.example/b>.', 'https://a.example/b'],
    ['a tag', '<a href="https://a.example/b">a</a>', 'https://a.example/b'],
    ['a part of a page, asked once', '[a](https://a.example/b#c) [d](https://a.example/b#e)', 'https://a.example/b'],
  ])('finds a link written with %s', (_, markdown, url) => {
    expect(extractExternalUrls(markdown)).toEqual([url]);
  });

  it('classifies retryable statuses and extracts external markdown URLs outside fences', () => {
    expect(shouldRetryStatus(429)).toBe(true);
    expect(shouldRetryStatus(503)).toBe(true);
    expect(shouldRetryStatus(404)).toBe(false);
    expect(shouldRetryStatus(200)).toBe(false);

    const md = [
      'See [B](https://b.example) and [A](https://a.example) and [Dup](https://a.example).',
      '[Local](/docs/intro)',
      '```md',
      '[Ignored](https://ignored.example)',
      '```',
      'Written `[a](https://ignored.example)`.',
      '[^1]: https://note.example/a.',
      '[ref]: https://c.example/page',
    ].join('\n');

    expect(extractExternalUrls(md)).toEqual(['https://a.example', 'https://b.example', 'https://c.example/page']);
  });
});
