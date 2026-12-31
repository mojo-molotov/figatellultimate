/**
 * The step the home page's bar names while the page scrolls, and how its buttons fade in
 * (`examples/next/components/content/home-journey-state.ts`).
 */
import { describe, expect, it } from 'vitest';

import { REVEALS, revealAt, stepAt } from '../../examples/next/components/content/home-journey-state.ts';

const HEIGHTS = [900, 250, 1200, 800];

const topsAt = (scroll: number) =>
  HEIGHTS.map((_, index) => HEIGHTS.slice(0, index).reduce((a, b) => a + b, 0) - scroll);

describe('step named by the home page’s bar', () => {
  it('keeps every name for the least distance, a short step’s included', () => {
    const shown = new Map<number, number>();

    for (let scroll = 0; scroll < 3000; scroll += 10) {
      const step = stepAt(topsAt(scroll), 80, 500);

      shown.set(step, (shown.get(step) ?? 0) + 10);
    }

    expect([...shown.keys()]).toEqual([0, 1, 2, 3]);
    expect(Math.min(...shown.values())).toBeGreaterThanOrEqual(400);
    expect(shown.get(1)).toBe(500);
  });

  it('names the step a link jumped to, and the first one above them all', () => {
    for (const [index, top] of topsAt(0).entries()) expect(stepAt(topsAt(top), 80, 500)).toBe(index);

    expect(stepAt([200, 900], 80, 500)).toBe(0);
  });
});

describe('buttons of the home page’s bar', () => {
  it('fade in one after the other, the call to action once the hero’s own is gone', () => {
    const { appearance, search, action } = REVEALS;

    expect(search[0]).toBeGreaterThan(appearance[1]);
    expect(action[0]).toBeGreaterThan(Math.max(1, search[1]));
  });

  it('follow the scroll both ways, from hidden to whole', () => {
    expect([-1, 0.2, 0.3, 0.4, 0.6, 5].map((at) => Number(revealAt(at, [0.2, 0.6]).toFixed(2)))).toEqual([
      0, 0, 0.25, 0.5, 1, 1,
    ]);
  });
});
