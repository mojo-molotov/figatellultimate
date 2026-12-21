/**
 * Deterministic raster favicon generator & PNG validator: renders a single SVG source into square PNG icons
 * (`icon-32.png`, `apple-icon.png` 180×180, `icon-192.png`, `icon-512.png`) using headless Chromium with centered,
 * aspect-preserving fit, and validates PNG magic bytes and IHDR dimensions.
 *
 *     icon.svg ──> generateFavicons (Chromium canvas) ──> 32 / 180 / 192 / 512 PNGs
 *
 * Usage:
 *     node tooling/generate-favicons.mts [--source examples/next/app/icon.svg] [--out-dir examples/next/public/icons]
 *       [--apple-icon examples/next/app/apple-icon.png]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { chromium } from 'playwright';

/** PNG file signature (first 8 bytes of every valid PNG file). */
export const PNG_SIGNATURE: readonly number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** Standard icon sizes generated from a single SVG source. */
const FAVICON_SIZES: readonly number[] = [32, 180, 192, 512];

/** Parsed width and height from a PNG IHDR chunk. */
export interface PngDimensions {
  readonly width: number;
  readonly height: number;
}

/** One expected icon entry inside a Web App Manifest. */
export interface ExpectedManifestIcon {
  readonly src: string;
  readonly sizes: string;
  readonly type: string;
}

/**
 * Checks whether a buffer starts with the 8-byte PNG signature.
 *
 * @param bytes - File bytes to inspect.
 * @returns `true` when the bytes match the PNG signature.
 */
export function isPngBuffer(bytes: Uint8Array): boolean {
  if (bytes.length < PNG_SIGNATURE.length) return false;

  return PNG_SIGNATURE.every((expected, index) => bytes[index] === expected);
}

/**
 * Reads width and height from a PNG buffer's IHDR chunk.
 *
 * @param bytes - File bytes to parse.
 * @returns Frozen `{ width, height }`, or `undefined` when the buffer is not a valid PNG with an IHDR chunk.
 */
export function readPngDimensions(bytes: Uint8Array): PngDimensions | undefined {
  if (bytes.length < 24 || !isPngBuffer(bytes)) return undefined;

  const chunkType = String.fromCharCode(bytes[12] ?? 0, bytes[13] ?? 0, bytes[14] ?? 0, bytes[15] ?? 0);

  if (chunkType !== 'IHDR') return undefined;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);

  if (width === 0 || height === 0) return undefined;

  return Object.freeze({ width, height });
}

/**
 * Validates that a parsed manifest's `icons` array contains every expected icon entry verbatim.
 *
 * @param manifest - Parsed `manifest.webmanifest` value.
 * @param expected - Required icon entries (`src`, `sizes`, `type`).
 * @returns Missing descriptions; empty when all expected icons are present.
 */
export function validateManifestIcons(manifest: unknown, expected: readonly ExpectedManifestIcon[]): readonly string[] {
  if (typeof manifest !== 'object' || manifest === null || !('icons' in manifest)) {
    return Object.freeze(['manifest is missing an icons array']);
  }

  const icons = manifest.icons;

  if (!Array.isArray(icons)) {
    return Object.freeze(['manifest icons field is not an array']);
  }

  const missing: string[] = [];

  for (const requirement of expected) {
    const found = icons.some((entry: unknown) => {
      if (typeof entry !== 'object' || entry === null) return false;

      return (
        'src' in entry &&
        entry.src === requirement.src &&
        'sizes' in entry &&
        entry.sizes === requirement.sizes &&
        'type' in entry &&
        entry.type === requirement.type
      );
    });

    if (!found) {
      missing.push(`${requirement.src} (${requirement.sizes}, ${requirement.type})`);
    }
  }

  return Object.freeze(missing);
}

/** Renders an SVG string into deterministic square PNG buffers for each requested size. */
async function renderSvgToPngs(
  svgSource: string,
  sizes: readonly number[] = FAVICON_SIZES,
): Promise<ReadonlyMap<number, Uint8Array>> {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svgSource, 'utf8').toString('base64')}`;
    const result = new Map<number, Uint8Array>();

    await page.setContent('<!doctype html><html><body style="margin:0;background:transparent"></body></html>');

    for (const size of sizes) {
      const base64 = await page.evaluate(
        async ({ src, dim }: { readonly src: string; readonly dim: number }): Promise<string> => {
          const image = new Image();

          await new Promise<void>((resolveLoad, rejectLoad) => {
            image.onload = () => {
              resolveLoad();
            };
            image.onerror = () => {
              rejectLoad(new Error('Failed to decode SVG source image'));
            };
            image.src = src;
          });

          const canvas = document.createElement('canvas');

          canvas.width = dim;
          canvas.height = dim;
          const ctx = canvas.getContext('2d');

          if (ctx === null) throw new Error('2D canvas context unavailable');

          ctx.clearRect(0, 0, dim, dim);
          // Slight breathing room so wide icons stay crisp without touching edges.
          const pad = Math.round(dim * 0.06);
          const box = dim - pad * 2;
          const scale = Math.min(box / image.naturalWidth, box / image.naturalHeight);
          const drawW = Math.round(image.naturalWidth * scale);
          const drawH = Math.round(image.naturalHeight * scale);
          const offsetX = Math.round((dim - drawW) / 2);
          const offsetY = Math.round((dim - drawH) / 2);

          ctx.drawImage(image, offsetX, offsetY, drawW, drawH);

          return canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
        },
        { src: dataUrl, dim: size },
      );

      result.set(size, new Uint8Array(Buffer.from(base64, 'base64')));
    }

    return result;
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      source: { type: 'string', default: 'examples/next/app/icon.svg' },
      'out-dir': { type: 'string', default: 'examples/next/public/icons' },
      'apple-icon': { type: 'string', default: 'examples/next/app/apple-icon.png' },
    },
  });

  const sourcePath = resolve(values.source);
  const outDir = resolve(values['out-dir']);
  const appleIconPath = resolve(values['apple-icon']);
  const svg = readFileSync(sourcePath, 'utf8');
  const rendered = await renderSvgToPngs(svg, FAVICON_SIZES);

  mkdirSync(outDir, { recursive: true });
  mkdirSync(dirname(appleIconPath), { recursive: true });

  const publicSizes: readonly number[] = [32, 192, 512];

  for (const size of publicSizes) {
    const bytes = rendered.get(size);

    if (bytes === undefined) throw new Error(`Missing rendered PNG for size ${String(size)}`);

    const target = join(outDir, `icon-${String(size)}.png`);

    writeFileSync(target, bytes);
    const dims = readPngDimensions(bytes);

    process.stdout.write(
      `Wrote ${target} (${String(dims?.width)}x${String(dims?.height)}, ${String(bytes.length)} B)\n`,
    );
  }

  const appleBytes = rendered.get(180);

  if (appleBytes === undefined) throw new Error('Missing rendered PNG for apple-icon (180)');

  writeFileSync(appleIconPath, appleBytes);
  const appleDims = readPngDimensions(appleBytes);

  process.stdout.write(
    `Wrote ${appleIconPath} (${String(appleDims?.width)}x${String(appleDims?.height)}, ${String(appleBytes.length)} B)\n`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main();
}
