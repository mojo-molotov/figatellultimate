// @vitest-environment happy-dom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useIndexChunks, type IndexChunksOptions } from '../index.js';

/** A chunk as the app's route writes it: its number, to tell them apart. */
interface Chunk {
  readonly cards: string;
}

/** The hook over a loader whose chunks resolve when the test says so: `settle(n)` answers chunk n, `fail(n)` refuses it. */
function setup(initial: Omit<IndexChunksOptions<Chunk>, 'load'>) {
  const answers = new Map<number, { resolve: (chunk: Chunk) => void; reject: (error: Error) => void }>();

  const load = vi.fn(
    (chunk: number) =>
      new Promise<Chunk>((resolve, reject) => {
        answers.set(chunk, { resolve, reject });
      }),
  );

  const hook = renderHook((props: Omit<IndexChunksOptions<Chunk>, 'load'>) => useIndexChunks({ ...props, load }), {
    initialProps: initial,
  });

  return {
    ...hook,
    load,
    settle: async (chunk: number) => {
      await act(async () => {
        answers.get(chunk)?.resolve({ cards: `chunk ${String(chunk)}` });
        await Promise.resolve();
      });
    },
    fail: async (chunk: number) => {
      await act(async () => {
        answers.get(chunk)?.reject(new Error('offline'));
        await Promise.resolve();
      });
    },
  };
}

describe('useIndexChunks', () => {
  it('loads the chunks a view needs at once, each once, and gives them by number as they come', async () => {
    const { result, rerender, load, settle } = setup({ needed: [0, 2] });

    expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([0, 2]);
    expect(result.current.chunks.size).toBe(0);

    await settle(2);

    expect([...result.current.chunks]).toEqual([[2, { cards: 'chunk 2' }]]);

    // The view moves: only the chunk not asked yet is loaded.
    rerender({ needed: [2, 3] });

    expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([0, 2, 3]);
  });

  it('loads the chunks ahead on idle, never before the needed ones', async () => {
    const { load } = setup({ needed: [1], ahead: [1, 4] });

    expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([1]);
    await waitFor(() => {
      expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([1, 4]);
    });
  });

  it('gives a failed load as a value, and loads that chunk again when a view needs it next', async () => {
    const { result, rerender, load, fail, settle } = setup({ needed: [5] });

    await fail(5);

    expect(result.current.error).toBeInstanceOf(Error);

    rerender({ needed: [5, 6] });

    expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([5, 5, 6]);

    await settle(5);

    expect([result.current.error, result.current.chunks.has(5)]).toEqual([undefined, true]);
  });

  it('keeps a failure ahead silent, and asks that chunk again once the view needs it', async () => {
    const { result, rerender, load, fail, settle } = setup({ needed: [1], ahead: [2] });

    await settle(1);
    await waitFor(() => {
      expect(load).toHaveBeenCalledWith(2);
    });
    await fail(2);

    expect(result.current.error).toBeUndefined();

    rerender({ needed: [2], ahead: [] });

    expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([1, 2, 2]);
    expect(result.current.error).toBeUndefined();
  });

  it('gives the error of a chunk loaded ahead when the view came to need it meanwhile, and retries it', async () => {
    const { result, rerender, load, fail, settle } = setup({ needed: [1], ahead: [2] });

    await waitFor(() => {
      expect(load).toHaveBeenCalledWith(2);
    });
    rerender({ needed: [2], ahead: [] });
    await fail(2);

    expect(result.current.error).toBeInstanceOf(Error);

    act(() => {
      result.current.retry();
    });
    await settle(2);

    expect(load.mock.calls.map(([chunk]) => chunk)).toEqual([1, 2, 2]);
    expect([result.current.error, result.current.chunks.has(2)]).toEqual([undefined, true]);
  });

  it('starts over with another listing’s loader: its chunks, never those of the one before, however late', async () => {
    const loaderOf = (name: string) => (chunk: number) => Promise.resolve({ cards: `${name} ${String(chunk)}` });
    const late: (() => void)[] = [];

    const slow = (chunk: number) =>
      new Promise<Chunk>((resolve, reject) => {
        late.push(() => {
          if (chunk === 0) resolve({ cards: 'slow 0' });
          else reject(new Error('offline'));
        });
      });

    const { result, rerender } = renderHook(
      ({ load, needed }: { readonly load: (chunk: number) => Promise<Chunk>; readonly needed: number[] }) =>
        useIndexChunks({ load, needed }),
      { initialProps: { load: loaderOf('news'), needed: [0] } },
    );

    await waitFor(() => {
      expect([...result.current.chunks]).toEqual([[0, { cards: 'news 0' }]]);
    });
    rerender({ load: loaderOf('guides'), needed: [0] });
    await waitFor(() => {
      expect([...result.current.chunks]).toEqual([[0, { cards: 'guides 0' }]]);
    });

    // A slow listing, left for another before it answers, or fails.
    rerender({ load: slow, needed: [0, 1] });
    expect(late).toHaveLength(2);
    rerender({ load: loaderOf('notes'), needed: [0, 1] });
    await act(async () => {
      for (const end of late) end();

      await Promise.resolve();
    });
    expect([result.current.error, ...result.current.chunks]).toEqual([
      undefined,
      [0, { cards: 'notes 0' }],
      [1, { cards: 'notes 1' }],
    ]);
  });

  it('loads nothing without a loader (a whole index holds its cards)', () => {
    const { result } = renderHook(() => useIndexChunks<Chunk>({ load: undefined, needed: [0, 1] }));

    expect(result.current.chunks.size).toBe(0);
  });
});
