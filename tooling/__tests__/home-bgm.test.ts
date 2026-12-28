/**
 * Pure audio math, track selection, loop timing and storage fallback tests for the desktop home page background music
 * (`examples/next/components/content/home-bgm-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  combinedPhaserWet,
  CRISPNESS_CUTOFF_HZ,
  ctaProximity,
  ctaWetForProximity,
  cutoffForProximity,
  equalPowerCrossfade,
  HOME_BGM_TRACKS,
  HOME_SOUND_STORAGE_KEY,
  loopTimingForDuration,
  MAX_CTA_PHASER_WET,
  MUFFLED_CUTOFF_HZ,
  pickInitialTrack,
  readSoundPreference,
  safeSoundStorage,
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
      const bytes = readFileSync(join(EXAMPLE_DIR, 'public', track));

      expect(bytes.length, track).toBeGreaterThan(100_000);
      expect(bytes.subarray(0, 4).toString('ascii'), track).toBe('OggS');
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

  it('combines scroll and loop-seam phaser wet mixes cleanly within [0, 1]', () => {
    expect(combinedPhaserWet(0, 0.92)).toBe(0.92);
    expect(combinedPhaserWet(0.45, 0)).toBe(0.45);
    expect(combinedPhaserWet(0.8, 1.4)).toBe(1);
    expect(combinedPhaserWet(-0.5, -0.2)).toBe(0);
  });

  it('preserves constant power across the equal-power crossfade curve', () => {
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      const { outgoing, incoming } = equalPowerCrossfade(progress);

      expect(outgoing * outgoing + incoming * incoming).toBeCloseTo(1, 6);
    }
  });

  it('clamps fade-in, brake, spin-up and handoff safely for short and long tracks', () => {
    for (const duration of [1, 4, 15, 62, 180]) {
      const timing = loopTimingForDuration(duration);

      expect(timing.fadeInSec).toBeGreaterThan(0);
      expect(timing.fadeInSec).toBeLessThan(duration);
      expect(timing.crossfadeSec).toBeGreaterThan(0);
      expect(timing.crossfadeSec).toBeLessThan(duration);
      expect(timing.handoffAtSec).toBeGreaterThan(0);
      expect(timing.handoffAtSec).toBeLessThan(duration);
      expect(timing.brakeSec).toBeLessThanOrEqual(timing.crossfadeSec);
      expect(timing.spinUpSec).toBeLessThanOrEqual(timing.crossfadeSec);
    }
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
