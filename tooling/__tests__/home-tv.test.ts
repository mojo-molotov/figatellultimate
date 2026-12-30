/**
 * The hero TV's three paired analog CRT/VHS malfunction profiles (`examples/next/components/content/home-tv-state.ts`):
 * speed, volume, procedural audio cues, picture parameters, scanline wave bounds, and random variant draw. What starts
 * the clip, the closing snow, hidden-tab pause, and return to standby are checked by `example:browse`.
 */
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  pickTapeVariant,
  TAPE_VARIANTS,
  tapeAt,
  tapePictureAt,
  tapeSoundAt,
  waveAt,
} from '../../examples/next/components/content/home-tv-state.ts';

const SAMPLES = Array.from({ length: 451 }, (_, index) => index / 450);

describe("the hero TV's tape", () => {
  it('draws all three paired malfunction variants uniformly at random', () => {
    expect(TAPE_VARIANTS).toEqual(['tape-drag', 'vertical-roll', 'signal-storm']);
    expect(pickTapeVariant(() => 0)).toBe('tape-drag');
    expect(pickTapeVariant(() => 0.34)).toBe('vertical-roll');
    expect(pickTapeVariant(() => 0.67)).toBe('signal-storm');
    expect(pickTapeVariant(() => 0.999_999)).toBe('signal-storm');
    expect(pickTapeVariant(() => 1.5)).toBe('signal-storm');
    expect(pickTapeVariant(() => -0.2)).toBe('tape-drag');
  });

  it('starts as recorded and ends at a quarter of its speed, lower, in every variant', () => {
    for (const variant of TAPE_VARIANTS) {
      expect(tapeAt(0, variant)).toEqual({ rate: 1, volume: 1 });
      expect(tapeAt(1, variant).rate).toBeCloseTo(0.25);
      expect(tapeAt(1, variant).volume).toBeCloseTo(0.3);

      const rates = SAMPLES.map((at) => tapeAt(at, variant).rate);

      expect(Math.min(...rates)).toBeLessThan(0.5);
    }
  });

  it('lurches on the way in tape-drag: it picks up speed again several times', () => {
    const rates = Array.from({ length: 181 }, (_, index) => tapeAt(index / 180, 'tape-drag').rate);
    const climbs = rates.filter((rate, index) => rate > (rates[index - 1] ?? rate) && rate > 0.3);

    expect(climbs.length).toBeGreaterThan(10);
    expect(Math.max(...rates.slice(16))).toBeGreaterThan(1);
    expect(Math.min(...rates.slice(0, 60))).toBeLessThan(0.7);
  });

  it('freezes the picture again and again in tape-drag, only while the sound drags, and for good at the end', () => {
    const frozen = SAMPLES.map((at) => tapePictureAt(at, 'tape-drag').frozen);

    expect(frozen[0]).toBe(false);
    expect(frozen.at(-1)).toBe(true);
    expect(frozen.filter((stuck, index) => stuck && frozen[index - 1] === false).length).toBeGreaterThanOrEqual(8);
    expect(SAMPLES.filter((at) => tapePictureAt(at, 'tape-drag').frozen && tapeAt(at, 'tape-drag').rate > 1)).toEqual(
      [],
    );
  });

  it('gives each variant a distinct paired sound and picture signature', () => {
    const dragSounds = SAMPLES.map((at) => tapeSoundAt(at, 'tape-drag'));
    const rollSounds = SAMPLES.map((at) => tapeSoundAt(at, 'vertical-roll'));
    const stormSounds = SAMPLES.map((at) => tapeSoundAt(at, 'signal-storm'));

    const dragPics = SAMPLES.map((at) => tapePictureAt(at, 'tape-drag'));
    const rollPics = SAMPLES.map((at) => tapePictureAt(at, 'vertical-roll'));
    const stormPics = SAMPLES.map((at) => tapePictureAt(at, 'signal-storm'));

    // 1. Worn VHS tape-drag: capstan pitch sag, bottom head-switching strip, zero CRT whine and zero V-hold roll.
    expect(Math.min(...dragSounds.map((s) => s.humPitch))).toBeLessThan(0.85);
    expect(Math.max(...dragSounds.map((s) => s.whine))).toBe(0);
    expect(Math.max(...dragPics.map((p) => p.headSwitch))).toBeGreaterThan(0.08);
    expect(Math.max(...dragPics.map((p) => p.roll))).toBe(0);
    expect(Math.max(...dragPics.map((p) => p.herringbone))).toBe(0);

    // 2. CRT vertical-roll: strong 50 Hz mains hum, flyback whine, full vertical roll, phosphor bloom, no head-switch.
    expect(Math.max(...rollSounds.map((s) => s.hum))).toBeGreaterThan(0.75);
    expect(Math.max(...rollSounds.map((s) => s.whine))).toBeGreaterThan(0.3);
    expect(Math.max(...rollPics.map((p) => p.roll))).toBeGreaterThan(0.85);
    expect(Math.max(...rollPics.map((p) => p.bloom))).toBeGreaterThan(0.6);
    expect(Math.max(...rollPics.map((p) => p.headSwitch))).toBe(0);
    expect(Math.max(...rollPics.map((p) => p.herringbone))).toBe(0);

    // 3. UHF signal-storm: heavy RF static & crackle bursts, choppy audio gating, diagonal herringbone, bold chroma.
    expect(Math.max(...stormSounds.map((s) => s.hiss))).toBeGreaterThan(0.7);
    expect(Math.max(...stormSounds.map((s) => s.crackle))).toBeGreaterThan(0.7);
    expect(Math.min(...stormSounds.slice(30, 320).map((s) => s.volume))).toBeLessThan(0.65);
    expect(Math.max(...stormPics.map((p) => p.herringbone))).toBeGreaterThan(0.5);
    expect(Math.max(...stormPics.map((p) => p.chroma))).toBeGreaterThan(0.75);
    expect(Math.max(...stormPics.map((p) => p.flagging))).toBeGreaterThan(0.6);

    // Every variant starts clean and swells into closing CRT snow by the end.
    for (const pics of [dragPics, rollPics, stormPics]) {
      expect(pics[0]?.wave).toBe(0);
      expect(pics[0]?.snow).toBe(0);
      expect(pics[0]?.chroma).toBe(0);
      expect(pics.at(-1)?.snow).toBeGreaterThan(0.6);
    }
  });

  it('starts with a straight picture, then waves every variant without losing a row', () => {
    for (const variant of TAPE_VARIANTS) {
      expect(tapePictureAt(0, variant).wave).toBe(0);
    }

    fc.assert(
      fc.property(
        fc.double({ min: -1, max: 3, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1e5, noNaN: true }),
        fc.constantFrom(...TAPE_VARIANTS),
        (progress, row, seconds, variant) => {
          const { wave, band } = tapePictureAt(progress, variant);

          expect(Math.abs(waveAt(row, seconds, wave, band, variant))).toBeLessThan(0.5);
        },
      ),
    );
  });

  it('stays within the speeds, volumes and audio cues a browser accepts, late frames included', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1, max: 3, noNaN: true }),
        fc.constantFrom(...TAPE_VARIANTS),
        fc.constantFrom(2, 8),
        (progress, variant, lurches) => {
          const sound = tapeSoundAt(progress, variant, lurches);
          const pair = tapeAt(progress, variant);
          const leaving = tapeAt(progress, lurches);

          for (const check of [sound, pair, leaving]) {
            expect(check.rate).toBeGreaterThanOrEqual(0.25);
            expect(check.rate).toBeLessThanOrEqual(1.5);
            expect(check.volume).toBeGreaterThanOrEqual(0);
            expect(check.volume).toBeLessThanOrEqual(1);
          }

          expect(sound.hum).toBeGreaterThanOrEqual(0);
          expect(sound.hum).toBeLessThanOrEqual(1);
          expect(sound.humPitch).toBeGreaterThanOrEqual(0.72);
          expect(sound.humPitch).toBeLessThanOrEqual(1.05);
          expect(sound.hiss).toBeGreaterThanOrEqual(0);
          expect(sound.hiss).toBeLessThanOrEqual(1);
          expect(sound.hissHz).toBeGreaterThanOrEqual(1000);
          expect(sound.hissHz).toBeLessThanOrEqual(4600);
          expect(sound.crackle).toBeGreaterThanOrEqual(0);
          expect(sound.crackle).toBeLessThanOrEqual(1);
          expect(sound.whine).toBeGreaterThanOrEqual(0);
          expect(sound.whine).toBeLessThanOrEqual(1);
          expect(sound.whineHz).toBeGreaterThanOrEqual(1500);
          expect(sound.whineHz).toBeLessThanOrEqual(4200);
        },
      ),
    );
  });
});
