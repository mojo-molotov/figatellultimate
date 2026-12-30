/**
 * The hero TV's clip slowed down like a VHS tape (`examples/next/components/content/home-tv-state.ts`): its speed, its
 * volume and its picture. What starts it, the snow and the return to standby are checked by `example:browse`.
 */
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { tapeAt, tapePictureAt, waveAt } from '../../examples/next/components/content/home-tv-state.ts';

describe("the hero TV's tape", () => {
  it('starts as recorded and ends at a quarter of its speed, lower', () => {
    expect(tapeAt(0)).toEqual({ rate: 1, volume: 1 });
    expect(tapeAt(1).rate).toBeCloseTo(0.25);
    expect(tapeAt(1).volume).toBeCloseTo(0.3);
  });

  it('lurches on the way: it picks up speed again several times', () => {
    const rates = Array.from({ length: 181 }, (_, index) => tapeAt(index / 180).rate);
    const climbs = rates.filter((rate, index) => rate > (rates[index - 1] ?? rate) && rate > 0.3);

    expect(climbs.length).toBeGreaterThan(10);
    expect(Math.max(...rates.slice(16))).toBeGreaterThan(1);
    expect(Math.min(...rates.slice(0, 60))).toBeLessThan(0.7);
  });

  it('freezes the picture again and again, only while the sound drags, and for good at the end', () => {
    const moments = Array.from({ length: 451 }, (_, index) => index / 450);
    const frozen = moments.map((at) => tapePictureAt(at).frozen);

    expect(frozen[0]).toBe(false);
    expect(frozen.at(-1)).toBe(true);
    expect(frozen.filter((stuck, index) => stuck && frozen[index - 1] === false).length).toBeGreaterThanOrEqual(8);
    expect(moments.filter((at) => tapePictureAt(at).frozen && tapeAt(at).rate > 1)).toEqual([]);
  });

  it('starts with a straight picture, then waves it without losing a row', () => {
    expect(tapePictureAt(0).wave).toBe(0);
    fc.assert(
      fc.property(
        fc.double({ min: -1, max: 3, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1e5, noNaN: true }),
        (progress, row, seconds) => {
          const { wave, band } = tapePictureAt(progress);

          expect(Math.abs(waveAt(row, seconds, wave, band))).toBeLessThan(0.5);
        },
      ),
    );
  });

  it('stays within the speeds and volumes a browser accepts, late frames included', () => {
    fc.assert(
      fc.property(fc.double({ min: -1, max: 3, noNaN: true }), fc.constantFrom(2, 8), (progress, lurches) => {
        const { rate, volume } = tapeAt(progress, lurches);

        expect(rate).toBeGreaterThanOrEqual(0.25);
        expect(rate).toBeLessThanOrEqual(1.5);
        expect(volume).toBeGreaterThanOrEqual(0);
        expect(volume).toBeLessThanOrEqual(1);
      }),
    );
  });
});
