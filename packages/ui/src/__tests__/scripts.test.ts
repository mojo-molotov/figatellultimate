// @vitest-environment happy-dom
// The inline scripts as data: a value the app passes can never close their <script> element.
import { afterEach, describe, expect, it } from 'vitest';

import { CODE_TABS_STORAGE_KEY } from '../code-tabs.js';
import {
  archiveViewScript,
  SITE_PALETTE_STORAGE_KEY,
  SITE_THEME_STORAGE_KEY,
  siteAppearanceScript,
  THEME_STORAGE_KEY,
  TOC_STORAGE_KEY,
  tocScript,
} from '../scripts.js';

/** A storage key that would close the element and open another, were it written as it is. */
const HOSTILE = '</script><script>document.title="injected"</script>';

/** The script as the browser runs it in <head>. */
const run = (script: string): void => {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- the inline script's own text, run as the page would (happy-dom runs no inline script).
  new Function(script)();
};

const root = document.documentElement;

afterEach(() => {
  delete root.dataset['toc'];
  delete root.dataset['archiveView'];
  delete root.dataset['siteTheme'];
  delete root.dataset['sitePalette'];
  localStorage.clear();
});

describe('inline scripts', () => {
  it.each([
    [
      'tocScript',
      () => tocScript(HOSTILE),
      () => {
        localStorage.setItem(HOSTILE, 'closed');
      },
      () => root.dataset['toc'],
      'closed',
    ],
    [
      'archiveViewScript',
      () => archiveViewScript(HOSTILE),
      () => {
        localStorage.setItem(HOSTILE, 'all');
      },
      () => root.dataset['archiveView'],
      'all',
    ],
    [
      'siteAppearanceScript',
      () =>
        siteAppearanceScript({
          layouts: ['maquis', 'calanque', HOSTILE],
          palettes: ['maquis', HOSTILE],
          ownPalette: { maquis: 'maquis', calanque: 'maquis', [HOSTILE]: HOSTILE },
          storageKeys: { layout: HOSTILE, palette: HOSTILE },
        }),
      () => {
        localStorage.setItem(HOSTILE, 'calanque');
      },
      () => root.dataset['siteTheme'],
      'calanque',
    ],
  ])(
    '%s never closes its element, and still reads the key it was given @allure.label.severity:critical @allure.label.tag:security',
    (_, script, remember, applied, expected) => {
      expect(script()).toContain('script');
      expect(script().toLowerCase()).not.toContain('</');
      remember();
      run(script());
      expect(applied()).toBe(expected);
    },
  );
});

describe('storage keys', () => {
  it("names every default key the same way: the library's name, a hyphen, what it remembers", () => {
    const keys = [
      THEME_STORAGE_KEY,
      SITE_THEME_STORAGE_KEY,
      SITE_PALETTE_STORAGE_KEY,
      TOC_STORAGE_KEY,
      CODE_TABS_STORAGE_KEY,
    ];

    for (const key of keys) expect(key).toMatch(/^figatellultimate-[a-z]+(?:-[a-z]+)*$/);

    expect(new Set(keys).size).toBe(keys.length);
  });
});
