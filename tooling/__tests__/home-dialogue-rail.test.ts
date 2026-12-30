/**
 * Which button of the home page's row of Corsicamons shows that it scrolls (`home-dialogue-rail-state.ts` in the
 * example).
 */
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { hintDelay, JOLTS, lastInView, peek } from '../../examples/next/components/content/home-dialogue-rail-state.ts';

describe('the row of Corsicamons on a narrow window', () => {
  it('lets the next button peek in and jolts the last one in view, and moves nothing at the end of the row', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 60, max: 200 }), { minLength: 2, maxLength: 8 }),
        fc.integer({ min: 120, max: 900 }),
        fc.nat({ max: 1500 }),
        (widths, right, wanted) => {
          const total = widths.reduce((sum, width) => sum + width + 8, -8);
          const scroll = Math.min(wanted, Math.max(0, total - right));
          let from = -scroll;

          const buttons = widths.map((width) => {
            const span = { left: from, right: from + width };

            from += width + 8;

            return span;
          });

          const last = lastInView({ left: 0, right }, buttons);

          const over = total - scroll - right;
          const next = peek({ left: 0, right }, buttons);

          if (over < 8) {
            expect(last).toBeUndefined();
            expect(next).toBeUndefined();

            return;
          }

          // The one after it comes in by its face, and still covers the row's edge: the browser keeps the scroll.
          if (next !== undefined) {
            const span = buttons[next.index];

            expect(next.index).toBe((last ?? -1) + 1);
            expect((span?.left ?? 0) - next.distance).toBe(right - 52);
            expect((span?.right ?? 0) - next.distance).toBeGreaterThan(right);
          }

          // It shows by at least 28 pixels, and the next one does not.
          expect(buttons[last ?? -1]?.left).toBeLessThanOrEqual(right - 28);
          expect(buttons[(last ?? -1) + 1]?.left ?? Infinity).toBeGreaterThan(right - 28);
        },
      ),
    );
  });

  it('moves within the gap between two buttons, then rests a few seconds', () => {
    for (const { translate } of JOLTS.keyframes) expect(Math.abs(Number.parseFloat(translate))).toBeLessThan(8);

    expect([0, 1].map(hintDelay)).toEqual([2000, 3500]);
  });
});
