// @vitest-environment happy-dom
// The appearance's inline script, run as the browser runs it in <head>, before the first paint.
import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  archiveViewScript,
  SITE_PALETTE_STORAGE_KEY,
  SITE_THEME_STORAGE_KEY,
  siteAppearanceScript,
  themeScript,
  tocScript,
} from '../scripts.js';
import { denyStorage } from './denied-storage.js';
import { heldStylesheets } from './held-stylesheets.js';

const APPEARANCE = {
  layouts: ['maquis', 'scandola'],
  palettes: ['maquis', 'calanque', 'scandola'],
  ownPalette: { maquis: 'maquis', scandola: 'scandola' },
  stylesheetBase: '/themes/',
  moved: { calanque: { layout: 'maquis', palette: 'calanque' } },
} as const;

const run = (script: string): void => {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- the inline script's own text, run as the page would (happy-dom runs no inline script).
  new Function(script)();
};

const root = document.documentElement;

const sheets = (): (string | null)[][] =>
  [...document.head.querySelectorAll('link[data-site-theme-sheet]')].map((link) => [
    link.getAttribute('href'),
    link.getAttribute('blocking'),
  ]);

const network = heldStylesheets();
/** happy-dom holds the stylesheets' requests (`heldStylesheets`); a real browser does not. */
const inBrowser = !navigator.userAgent.includes('HappyDOM');

beforeEach(() => {
  network.hold();
});

afterEach(() => {
  vi.restoreAllMocks();
  network.release();
  delete root.dataset['siteTheme'];
  delete root.dataset['sitePalette'];
  localStorage.clear();

  for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();
});

describe('siteAppearanceScript', () => {
  it('applies a remembered layout and palette the site offers, their stylesheets loaded before the first paint', () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'scandola');
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'calanque');
    run(siteAppearanceScript(APPEARANCE));

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'calanque']);
    expect(sheets()).toEqual([
      ['/themes/scandola.css', 'render'],
      ['/themes/palette-calanque.css', 'render'],
    ]);
  });

  it('gives a remembered layout its own palette while none is chosen', () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'scandola');
    run(siteAppearanceScript(APPEARANCE));

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'scandola']);
  });

  it('leaves the default untouched, nothing loaded, for nothing remembered or a value the site does not offer', () => {
    run(siteAppearanceScript(APPEARANCE));
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'unknown');
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'unknown');
    run(siteAppearanceScript(APPEARANCE));

    expect([root.dataset['siteTheme'], root.dataset['sitePalette'], sheets()]).toEqual([undefined, undefined, []]);
  });

  it('turns a remembered value the site moved into what replaced it, remembered anew', () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'calanque');
    run(siteAppearanceScript(APPEARANCE));

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['maquis', 'calanque']);
    expect([localStorage.getItem(SITE_THEME_STORAGE_KEY), localStorage.getItem(SITE_PALETTE_STORAGE_KEY)]).toEqual([
      'maquis',
      'calanque',
    ]);
  });

  it.skipIf(inBrowser)(
    'falls back to the first layout and palette when their stylesheets fail, the failed links removed',
    async () => {
      localStorage.setItem(SITE_THEME_STORAGE_KEY, 'scandola');
      localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'calanque');
      run(siteAppearanceScript(APPEARANCE));
      // The precondition: the remembered appearance shown while its stylesheets load.
      expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'calanque']);
      expect(network.requested()).toEqual(['/themes/scandola.css', '/themes/palette-calanque.css']);
      await network.answer('/themes/scandola.css', false);
      await network.answer('/themes/palette-calanque.css', false);

      await waitFor(() => {
        expect([root.dataset['siteTheme'], root.dataset['sitePalette'], sheets()]).toEqual(['maquis', 'maquis', []]);
      });
    },
  );

  it('loads an explicit palette stylesheet before first paint, beside stylesheetBase or without it', () => {
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'bavella');
    run(
      siteAppearanceScript({
        layouts: ['maquis', 'scandola'],
        palettes: ['maquis', 'calanque', 'bavella'],
        ownPalette: { maquis: 'maquis', scandola: 'calanque' },
        stylesheetBase: '/themes/',
        paletteStylesheets: { bavella: '/palettes/bavella.css' },
      }),
    );

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['maquis', 'bavella']);
    expect(sheets()).toEqual([['/palettes/bavella.css', 'render']]);

    for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();

    delete root.dataset['siteTheme'];
    delete root.dataset['sitePalette'];

    run(
      siteAppearanceScript({
        layouts: ['maquis'],
        palettes: ['olive', 'bavella'],
        ownPalette: { maquis: 'olive' },
        paletteStylesheets: { olive: '/palettes/olive.css', bavella: '/palettes/bavella.css' },
      }),
    );

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['maquis', 'bavella']);
    expect(sheets()).toEqual([['/palettes/bavella.css', 'render']]);
  });

  it('skips dead sheet machinery for a custom palette at index 0, empty stylesheet entries, and prototype keys', () => {
    const firstOnly = siteAppearanceScript({
      layouts: ['maquis'],
      palettes: ['olive', 'maquis'],
      ownPalette: { maquis: 'olive' },
      paletteStylesheets: { olive: '/palettes/olive.css' },
    });

    expect(firstOnly).toContain('function a(){}');
    expect(firstOnly).not.toContain('/palettes/olive.css');

    const emptyOnly = siteAppearanceScript({
      layouts: ['maquis'],
      palettes: ['maquis', 'bavella'],
      ownPalette: { maquis: 'maquis' },
      paletteStylesheets: { bavella: '' },
    });

    expect(emptyOnly).toContain('function a(){}');
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'bavella');
    run(emptyOnly);
    expect([root.dataset['sitePalette'], sheets()]).toEqual(['bavella', []]);

    delete root.dataset['siteTheme'];
    delete root.dataset['sitePalette'];

    // With stylesheetBase, an empty-string custom override falls back to the base prefix.
    run(
      siteAppearanceScript({
        layouts: ['maquis'],
        palettes: ['maquis', 'bavella'],
        ownPalette: { maquis: 'maquis' },
        stylesheetBase: '/themes/',
        paletteStylesheets: { bavella: '' },
      }),
    );
    expect(sheets()).toEqual([['/themes/palette-bavella.css', 'render']]);

    for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();

    delete root.dataset['siteTheme'];
    delete root.dataset['sitePalette'];

    // Prototype keys on paletteStylesheets (such as `toString`) are never read as custom stylesheet URLs.
    const emptyMap: Readonly<Record<string, string>> = {};

    const protoOnly = siteAppearanceScript<string, string>({
      layouts: ['maquis'],
      palettes: ['maquis', 'toString'],
      ownPalette: { maquis: 'maquis' },
      paletteStylesheets: emptyMap,
    });

    expect(protoOnly).toContain('function a(){}');
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'toString');
    run(protoOnly);
    expect([root.dataset['sitePalette'], sheets()]).toEqual(['toString', []]);
  });

  it.each([
    ['appearance', siteAppearanceScript(APPEARANCE)],
    ['brightness', themeScript],
    ['table of contents', tocScript()],
    ['archive view', archiveViewScript()],
  ])('never throws without storage: %s', (_name, script) => {
    denyStorage();

    expect(() => {
      run(script);
    }).not.toThrow();
  });
});
