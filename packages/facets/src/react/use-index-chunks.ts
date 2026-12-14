'use client';

/**
 * The chunks of a split index a view needs (`indexStrategyOf` of `@figatellultimate/facets`): a large listing's index
 * holds numbers only, its cards in chunks by default position, and the browser loads those of the cards it shows.
 *
 *     the view's chunks (`needed`, `chunksOf` of its keys' positions) ──> loaded at once, each once
 *     the next view's (`ahead`, e.g. the next page's)                 ──> loaded on idle
 *                                                                            │
 *     the chunks at hand, by number <────────────────────────────────────────┘
 *
 * Key design decisions:
 *     - Numbers in, numbers out: the app says which chunks a view needs and reads its cards from them, so that the hook
 *       knows neither the cards nor the index's shape.
 *     - The needed ones at once, those ahead on idle: the reader waits for no card a page they head for holds.
 *     - A failed load is a value (`error`), the chunk asked again when a view needs it next: its cards stay empty
 *       until then, never a broken page. Only a needed chunk's failure: one loaded ahead fails silently, the reader
 *       misses nothing yet, and it is asked again once needed.
 *     - No loader, nothing loaded: a whole index holds its cards, the same component serving both strategies.
 *     - The loader caches by URL (`createIndexLoader`): a chunk another listing's page loaded is not fetched again.
 *
 * Invariants, checked by `use-index-chunks.test.tsx`:
 *     - Each needed chunk is loaded at once, and only once.
 *     - A failure is a value, and the chunk loads again when it is needed next.
 *     - A chunk loaded ahead gives no error, unless the view needs it by the time it fails.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import { whenIdle } from './idle.js';

/** What `useIndexChunks` takes. */
export interface IndexChunksOptions<C> {
  /** Loads a chunk by its number: a stable function, e.g. `createIndexLoader` on `chunkPath`. None for a whole index. */
  readonly load: ((chunk: number) => Promise<C>) | undefined;
  /** The chunks the view shows cards from (`chunksOf`): loaded at once. */
  readonly needed: readonly number[];
  /** The chunks a next view will need (e.g. the next page's): loaded on idle. */
  readonly ahead?: readonly number[] | undefined;
}

/** What `useIndexChunks` gives. */
export interface IndexChunks<C> {
  /** The chunks loaded so far, by number. */
  readonly chunks: ReadonlyMap<number, C>;
  /** The error of a chunk the view needs, until it loads. */
  readonly error: unknown;
  /** Re-requests the chunks currently needed after a load failure. */
  readonly retry: () => void;
}

/** The failures without a chunk's, the same map when it has none. */
function without(failures: ReadonlyMap<number, unknown>, chunk: number): ReadonlyMap<number, unknown> {
  return failures.has(chunk) ? new Map([...failures].filter(([failed]) => failed !== chunk)) : failures;
}

/**
 * Loads the chunks of a split index a view needs, and those it will need next on idle.
 *
 * @param options - The loader, the chunks needed now and those ahead.
 * @returns The chunks at hand, by number, the last failure, and a `retry` trigger.
 *
 * @example
 * const { chunks, error, retry } = useIndexChunks({ load: loadChunk, needed: chunksOf(view.keys.map(positionOf)) });
 */
export function useIndexChunks<C>(options: IndexChunksOptions<C>): IndexChunks<C> {
  const { load, needed, ahead = [] } = options;
  const [chunks, setChunks] = useState<ReadonlyMap<number, C>>(() => new Map());
  const [failures, setFailures] = useState<ReadonlyMap<number, unknown>>(() => new Map());
  // The chunks asked: at hand or on their way; a failed one leaves it, to be asked again.
  const asked = useRef(new Set<number>());
  /** The chunks the view needs now, read when a load ends. */
  const current = useRef<ReadonlySet<number>>(new Set());
  const generation = useRef(0);
  const previousLoad = useRef(load);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (previousLoad.current === load) return;

    previousLoad.current = load;
    generation.current += 1;
    asked.current.clear();
    setChunks(new Map());
    setFailures(new Map());
  }, [load]);

  const ask = useCallback(
    (wanted: readonly number[]): void => {
      if (load === undefined) return;

      const currentGeneration = generation.current;

      for (const chunk of wanted) {
        if (asked.current.has(chunk)) continue;

        asked.current.add(chunk);
        load(chunk).then(
          (loaded) => {
            if (!mounted.current || generation.current !== currentGeneration) return;

            setChunks((known) => new Map([...known, [chunk, loaded]]));
            setFailures((known) => without(known, chunk));
          },
          (failure: unknown) => {
            if (generation.current !== currentGeneration) return;

            asked.current.delete(chunk);

            if (mounted.current && current.current.has(chunk))
              setFailures((known) => new Map([...known, [chunk, failure]]));
          },
        );
      }
    },
    [load],
  );

  // Compared by content: a view recomputed with the same chunks asks for nothing.
  const neededKey = needed.join(',');
  const aheadKey = ahead.join(',');

  useEffect(() => {
    const wanted = neededKey === '' ? [] : neededKey.split(',').map(Number);

    current.current = new Set(wanted);
    ask(wanted);
  }, [ask, neededKey]);

  useEffect(() => {
    if (aheadKey === '') return undefined;

    return whenIdle(() => {
      ask(aheadKey.split(',').map(Number));
    });
  }, [ask, aheadKey]);

  const retry = useCallback((): void => {
    setFailures(new Map());
    ask(neededKey === '' ? [] : neededKey.split(',').map(Number));
  }, [ask, neededKey]);

  const failed = needed.find((chunk) => failures.has(chunk));

  return { chunks, error: failed === undefined ? undefined : failures.get(failed), retry };
}
