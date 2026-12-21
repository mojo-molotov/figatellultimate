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
    ].join('\n');

    expect(extractExternalUrls(md)).toEqual(['https://a.example', 'https://b.example']);
  });
});
