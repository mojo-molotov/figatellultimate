/**
 * The image files an MDX compilation measured, so that its cached code is compiled again once one of them changes, and
 * the reading of such files.
 *
 *     rehypeImageSizes ── adds each file it measures ──> imageFilesOf(vfile) <── read by the compilation's cache
 *
 * Key design decision: the files meet the cache on the compiled document (its `VFile`), which every plugin of one
 * compilation receives. Rejected: an asynchronous context, which esbuild's callbacks lose.
 *
 * Invariants, checked by `mdx.test.ts`:
 *     - A changed, added or removed image compiles its document again, once.
 *     - So does one changed twice in one tick of the clock.
 */
import { createHash } from 'node:crypto';
import { closeSync, fstatSync, openSync, readSync } from 'node:fs';

/** Initial bytes read of an image: its format's header holds its size. */
export const HEADER_BYTES = 65_536;

/**
 * How long after its last change a file's times cannot tell a second one: two writes in one tick of the clock leave
 * the same, and a tick lasts up to two seconds on some disks.
 */
const TICK_MS = 2000;

const measured = new WeakMap<object, Set<string>>();

/**
 * The image files measured while compiling a document.
 *
 * @param file - The compiled document, as unified hands it to a plugin.
 * @returns Its set of absolute paths, shared by the plugins of the same compilation; missing files included.
 */
export function imageFilesOf(file: object): Set<string> {
  const known = measured.get(file) ?? new Set<string>();

  measured.set(file, known);

  return known;
}

/**
 * A reader of files that remembers what it read. A file is read again only once its inode, its size or a time of its
 * changed: the same cover is measured by many pages, at each build of a watch. One that has just changed is read each
 * time, until its times are old enough to tell.
 *
 * @param read - Reads an open file, whose size in bytes it is given.
 * @returns The reader, by the file's absolute path; it throws when the file cannot be read.
 *
 * @example
 * const sizeOf = rememberingReader((descriptor, bytes) => measure(descriptor, bytes));
 */
export function rememberingReader<T>(read: (descriptor: number, bytes: number) => T): (path: string) => T {
  const kept = new Map<string, { readonly state: string; readonly value: T }>();

  return (path) => {
    const descriptor = openSync(path, 'r');

    try {
      const { ino, size, mtimeMs, ctimeMs } = fstatSync(descriptor);
      const state = [ino, size, mtimeMs, ctimeMs].join(':');
      const known = kept.get(path);

      if (known?.state === state) return known.value;

      const value = read(descriptor, size);

      if (Date.now() - Math.max(mtimeMs, ctimeMs) > TICK_MS) kept.set(path, { state, value });

      return value;
    } finally {
      closeSync(descriptor);
    }
  };
}

/**
 * A file's first bytes.
 *
 * @param descriptor - The open file.
 * @param length - How many bytes, those of a shorter file otherwise.
 * @returns The bytes.
 */
export function readStart(descriptor: number, length: number): Buffer {
  const buffer = Buffer.alloc(length);

  return buffer.subarray(0, readSync(descriptor, buffer, 0, length, 0));
}

const readFingerprint = rememberingReader((descriptor, bytes) =>
  createHash('sha256')
    .update(`${String(bytes)}:`)
    .update(readStart(descriptor, Math.min(bytes, HEADER_BYTES)))
    .digest('base64url'),
);

/**
 * What identifies an image's content, without reading all of it.
 *
 * @param path - The image's absolute path.
 * @returns A digest of its length and its first bytes, never its modification time, which a checkout changes; `null`
 *   when it cannot be read.
 */
export function fingerprintOf(path: string): string | null {
  try {
    return readFingerprint(path);
  } catch {
    return null;
  }
}
