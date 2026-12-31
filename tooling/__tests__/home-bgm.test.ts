/**
 * Audio math, loop seams, beat grid and storage fallback of the desktop home page's music
 * (`examples/next/components/content/home-bgm-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  BEAT_SEC,
  blendLoopSeam,
  CRISPNESS_CUTOFF_HZ,
  ctaProximity,
  ctaWetForProximity,
  cutoffForProximity,
  drawScratch,
  FAREWELL_BEATS,
  farewellAt,
  HOME_BGM_TRACKS,
  HOME_SOUND_STORAGE_KEY,
  HOME_TRACK_STORAGE_KEY,
  lastBeat,
  needleAt,
  pickTrack,
  readLastTrack,
  writeLastTrack,
  MAX_CTA_PHASER_WET,
  MUFFLED_CUTOFF_HZ,
  playbackRateOf,
  readSoundPreference,
  readStoredSoundPreference,
  scratchBeats,
  safeSoundStorage,
  shouldAutoStartSound,
  writeSoundPreference,
  type SoundStorage,
} from '../../examples/next/components/content/home-bgm-state.ts';

/** Beats in a phrase of eight bars. */
const PHRASE_BEATS = 32;

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

describe('home background music pure helpers', () => {
  it('bundles three Ogg tracks', () => {
    expect(HOME_BGM_TRACKS).toHaveLength(3);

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

  it('joins each tail to the sample just before the downbeat without moving the beat', () => {
    for (const track of HOME_BGM_TRACKS) {
      const rate = 48000;
      const start = Math.round(track.dropSec * rate);
      const end = Math.round(track.loopEndSec * rate);
      const samples = new Float32Array(end + 1);

      samples.fill(0.5, start - rate, start);
      samples.fill(-0.5, start);
      blendLoopSeam(samples, rate, track);
      expect(samples[end - 1]).toBeCloseTo(0.5);
      expect(samples[end - Math.round((7.5 * rate) / track.bpm)]).toBeCloseTo(0);
      expect(samples[end - rate]).toBe(-0.5);
      expect(samples[end]).toBe(-0.5);
      expect(samples[start]).toBe(-0.5);
    }
  });

  it('plays every track at the same tempo, too close to its own to be heard as another speed', () => {
    for (const track of HOME_BGM_TRACKS) {
      expect(Math.abs(playbackRateOf(track) - 1), track.src).toBeLessThan(0.01);
      expect((track.bpm / 60) * playbackRateOf(track) * BEAT_SEC, track.src).toBeCloseTo(1, 9);
    }
  });

  it('loops each track on whole phrases, in sync with the logo', () => {
    for (const { src, bpm, dropSec, loopEndSec } of HOME_BGM_TRACKS) {
      const beats = ((loopEndSec - dropSec) * bpm) / 60;

      const phrases = beats / PHRASE_BEATS;

      expect(phrases, src).toBeCloseTo(Math.round(phrases), 6);
    }
  });

  it('gives the logo the music’s tempo', () => {
    const css = readFileSync(join(EXAMPLE_DIR, 'app', 'globals.css'), 'utf8');

    expect(css).toContain(`home-logo-zoom ${(BEAT_SEC * 2).toFixed(5)}s`);
    expect(css).toContain(`home-logo-wave ${(BEAT_SEC * 2).toFixed(5)}s`);
    expect(css).toContain(`home-logo-lean ${(BEAT_SEC * 4).toFixed(5)}s`);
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
    expect(readStoredSoundPreference(memoryStorage)).toBeNull();
    expect(shouldAutoStartSound(memoryStorage)).toBe(true);
    writeSoundPreference(memoryStorage, true);
    expect(store.get(HOME_SOUND_STORAGE_KEY)).toBe('on');
    expect(readSoundPreference(memoryStorage)).toBe(true);
    expect(shouldAutoStartSound(memoryStorage)).toBe(true);
    writeSoundPreference(memoryStorage, false);
    expect(readSoundPreference(memoryStorage)).toBe(false);
    expect(shouldAutoStartSound(memoryStorage)).toBe(false);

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

  it('repeats the beat being heard when the reader leaves, inside the loop however long it has played', () => {
    for (const track of HOME_BGM_TRACKS) {
      for (const elapsed of [0, 0.2, BEAT_SEC * 5.5, BEAT_SEC * 1000.25]) {
        const { endsIn, startSec, lengthSec } = lastBeat(elapsed, track);

        expect(endsIn).toBeGreaterThan(0);
        expect(endsIn).toBeLessThanOrEqual(BEAT_SEC + 1e-9);
        expect(startSec).toBeGreaterThanOrEqual(track.dropSec);
        expect(startSec + lengthSec).toBeLessThanOrEqual(track.loopEndSec + 1e-6);
        expect(lengthSec / playbackRateOf(track)).toBeCloseTo(BEAT_SEC);
      }
    }
  });

  it('fades each repeat of that beat, softer and more muffled, down to silence', () => {
    const repeats = Array.from({ length: FAREWELL_BEATS + 1 }, (_, repeat) => farewellAt(repeat));

    for (const [index, { gain, cutoff }] of repeats.slice(1).entries()) {
      expect(gain).toBeLessThan(repeats[index]?.gain ?? 0);
      expect(cutoff).toBeLessThan(repeats[index]?.cutoff ?? 0);
    }

    expect(repeats.at(-1)?.gain).toBe(0);
  });

  it('never draws the last track played, and draws every other one', () => {
    const drawn = (last: number | null) =>
      new Set(Array.from({ length: 30 }, (_, step) => pickTrack(() => step / 30, last)));

    expect(drawn(null)).toEqual(new Set([0, 1, 2]));

    for (const last of HOME_BGM_TRACKS.keys())
      expect(drawn(last)).toEqual(new Set([0, 1, 2].filter((index) => index !== last)));
  });

  it('remembers the last track played, and does without a storage or a number it knows', () => {
    const store = new Map<string, string>();

    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };

    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };

    expect(readLastTrack(storage)).toBeNull();
    writeLastTrack(storage, 2);
    expect(readLastTrack(storage)).toBe(2);

    for (const unknown of ['', '7', '-1', 'one']) {
      store.set(HOME_TRACK_STORAGE_KEY, unknown);
      expect(readLastTrack(storage)).toBeNull();
    }

    writeLastTrack(blocked, 1);
    expect(readLastTrack(blocked)).toBeNull();
    expect(readLastTrack(undefined)).toBeNull();
  });

  it('scratches the record both ways, never twice the same, and lets it go on the drop without a click', () => {
    const drawn = new Set<string>();

    for (let seed = 0; seed < 40; seed += 1) {
      let step = seed;
      const scratch = drawScratch(() => ((step = (step * 7919 + 104_729) % 100_003), step / 100_003));
      const beats = scratchBeats(scratch);
      const needle = Array.from({ length: 2001 }, (_, index) => needleAt(scratch, (index / 2000) * beats));
      const moves = needle.slice(1).map(({ position }, index) => position - (needle[index]?.position ?? 0));

      drawn.add(JSON.stringify(scratch));
      expect(beats).toBeGreaterThan(2.5);
      expect(beats).toBeLessThan(5);
      expect(needle[0]?.gain).toBe(0);
      expect(needle.at(-1)).toEqual({ position: 0, gain: 0 });
      expect(moves.some((move) => move > 0) && moves.some((move) => move < 0)).toBe(true);

      // A calm hand: at most three times the record's own speed.
      expect(Math.max(...moves.map(Math.abs)) / (beats / 2000)).toBeLessThan(3.1);

      // Never before the recording's start.
      for (const track of HOME_BGM_TRACKS)
        expect(track.dropSec + (Math.min(...needle.map(({ position }) => position)) * 60) / track.bpm).toBeGreaterThan(
          0,
        );
    }

    expect(drawn.size).toBeGreaterThan(30);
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
