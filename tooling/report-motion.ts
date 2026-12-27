/**
 * The button that stops what moves by itself on a report, and starts it again: one choice for every page, kept by the
 * browser.
 *
 *     [data-report-motion] ──click──> html[data-still] ──> each page's loops, paused where they are
 *
 * Key design decisions:
 *     - A button beside the drawing, for what moves more than five seconds must be stoppable by who reads (WCAG 2.2.2),
 *       and the system's setting for less movement is known to few.
 *     - Its words say what a press does, as the theme's button: `Pause animations`, then `Play animations`.
 *     - A single ramp controls both speed and scenery. Reverse it in place on a second click.
 *       CSS holds the final pause, including loops created later or before the first frame of a saved pause.
 *     - Hidden when the browser asks for less movement: nothing moves then, and it would do nothing.
 *
 * Invariants, checked by `__tests__/report-motion.test.ts`:
 *     - Every button of a page says the same thing, and the choice holds on the next page.
 *     - Each page whose styles loop has the button, and pauses all its loops.
 */

/**
 * The styles that pause a page's loops, and hide the button where nothing moves.
 *
 * @param loops - The selectors of what loops on this page.
 * @returns The rules, to add after the page's own.
 *
 * @example
 * motionStyle(['body::before']);
 */
export const motionStyle = (loops: readonly string[]): string =>
  `${loops.map((loop) => `:root[data-still]:not([data-easing]) ${loop}`).join(',')}{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){[data-report-motion]{display:none!important}}`;

/**
 * Wires the buttons of a page, once they are all in it. It runs in the page, so it uses nothing of this module.
 *
 * @example
 * clientFns: [mountFlow, initReportMotion];
 */
export function initReportMotion(): void {
  const key = 'fig-report-motion';
  const root = document.documentElement;

  const apply = (isStill: boolean): void => {
    root.toggleAttribute('data-still', isStill);

    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-report-motion]')) {
      const action = isStill ? 'Play animations' : 'Pause animations';

      button.textContent = action;
      button.setAttribute('aria-label', action);
      // Written hidden where the page has no script to draw it.
      button.hidden = false;
    }
  };

  let isStill = false;

  try {
    isStill = window.localStorage.getItem(key) === 'still';
  } catch {
    // Storage may be blocked: the choice then lasts as long as the page.
  }

  apply(isStill);

  let speed = isStill ? 0 : 1;
  let start = speed;
  let elapsed = 0;
  let previous: number | undefined;
  const rates = new Map<Animation, number>();

  // Capture each loop separately because a scroll can leave it above or below normal speed.
  const advance = (progress: number): void => {
    const eased = progress * progress * (3 - 2 * progress);
    const target = isStill ? 0 : 1;
    const interpolate = (from: number): number => from + (target - from) * eased;

    speed = interpolate(start);
    root.style.setProperty('--report-motion', String(speed));

    for (const animation of document.getAnimations()) {
      if (animation.effect?.getTiming().iterations === Infinity)
        animation.playbackRate = interpolate(rates.get(animation) ?? start);
    }
  };

  const tick = (now: number): void => {
    elapsed += now - (previous ?? now);
    previous = now;
    advance(Math.min(1, elapsed / 800));

    if (elapsed < 800) {
      requestAnimationFrame(tick);

      return;
    }

    root.removeAttribute('data-easing');
    root.style.removeProperty('--report-motion');
    previous = undefined;
    rates.clear();
  };

  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof HTMLButtonElement) || !('reportMotion' in target.dataset)) return;

    isStill = !isStill;

    if (
      typeof document.getAnimations === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      elapsed = 0;
      start = speed;
      rates.clear();

      for (const animation of document.getAnimations()) {
        if (animation.effect?.getTiming().iterations === Infinity)
          rates.set(animation, start === 0 ? 0 : animation.playbackRate);
      }

      if (!root.hasAttribute('data-easing')) {
        root.setAttribute('data-easing', '');
        advance(0);
        requestAnimationFrame(tick);
      }
    }

    apply(isStill);

    try {
      window.localStorage.setItem(key, isStill ? 'still' : 'moving');
    } catch {
      // Same.
    }
  });
}

/** The button on a line of its own and its script, for a page that has no other. */
export const REPORT_MOTION_LINE = `<p><button type="button" data-report-motion hidden></button></p>
<script>(${initReportMotion.toString()})();</script>`;
