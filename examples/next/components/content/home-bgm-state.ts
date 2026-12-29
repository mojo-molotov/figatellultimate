/**
 * Pure audio math, random draws, beat grid and preference helpers for the desktop home page background music
 * (`home-bgm-engine.ts`, `home-bgm.tsx`).
 *
 *     viewport + CTA centers ──> ctaProximity ──> cutoffForProximity & ctaWetForProximity
 *     measured drops ──> playbackRateOf, positionAt ──> two tracks on the same beat
 *     measured loudness of both ──> blendOf, transitionsFor ──> how early one rises, how the other leaves
 *     beats since a hand took the record ──> needleAt ──> brake, spinback, scratch, roll
 *
 * Key design decisions:
 *     - All curves, positions, draws and storage fallbacks live here as pure functions, so unit tests verify every
 *       boundary without a Web Audio context or browser timers.
 *     - The three tracks have almost the same tempo: each plays at `TEMPO`, less than 1 % away from its own, so that
 *       two of them stay on the same beat for as long as they are heard together.
 *     - A livelier track is announced early and rises little by little; a calmer one takes over quickly, and the lively
 *       one lingers over it. The same mix for all made a jump in one direction and a hole in the other.
 *     - A brake, a spinback, a scratch and a roll are the same thing: a needle whose position is given for each moment.
 *       One function moves it, so that the engine renders any of them, backwards too, which no `playbackRate` does.
 *     - A drop is where the drums and the bass come back after a break. A track comes in on one and leaves on another,
 *       never on its soft beginning.
 */

/** A bundled track, its measured tempo, and the two drops between which it loops, in seconds. */
export interface HomeBgmTrack {
  readonly src: string;
  readonly bpm: number;
  readonly dropSec: number;
  readonly loopEndSec: number;
  /** How loud its loop is to the ear, in LUFS, measured: how lively it feels beside the others. */
  readonly loudness: number;
}

const track = (
  name: string,
  bpm: number,
  firstBeatSec: number,
  [drop, loopEnd]: readonly [number, number],
  loudness: number,
): HomeBgmTrack => ({
  src: `/audio/bgm/${name}.ogg`,
  bpm,
  dropSec: firstBeatSec + (drop * 60) / bpm,
  loopEndSec: firstBeatSec + (loopEnd * 60) / bpm,
  loudness,
});

/** Available background music tracks bundled in `examples/next/public/audio/bgm/`. */
export const HOME_BGM_TRACKS: readonly [HomeBgmTrack, ...HomeBgmTrack[]] = [
  track('homepage-background-music-1', 171, 0.032, [36, 164], -13.7),
  track('homepage-background-music-2', 170.08, 0.358, [31, 95], -12.3),
  track('homepage-background-music-3', 169.86, 0.329, [67, 99], -13.3),
];

/** The tempo every track is played at, in beats a minute. */
export const TEMPO = 170.3;

/** One beat at that tempo, in seconds. The logo's animation counts on it (`globals.css`). */
export const BEAT_SEC = 60 / TEMPO;

/** Beats between two drops. */
export const PHRASE_BEATS = 32;

/** Beats a track keeps the bass before it gives it to the next one: a whole number of every track's loop. */
export const TURN_BEATS = 128;

/** Beats during which both tracks are heard, before the bass changes hands and after. */
export interface Blend {
  readonly leadBeats: number;
  readonly tailBeats: number;
}

/** From how many LUFS apart one track feels livelier than the other. */
const LIVELIER_BY = 0.5;

/**
 * How a track leaves, on the last beats before the drop: a phaser carries it past the drop, its record is braked or spun
 * back, the next one is scratched over it, or its last beat rolls faster and faster.
 */
export const TRANSITIONS = ['phaser', 'brake', 'spinback', 'scratch', 'roll'] as const;

/** One of the five transitions. */
export type Transition = (typeof TRANSITIONS)[number];

/** A transition where a hand is on the record. */
export type HandMove = Exclude<Transition, 'phaser'>;

/** How long the hand stays on the record, in beats, up to the drop. */
export const HAND_BEATS: Readonly<Record<HandMove, number>> = { brake: 3, spinback: 3, scratch: 4, roll: 4 };

/** Where the needle is, in beats from where the hand took the record, and how open the fader is. */
export interface Needle {
  readonly position: number;
  readonly gain: number;
}

/** The scratch, stroke by stroke: how long, and up to where, in beats. Two slow ones, two quick ones, a last slow one. */
const STROKES = [
  [0.5, 0.8],
  [0.5, 0],
  [0.5, 0.8],
  [0.5, 0],
  [0.25, 0.5],
  [0.25, 0],
  [0.25, 0.5],
  [0.25, 0],
  [0.5, 0.8],
  [0.5, 0],
] as const;

/** The roll's slices, in beats: a beat, two halves, four quarters, eight eighths. */
const SLICES = [1, 0.5, 0.5, 0.25, 0.25, 0.25, 0.25, ...Array.from({ length: 8 }, () => 0.125)];

