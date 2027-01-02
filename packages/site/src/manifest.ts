/**
 * Web app manifest builder, pure and framework-free: turns typed site settings and icon descriptors into a frozen,
 * validated W3C Web App Manifest object ready for serialization as `manifest.webmanifest`.
 *
 *     site config + icons ──> webManifestOf ──> frozen WebManifest (JSON.stringify)
 *
 * Key design decisions:
 *     - Framework-free and pure: no Node builtins, no image decoding or filesystem reads. Generating raster icon files
 *       from a source image stays in build tooling or the framework adapter.
 *     - Strict validation up front: empty names, empty icon `src`, malformed `sizes` tokens and non-image `type` values
 *       throw a `RangeError` rather than silently emitting an invalid manifest.
 *     - Uses standard W3C snake_case member names (`short_name`, `start_url`, `background_color`, `theme_color`) on the
 *       returned object so `JSON.stringify(webManifestOf(...))` writes the manifest directly.
 *
 * Invariants, checked by `manifest.test.ts`:
 *     - Returned manifest and icon entries are deeply frozen and inputs are never mutated.
 *     - `start_url` defaults to `'/'`, optional omitted members are left out, and invalid inputs throw `RangeError`.
 */

import { createRangeError } from '@figatellultimate/core';

/** One icon descriptor inside a Web App Manifest. */
export interface WebManifestIcon {
  readonly src: string;
  readonly sizes?: string | undefined;
  readonly type?: string | undefined;
  readonly purpose?: 'any' | 'maskable' | 'monochrome' | 'any maskable' | undefined;
}

/** A validated, frozen W3C Web App Manifest ready for `JSON.stringify`. */
export interface WebManifest {
  readonly name: string;
  readonly short_name?: string | undefined;
  readonly description?: string | undefined;
  readonly start_url: string;
  readonly display?: 'fullscreen' | 'standalone' | 'minimal-ui' | 'browser' | undefined;
  readonly background_color?: string | undefined;
  readonly theme_color?: string | undefined;
  readonly lang?: string | undefined;
  readonly dir?: 'ltr' | 'rtl' | 'auto' | undefined;
  readonly icons: readonly WebManifestIcon[];
}

/** Input options for `webManifestOf`. */
export interface WebManifestInput {
  readonly name: string;
  readonly shortName?: string | undefined;
  readonly description?: string | undefined;
  readonly startUrl?: string | undefined;
  readonly display?: 'fullscreen' | 'standalone' | 'minimal-ui' | 'browser' | undefined;
  readonly backgroundColor?: string | undefined;
  readonly themeColor?: string | undefined;
  readonly lang?: string | undefined;
  readonly dir?: 'ltr' | 'rtl' | 'auto' | undefined;
  readonly icons?: readonly WebManifestIcon[] | undefined;
}

const ICON_SIZE_TOKEN = /^(?:[1-9][0-9]*x[1-9][0-9]*|any)$/i;
const IMAGE_MIME = /^image\/[a-z0-9.+-]+$/i;

function validateIcon(icon: WebManifestIcon, index: number): WebManifestIcon {
  if (icon.src.trim() === '') {
    throw createRangeError('invalid-web-manifest', `Expected icon[${String(index)}].src to be a non-empty string.`);
  }

  if (icon.sizes !== undefined) {
    const tokens = icon.sizes.trim().split(/\s+/);

    if (tokens.length === 0 || tokens.some((token) => !ICON_SIZE_TOKEN.test(token))) {
      throw createRangeError(
        'invalid-web-manifest',
        `Expected icon[${String(index)}].sizes to contain space-separated WxH dimensions or "any", received "${icon.sizes}".`,
      );
    }
  }

  if (icon.type !== undefined && !IMAGE_MIME.test(icon.type.trim())) {
    throw createRangeError(
      'invalid-web-manifest',
      `Expected icon[${String(index)}].type to be an image MIME type, received "${icon.type}".`,
    );
  }

  return Object.freeze({
    src: icon.src,
    ...(icon.sizes === undefined ? {} : { sizes: icon.sizes.trim() }),
    ...(icon.type === undefined ? {} : { type: icon.type.trim().toLowerCase() }),
    ...(icon.purpose === undefined ? {} : { purpose: icon.purpose }),
  });
}

/**
 * Builds a validated, frozen W3C Web App Manifest object from site settings and icon descriptors.
 *
 * @param input - Site identity, launch URL, display preferences and icon descriptors.
 * @returns A frozen manifest object with W3C snake_case member names, ready for `JSON.stringify`.
 * @throws {RangeError} When `name` or `startUrl` is blank, or an icon has an empty `src`, invalid `sizes` or non-image
 *   `type`.
 *
 * @example
 * const manifest = webManifestOf({
 *   name: 'figatellultimate',
 *   shortName: 'figatell',
 *   icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
 * });
 */
export function webManifestOf(input: WebManifestInput): WebManifest {
  const name = input.name.trim();

  if (name === '') {
    throw createRangeError('invalid-web-manifest', 'Expected manifest name to be a non-empty string.');
  }

  const startUrl = (input.startUrl ?? '/').trim();

  if (startUrl === '') {
    throw createRangeError('invalid-web-manifest', 'Expected manifest startUrl to be a non-empty string.');
  }

  const icons = Object.freeze((input.icons ?? []).map((icon, index) => validateIcon(icon, index)));

  return Object.freeze({
    name,
    ...(input.shortName === undefined ? {} : { short_name: input.shortName }),
    ...(input.description === undefined ? {} : { description: input.description }),
    start_url: startUrl,
    ...(input.display === undefined ? {} : { display: input.display }),
    ...(input.backgroundColor === undefined ? {} : { background_color: input.backgroundColor }),
    ...(input.themeColor === undefined ? {} : { theme_color: input.themeColor }),
    ...(input.lang === undefined ? {} : { lang: input.lang }),
    ...(input.dir === undefined ? {} : { dir: input.dir }),
    icons,
  });
}
