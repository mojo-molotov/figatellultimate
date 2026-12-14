/**
 * The image files an MDX compilation measured, so that its cached code is compiled again once one of them changes.
 *
 *     rehypeImageSizes ── adds each file it measures ──> imageFilesOf(vfile) <── read by the compilation's cache
 *
 * Key design decision: the files meet the cache on the compiled document (its `VFile`), which every plugin of one
 * compilation receives. Rejected: an asynchronous context, which esbuild's callbacks lose.
 *
 * Invariants, checked by `mdx.test.ts`:
 *     - A changed, added or removed image compiles its document again, once.
 */
import { createHash } from 'node:crypto';
import { closeSync, fstatSync, openSync, readSync } from 'node:fs';

/** Initial bytes read of an image: its format's header holds its size. */
const HEADER_BYTES = 65_536;

/** Each image's last fingerprint, with what tells that the file has not changed since. */
const fingerprints = new Map<string, { readonly state: string; readonly fingerprint: string }>();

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
 * What identifies an image's content, without reading all of it. A file this process already read is read again only
 * once its inode, its size or a time of its changed: the same cover is measured by many pages, at each build of a watch.
 *
 * @param path - The image's absolute path.
 * @returns A digest of its length and its first bytes, never its modification time, which a checkout changes; `null`
 *   when it cannot be read.
 */
export function fingerprintOf(path: string): string | null {
  let descriptor: number | undefined;

  try {
    descriptor = openSync(path, 'r');
    const { ino, size, mtimeMs, ctimeMs } = fstatSync(descriptor);
    const state = [ino, size, mtimeMs, ctimeMs].join(':');
    const known = fingerprints.get(path);

    if (known?.state === state) return known.fingerprint;

    const header = Buffer.alloc(Math.min(size, HEADER_BYTES));

    readSync(descriptor, header, 0, header.length, 0);

    const fingerprint = createHash('sha256')
      .update(`${String(size)}:`)
      .update(header)
      .digest('base64url');

    fingerprints.set(path, { state, fingerprint });

    return fingerprint;
  } catch {
    return null;
  } finally {
    if (descriptor !== undefined) closeSync(descriptor);
  }
}
