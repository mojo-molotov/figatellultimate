/**
 * The size of every local image of an entry, measured during its MDX compilation. An app's image component
 * (`next/image`, given to `@figatellultimate/ui`'s `ImageProvider`) needs each image's width and height to reserve its
 * room and to serve it resized.
 *
 *     ![Map](/covers/map.png) ──> <img src="/covers/map.png" width="640" height="480"> ──> ImageZoom ──> next/image
 *                                  └─ read from public/covers/map.png's header (image-size)
 *
 * Key design decisions:
 *     - At build time, from the file: the author writes plain Markdown, never a size; a size the author wrote is
 *       kept. Rejected: measuring in the browser, which shifts the page once the image arrives.
 *     - Local images only, inside the public folder: a remote image, an inline one, a missing file or a path out of
 *       the folder is left unmeasured, and stays a plain `<img>` (the zoom gives an image component no image without
 *       its size). Measuring never fails: a missing file is `figatellultimate build`'s `missing-image` error.
 *
 * Invariants, checked by `image-sizes.test.ts`:
 *     - A local image gets its file's size, its URL decoded.
 *     - A photo stored on its side gets the size it is shown in, upright.
 *     - An author's size, a remote, inline or missing image and a path out of the public folder are left as they are.
 */
import { closeSync, openSync, readSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';

import { imageSize } from 'image-size';

import type { HastNode } from './headings.js';
import { imageFilesOf } from './image-files.js';

type Dimensions = { readonly width: number; readonly height: number };
/** Initial bytes read for image headers; falls back to full read only for oversized headers/SVGs. */
const HEADER_BYTES = 65_536;

const sizeCache = new Map<
  string,
  { readonly mtimeMs: number; readonly bytes: number; readonly size: Dimensions | undefined }
>();

/** The file a local image's URL names, inside the public folder; `undefined` for any other image. */
function fileOf(src: string, publicDirectory: string): string | undefined {
  // A local URL: one leading slash, no scheme, never `//host`.
  if (!src.startsWith('/') || src.startsWith('//')) return undefined;

  let path: string;

  try {
    path = decodeURIComponent(src.split(/[?#]/)[0] ?? '');
  } catch {
    return undefined;
  }

  const file = join(publicDirectory, path);
  const inside = relative(publicDirectory, file);

  // `..` alone or followed by a separator leaves the folder; a name starting with two dots (`..cover.png`) does not.
  return inside === '' || inside === '..' || inside.startsWith(`..${sep}`) || isAbsolute(inside) ? undefined : file;
}

/** A file's first bytes. */
function readStart(file: string, length: number): Uint8Array {
  const buffer = Buffer.allocUnsafe(length);
  const fd = openSync(file, 'r');

  try {
    const bytesRead = readSync(fd, buffer, 0, length, 0);

    return bytesRead === length ? buffer : buffer.subarray(0, bytesRead);
  } finally {
    closeSync(fd);
  }
}

/** An image's width and height, read from its file's header (cached by mtime + size); `undefined` when missing or no image. */
function sizeOf(file: string): Dimensions | undefined {
  try {
    const stat = statSync(file);
    const cached = sizeCache.get(file);

    if (cached !== undefined && cached.mtimeMs === stat.mtimeMs && cached.bytes === stat.size) return cached.size;

    let measured: Dimensions & { readonly orientation?: number | undefined };

    try {
      measured = imageSize(readStart(file, Math.min(stat.size, HEADER_BYTES)));
    } catch (error) {
      if (stat.size <= HEADER_BYTES) throw error;

      measured = imageSize(readStart(file, stat.size));
    }

    const { width, height, orientation = 1 } = measured;
    // From 5 to 8, EXIF asks for a quarter turn: browsers make it, and the sides change places. Beyond, it says nothing.
    const shown = orientation >= 5 && orientation <= 8 ? { width: height, height: width } : { width, height };
    const size = width > 0 && height > 0 ? shown : undefined;

    sizeCache.set(file, { mtimeMs: stat.mtimeMs, bytes: stat.size, size });

    return size;
  } catch {
    sizeCache.delete(file);

    return undefined;
  }
}

/**
 * A rehype plugin for the MDX compilation: every local image's width and height, read from its file.
 *
 * @param options - `publicDirectory`: the folder local URLs are served from (Next's `public/`), absolute.
 * @returns The plugin: it gives every `img` whose `src` is a local URL (`/covers/map.png`) the `width` and `height`
 *   of its file in that folder, unless the author wrote them; any other image is left as it is.
 *
 * @example
 * compileMDX(context, document, {
 *   rehypePlugins: [[rehypeImageSizes, { publicDirectory: join(import.meta.dirname, 'public') }]],
 * });
 */
export function rehypeImageSizes(options: {
  readonly publicDirectory: string;
}): (tree: HastNode, document?: object) => void {
  return (tree, document) => {
    const visit = (node: HastNode): void => {
      if (node.type === 'element' && node.tagName === 'img') {
        const { src, width, height } = node.properties ?? {};

        const file =
          typeof src === 'string' && width === undefined && height === undefined
            ? fileOf(src, options.publicDirectory)
            : undefined;

        if (file !== undefined && document !== undefined) imageFilesOf(document).add(file);

        const size = file === undefined ? undefined : sizeOf(file);

        if (size !== undefined) node.properties = { ...node.properties, width: size.width, height: size.height };

        return;
      }

      for (const child of node.children ?? []) visit(child);
    };

    visit(tree);
  };
}
