/**
 * Pure audio math, track selection, loop timing and storage fallback tests for the desktop home page background music
 * (`examples/next/components/content/home-bgm-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  BRAKE_SEC,
  CRISPNESS_CUTOFF_HZ,
  ctaProximity,
  ctaWetForProximity,
  cutoffForProximity,
  HOME_BGM_TRACKS,
  HOME_SOUND_STORAGE_KEY,
  loopTimeline,
  MAX_CTA_PHASER_WET,
  MUFFLED_CUTOFF_HZ,
  pickInitialTrack,
  readSoundPreference,
  safeSoundStorage,
  SPIN_UP_SEC,
  STANDSTILL_SEC,
  writeSoundPreference,
  type SoundStorage,
} from '../../examples/next/components/content/home-bgm-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

describe('home background music pure helpers', () => {
  it('picks one of the three bundled Ogg tracks deterministically and verifies magic bytes', () => {
    expect(HOME_BGM_TRACKS).toHaveLength(3);
    expect(pickInitialTrack(HOME_BGM_TRACKS, () => 0)).toBe(HOME_BGM_TRACKS[0]);
    expect(pickInitialTrack(HOME_BGM_TRACKS, () => 0.4)).toBe(HOME_BGM_TRACKS[1]);
    expect(pickInitialTrack(HOME_BGM_TRACKS, () => 0.99)).toBe(HOME_BGM_TRACKS[2]);

    for (const track of HOME_BGM_TRACKS) {
      const bytes = readFileSync(join(EXAMPLE_DIR, 'public', track.src));

      expect(bytes.length, track.src).toBeGreaterThan(100_000);
      expect(bytes.subarray(0, 4).toString('ascii'), track.src).toBe('OggS');
    }
  });

  it('maps CTA proximity smoothly to low-pass cutoff and phaser wet mix', () => {
    expect(ctaProximity(800, [400])).toBe(0);
    expect(ctaProximity(800, [800])).toBe(0.5);
    expect(ctaProximity(800, [1600])).toBe(1);
    expect(ctaProximity(800, [])).toBe(1);

    expect(cutoffForProximity(0)).toBe(CRISPNESS_CUTOFF_HZ);
    expect(cutoffForProximity(1)).toBe(MUFFLED_CUTOFF_HZ);
    expect(cutoffForProximity(0.5)).toBeGreaterThan(MUFFLED_CUTOFF_HZ);
    expect(cutoffForProximity(0.5)).toBeLessThan(CRISPNESS_CUTOFF_HZ);

    expect(ctaWetForProximity(0)).toBe(0);
    expect(ctaWetForProximity(1)).toBe(MAX_CTA_PHASER_WET);
  });

  it('stops the turntable before it starts the next pass, wherever the track is', () => {
    for (const { src, brakeAtSec } of HOME_BGM_TRACKS) {
      for (const spinsUp of [false, true]) {
        const { brakesAt, stopsAt, nextStartsAt } = loopTimeline(100, brakeAtSec, spinsUp);

        expect(stopsAt - brakesAt, src).toBeCloseTo(BRAKE_SEC, 6);
        expect(nextStartsAt - stopsAt, src).toBeCloseTo(STANDSTILL_SEC, 6);
      }
    }
  });

  it('brakes at the same place in the track whether the pass spun up or not', () => {
    const played = (spinsUp: boolean) => {
      const elapsed = loopTimeline(0, 40, spinsUp).brakesAt;

      // Speed grows evenly from 0 to 1 during the spin-up: half of that time is played.
      return spinsUp ? elapsed - SPIN_UP_SEC + SPIN_UP_SEC / 2 : elapsed;
    };

    expect(played(false)).toBeCloseTo(40, 6);
    expect(played(true)).toBeCloseTo(40, 6);
  });

  it('persists sound preference and degrades quietly when storage or its getter throws', () => {
    const store = new Map<string, string>();

    const memoryStorage: SoundStorage = {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => {
        store.set(key, value);
      },
    };

    expect(safeSoundStorage(() => memoryStorage)).toBe(memoryStorage);
    expect(
      safeSoundStorage(() => {
        throw new Error('SecurityError');
      }),
    ).toBeUndefined();

    expect(readSoundPreference(memoryStorage)).toBe(false);
    writeSoundPreference(memoryStorage, true);
    expect(store.get(HOME_SOUND_STORAGE_KEY)).toBe('on');
    expect(readSoundPreference(memoryStorage)).toBe(true);
    writeSoundPreference(memoryStorage, false);
    expect(readSoundPreference(memoryStorage)).toBe(false);

    const throwingStorage: SoundStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };

    expect(readSoundPreference(throwingStorage)).toBe(false);
    expect(readSoundPreference(undefined)).toBe(false);
    expect(() => {
      writeSoundPreference(throwingStorage, true);
    }).not.toThrow();
  });

  it('provides localized French and English music toggle labels', () => {
    const enSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'en.ts'), 'utf8');
    const frSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'fr.ts'), 'utf8');

    expect(enSource).toContain("label: 'Music'");
    expect(enSource).toContain("enable: 'Enable music'");
    expect(enSource).toContain("mute: 'Mute music'");
    expect(frSource).toContain("label: 'Musique'");
    expect(frSource).toContain("enable: 'Activer la musique'");
    expect(frSource).toContain("mute: 'Couper la musique'");
  });
});
