'use client';

/**
 * The page following a change of the site's appearance, each through a view transition. A new layout plays as a blur:
 * the page blurs, changes, then comes back sharp. A new palette fades softly from the old colors to the new ones. The
 * page is marked while it plays (`<html data-site-theme-switch>`, `data-site-palette-switch`), and the motion is
 * `@figatellultimate/themes/base.css`'s.
 *
 * Key design decisions:
 *     - A blur for a layout, whose shapes move: the eye loses them, then finds the new ones. A fade for a palette,
 *       whose shapes stay: a lens's effect for colors alone would be too much.
 *     - On a desktop only (a mouse or a trackpad), motion allowed, where view transitions run: a touch screen changes
 *       at once.
 *     - Only the latest transition clears its mark when it ends: a newer one, started meanwhile, keeps it.
 *
 * Invariants, checked by `site-theme-transition.test.ts`, replayed on each:
 *     - The page marked while it plays on a desktop and cleared once it ends.
 *     - At once on a touch screen, with reduced motion, or without view transitions, never marked.
 */
import { animates } from './media.js';

const MARKS = ['data-site-theme-switch', 'data-site-palette-switch'] as const;

/** The page's latest site-appearance transition: only it clears its mark on the root when it ends. */
let latest: ViewTransition | undefined;

/** A change of the site's appearance, its page marked by `mark` (`<html data-…>`) while its view transition plays. */
function marked(mark: (typeof MARKS)[number]): (apply: () => void) => void {
  return (apply) => {
    if (!animates() || !('startViewTransition' in document)) {
      apply();

      return;
    }

    const root = document.documentElement;

    for (const candidate of MARKS) if (candidate !== mark) root.removeAttribute(candidate);

    root.setAttribute(mark, '');
    let transition: ViewTransition;

    try {
      transition = document.startViewTransition(apply);
    } catch {
      root.removeAttribute(mark);
      apply();

      return;
    }

    latest = transition;
    void transition.finished
      .catch(() => undefined)
      .finally(() => {
        if (latest !== transition) return;

        latest = undefined;
        root.removeAttribute(mark);
      });
  };
}

/**
 * Applies a change of layout, the page blurring from the old one to the new one.
 *
 * @param apply - Changes the layout (sets `<html data-site-theme>`).
 * @returns Nothing: `apply` runs at once, or inside the view transition.
 *
 * @example
 * <AppearancePicker {...appearance} names={names} labels={labels} transition={siteThemeTransition} />
 */
export const siteThemeTransition: (apply: () => void) => void = marked('data-site-theme-switch');

/**
 * Applies a change of palette, the page fading softly from the old colors to the new ones.
 *
 * @param apply - Changes the palette (sets `<html data-site-palette>`).
 * @returns Nothing: `apply` runs at once, or inside the view transition.
 *
 * @example
 * <AppearancePicker {...appearance} names={names} labels={labels} paletteTransition={sitePaletteTransition} />
 */
export const sitePaletteTransition: (apply: () => void) => void = marked('data-site-palette-switch');
