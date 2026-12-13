import { describe, expect, it, vi } from 'vitest';

import { waitForPagesArtifact } from '../../.github/actions/wait-pages-artifact/wait.ts';

const uploaded = { id: 123, name: 'github-pages' };

function clock() {
  let current = 0;
  const delays: number[] = [];

  return {
    delays,
    now: () => current,
    wait: (milliseconds: number) => {
      delays.push(milliseconds);
      current += milliseconds;

      return Promise.resolve();
    },
  };
}

describe('Pages artifact visibility', () => {
  it('lets Pages deploy immediately when it can already list the uploaded artifact', async () => {
    const timing = clock();

    await waitForPagesArtifact('123', () => Promise.resolve([uploaded]), timing);
    expect(timing.delays).toEqual([]);
  });

  it('waits with backoff while GitHub only lists other artifacts', async () => {
    const timing = clock();

    const list = vi
      .fn<() => Promise<readonly { id: number; name: string }[]>>()
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 100, name: 'other' }])
      .mockResolvedValue([uploaded]);

    await waitForPagesArtifact('123', list, timing);
    expect(list).toHaveBeenCalledTimes(3);
    expect(timing.delays).toEqual([1000, 2000]);
  });

  it('reports the missing artifact after the polling deadline', async () => {
    const timing = clock();

    await expect(waitForPagesArtifact('123', () => Promise.resolve([]), timing)).rejects.toThrow(
      'artifact 123 is still missing after 45 seconds',
    );
    expect(timing.now()).toBe(45_000);
    expect(Math.max(...timing.delays)).toBe(5000);
  });

  it.each([
    [[{ ...uploaded, id: 456 }], 'instead of the uploaded artifact 123'],
    [[uploaded, { ...uploaded, id: 456 }], 'more than one github-pages artifact'],
  ] as const)('rejects an unexpected Pages listing', async (artifacts, message) => {
    const timing = clock();

    await expect(waitForPagesArtifact('123', () => Promise.resolve(artifacts), timing)).rejects.toThrow(message);
    expect(timing.delays).toEqual([]);
  });

  it('propagates a listing error immediately', async () => {
    const timing = clock();
    const error = new Error('GitHub refused to list artifacts');

    await expect(waitForPagesArtifact('123', () => Promise.reject(error), timing)).rejects.toBe(error);
    expect(timing.delays).toEqual([]);
  });
});
