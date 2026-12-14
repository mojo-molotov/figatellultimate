/**
 * The page's brightness (light or dark), internal to the package: the one in effect, and a switch the whole page
 * follows as a sunset (towards dark) or a sunrise (towards light), a view transition where motion is allowed.
 *
 * Key design decisions:
 *     - The brightness in effect is the page's `<html data-theme>` when it names one, the system's preference
 *       otherwise: the stylesheets read the same, so that a component and the page never disagree.
 *     - The new page is captured once `<html data-theme>` shows the new brightness (a theme library may set it a
 *       moment later), or after a short while: never the old page twice.
 *     - The way (`<html data-theme-switch="to-dark|to-light">`) stays on the root while the transition plays, for the
 *       stylesheets to pick their sweep (a palette may replace the default sunset); only the latest switch clears it.
 *     - A band of sky along the sweep's edge, a decorative layer of the new page (`data-slot="theme-horizon"`),
 *       removed once it ends.
 *     - On a desktop only, motion allowed (`animates`): elsewhere the page changes at once.
 *
 * Invariants, checked by `appearance-picker.test.tsx`:
 *     - The sunset's way on the root while it plays, none with reduced motion.
 */
import { animates, matches } from './browser.js';

/** A brightness as the page shows it: the system's preference resolved. */
export type ShownBrightness = 'light' | 'dark';

/** The system's preference for the dark. */
export const DARK_MEDIA = '(prefers-color-scheme: dark)';

/** The longest a view transition waits for the page to show the new brightness. */
const APPLIED_WITHIN_MS = 300;

/**
 * The brightness in effect: the page's choice, else the system's preference.
 *
 * @returns `light` or `dark`.
 */
export function shownBrightness(): ShownBrightness {
  const chosen = document.documentElement.dataset['theme'];

  if (chosen === 'light' || chosen === 'dark') return chosen;

  return matches(DARK_MEDIA) ? 'dark' : 'light';
}

/** Resolves once `<html data-theme>` shows `brightness`, or after a while: the transition captures the new page then. */
function applied(brightness: ShownBrightness): Promise<void> {
  return new Promise((resolve) => {
    if (shownBrightness() === brightness) {
      resolve();

      return;
    }

    const observer = new MutationObserver(() => {
      if (shownBrightness() !== brightness) return;

      observer.disconnect();
      clearTimeout(timer);
      resolve();
    });

    const timer = setTimeout(() => {
      observer.disconnect();
      resolve();
    }, APPLIED_WITHIN_MS);

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  });
}

/** The page's latest view transition and its active horizon element, replaced synchronously on rapid switches. */
let latest: ViewTransition | undefined;
let activeHorizon: HTMLDivElement | undefined;

/**
 * Switches the brightness, the whole page following as a sunset or a sunrise where view transitions run and motion is
 * allowed; at once otherwise.
 *
 * @param brightness - The brightness it goes to.
 * @param apply - Applies it (sets `<html data-theme>`, or asks a theme library to).
 * @returns Resolves once the page's transition ends.
 */
export function switchTo(brightness: ShownBrightness, apply: () => void): Promise<void> {
  if (!animates() || !('startViewTransition' in document)) {
    apply();

    return Promise.resolve();
  }

  const root = document.documentElement;

  root.dataset['themeSwitch'] = brightness === 'dark' ? 'to-dark' : 'to-light';
  activeHorizon?.remove();
  const horizon = document.createElement('div');

  horizon.dataset['slot'] = 'theme-horizon';
  horizon.setAttribute('aria-hidden', 'true');
  activeHorizon = horizon;

  let transition: ViewTransition;

  try {
    transition = document.startViewTransition(async () => {
      apply();
      document.body.append(horizon);
      await applied(brightness);
    });
  } catch {
    horizon.remove();
    activeHorizon = undefined;
    delete root.dataset['themeSwitch'];
    apply();

    return Promise.resolve();
  }

  latest = transition;

  return transition.finished
    .catch(() => undefined)
    .finally(() => {
      horizon.remove();

      if (activeHorizon === horizon) activeHorizon = undefined;

      // A newer switch skipped this one: its way stays on the root for it.
      if (latest !== transition) return;

      latest = undefined;
      delete root.dataset['themeSwitch'];
    });
}