/** How fast a record spun back starts, in times its normal speed. */
const SPIN_SPEED = 9;

/** Storage key persisting the visitor's sound preference across reloads. */
export const HOME_SOUND_STORAGE_KEY = 'figatellultimate-home-sound';

/** Crisp low-pass cutoff (Hz) when centered on a CTA. */
export const CRISPNESS_CUTOFF_HZ = 18_000;

/** Muffled low-pass cutoff (Hz) when far from any CTA. */
export const MUFFLED_CUTOFF_HZ = 1100;

/** Maximum scroll-reactive phaser wet mix away from CTAs. */
export const MAX_CTA_PHASER_WET = 0.55;

/** Minimal storage interface for reading and persisting the sound toggle preference. */
export interface SoundStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Clamps a numeric value into `[min, max]`.
 *
 * @param value - Input value.
 * @param min - Lower bound.
 * @param max - Upper bound.
 * @returns Clamped value.
 */
export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;

  return Math.min(max, Math.max(min, value));
}

/**
 * Draws one item at random among those not just used: the same track, or the same transition, never comes twice in a
 * row.
 *
 * @param items - All the items.
 * @param used - Those to leave out. When they are all, the draw is made among all of them.
 * @param random - Random generator returning a number in `[0, 1)`.
 * @returns The item drawn.
 *
 * @example
 * pickOther(['a', 'b', 'c'], ['a'], () => 0.9); // 'c'
 */
export function pickOther<T>(items: readonly [T, ...T[]], used: readonly T[], random: () => number): T {
  const others = items.filter((item) => !used.includes(item));
  const from = others.length > 0 ? others : items;

  return from[clamp(Math.floor(random() * from.length), 0, from.length - 1)] ?? items[0];
}

/**
 * Computes normalized distance from the viewport center to the nearest CTA center:
 * `0` means a CTA sits at the viewport center; `1` means every CTA is at least one viewport height away.
 *
 * @param viewportHeight - Layout viewport height in pixels.
 * @param ctaCentersY - Viewport-relative vertical centers (`rect.top + rect.height / 2`) of CTA anchors.
 * @returns Proximity in `[0, 1]`.
 *
 * @example
 * ctaProximity(800, [400]); // 0
 */
export function ctaProximity(viewportHeight: number, ctaCentersY: readonly number[]): number {
  if (viewportHeight <= 0 || ctaCentersY.length === 0) return 1;

  const center = viewportHeight / 2;
  const nearest = Math.min(...ctaCentersY.map((y) => Math.abs(y - center)));

  return clamp(nearest / viewportHeight, 0, 1);
}

/**
 * Maps CTA proximity (`0` near CTA, `1` far away) to a perceptually smooth logarithmic low-pass cutoff frequency.
 *
 * @param proximity - Normalized distance in `[0, 1]`.
 * @returns Low-pass cutoff frequency in Hz.
 *
 * @example
 * cutoffForProximity(0); // 18000
 */
export function cutoffForProximity(proximity: number): number {
  const t = clamp(proximity, 0, 1);
  const ratio = MUFFLED_CUTOFF_HZ / CRISPNESS_CUTOFF_HZ;

  return Math.round(CRISPNESS_CUTOFF_HZ * ratio ** t);
}

/**
 * Maps CTA proximity (`0` near CTA, `1` far away) to the scroll-reactive phaser wet mix.
 *
 * @param proximity - Normalized distance in `[0, 1]`.
 * @returns Wet mix in `[0, MAX_CTA_PHASER_WET]`.
 */
export function ctaWetForProximity(proximity: number): number {
  return Number((clamp(proximity, 0, 1) * MAX_CTA_PHASER_WET).toFixed(4));
}

/**
 * How fast to play a track so that it is at `TEMPO`.
 *
 * @param track - The track.
 * @returns Its playback rate, `1` for its own speed.
 */
export function playbackRateOf({ bpm }: HomeBgmTrack): number {
  return TEMPO / bpm;
}

/**
 * Where to start a track so that its drop falls a number of beats later: at the end of its loop, which its drop follows.
 * It is in full swing there, unlike what comes before its first drop.
 *
 * @param track - The track.
 * @param beatsBefore - Beats of `TEMPO` between the start and the drop.
 * @returns The position in the track, in seconds.
 *
 * @example
 * positionAt({ src: '/a.ogg', bpm: 120, dropSec: 10, loopEndSec: 20, loudness: -12 }, 4); // 18
 */
export function positionAt(track: HomeBgmTrack, beatsBefore: number): number {
  return track.loopEndSec - (beatsBefore * 60) / track.bpm;
}

/**
 * How long two tracks overlap, by how lively each one is.
 *
 * @param from - The track that leaves.
 * @param to - The one that arrives.
 * @returns Twice as long before the drop for a livelier track, twice as long after it for a calmer one.
 */
export function blendOf(from: HomeBgmTrack, to: HomeBgmTrack): Blend {
  const rise = to.loudness - from.loudness;

  return { leadBeats: rise > LIVELIER_BY ? 32 : 16, tailBeats: rise < -LIVELIER_BY ? 32 : 16 };
}

