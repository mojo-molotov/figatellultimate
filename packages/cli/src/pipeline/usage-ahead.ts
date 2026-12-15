/**
 * The scan of unused messages started with the build, on a thread, when the app's code changed since the last one: it
 * compiles the app for as long as the rest of such a build takes, and waits for nothing the build does.
 *
 *     a build starts ──> the last build's scan (`usage-cache.ts`) ── none, or still exact ──> nothing to do ahead
 *                                                                └─ outdated ──> a worker (`usage-worker.ts`) asks it
 *                                                                                again, on the output as it is on disk
 *     the output written ── nothing changed in it ──> the worker's scan, compared as a kept one is
 *                        └─ a file changed ──> the worker stopped, the app scanned as without it
 *
 * Key design decisions:
 *     - Only when the last build left a scan: it names the keys and the folders, which this build knows once its
 *       messages are read. A first build writes its output anyway, so a scan made before would read nothing right.
 *     - Only for an output left as it was: the app's types import it. A module added to it is one an import did not
 *       resolve to before, which no digest of the files read would show.
 *     - The worker never decides what a build reports: its scan is compared with the app again, and a worker that
 *       fails or cannot start leaves the scan to the main thread.
 *     - Rejected: keeping a result per file of the app, which needs the graph of its imports and is wrong once a
 *       global type changes.
 *
 * Invariants, checked by the test each one names:
 *     - A scan is made ahead for a changed app only (`usage-ahead.test.ts`).
 *     - A worker that cannot start gives no scan, never an error (`usage-ahead.test.ts`).
 *     - The built worker finds what the scan finds (`../../__tests__/usage-ahead.cli.test.ts`).
 */
import { Worker } from 'node:worker_threads';

import { outdatedScanOf, type KeptScan } from './usage-cache.js';

/** A scan under way on a thread. */
export interface ScanAhead {
  /** Its result, or `undefined` when the worker failed or was stopped. */
  readonly result: Promise<KeptScan | undefined>;
  /** Stops the worker, its result no longer wanted; nothing to stop once it has answered. */
  readonly stop: () => void;
}

/**
 * Starts the scan of unused messages ahead, when the app changed since the last build.
 *
 * @param directory - The app's folder.
 * @param entry - The worker's module: this package's, or a test's.
 * @returns The scan under way; `undefined` when there is nothing to scan ahead.
 *
 * @example
 * const ahead = startScanAhead(directory);
 * const kept = await ahead?.result;
 */
export function startScanAhead(
  directory: string,
  entry: URL = new URL('./usage-worker.js', import.meta.url),
): ScanAhead | undefined {
  const input = outdatedScanOf(directory);

  if (input === undefined) return undefined;

  // What fails here is done again, and reported, on the main thread.
  const worker = new Worker(entry, { workerData: input, stdout: true, stderr: true });

  const result = new Promise<KeptScan | undefined>((resolve) => {
    worker.on('message', (kept: KeptScan | undefined) => {
      resolve(kept);
    });
    // `exit` follows `error`, and comes alone when the worker is stopped: it is the one to act on.
    worker.on('error', () => undefined);
    worker.on('exit', () => {
      resolve(undefined);
    });
  });

  return {
    result,
    stop: () => {
      void worker.terminate();
    },
  };
}
