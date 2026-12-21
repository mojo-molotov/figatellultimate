import { describe, expect, it, vi } from 'vitest';

import { checkExternalLinks, formatExternalLinksText } from '../check-external-links.ts';

describe('checkExternalLinks', () => {
  it('reuses fresh cache entries without issuing network requests', async () => {
    const fetchFn = vi.fn<typeof fetch>();

    const report = await checkExternalLinks(['https://example.com/a'], {
      cache: {
        'https://example.com/a': {
          url: 'https://example.com/a',
          status: 200,
          ok: true,
          checkedAtMs: 1_000,
        },
      },
      ttlMs: 10_000,
      nowMs: () => 5_000,
      fetchFn,
      minDelayMs: 0,
    });

    expect(fetchFn).not.toHaveBeenCalled();
    expect(report.cachedCount).toBe(1);
    expect(report.failedCount).toBe(0);
    expect(report.ok).toBe(true);
  });

  it('retries retryable HTTP statuses with bounded exponential backoff', async () => {
    const sleepCalls: number[] = [];

    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));

    const report = await checkExternalLinks(['https://example.com/flaky'], {
      nowMs: () => 20_000,
      fetchFn,
      sleepFn: (ms) => {
        sleepCalls.push(ms);

        return Promise.resolve();
      },
      maxRetries: 2,
      baseDelayMs: 100,
      maxDelayMs: 500,
      minDelayMs: 0,
    });

    expect(fetchFn).toHaveBeenCalledTimes(3);
    expect(sleepCalls).toEqual([100, 200]);
    expect(report.ok).toBe(true);
    expect(report.results[0]?.attempts).toBe(3);
  });

  it('does not retry 404 responses and formats warnings clearly', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 }));

    const report = await checkExternalLinks(['https://example.com/missing'], {
      nowMs: () => 10_000,
      fetchFn,
      sleepFn: () => Promise.resolve(),
      maxRetries: 3,
      minDelayMs: 0,
    });

    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(report.ok).toBe(false);
    expect(report.failedCount).toBe(1);
    expect(formatExternalLinksText(report)).toContain('WARN https://example.com/missing (HTTP 404, attempts: 1)');
  });
});
