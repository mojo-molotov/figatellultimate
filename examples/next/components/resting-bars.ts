/**
 * Whether the bars at the top of the page are still in their place (`useRestingBars`), so that the Corsicamons walk in
 * front of them there, and behind them once they follow the scroll.
 *
 *     page's top, bars in their place ──> data-bars="resting" ──> bars under the walkers
 *     a bar stuck to the screen's top ──> no attribute        ──> bars over the walkers
 *
 * Key design decision: the bars change layer (`globals.css`), not the walkers. Raised over the bars, a walker would
 * also be over the table of contents and the footer, whose layers are between the two.
 */
import { useEffect } from 'react';

/** Whether no bar is stuck: on the home page, the step bar takes the navbar's place once it has scrolled away. */
function barsRest(): boolean {
  const steps = document.querySelector('[data-slot="journey-bar"]');

  return steps !== null && getComputedStyle(steps).position === 'sticky'
    ? steps.getBoundingClientRect().top > 0
    : window.scrollY <= 0;
}

/** Tells the stylesheet, as long as the component is mounted, whether the bars are in their place. */
export function useRestingBars(): void {
  useEffect(() => {
    const { dataset } = document.documentElement;

    const follow = (): void => {
      if (barsRest()) dataset['bars'] = 'resting';
      else delete dataset['bars'];
    };

    follow();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);

    return () => {
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
      delete dataset['bars'];
    };
  }, []);
}
