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
 *     - A failed load resolves `false`, its `<link>` removed and forgotten: the next choice of it requests it again
 *       (a failed `<link>` left in `<head>` would be found again and awaited forever). The caller keeps the page as it
 *       is rather than switching to an unstyled look.
 *
 * Invariants, checked by `appearance-picker.test.tsx`:
 *     - A stylesheet is loaded once, and awaited before the switch, the page's attribute pinned first.
 *     - A failed load is requested again on the next choice.
 */

const pending = new Map<string, { readonly link: HTMLLinkElement; readonly promise: Promise<boolean> }>();

/** Waits for a `<link>` to load (`true`) or to fail (`false`, the link removed and forgotten). */
function loaded(link: HTMLLinkElement, href: string): Promise<boolean> {
  return new Promise((resolve) => {
    link.addEventListener(
      'load',
      () => {
        resolve(true);
      },
      { once: true },
    );
    link.addEventListener(
      'error',
      () => {
        pending.delete(href);
        link.remove();
        resolve(false);
      },
      { once: true },
    );
  });
}

/**
 * Loads a stylesheet of the site's appearance, once.
 *
 * @param href - Its URL, e.g. `/themes/palette-calanque.css`.
 * @param sheet - Its name on the `<link>` (`data-site-theme-sheet`), shared with the inline script.
 * @param pin - The attribute picking among several (`siteTheme`, `sitePalette`) and the value it shows: set first when
 *   absent.
 * @returns Resolves `true` once it has loaded, `false` when it failed (requested again on the next call).
 */
export function ensureStylesheet(
  href: string,
  sheet: string,
  pin: { readonly attribute: 'siteTheme' | 'sitePalette'; readonly value: string },
): Promise<boolean> {
  const root = document.documentElement;

  if (root.dataset[pin.attribute] === undefined) root.dataset[pin.attribute] = pin.value;

  const known = pending.get(href);

  if (known !== undefined && known.link.isConnected) return known.promise;

  const current = [...document.head.children].find(
    (node): node is HTMLLinkElement => node instanceof HTMLLinkElement && node.dataset['siteThemeSheet'] === sheet,
  );

  if (current !== undefined) {
    if (current.sheet !== null) return Promise.resolve(true);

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
