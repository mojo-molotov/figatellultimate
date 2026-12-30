/**
 * Audio math, random draws, beat grid and storage fallback of the desktop home page's music
 * (`examples/next/components/content/home-bgm-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  BEAT_SEC,
  blendOf,
  blendOptionsFor,
  COMBO_BEATS,
  CRISPNESS_CUTOFF_HZ,
  ctaProximity,
  ctaWetForProximity,
  cutoffForProximity,
  DJ_RECIPES,
  energyMoveOf,
  HAND_BEATS,
  handBeatsOf,
  HOME_BGM_TRACKS,
  HOME_SOUND_STORAGE_KEY,
  loopBeatsOf,
  MAX_CTA_PHASER_WET,
  MAX_LEAD_BEATS,
  MAX_TURN_BEATS,
  MIN_TURN_BEATS,
  miniRollAt,
  MUFFLED_CUTOFF_HZ,
  needleAt,
  nextDropAt,
  OVERLAP_LAYERS,
  PHRASE_BEATS,
  pickOther,
  planMix,
  playbackRateOf,
  positionAt,
  positionIn,
  readSoundPreference,
  readStoredSoundPreference,
  safeSoundStorage,
  shouldAutoStartSound,
  TRANSITION_VARIANTS,
  TRANSITIONS,
  transitionsFor,
  TURN_BEATS,
  writeSoundPreference,
  type HandMove,
  type MixHistoryEntry,
  type SoundStorage,
} from '../../examples/next/components/content/home-bgm-state.ts';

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

  it('never draws the same track or transition twice in a row, and reaches each of the others', () => {
    for (const items of [HOME_BGM_TRACKS.map(({ src }) => src), [...TRANSITIONS]]) {
      const [first, ...others] = items;

      if (first === undefined) throw new Error('Nothing to draw from.');

      for (const used of items) {
        const drawn = [0, 0.2, 0.4, 0.49, 0.5, 0.6, 0.8, 0.99, 1].map((value) =>
          pickOther([first, ...others], [used], () => value),
        );

        expect(new Set(drawn)).toEqual(new Set(items.filter((item) => item !== used)));
      }
    }

    expect(pickOther(['a'], ['a'], () => 0)).toBe('a');
  });

  it('plays every track at the same tempo, too close to its own to be heard as another speed', () => {
    for (const track of HOME_BGM_TRACKS) {
      expect(Math.abs(playbackRateOf(track) - 1), track.src).toBeLessThan(0.01);
      expect((track.bpm / 60) * playbackRateOf(track) * BEAT_SEC, track.src).toBeCloseTo(1, 9);
    }
  });

  it('loops each track on whole phrases, a whole number of times before it leaves', () => {
    for (const { src, bpm, dropSec, loopEndSec } of HOME_BGM_TRACKS) {
      const beats = ((loopEndSec - dropSec) * bpm) / 60;

      const phrases = beats / PHRASE_BEATS;

      expect(phrases, src).toBeCloseTo(Math.round(phrases), 6);
      expect(TURN_BEATS / PHRASE_BEATS / Math.round(phrases), src).toSatisfy(Number.isInteger);
    }
  });

  it('brings a track in from inside its loop, its drop on the beat', () => {
    for (const track of HOME_BGM_TRACKS)
      for (const lead of [16, 32]) {
        const position = positionAt(track, lead);

        expect(position, track.src).toBeGreaterThanOrEqual(track.dropSec - 1e-6);
        expect(position + lead * BEAT_SEC * playbackRateOf(track), track.src).toBeCloseTo(track.loopEndSec, 9);
      }
  });

  it('announces a livelier track earlier, and lets it linger over a calmer one', () => {
    const [calm, lively] = [...HOME_BGM_TRACKS]
      .sort((a, b) => a.loudness - b.loudness)
      .flatMap((track, index, all) => (index === 0 || index === all.length - 1 ? [track] : []));

    if (calm === undefined || lively === undefined) throw new Error('No tracks to compare.');

    expect(blendOf(calm, lively)).toEqual({ leadBeats: 32, tailBeats: 16 });
    expect(blendOf(lively, calm)).toEqual({ leadBeats: 16, tailBeats: 32 });
    expect(blendOf(calm, calm)).toEqual({ leadBeats: 16, tailBeats: 16 });
  });

  it('builds up towards a livelier track, comes down to a calmer one, and always leaves a choice', () => {
    for (const from of HOME_BGM_TRACKS)
      for (const to of HOME_BGM_TRACKS) expect(transitionsFor(from, to).length).toBeGreaterThanOrEqual(3);

    const [calm, lively] = [...HOME_BGM_TRACKS].sort((a, b) => a.loudness - b.loudness);
    const last = [...HOME_BGM_TRACKS].sort((a, b) => b.loudness - a.loudness)[0];

    if (calm === undefined || lively === undefined || last === undefined) throw new Error('No tracks to compare.');

    expect(transitionsFor(calm, last)).toContain('roll');
    expect(transitionsFor(calm, last)).not.toContain('brake');
    expect(transitionsFor(last, calm)).toContain('brake');
    expect(transitionsFor(last, calm)).not.toContain('roll');
  });

  it('finds a looping track’s place before and after its drop', () => {
    for (const track of HOME_BGM_TRACKS) {
      expect(positionIn(track, 0), track.src).toBeCloseTo(track.dropSec, 6);
      expect(positionIn(track, TURN_BEATS + 1) - track.dropSec, track.src).toBeCloseTo(60 / track.bpm, 6);
      expect(positionIn(track, -4), track.src).toBeCloseTo(positionAt(track, 4), 6);
    }
  });

  it('moves the record as a hand does, silent when the drop falls', () => {
    const moves: HandMove[] = ['brake', 'spinback', 'scratch', 'roll'];

    for (const move of moves) {
      const step = 1 / 1000;
      const steps = Math.round(HAND_BEATS[move] / step);
      const needles = Array.from({ length: steps }, (_, index) => needleAt(move, index * step));
      const speeds = needles.slice(1).map(({ position }, index) => (position - (needles[index]?.position ?? 0)) / step);

      expect(
        needles.every(({ gain }) => gain >= 0 && gain <= 1),
        move,
      ).toBe(true);
      expect(needles.at(-1)?.gain, move).toBeLessThan(0.1);

      if (move === 'brake') {
        expect(speeds[0]).toBeCloseTo(1, 1);
        expect(speeds.at(-1)).toBeCloseTo(0, 1);
      }

      // Backwards all the way, slower and slower, without leaving the start of any track.
      if (move === 'spinback') {
        expect(speeds.every((speed) => speed <= 0)).toBe(true);
        expect(Math.min(...needles.map(({ position }) => position))).toBeGreaterThan(-31);
      }

      if (move === 'scratch')
        expect(speeds.filter((speed, index) => speed * (speeds[index + 1] ?? speed) < 0)).toHaveLength(9);

      // Each slice starts from the same place.
      if (move === 'roll') expect(speeds.filter((speed) => speed < 0)).toHaveLength(14);
    }
  });

  it('mixes on the planned drop, or on a later one when the next track was not ready', () => {
    const lead = 16 * BEAT_SEC;
    const phrase = PHRASE_BEATS * BEAT_SEC;

    expect(nextDropAt(100, 20, 16)).toBe(100);
    expect(nextDropAt(100, 100 - lead + 0.1, 16)).toBeCloseTo(100 + phrase, 9);
    expect(nextDropAt(100, 100 - lead - 0.1, 32)).toBeCloseTo(100 + phrase, 9);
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

  it('defines phrase-aligned exits and beat-1 section entries inside each track loop', () => {
    for (const track of HOME_BGM_TRACKS) {
      const loopBeats = loopBeatsOf(track);

      expect(track.exits.length, track.src).toBeGreaterThanOrEqual(2);
      expect(track.entries.length, track.src).toBeGreaterThanOrEqual(2);
      expect(
        track.exits.some(({ kind }) => kind === 'groove'),
        track.src,
      ).toBe(true);

      for (const cue of [...track.exits, ...track.entries]) {
        expect(cue.beat, track.src).toBeGreaterThanOrEqual(0);
        expect(cue.beat, track.src).toBeLessThan(loopBeats);
        expect(cue.beat % 16, track.src).toBe(0);

        const pos = positionAt(track, 16, cue.beat);

        expect(pos, track.src).toBeGreaterThanOrEqual(track.dropSec - 1e-6);
        expect(pos, track.src).toBeLessThan(track.loopEndSec);
      }
    }

    // Rule of One: combos and phasers never stack conflicting overlap layers, and vocal-clash leads never exceed clean leads.
    for (const recipe of DJ_RECIPES) {
      expect(recipe.vocalLead, recipe.id).toBeLessThanOrEqual(recipe.cleanLead);
      expect(recipe.cleanLead, recipe.id).toBeLessThanOrEqual(MAX_LEAD_BEATS);
    }

    expect(DJ_RECIPES.some((recipe) => recipe.id === 'eq-fader-blend' && recipe.variant === 'fader')).toBe(true);
    expect(TRANSITION_VARIANTS.phaser).toContain('fader');
    expect(MAX_LEAD_BEATS).toBe(40);
    expect(
      DJ_RECIPES.filter((recipe) => recipe.transition === 'combo' || recipe.transition === 'phaser').every(
        (recipe) => recipe.layer === 'none',
      ),
    ).toBe(true);
  });

  it('shapes overlap length ranges by loudness contrast, all on 8-beat phrase multiples', () => {
    const sorted = [...HOME_BGM_TRACKS].sort((a, b) => a.loudness - b.loudness);
    const calm = sorted[0];
    const mid = sorted[1];
    const lively = sorted[2];

    if (calm === undefined || mid === undefined || lively === undefined) throw new Error('Expected three tracks.');

    const up = blendOptionsFor(calm, lively);
    const down = blendOptionsFor(lively, calm);
    const even = blendOptionsFor(calm, mid);

    expect(Math.min(...up.leads)).toBeGreaterThanOrEqual(24);
    expect(Math.max(...up.leads)).toBeLessThanOrEqual(MAX_LEAD_BEATS);
    expect(Math.max(...up.tails)).toBeLessThanOrEqual(16);

    expect(Math.min(...down.tails)).toBeGreaterThanOrEqual(24);
    expect(Math.max(...down.leads)).toBeLessThanOrEqual(24);

    expect(Math.min(...even.leads)).toBe(8);
    expect(Math.max(...even.leads)).toBe(24);

    for (const options of [up, down, even]) {
      for (const beats of [...options.leads, ...options.tails]) {
        expect(beats % 8).toBe(0);
      }
    }
  });

  it('shapes every hand gesture variant cleanly, staying in bounds and silent at the drop', () => {
    const moves: HandMove[] = ['brake', 'spinback', 'scratch', 'roll'];

    for (const move of moves) {
      for (const variant of TRANSITION_VARIANTS[move]) {
        const duration = handBeatsOf(move, variant);
        const step = 1 / 1000;
        const steps = Math.round(duration / step);
        const needles = Array.from({ length: steps }, (_, index) => needleAt(move, index * step, variant));

        expect(
          needles.every(({ gain }) => gain >= 0 && gain <= 1),
          `${move}:${variant}`,
        ).toBe(true);
        expect(needles.at(-1)?.gain, `${move}:${variant}`).toBeLessThan(0.1);
        expect(Math.min(...needles.map(({ position }) => position)), `${move}:${variant}`).toBeGreaterThan(-31);
      }
    }

    expect(handBeatsOf('brake', 'short')).toBeLessThan(handBeatsOf('brake', 'classic'));
    expect(handBeatsOf('brake', 'stutter')).toBe(3);
    expect(handBeatsOf('spinback', 'whip')).toBeLessThan(handBeatsOf('spinback', 'classic'));
    expect(handBeatsOf('scratch', 'quick')).toBe(2);
    expect(handBeatsOf('roll', 'triplet')).toBe(3);
    expect(COMBO_BEATS).toBe(4);

    // The gap roll leaves a full half-beat of silence right before the drop.
    expect(needleAt('roll', 3.6, 'gap').gain).toBe(0);
    expect(needleAt('roll', 3.9, 'gap').gain).toBe(0);
    // The double spinback catches briefly forward between two backward zips.
    expect(needleAt('spinback', 1.3, 'double').position).toBeGreaterThan(needleAt('spinback', 1.05, 'double').position);
    expect(needleAt('spinback', 3.3, 'double').position).toBeLessThan(needleAt('spinback', 1.6, 'double').position);
    // The stutter brake catches twice before slowing down.
    expect(needleAt('brake', 0.55, 'stutter').position).toBeLessThan(needleAt('brake', 0.45, 'stutter').position);
    // The compact combo roll stays bounded and fades cleanly at 2 beats.
    expect(miniRollAt(0.25).gain).toBeGreaterThan(0.5);
    expect(miniRollAt(1.999).gain).toBeLessThan(0.1);
  });

  it('plans varied mixes that land on exact exit cues, keep 8-beat sync, and avoid immediate repeats', () => {
    let seed = 42;

    const random = () => {
      seed = (seed * 1_664_525 + 1_013_904_223) % 4_294_967_296;

      return seed / 4_294_967_296;
    };

    let current = HOME_BGM_TRACKS[0];
    let currentEntry = 0;
    const history: MixHistoryEntry[] = [];
    const transitions = new Set<string>();
    const variants = new Set<string>();
    const layers = new Set<string>();
    const leads = new Set<number>();
    const turns = new Set<number>();
    const exitsByTrack = new Map<string, Set<number>>();
    const entriesByTrack = new Map<string, Set<number>>();

    for (let step = 0; step < 36; step += 1) {
      const nextTrack = pickOther(HOME_BGM_TRACKS, [current], random);
      const mix = planMix(current, currentEntry, nextTrack, history.slice(-4), random);
      const loopBeats = loopBeatsOf(current);

      expect((currentEntry + mix.turnBeats) % loopBeats).toBe(mix.exitBeat % loopBeats);
      expect(mix.turnBeats).toBeGreaterThanOrEqual(MIN_TURN_BEATS);
      expect(mix.turnBeats).toBeLessThanOrEqual(MAX_TURN_BEATS);
      expect(mix.turnBeats).toBeGreaterThanOrEqual(mix.leadBeats + 16);
      expect(mix.exitBeat % 16).toBe(0);
      expect(mix.entryBeat % 16).toBe(0);
      expect(mix.turnBeats % 16).toBe(0);
      expect(mix.leadBeats % 8).toBe(0);
      expect(mix.tailBeats % 8).toBe(0);

      const exitCue = current.exits.find((cue) => cue.beat === mix.exitBeat);
      const entryCue = nextTrack.entries.find((cue) => cue.beat === mix.entryBeat);

      expect(exitCue).toBeDefined();
      expect(entryCue).toBeDefined();
      expect(mix.vocalClash).toBe(Boolean(exitCue?.vocal && entryCue?.vocal));
      expect(DJ_RECIPES.find((recipe) => recipe.id === mix.recipeId)?.energy).toContain(
        energyMoveOf(current, nextTrack),
      );

      transitions.add(mix.transition);
      variants.add(`${mix.transition}:${mix.variant}`);
      layers.add(mix.layer);
      leads.add(mix.leadBeats);
      turns.add(mix.turnBeats);

      const fromExits = exitsByTrack.get(current.src) ?? new Set<number>();

      fromExits.add(mix.exitBeat);
      exitsByTrack.set(current.src, fromExits);

      const toEntries = entriesByTrack.get(nextTrack.src) ?? new Set<number>();

      toEntries.add(mix.entryBeat);
      entriesByTrack.set(nextTrack.src, toEntries);

      history.push({
        fromSrc: current.src,
        toSrc: nextTrack.src,
        recipeId: mix.recipeId,
        intensity: mix.intensity,
        transition: mix.transition,
        variant: mix.variant,
        layer: mix.layer,
        exitBeat: mix.exitBeat,
        entryBeat: mix.entryBeat,
        leadBeats: mix.leadBeats,
        turnBeats: mix.turnBeats,
      });

      current = nextTrack;
      currentEntry = mix.entryBeat;
    }

    const consecutiveRepeats = history
      .slice(1)
      .filter((entry, index) => entry.transition === history[index]?.transition);

    const backToBackShowcases = history
      .slice(1)
      .filter((entry, index) => entry.intensity === 'showcase' && history[index]?.intensity === 'showcase');

    expect(consecutiveRepeats).toHaveLength(0);
    expect(backToBackShowcases).toHaveLength(0);
    expect(transitions).toEqual(new Set(TRANSITIONS));
    expect(variants.size).toBeGreaterThanOrEqual(8);
    expect(layers).toEqual(new Set(OVERLAP_LAYERS));
    expect(leads.size).toBeGreaterThanOrEqual(3);
    expect(turns.size).toBeGreaterThanOrEqual(3);

    for (const track of HOME_BGM_TRACKS) {
      expect(exitsByTrack.get(track.src)?.size ?? 0, track.src).toBeGreaterThanOrEqual(2);
      expect(entriesByTrack.get(track.src)?.size ?? 0, track.src).toBeGreaterThanOrEqual(2);
    }
  });
});
