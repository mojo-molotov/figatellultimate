'use client';

/**
 * The row of Corsicamons on a narrow window, which scrolls sideways (`home-dialogue.tsx`), and what says so:
 *
 *     more to the right ──every few seconds, in turn──┬──> the next button peeks in, then goes back
 *                                                     └──> the last button in view gives a few small jolts
 *     end of the row, out of view, less motion wanted ──> nothing moves
 *
 * One button moves at a time, never the row nor its scroll: that is the reader's.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { useEffect, useRef, type ReactNode } from 'react';

import { hintDelay, JOLTS, lastInView, PEEK, peek } from './home-dialogue-rail-state';

/**
 * Wraps the row's buttons.
 *
 * @param props - The buttons.
 * @returns The scrolling row (`data-slot="dialogue-chips"`).
 *
 * @example
 * <DialogueRail><button type="button">Figatellu</button></DialogueRail>
 */
export function DialogueRail({ children }: { readonly children: ReactNode }): ReactNode {
  const row = useRef<HTMLDivElement>(null);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);

  useEffect(() => {
    const element = row.current;

    if (element === null || reducedMotion) return undefined;

    let timer = 0;
    let peeks = true;

    const hint = (): void => {
      const { left, right } = element.getBoundingClientRect();
      const buttons = [...element.children];
      const spans = buttons.map((button) => button.getBoundingClientRect());
      const last = lastInView({ left, right }, spans);
      const next = peeks ? peek({ left, right }, spans) : undefined;

      if (next !== undefined) {
        buttons[next.index]?.animate(PEEK.keyframes(next.distance), { duration: PEEK.duration });
      } else if (last !== undefined) {
        buttons[last]?.animate([...JOLTS.keyframes], { duration: JOLTS.duration, easing: 'ease-in-out' });
      }

      peeks = !peeks;
      timer = window.setTimeout(hint, PEEK.duration + hintDelay(Math.random()));
    };

    const observer = new IntersectionObserver((entries) => {
      window.clearTimeout(timer);

      if (entries.at(-1)?.isIntersecting === true) timer = window.setTimeout(hint, 700);
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);

  return (
    <div ref={row} data-slot="dialogue-chips">
      {children}
    </div>
  );
}
