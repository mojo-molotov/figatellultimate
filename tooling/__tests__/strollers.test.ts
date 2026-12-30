/**
 * The Corsicamons strolling across the example's pages (`examples/next/components/strollers.ts`): who walks next in the
 * home page's parade, which way and at which height, and the moods each one walks with.
 *
 *     walkers on screen, last way, draws ──> nextWalker ──> one not on screen, the other way
 *     others' tops, screen, draws        ──> walkerTop  ──> a top inside the screen, clear of theirs when possible
 *     its place, two screen heights      ──> resizedOffset ──> a place inside the new screen, if it was in view
 *
 * Key design decision: the rule is pure, the randomness passed in, so that properties drive it with every draw;
 * the walk itself (the animation, the reduced-motion stop) is checked in Chromium by the example's `example:browse`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  PARADE,
  STROLLERS,
  WALKERS,
  crossingShare,
  edgeScrollSpeed,
  frightsOf,
  nextWalker,
  paradeGroupSize,
  resizedOffset,
  walkerTop,
} from '../../examples/next/components/strollers.ts';

const SPRITES = join(import.meta.dirname, '..', '..', 'examples', 'next', 'public', 'corsicamojis');

/** A sequence of draws in [0, 1), replayed in a loop. */
const draws = fc.array(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true }), { minLength: 1 });

const replay = (values: readonly number[]): (() => number) => {
  let index = 0;

  return () => values[index++ % values.length] ?? 0;
};

describe("the example's strolling Corsicamons", () => {
  it('comes soon after the closing band of the home page, then pauses between two groups', () => {
    expect(PARADE.first[1]).toBeLessThanOrEqual(3000);
    expect(PARADE.between[0] - PARADE.crossing[1]).toBeGreaterThanOrEqual(4000);
  });

  it('stages groups of up to three with separate starts and time for their crossings to overlap', () => {
    const sizes = [0, 0.5, 0.99].map((draw) => paradeGroupSize(() => draw));

    expect(sizes).toEqual([1, 2, 3]);
    expect(PARADE.stagger[0]).toBeGreaterThanOrEqual(1000);
    expect(PARADE.stagger[1] * (Math.max(...sizes) - 1)).toBeLessThan(PARADE.crossing[0]);
  });

  it('never sends a Corsicamon already walking, and none when all are', () => {
    fc.assert(
      fc.property(
        fc.subarray([...WALKERS]),
        fc.option(fc.boolean(), { nil: undefined }),
        draws,
        (walking, last, values) => {
          const next = nextWalker(walking, last, replay(values));

          if (walking.length === WALKERS.length) {
            expect(next).toBeNull();

            return;
          }

          expect(next).not.toBeNull();
          expect(walking).not.toContain(next?.who);
          expect(next?.who).not.toBe('donkey-sausage');
        },
      ),
    );
  });

  it('sends each walker the way opposite to the previous one', () => {
    fc.assert(
      fc.property(fc.boolean(), draws, (last, values) => {
        expect(nextWalker([], last, replay(values))?.rightward).toBe(!last);
      }),
    );
  });

  it('places a walker inside the screen, clear of the others when it finds room', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 2000 }), { maxLength: 3 }),
        fc.integer({ min: 0, max: 5000 }),
        draws,
        (others, scrollY, values) => {
          const view = { scrollY, screen: 800, height: 160 };
          const top = walkerTop(others, view, replay(values));

          expect(top).toBeGreaterThanOrEqual(scrollY);
          expect(top).toBeLessThanOrEqual(scrollY + view.screen - view.height);
        },
      ),
    );

    // An empty screen but one walker: a draw on it is retried, and the next one, clear of it, kept.
    expect(walkerTop([400], { scrollY: 0, screen: 800, height: 160 }, replay([0.625, 0]))).toBe(0);
  });

  it('uses the widest vertical gap when every random draw overlaps another walker', () => {
    expect(walkerTop([120, 560], { scrollY: 0, screen: 800, height: 176 }, () => 0.2)).toBe(340);
  });

  it('keeps a walker inside the screen when the window changes size', () => {
    const screen = fc.integer({ min: 200, max: 3000 });

    fc.assert(
      fc.property(screen, screen, fc.double({ min: 0, max: 1, noNaN: true }), (before, after, share) => {
        const height = 160;
        const offset = resizedOffset((before - height) * share, height, before, after);

        expect(offset).toBeGreaterThanOrEqual(0);
        expect(offset).toBeLessThanOrEqual(after - height + 1e-6);
      }),
      { examples: [[900, 600, 1]] },
    );
  });

  it.each([-160, 900, 2000])('leaves a walker scrolled out of view where it is: %i pixels from the top', (offset) => {
    expect(resizedOffset(offset, 160, 900, 600)).toBeUndefined();
  });

  it('goes on from where the reader drops it, whole inside the screen, whichever way it walks', () => {
    const size = { width: 100, screen: 1000 };

    expect(crossingShare(450, size, true)).toBe(0.5);
    expect(crossingShare(0, size, true)).toBeCloseTo(crossingShare(900, size, false));
    // Dropped past an edge, it is brought back inside: neither gone nor at its start.
    expect(crossingShare(5000, size, true)).toBe(crossingShare(900, size, true));
    expect(crossingShare(-5000, size, true)).toBeGreaterThan(0);
  });

  it('scrolls the page under a walker held near an edge, faster toward it, and leaves it still elsewhere', () => {
    expect([200, 450, 700].map((y) => edgeScrollSpeed(y, 900))).toEqual([0, 0, 0]);
    expect(edgeScrollSpeed(880, 900)).toBeGreaterThan(edgeScrollSpeed(800, 900));
    expect(edgeScrollSpeed(800, 900)).toBeGreaterThan(0);
    expect(edgeScrollSpeed(20, 900)).toBeCloseTo(-edgeScrollSpeed(880, 900));
    // Past the edge, the pointer captured outside the window: no faster than on it.
    expect(edgeScrollSpeed(5000, 900)).toBe(edgeScrollSpeed(900, 900));
  });

  it('keeps a still place in the middle of the lowest screens', () => {
    fc.assert(
      fc.property(fc.integer({ min: 100, max: 3000 }), (screen) => {
        expect(edgeScrollSpeed(screen / 2, screen)).toBe(0);
      }),
    );
  });

  it.each(WALKERS)('has a frightened face for %s, caught by the reader', (who) => {
    for (const mood of frightsOf(who)) {
      expect(existsSync(join(SPRITES, who, 'big', `${mood}.png`)), `${who}/big/${mood}.png`).toBe(true);
    }
  });

  it.each(Object.entries(STROLLERS))('walks %s with moods of its sheet', (who, { moods }) => {
    for (const mood of moods) {
      expect(existsSync(join(SPRITES, who, 'big', `${mood}.png`)), `${who}/big/${mood}.png`).toBe(true);
    }
  });

  it('measures the layout viewport instead of window.innerHeight when spawning walkers', () => {
    const componentsDir = join(import.meta.dirname, '..', '..', 'examples', 'next', 'components');

    for (const file of ['corsicamon-parade.tsx', 'castagna-stroll.tsx', 'corsicamon-walk.tsx']) {
      const source = readFileSync(join(componentsDir, file), 'utf8');

      expect(source, file).not.toContain('window.innerHeight');
      expect(source, file).toContain('document.documentElement.clientHeight');
    }
  });
});
