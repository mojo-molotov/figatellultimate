import { describe, expect, it } from 'vitest';

import { webManifestOf } from '../index.js';
import type { WebManifestIcon } from '../index.js';

describe('webManifestOf', () => {
  it('builds a minimal frozen manifest with default start_url and empty icons', () => {
    const manifest = webManifestOf({ name: 'figatellultimate' });

    expect(manifest).toEqual({
      name: 'figatellultimate',
      start_url: '/',
      icons: [],
    });
    expect(Object.isFrozen(manifest)).toBe(true);
    expect(Object.isFrozen(manifest.icons)).toBe(true);
  });

  it('maps camelCase inputs to W3C snake_case members and freezes normalized icons', () => {
    const inputIcons: WebManifestIcon[] = [
      { src: '/icon-192.png', sizes: ' 192x192 96x96 ', type: ' IMAGE/PNG ', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ];

    const manifest = webManifestOf({
      name: ' figatellultimate ',
      shortName: 'figatell',
      description: 'Static site generator',
      startUrl: '/fr',
      display: 'standalone',
      backgroundColor: '#f6f2eb',
      themeColor: '#1f2d28',
      lang: 'fr',
      dir: 'ltr',
      icons: inputIcons,
    });

    expect(manifest).toEqual({
      name: 'figatellultimate',
      short_name: 'figatell',
      description: 'Static site generator',
      start_url: '/fr',
      display: 'standalone',
      background_color: '#f6f2eb',
      theme_color: '#1f2d28',
      lang: 'fr',
      dir: 'ltr',
      icons: [
        { src: '/icon-192.png', sizes: '192x192 96x96', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    });
    expect(Object.isFrozen(manifest.icons[0])).toBe(true);
    expect(inputIcons[0]?.type).toBe(' IMAGE/PNG ');
  });

  it('rejects blank names, blank startUrl and invalid icon fields', () => {
    expect(() => webManifestOf({ name: '   ' })).toThrow(RangeError);
    expect(() => webManifestOf({ name: 'Site', startUrl: '  ' })).toThrow(RangeError);
    expect(() => webManifestOf({ name: 'Site', icons: [{ src: ' ' }] })).toThrow(RangeError);
    expect(() => webManifestOf({ name: 'Site', icons: [{ src: '/a.png', sizes: '0x192' }] })).toThrow(RangeError);
    expect(() => webManifestOf({ name: 'Site', icons: [{ src: '/a.png', sizes: '96x96 large' }] })).toThrow(RangeError);
    expect(() => webManifestOf({ name: 'Site', icons: [{ src: '/a.png', type: 'text/plain' }] })).toThrow(RangeError);
  });
});
