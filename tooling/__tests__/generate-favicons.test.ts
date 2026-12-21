import { describe, expect, it } from 'vitest';

import { isPngBuffer, PNG_SIGNATURE, readPngDimensions, validateManifestIcons } from '../generate-favicons.mts';

function syntheticPng(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(24);

  bytes.set(PNG_SIGNATURE, 0);
  const view = new DataView(bytes.buffer);

  view.setUint32(8, 13, false);
  bytes[12] = 'I'.charCodeAt(0);
  bytes[13] = 'H'.charCodeAt(0);
  bytes[14] = 'D'.charCodeAt(0);
  bytes[15] = 'R'.charCodeAt(0);
  view.setUint32(16, width, false);
  view.setUint32(20, height, false);

  return bytes;
}

describe('readPngDimensions', () => {
  it('parses PNG signature and IHDR width/height', () => {
    const png = syntheticPng(192, 192);

    expect(isPngBuffer(png)).toBe(true);
    expect(readPngDimensions(png)).toEqual({ width: 192, height: 192 });
  });

  it('rejects non-PNG buffers, short buffers, and zero dimensions', () => {
    expect(isPngBuffer(new Uint8Array([1, 2, 3]))).toBe(false);
    expect(readPngDimensions(new Uint8Array([1, 2, 3]))).toBeUndefined();
    expect(readPngDimensions(syntheticPng(0, 32))).toBeUndefined();
  });
});

describe('validateManifestIcons', () => {
  const required = [
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
  ];

  it('accepts manifests containing all required icons', () => {
    expect(validateManifestIcons({ icons: required }, required)).toEqual([]);
  });

  it('reports missing or malformed icon entries', () => {
    expect(
      validateManifestIcons({ icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }, required),
    ).toEqual(['/icons/icon-192.png (192x192, image/png)', '/icons/icon-512.png (512x512, image/png)']);

    expect(validateManifestIcons({}, required)).toEqual(['manifest is missing an icons array']);
  });
});
