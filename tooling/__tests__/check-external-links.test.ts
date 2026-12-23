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

  it.each([403, 404, 405, 429, 501, 503, 'nothing'])(
    'asks with GET before calling a link broken: HEAD answered %s',
    async (answer) => {
      const fetchFn = vi.fn<typeof fetch>((_, init) => {
        if (init?.method !== 'HEAD') return Promise.resolve(new Response(null, { status: 200 }));

        return typeof answer === 'number'
          ? Promise.resolve(new Response(null, { status: answer }))
          : Promise.reject(new Error('socket hang up'));
      });

      const report = await checkExternalLinks(['https://example.com/no-head'], {
        fetchFn,
        sleepFn: () => Promise.resolve(),
        minDelayMs: 0,
      });

      expect(report.ok).toBe(true);
    },
  );

  it('asks again next time what failed, and keeps what answered', async () => {
    const answers = new Map([
      ['https://example.com/down', 503],
      ['https://example.com/up', 200],
    ]);

    const fetchFn = vi.fn<typeof fetch>((url) =>
      Promise.resolve(new Response(null, { status: answers.get(typeof url === 'string' ? url : '') ?? 500 })),
    );

    const options = { fetchFn, sleepFn: () => Promise.resolve(), minDelayMs: 0, nowMs: () => 1_000 };
    const first = await checkExternalLinks([...answers.keys()], options);

    expect(first.failedCount).toBe(1);
    answers.set('https://example.com/down', 200);
    fetchFn.mockClear();
    const second = await checkExternalLinks([...answers.keys()], { ...options, cache: first.cache });

    expect(second.ok).toBe(true);
    expect(fetchFn.mock.calls.map(([url]) => url)).toEqual(['https://example.com/down']);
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

    // `HEAD`, then `GET`: one attempt.
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(report.ok).toBe(false);
    expect(report.failedCount).toBe(1);
    expect(formatExternalLinksText(report)).toContain('WARN https://example.com/missing (HTTP 404, attempts: 1)');
  });
});
