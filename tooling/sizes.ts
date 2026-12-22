/**
 * What a file weighs, as it is and as a server sends it: the one measure of every report that shows a size.
 *
 * Key design decision: Brotli at quality 3, Vercel's, where the example is served, which has no setting for it: on 12
 * of its pages and scripts, what it sent was within 2 bytes of it (2026-12-22). Next.js itself only compresses with
 * Gzip. At that quality a script can weigh a little more in Brotli than in Gzip. Rejected: Node's default of 11, for
 * files compressed once in advance, a size no visitor of the example receives, about ninety times longer than Gzip to
 * compute.
 */
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const BROTLI_QUALITY = 3;

/** How a report names its Brotli sizes: the quality changes them, so it is always said. */
export const BROTLI_LABEL = `Brotli (quality ${String(BROTLI_QUALITY)})`;

/** A content's sizes, in bytes. */
export interface Sizes {
  readonly raw: number;
  readonly gzip: number;
  readonly brotli: number;
}

/**
 * Weighs files, each compressed on its own, as it is sent.
 *
 * @param contents - The files' contents.
 * @returns Their total sizes, in bytes; zeros for none.
 *
 * @example
 * sizesOf([readFileSync('dist/index.js')]).brotli;
 */
export function sizesOf(contents: readonly (Buffer | string)[]): Sizes {
  return contents.reduce<Sizes>(
    (total, content) => ({
      raw: total.raw + Buffer.byteLength(content),
      gzip: total.gzip + gzipSync(content).length,
      brotli:
        total.brotli +
        brotliCompressSync(content, { params: { [constants.BROTLI_PARAM_QUALITY]: BROTLI_QUALITY } }).length,
    }),
    { raw: 0, gzip: 0, brotli: 0 },
  );
}
