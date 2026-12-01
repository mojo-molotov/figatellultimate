/**
 * The lazy stylesheets of the site's appearance (a layout or a palette of `@figatellultimate/themes`), internal to the
 * package: each loaded once into `<head>`, its load awaited before the page switches to it.
 *
 * Key design decisions:
 *     - Cached per URL, reusing a `<link>` the inline script (`siteAppearanceScript`) already appended: never loaded
 *       twice, never waited for once loaded.
 *     - Before a stylesheet is appended, the attribute picking among several (`<html data-site-theme>` or
 *       `data-site-palette`) is pinned to the one shown: a stylesheet's standalone gate (`:not([data-site-…])`)
 *       would otherwise take the page over as it loads, on a mere hover.
 *     - A failed load resolves all the same, forgotten, to be loaded again: the page switches, unstyled rather than
 *       stuck.
 *
 * Invariants (`appearance-picker.test.tsx`): a stylesheet loaded on hover, awaited before the switch, never twice;
 * the page's attribute pinned before it loads; a failed load switching all the same.
 */

const pending = new Map<string, { readonly link: HTMLLinkElement; readonly promise: Promise<void> }>();

/** Waits for a `<link>` to load, or to fail. */
function loaded(link: HTMLLinkElement, href: string): Promise<void> {
  return new Promise((resolve) => {
    link.addEventListener('load', () => {
      resolve();
    });
    link.addEventListener('error', () => {
      pending.delete(href);
      resolve();
    });
  });
}

/**
 * Loads a stylesheet of the site's appearance, once.
 *
 * @param href - Its URL, e.g. `/themes/palette-calanque.css`.
 * @param sheet - Its name on the `<link>` (`data-site-theme-sheet`), shared with the inline script.
 * @param pin - The attribute picking among several (`siteTheme`, `sitePalette`) and the value it shows: set first when
 *   absent.
 * @returns Resolves once it has loaded, or failed.
 */
export function ensureStylesheet(
  href: string,
  sheet: string,
  pin: { readonly attribute: 'siteTheme' | 'sitePalette'; readonly value: string },
): Promise<void> {
  const root = document.documentElement;

  if (root.dataset[pin.attribute] === undefined) root.dataset[pin.attribute] = pin.value;

  const known = pending.get(href);

  if (known !== undefined && known.link.isConnected) return known.promise;

  const current = [...document.head.children].find(
    (node): node is HTMLLinkElement => node instanceof HTMLLinkElement && node.dataset['siteThemeSheet'] === sheet,
  );

  if (current !== undefined) {
    if (current.sheet !== null) return Promise.resolve();

    const wait = loaded(current, href);

    pending.set(href, { link: current, promise: wait });

    return wait;
  }

  const link = document.createElement('link');

  link.rel = 'stylesheet';
  link.href = href;
  link.dataset['siteThemeSheet'] = sheet;
  const load = loaded(link, href);

  pending.set(href, { link, promise: load });
  document.head.append(link);

  return load;
}