/**
 * Where a looping track is, some beats before or after one of its drops.
 *
 * @param track - The track.
 * @param beats - Beats of `TEMPO` since that drop.
 * @returns The position in the track, in seconds, inside its loop.
 *
 * @example
 * positionIn({ src: '/a.ogg', bpm: 120, dropSec: 10, loopEndSec: 20, loudness: -12 }, 22); // 11
 */
export function positionIn(track: HomeBgmTrack, beats: number): number {
  const loop = track.loopEndSec - track.dropSec;
  const since = (beats * 60) / track.bpm;

  return track.dropSec + (((since % loop) + loop) % loop);
}

/**
 * The transitions that suit two tracks: those that build up towards a livelier one, those that come down to a calmer one.
 *
 * @param from - The track that leaves.
 * @param to - The one that arrives.
 * @returns The transitions to draw from.
 */
export function transitionsFor(from: HomeBgmTrack, to: HomeBgmTrack): readonly [Transition, ...Transition[]] {
  const rise = to.loudness - from.loudness;

  if (rise > LIVELIER_BY) return ['roll', 'scratch', 'spinback'];

  return rise < -LIVELIER_BY ? ['phaser', 'brake', 'spinback'] : TRANSITIONS;
}

/**
 * What a hand does to a record: the needle's position, which goes back when the hand does.
 *
 * @param move - The transition.
 * @param beat - Beats since the hand took the record.
 * @returns The needle.
 *
 * @example
 * needleAt('brake', 3).position; // 1.5: three beats of a record slowing down to a stop
 */
export function needleAt(move: HandMove, beat: number): Needle {
  const beats = HAND_BEATS[move];
  const part = clamp(beat / beats, 0, 1);

  if (move === 'brake') return { position: beats * (part - part ** 2 / 2), gain: clamp((1 - part) * 8, 0, 1) };

  if (move === 'spinback')
    return { position: (-beats * SPIN_SPEED * (1 - (1 - part) ** 2.5)) / 2.5, gain: clamp((1 - part) * 2.5, 0, 1) };

  let start = 0;

  if (move === 'roll') {
    for (const slice of SLICES) {
      const inside = beat - start;

      // A slice's edges are closed for some milliseconds, or each would click.
      if (inside < slice)
        return { position: inside, gain: (0.7 + part * 0.3) * clamp(Math.min(inside, slice - inside) * 80, 0, 1) };

      start += slice;
    }
  } else {
    let from = 0;

    for (const [length, to] of STROKES) {
      const inside = (beat - start) / length;

      // A hand speeds up then slows down, and the sound dies where it turns back.
      if (inside < 1)
        return {
          position: from + ((to - from) * (1 - Math.cos(Math.PI * inside))) / 2,
          gain: clamp(Math.sin(Math.PI * inside) * 3, 0, 1),
        };

      start += length;
      from = to;
    }
  }

  return { position: 0, gain: 0 };
}

/**
 * The first moment the bass can change hands: on a drop, with time left to bring the next track in.
 *
 * @param plannedAt - The drop planned, on the audio clock.
 * @param now - The audio clock.
 * @param leadBeats - Beats the next track is heard before the drop.
 * @returns The planned drop, or the first one after it that leaves a whole lead.
 *
 * @example
 * nextDropAt(100, 20, 16); // 100
 */
export function nextDropAt(plannedAt: number, now: number, leadBeats: number): number {
  const phrase = PHRASE_BEATS * BEAT_SEC;
  const late = now + leadBeats * BEAT_SEC - plannedAt;

  return plannedAt + Math.max(0, Math.ceil(late / phrase)) * phrase;
}

/**
 * Reads a storage provider via a getter, returning `undefined` when the getter itself throws `SecurityError`.
 *
 * @param getStorage - Lazy getter returning a `SoundStorage` instance.
 * @returns The storage object, or `undefined` if access is blocked.
 */
export function safeSoundStorage(getStorage: () => SoundStorage | null | undefined): SoundStorage | undefined {
  try {
    return getStorage() ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * Reads the persisted sound toggle preference, falling back quietly to `false` (muted) if unset or unavailable.
 *
 * @param storage - Optional storage implementation (defaults to unavailable).
 * @returns `true` only when `'on'` was persisted; `false` otherwise.
 */
export function readSoundPreference(storage: SoundStorage | null | undefined): boolean {
  if (storage === null || storage === undefined) return false;

  try {
    return storage.getItem(HOME_SOUND_STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

/**
 * Persists the sound toggle preference (`'on'` / `'off'`), ignoring quota or privacy-mode storage failures.
 *
 * @param storage - Optional storage implementation.
 * @param enabled - Whether sound is enabled.
 */
export function writeSoundPreference(storage: SoundStorage | null | undefined, enabled: boolean): void {
  if (storage === null || storage === undefined) return;

  try {
    storage.setItem(HOME_SOUND_STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Degrade silently when storage is blocked or full.
  }
}
