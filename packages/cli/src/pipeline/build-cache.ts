/**
 * What one build keeps for the next, on disk: the work that only depends on files a build can fingerprint, so that a
 * build changing nothing, as the one `next build` starts after `figatellultimate build`, does not do it again.
 *
 *     node_modules/.cache/figatellultimate/
 *         readings.json          each entry's reading, by its id, with the digest of the body it was counted on
 *         unused-messages.json   the keys the app's code uses, what the scan was asked, the digest of each file read
 *
 * Key design decisions:
 *     - In `node_modules/.cache/`, where build tools keep theirs: ignored by Git and by every packager, removed with
 *       the dependencies, and never in the generated output, which a build replaces as a whole.
 *     - A cache only ever saves time: a missing, unreadable or foreign file is a miss, and a write that fails is
 *       forgotten. It never changes what a build reports.
 *     - Readings are kept by digest of their body and language, never by the body: the cache holds no content.
 *     - Readings are stamped with the code that counted them: another version of the counting is another cache.
 *     - Kept for the entries of the last build only: a removed entry leaves nothing behind.
 *
 * Invariants, checked by the test each one names:
 *     - A reading kept on disk is given back for the same body, and counted again for another (`e2e.test.ts`).
 *     - A corrupt or foreign cache is a miss, never an error (`usage-cache.test.ts`).
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

import { readingIdOf, type ReadingMemo } from '@figatellultimate/codegen';
import { readingOf, WORDS_PER_MINUTE, type Entry } from '@figatellultimate/core';

/**
 * Where a build of the app keeps a cache.
 *
 * @param directory - The app's folder.
 * @param name - The cache's file name.
 * @returns Its path, under `node_modules/.cache/figatellultimate/`.
 *
 * @example
 * cacheFileOf('/app', 'readings.json'); // '/app/node_modules/.cache/figatellultimate/readings.json'
 */
export function cacheFileOf(directory: string, name: string): string {
  return join(directory, 'node_modules', '.cache', 'figatellultimate', name);
}

/**
 * A digest of some text or bytes, short and safe in a file name or JSON.
 *
 * @param data - What to digest.
 * @returns Its SHA-256, in base64url.
 *
 * @example
 * digestOf('body'); // 'Iw2DWN…'
 */
export function digestOf(data: string | Uint8Array): string {
  return createHash('sha256').update(data).digest('base64url');
}

/**
 * The digest of a file's bytes, or an empty string when it cannot be read: a file gone is a file changed.
 *
 * @param path - The file.
 * @returns Its digest, or `''`.
 *
 * @example
 * fileDigestOf('/app/tsconfig.json');
 */
export function fileDigestOf(path: string): string {
  try {
    return digestOf(readFileSync(path));
  } catch {
    return '';
  }
}

/**
 * A cache's content, parsed, or `undefined` when it is missing or not JSON.
 *
 * @param file - The cache file.
 * @returns What it holds, unchecked: its reader validates it.
 *
 * @example
 * const stored = readCache(cacheFileOf(directory, 'readings.json'));
 */
export function readCache(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
}

/**
 * Writes a cache whole or not at all (a sibling file, then renamed); a failure is forgotten.
 *
 * @param file - The cache file.
 * @param value - What to keep, as JSON.
 *
 * @example
 * writeCache(cacheFileOf(directory, 'readings.json'), { version: 1 });
 */
export function writeCache(file: string, value: unknown): void {
  const staged = `${file}.${String(process.pid)}.tmp`;

  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(staged, JSON.stringify(value));
    renameSync(staged, file);
  } catch {
    // A cache only saves time: a build that cannot keep one does the work again next time.
  }
}

/** The code counting the readings: core's entry when it resolves (all of it), the function's own text otherwise. */
function readingStamp(): string {
  let module = '';

  try {
    module = fileDigestOf(createRequire(import.meta.url).resolve('@figatellultimate/core'));
  } catch {
    // Resolved through a bundler's alias only (a test): the function's text stands for its version.
  }

  return digestOf(`${module}\u0000${readingOf.toString()}\u0000${String(WORDS_PER_MINUTE)}`);
}

const READINGS = 'readings.json';

type StoredReading = readonly [id: string, digest: string, words: number, minutes: number];

const isStoredReading = (value: unknown): value is StoredReading =>
  Array.isArray(value) &&
  value.length === 4 &&
  typeof value[0] === 'string' &&
  typeof value[1] === 'string' &&
  typeof value[2] === 'number' &&
  typeof value[3] === 'number';

/**
 * The readings the last build kept, for a build to count only the bodies that changed.
 *
 * @param directory - The app's folder.
 * @returns A memo, empty when nothing was kept or the counting changed since.
 *
 * @example
 * const readings = loadReadings(directory);
 */
export function loadReadings(directory: string): ReadingMemo {
  const memo: ReadingMemo = new Map();
  const stored = readCache(cacheFileOf(directory, READINGS));

  if (
    typeof stored !== 'object' ||
    stored === null ||
    !('stamp' in stored) ||
    stored.stamp !== readingStamp() ||
    !('entries' in stored) ||
    !Array.isArray(stored.entries)
  )
    return memo;

  for (const entry of stored.entries) {
    if (isStoredReading(entry))
      memo.set(entry[0], { digest: entry[1], reading: { words: entry[2], minutes: entry[3] } });
  }

  return memo;
}

/**
 * Keeps the readings of a build's entries for the next build.
 *
 * @param directory - The app's folder.
 * @param memo - The memo the build filled.
 * @param entries - The build's entries: only theirs are kept.
 *
 * @example
 * saveReadings(directory, readings, assembly.entries);
 */
export function saveReadings(directory: string, memo: ReadingMemo, entries: readonly Entry[]): void {
  const kept = entries.flatMap((entry): StoredReading[] => {
    const id = readingIdOf(entry);
    const known = memo.get(id);

    return known === undefined ? [] : [[id, known.digest, known.reading.words, known.reading.minutes]];
  });

  writeCache(cacheFileOf(directory, READINGS), { stamp: readingStamp(), entries: kept });
}
