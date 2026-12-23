import { randomUUID } from 'node:crypto';
import { mkdir, utimes, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { HastNode } from '../headings.js';
import { rehypeImageSizes } from '../image-sizes.js';

const PACKAGE = join(import.meta.dirname, '..', '..');
const site = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

/** The header of a PNG of that size: all an image reader needs to measure it. */
function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  const view = new DataView(bytes.buffer);

  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  view.setUint32(8, 13);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  view.setUint32(16, width);
  view.setUint32(20, height);
  bytes.set([8, 2, 0, 0, 0], 24);

  return bytes;
}

/** The header of a JPEG stored in that size, with the turn (EXIF's orientation) a camera asks a reader to make. */
function jpeg(width: number, height: number, orientation: number): Uint8Array {
  const exif = [0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1];
  const entry = [0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0];
  const size = [0xff, 0xc0, 0, 17, 8, height >> 8, height & 255, width >> 8, width & 255];

  return new Uint8Array([0xff, 0xd8, ...exif, ...entry, ...size, 3, 1, 34, 0, 2, 17, 1, 3, 17, 1, 0xff, 0xd9]);
}

const put = async (path: string, bytes: Uint8Array): Promise<void> => {
  const file = join(site.basePath, path);

  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, bytes);
};

beforeAll(async () => {
  await put('public/covers/map.png', png(640, 480));
  await put('public/covers/a b.png', png(320, 200));
  await put('public/..dots.png', png(48, 24));
  await put('secret.png', png(10, 10));
});

afterAll(() => site.cleanup());

const img = (properties: Record<string, unknown>): HastNode => ({ type: 'element', tagName: 'img', properties });

/** The images of a paragraph, measured: each one's width and height after the plugin ran. */
function measured(...images: HastNode[]): unknown[][] {
  const tree: HastNode = { type: 'root', children: [{ type: 'element', tagName: 'p', children: images }] };

  rehypeImageSizes({ publicDirectory: join(site.basePath, 'public') })(tree);

  return images.map((image) => [image.properties?.['width'], image.properties?.['height']]);
}

describe('rehypeImageSizes', () => {
  it("gives every local image its file's width and height, its URL decoded", () => {
    // Precondition: the images have no size before the plugin, so that a no-op cannot pass.
    const images = [img({ src: '/covers/map.png' }), img({ src: '/covers/a%20b.png' })];

    expect(images.map((image) => image.properties?.['width'])).toEqual([undefined, undefined]);
    expect(measured(...images)).toEqual([
      [640, 480],
      [320, 200],
    ]);
  });

  it('measures an image again once its file changed', async () => {
    await put('public/covers/new.png', png(100, 60));
    expect(measured(img({ src: '/covers/new.png' }))).toEqual([[100, 60]]);

    await put('public/covers/new.png', png(200, 90));
    // Dated later, as an edit is: two writes in a row can share one tick of Windows' clock.
    await utimes(join(site.basePath, 'public/covers/new.png'), new Date(), new Date(Date.now() + 5000));
    expect(measured(img({ src: '/covers/new.png' }))).toEqual([[200, 90]]);
  });

  it.each([
    ['upright', 1, [400, 300]],
    ['upside down', 3, [400, 300]],
    ['mirrored on its side', 5, [300, 400]],
    ['on its side', 6, [300, 400]],
    ['on its other side', 8, [300, 400]],
    ['in a way EXIF does not define', 9, [400, 300]],
  ])('gives a photo stored %s the size a browser shows it in', async (_, orientation, expected) => {
    const path = `/covers/photo-${String(orientation)}.jpg`;

    await put(`public${path}`, jpeg(400, 300, orientation));
    expect(measured(img({ src: path }))).toEqual([expected]);
  });

  it('measures a file whose name starts with two dots: inside the public folder, not out of it', () => {
    expect(measured(img({ src: '/..dots.png' }))).toEqual([[48, 24]]);
  });

  it.each([
    ['a size the author wrote', { src: '/covers/map.png', width: 100, height: 50 }, [100, 50]],
    ['a remote image', { src: 'https://cdn.example.com/map.png' }, [undefined, undefined]],
    ['a protocol-relative one', { src: '//cdn.example.com/map.png' }, [undefined, undefined]],
    ['an inline one', { src: 'data:image/png;base64,iVBORw0KGgo=' }, [undefined, undefined]],
    ['a missing file', { src: '/covers/nowhere.png' }, [undefined, undefined]],
    ['a path out of the public folder', { src: '/../secret.png' }, [undefined, undefined]],
    ['a file that is no image', { src: '/' }, [undefined, undefined]],
  ])('leaves %s as it is', (_, properties, expected) => {
    expect(measured(img(properties))).toEqual([expected]);
  });
});
