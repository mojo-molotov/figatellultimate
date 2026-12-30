/**
 * Pure audio math, random draws, beat grid, structured DJ transition recipes and preference helpers for the desktop
 * home page background music (`home-bgm-engine.ts`, `home-bgm.tsx`).
 *
 *     viewport + CTA centers ──> ctaProximity ──> cutoffForProximity & ctaWetForProximity
 *     measured cues & vocals ──> playbackRateOf, positionAt, positionIn ──> phrase-matched decks on one beat
 *     energy + vocal map     ──> DJ_RECIPES, planMix                    ──> Setup -> Tension -> Release transitions
 *     beats on the platter   ──> needleAt, miniRollAt                   ──> brake, spinback, scratch, roll, combo
 *
 * Key design decisions:
 *     - All curves, positions, recipes, draws and storage fallbacks live here as pure functions, so unit tests verify
 *       every boundary without a Web Audio context or browser timers.
 *     - Every track plays at `TEMPO` (170.3 BPM, < 1% from its own tempo) and every cue sits on a real musical phrase
 *       boundary (multiple of 16 beats, aligned with the logo's 8-beat dance cycle).
 *     - Transitions follow real 170 BPM DJ craft rather than random effect stacking:
 *         1. Phrase matching: incoming tracks always land on beat 1 of a real section (Drop A/B, verse, chorus).
 *         2. Vocal clash protection: cues carry a `vocal` flag; vocal-over-vocal blends scoop the incoming midrange
 *            until the swap, while instrumental sections allow long drop-swaps and lingering phaser tails.
 *         3. Rule of One & restraint: each `DjRecipe` defines one coherent Setup -> Tension -> Release arc and a tier
 *            (`utility`, `character`, `showcase`), never stacking conflicting FX or repeating heavy showcases back to
 *            back.
 */

/** Whether a cue follows a quiet break or sits inside full-energy drums. */
export type CueKind = 'break' | 'groove';

/** A real musical phrase boundary inside a track's loop, counted in beats from `dropSec`. */
export interface TrackCue {
  readonly beat: number;
  readonly kind: CueKind;
  /** Whether the musical section immediately tied to this cue carries lead vocals (vs instrumental/chops). */
  readonly vocal: boolean;
}

/** A bundled track, its measured tempo, its loop bounds in seconds, and its measured phrase cues. */
export interface HomeBgmTrack {
  readonly src: string;
  readonly bpm: number;
  readonly dropSec: number;
  readonly loopEndSec: number;
  /** How loud its loop is to the ear, in LUFS, measured: how lively it feels beside the others. */
  readonly loudness: number;
  /** Phrase boundaries inside the loop (from `dropSec`) where this track can exit cleanly. */
  readonly exits: readonly [TrackCue, ...TrackCue[]];
  /** Beat-1 section starts inside the loop (from `dropSec`) where this track can land cleanly. */
  readonly entries: readonly [TrackCue, ...TrackCue[]];
}

const cue = (beat: number, kind: CueKind, vocal: boolean): TrackCue => ({ beat, kind, vocal });

const track = (
  name: string,
  bpm: number,
  firstBeatSec: number,
  [drop, loopEnd]: readonly [number, number],
  loudness: number,
  exits: readonly [TrackCue, ...TrackCue[]],
  entries: readonly [TrackCue, ...TrackCue[]],
): HomeBgmTrack => ({
  src: `/audio/bgm/${name}.ogg`,
  bpm,
  dropSec: firstBeatSec + (drop * 60) / bpm,
  loopEndSec: firstBeatSec + (loopEnd * 60) / bpm,
  loudness,
  exits,
  entries,
});

/** Available background music tracks bundled in `examples/next/public/audio/bgm/`. */
export const HOME_BGM_TRACKS: readonly [HomeBgmTrack, ...HomeBgmTrack[]] = [
  // Track 1 (128 beats): 0..64 are instrumental/vocal-chop drops; 64..128 are "Na na na Napoléon" vocal verse & build.
  track(
    'homepage-background-music-1',
    171,
    0.032,
    [36, 164],
    -13.7,
    [
      cue(0, 'break', true),
      cue(32, 'break', false),
      cue(48, 'groove', false),
      cue(64, 'break', false),
      cue(96, 'groove', true),
      cue(112, 'groove', true),
    ],
    [cue(0, 'break', false), cue(32, 'break', false), cue(64, 'break', true), cue(96, 'groove', true)],
  ),
  // Track 2 (64 beats, liveliest): two full-energy 32-beat vocal choruses.
  track(
    'homepage-background-music-2',
    170.08,
    0.358,
    [31, 95],
    -12.3,
    [cue(0, 'break', true), cue(16, 'groove', true), cue(32, 'break', true), cue(48, 'groove', true)],
    [cue(0, 'break', true), cue(32, 'break', true)],
  ),
  // Track 3 (32 beats): energetic vocal chorus + mid-chorus groove leading into the deep vocal break.
  track(
    'homepage-background-music-3',
    169.86,
    0.329,
    [67, 99],
    -13.3,
    [cue(0, 'break', true), cue(16, 'groove', true)],
    [cue(0, 'break', true), cue(16, 'groove', true)],
  ),
];

/** The tempo every track is played at, in beats a minute. */
export const TEMPO = 170.3;

/** One beat at that tempo, in seconds. The logo's animation counts on it (`globals.css`). */
export const BEAT_SEC = 60 / TEMPO;

/** Beats in a full 8-bar phrase between two drops. */
export const PHRASE_BEATS = 32;

/** Beats of a full turn: a whole number of every track's loop. */
export const TURN_BEATS = 128;

/** Shortest and longest times a track keeps the bass before handing off, in beats (~23 s to ~39 s). */
export const MIN_TURN_BEATS = 64;
export const MAX_TURN_BEATS = 112;

/** Longest overlap before the drop, in beats (~14.1 s, allowing up to ~15 s transition phases). */
export const MAX_LEAD_BEATS = 40;

/** Beats during which both tracks are heard, before the bass changes hands and after. */
export interface Blend {
  readonly leadBeats: number;
  readonly tailBeats: number;
}

/** Candidate overlap lengths before and after the drop for a pair of tracks. */
export interface BlendOptions {
  readonly leads: readonly [number, ...number[]];
  readonly tails: readonly [number, ...number[]];
}

/** From how many LUFS apart one track feels livelier than the other. */
const LIVELIER_BY = 0.5;

/** Energy direction between leaving and arriving tracks. */
export type EnergyMove = 'lift' | 'drop' | 'sustain';

/** How intense a DJ transition is: utility blends anchor the set; showcases are spaced out for impact. */
export type TransitionIntensity = 'utility' | 'character' | 'showcase';

/**
 * How a track leaves, on the last beats before the drop: a phaser carries it past the drop, its record is braked or spun
 * back, the next one is scratched over it, its last beat rolls faster and faster, or two gestures chain in a combo.
 */
export const TRANSITIONS = ['phaser', 'brake', 'spinback', 'scratch', 'roll', 'combo'] as const;

/** One of the six transitions. */
export type Transition = (typeof TRANSITIONS)[number];

/** A single-stage transition where a hand is on the record. */
export type HandMove = Exclude<Transition, 'phaser' | 'combo'>;

/** Distinct rhythmic or timbral flavors for each transition family. */
export const TRANSITION_VARIANTS = {
  phaser: ['sweep', 'jet', 'pulse', 'fader'],
  brake: ['classic', 'short', 'stutter'],
  spinback: ['classic', 'whip', 'double'],
  scratch: ['baby', 'chop', 'quick'],
  roll: ['climb', 'gap', 'triplet'],
  combo: ['spin-scratch', 'roll-brake', 'brake-scratch'],
} as const;

export type PhaserVariant = (typeof TRANSITION_VARIANTS.phaser)[number];
export type BrakeVariant = (typeof TRANSITION_VARIANTS.brake)[number];
export type SpinbackVariant = (typeof TRANSITION_VARIANTS.spinback)[number];
export type ScratchVariant = (typeof TRANSITION_VARIANTS.scratch)[number];
export type RollVariant = (typeof TRANSITION_VARIANTS.roll)[number];
export type ComboVariant = (typeof TRANSITION_VARIANTS.combo)[number];
export type HandVariant = BrakeVariant | SpinbackVariant | ScratchVariant | RollVariant;
export type TransitionVariant = PhaserVariant | HandVariant | ComboVariant;

/** Active treatment layered during the overlap before the hand gesture or drop. */
export const OVERLAP_LAYERS = ['none', 'phaser', 'wash', 'juggle', 'riser'] as const;
export type OverlapLayer = (typeof OVERLAP_LAYERS)[number];

/** A curated, musically coherent DJ transition recipe (Setup -> Tension -> Release). */
export interface DjRecipe {
  readonly id: string;
  readonly energy: readonly [EnergyMove, ...EnergyMove[]];
  readonly intensity: TransitionIntensity;
  readonly transition: Transition;
  readonly variant: TransitionVariant;
  readonly layer: OverlapLayer;
  readonly preferGrooveExit: boolean;
  /** Preferred lead beats when there is no vocal clash vs when both sections carry vocals. */
  readonly cleanLead: number;
  readonly vocalLead: number;
  readonly tailBeats: number;
}

/**
 * Curated 170 BPM DJ repertoire: each entry runs an 8 to 15 second equal-power fader blend (Setup -> Tension ->
 * Release) where any gesture sits at the leaving or arriving deck's real fader level rather than pasted on top.
 */
export const DJ_RECIPES: readonly [DjRecipe, ...DjRecipe[]] = [
  // Pure seamless DJ EQ + deep volume crossfades (~14.1 s total: long fade-in before drop + smooth fade-out after).
  {
    id: 'eq-fader-blend',
    energy: ['lift', 'drop', 'sustain'],
    intensity: 'utility',
    transition: 'phaser',
    variant: 'fader',
    layer: 'none',
    preferGrooveExit: true,
    cleanLead: 24,
    vocalLead: 16,
    tailBeats: 16,
  },
  {
    id: 'slow-fader-cross',
    energy: ['lift', 'drop', 'sustain'],
    intensity: 'utility',
    transition: 'phaser',
    variant: 'fader',
    layer: 'none',
    preferGrooveExit: false,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 8,
  },
  // Lift (calm -> lively): long early 11–14 s fader rises into drop swaps, scratches, beat-juggle and reload showcase.
  {
    id: 'drop-swap-gap',
    energy: ['lift', 'sustain'],
    intensity: 'utility',
    transition: 'roll',
    variant: 'gap',
    layer: 'riser',
    preferGrooveExit: true,
    cleanLead: 40,
    vocalLead: 32,
    tailBeats: 8,
  },
  {
    id: 'drop-swap-triplet',
    energy: ['lift', 'sustain'],
    intensity: 'character',
    transition: 'roll',
    variant: 'triplet',
    layer: 'phaser',
    preferGrooveExit: true,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 8,
  },
  {
    id: 'scratch-chop-in',
    energy: ['lift', 'sustain'],
    intensity: 'character',
    transition: 'scratch',
    variant: 'chop',
    layer: 'none',
    preferGrooveExit: false,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 8,
  },
  {
    id: 'juggle-whip',
    energy: ['lift', 'sustain'],
    intensity: 'character',
    transition: 'spinback',
    variant: 'whip',
    layer: 'juggle',
    preferGrooveExit: true,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 8,
  },
  {
    id: 'reload-spin-scratch',
    energy: ['lift'],
    intensity: 'showcase',
    transition: 'combo',
    variant: 'spin-scratch',
    layer: 'none',
    preferGrooveExit: true,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 8,
  },
  // Drop (lively -> calm): 14 s fader/phaser glides over instrumentals, dub echo-outs, blended brakes and cool-down combo.
  {
    id: 'phaser-jet-glide',
    energy: ['drop', 'sustain'],
    intensity: 'utility',
    transition: 'phaser',
    variant: 'jet',
    layer: 'none',
    preferGrooveExit: false,
    cleanLead: 16,
    vocalLead: 16,
    tailBeats: 24,
  },
  {
    id: 'echo-out-pulse',
    energy: ['drop', 'sustain'],
    intensity: 'utility',
    transition: 'phaser',
    variant: 'pulse',
    layer: 'none',
    preferGrooveExit: false,
    cleanLead: 16,
    vocalLead: 16,
    tailBeats: 24,
  },
  {
    id: 'vinyl-stutter-brake',
    energy: ['drop'],
    intensity: 'character',
    transition: 'brake',
    variant: 'stutter',
    layer: 'wash',
    preferGrooveExit: true,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 16,
  },
  {
    id: 'quick-chirp-cut',
    energy: ['drop', 'sustain'],
    intensity: 'utility',
    transition: 'scratch',
    variant: 'quick',
    layer: 'none',
    preferGrooveExit: false,
    cleanLead: 24,
    vocalLead: 16,
    tailBeats: 16,
  },
  {
    id: 'brake-scratch-handoff',
    energy: ['drop'],
    intensity: 'showcase',
    transition: 'combo',
    variant: 'brake-scratch',
    layer: 'none',
    preferGrooveExit: true,
    cleanLead: 24,
    vocalLead: 16,
    tailBeats: 16,
  },
  // Sustain (1 <-> 3): blended filter/echo cuts and roll-brake resets.
  {
    id: 'filter-echo-brake',
    energy: ['sustain', 'drop'],
    intensity: 'utility',
    transition: 'brake',
    variant: 'short',
    layer: 'wash',
    preferGrooveExit: true,
    cleanLead: 24,
    vocalLead: 16,
    tailBeats: 16,
  },
  {
    id: 'roll-brake-reset',
    energy: ['sustain'],
    intensity: 'showcase',
    transition: 'combo',
    variant: 'roll-brake',
    layer: 'none',
    preferGrooveExit: true,
    cleanLead: 32,
    vocalLead: 24,
    tailBeats: 16,
  },
];

/** Complete plan for one transition between two tracks. */
export interface MixPlan {
  /** Name of the DJ recipe that generated this plan. */
  readonly recipeId: string;
  readonly intensity: TransitionIntensity;
  readonly transition: Transition;
  readonly variant: TransitionVariant;
  readonly layer: OverlapLayer;
  /** Beat inside the leaving track's loop where the bass changes hands. */
  readonly exitBeat: number;
  /** Beat inside the arriving track's loop where it lands on the drop. */
  readonly entryBeat: number;
  /** Beats the leaving track plays from its own entry until `exitBeat`. */
  readonly turnBeats: number;
  /** Beats the arriving track is heard before the bass changes hands. */
  readonly leadBeats: number;
  /** Beats the leaving track lingers after the bass changes hands (used by `phaser`). */
  readonly tailBeats: number;
  /** True when both leaving and arriving sections carry lead vocals, triggering midrange EQ sculpting during overlap. */
  readonly vocalClash: boolean;
}

/** Summary of a completed or scheduled mix, used to avoid repeating recent choices and pace showcases. */
export interface MixHistoryEntry {
  readonly fromSrc: string;
  readonly toSrc: string;
  readonly recipeId: string;
  readonly intensity: TransitionIntensity;
  readonly transition: Transition;
  readonly variant: TransitionVariant;
  readonly layer: OverlapLayer;
  readonly exitBeat: number;
  readonly entryBeat: number;
  readonly leadBeats: number;
  readonly turnBeats: number;
}

/** Default duration the hand stays on the record, in beats, up to the drop. */
export const HAND_BEATS: Readonly<Record<HandMove, number>> = { brake: 3, spinback: 3, scratch: 4, roll: 4 };

const HAND_VARIANT_BEATS: Readonly<Record<HandMove, Readonly<Record<string, number>>>> = {
  brake: { classic: 3, short: 1.5, stutter: 3 },
  spinback: { classic: 3, whip: 1.5, double: 3.5 },
  scratch: { baby: 4, chop: 4, quick: 2 },
  roll: { climb: 4, gap: 4, triplet: 3 },
};

/** Total duration of any two-stage DJ combo, in beats. */
export const COMBO_BEATS = 4;

/** Where the needle is, in beats from where the hand took the record, and how open the fader is. */
export interface Needle {
  readonly position: number;
  readonly gain: number;
}

type Stroke = readonly [length: number, to: number];

/** Baby scratch: two slow strokes, two quick doubles, a final slow release. */
const BABY_STROKES: readonly Stroke[] = [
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
];

/** Transform / fader-chopped scratch: wide drags sliced by a crisp 16th-note crossfader gate. */
const CHOP_STROKES: readonly Stroke[] = [
  [0.5, 0.9],
  [0.5, 0.05],
  [0.5, 0.95],
  [0.5, 0],
  [0.25, 0.65],
  [0.25, 0],
  [0.25, 0.65],
  [0.25, 0],
  [0.5, 1.0],
  [0.5, 0],
];

/** Hyper-snappy 2-beat double-time chirp scratch right into the drop. */
const QUICK_STROKES: readonly Stroke[] = [
  [0.25, 0.65],
  [0.25, 0],
  [0.25, 0.65],
  [0.25, 0],
  [0.1875, 0.5],
  [0.1875, 0],
  [0.125, 0.45],
  [0.125, 0],
  [0.1875, 0.75],
  [0.1875, 0],
];

/** Accelerating 4-beat climb roll: a beat, two halves, four quarters, eight eighths. */
const CLIMB_SLICES: readonly number[] = [
  1,
  0.5,
  0.5,
  0.25,
  0.25,
  0.25,
  0.25,
  ...Array.from({ length: 8 }, () => 0.125),
];

/** 3.5-beat buzz-roll accelerating down to 32nd-note slices, leaving a 0.5-beat silent drop gap. */
const GAP_SLICES: readonly number[] = [
  0.5,
  0.5,
  0.5,
  0.25,
  0.25,
  0.25,
  0.25,
  0.125,
  0.125,
  0.125,
  0.125,
  ...Array.from({ length: 8 }, () => 0.0625),
];

/** 3-beat syncopated stutter-roll accelerating into a 32nd-note buzz right into the drop. */
const TRIPLET_SLICES: readonly number[] = [
  0.5,
  0.375,
  0.375,
  0.25,
  0.25,
  0.125,
  0.125,
  0.125,
  0.125,
  ...Array.from({ length: 12 }, () => 0.0625),
];

/** Compact 2-beat buzz-roll used as the first half of `roll-brake` combos. */
const MINI_ROLL_SLICES: readonly number[] = [
  0.5,
  0.25,
  0.25,
  0.125,
  0.125,
  0.125,
  0.125,
  ...Array.from({ length: 8 }, () => 0.0625),
];

/** How fast a classic spinback starts, in times its normal speed. */
const SPIN_SPEED = 9;
const WHIP_SPIN_SPEED = 14;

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

/** Draws from `items`, excluding as many items from `avoid` (ordered newest-first) as possible without emptying the pool. */
function pickFresh<T>(items: readonly [T, ...T[]], avoid: readonly T[], random: () => number): T {
  for (let count = avoid.length; count > 0; count -= 1) {
    const blocked = avoid.slice(0, count);
    const pool = items.filter((item) => !blocked.includes(item));

    if (pool.length > 0) {
      const [first, ...rest] = pool;

      if (first !== undefined) return pickOther([first, ...rest], [], random);
    }
  }

  return pickOther(items, [], random);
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
 * Length of a track's loop, in whole beats.
 *
 * @param track - The track.
 * @returns Loop length in beats.
 */
export function loopBeatsOf({ bpm, dropSec, loopEndSec }: HomeBgmTrack): number {
  return Math.round(((loopEndSec - dropSec) * bpm) / 60);
}

/**
 * Classifies the energy move between two tracks from their measured loudness.
 *
 * @param from - Leaving track.
 * @param to - Arriving track.
 * @returns `'lift'`, `'drop'`, or `'sustain'`.
 */
export function energyMoveOf(from: HomeBgmTrack, to: HomeBgmTrack): EnergyMove {
  const rise = to.loudness - from.loudness;

  if (rise > LIVELIER_BY) return 'lift';

  return rise < -LIVELIER_BY ? 'drop' : 'sustain';
}

/**
 * Where to start a track so that a given cue falls a number of beats later, staying inside the track's loop.
 *
 * @param track - The track.
 * @param beatsBefore - Beats of `TEMPO` between the start and the landing cue.
 * @param entryBeat - Cue beat inside the loop where the track lands (defaults to `0`, its main drop).
 * @returns The position in the track, in seconds.
 *
 * @example
 * positionAt(HOME_BGM_TRACKS[0], 16) >= HOME_BGM_TRACKS[0].dropSec; // true
 */
export function positionAt(track: HomeBgmTrack, beatsBefore: number, entryBeat = 0): number {
  return positionIn(track, entryBeat - beatsBefore);
}

/**
 * Canonical overlap duration for two tracks, by how lively each one is.
 *
 * @param from - The track that leaves.
 * @param to - The one that arrives.
 * @returns Twice as long before the drop for a livelier track, twice as long after it for a calmer one.
 */
export function blendOf(from: HomeBgmTrack, to: HomeBgmTrack): Blend {
  const move = energyMoveOf(from, to);

  return { leadBeats: move === 'lift' ? 32 : 16, tailBeats: move === 'drop' ? 32 : 16 };
}

/**
 * Candidate overlap lengths for two tracks, shaped by the loudness jump between them.
 *
 * @param from - The track that leaves.
 * @param to - The one that arrives.
 * @returns Allowed lead-in and tail lengths, all multiples of 8 beats.
 */
export function blendOptionsFor(from: HomeBgmTrack, to: HomeBgmTrack): BlendOptions {
  const move = energyMoveOf(from, to);

  if (move === 'lift') {
    return {
      leads: [24, 32, 40],
      tails: [8, 16],
    };
  }

  if (move === 'drop') {
    return {
      leads: [8, 16],
      tails: [24, 32],
    };
  }

  return {
    leads: [8, 16, 24],
    tails: [16, 24],
  };
}

/**
 * Where a looping track is, some beats before or after one of its drops.
 *
 * @param track - The track.
 * @param beats - Beats of `TEMPO` since that drop.
 * @returns The position in the track, in seconds, inside its loop.
 *
 * @example
 * positionIn(HOME_BGM_TRACKS[0], 0); // HOME_BGM_TRACKS[0].dropSec
 */
export function positionIn(track: HomeBgmTrack, beats: number): number {
  const loop = track.loopEndSec - track.dropSec;
  const since = (beats * 60) / track.bpm;

  return track.dropSec + (((since % loop) + loop) % loop);
}

/**
 * The transitions that suit two tracks: builds and combos towards a livelier one, brakes and combos towards a calmer
 * one, and all six between similar tracks.
 *
 * @param from - The track that leaves.
 * @param to - The one that arrives.
 * @returns The transitions to draw from.
 */
export function transitionsFor(from: HomeBgmTrack, to: HomeBgmTrack): readonly [Transition, ...Transition[]] {
  const move = energyMoveOf(from, to);

  if (move === 'lift') return ['roll', 'scratch', 'spinback', 'combo', 'phaser'];

  return move === 'drop' ? ['phaser', 'brake', 'spinback', 'scratch', 'combo'] : TRANSITIONS;
}

/**
 * Default variant of a transition family.
 *
 * @param transition - Transition family.
 * @returns Its default variant.
 */
export function defaultVariantOf(transition: Transition): TransitionVariant {
  return TRANSITION_VARIANTS[transition][0];
}

/**
 * How long a hand gesture lasts, in beats, up to the drop.
 *
 * @param move - Hand move family.
 * @param variant - Optional variant; defaults to the family's canonical duration.
 * @returns Duration in beats.
 */
export function handBeatsOf(move: HandMove, variant?: TransitionVariant): number {
  if (variant === undefined) return HAND_BEATS[move];

  return HAND_VARIANT_BEATS[move][variant] ?? HAND_BEATS[move];
}

function strokesAt(strokes: readonly Stroke[], beat: number, chop: boolean): Needle {
  let start = 0;
  let from = 0;

  for (const [length, to] of strokes) {
    const inside = (beat - start) / length;

    if (inside < 1) {
      const smooth = clamp(Math.sin(Math.PI * inside) * 3.5, 0, 1);
      // Transform scratch: sharp 16th-note crossfader chops with rounded ~4 ms edges so nothing clicks.
      const gate = chop ? clamp(Math.sin(Math.PI * beat * 8) * 5 + 0.1, 0, 1) : 1;

      return {
        position: from + ((to - from) * (1 - Math.cos(Math.PI * inside))) / 2,
        gain: smooth * gate,
      };
    }

    start += length;
    from = to;
  }

  return { position: 0, gain: 0 };
}

function slicesAt(slices: readonly number[], beat: number, totalBeats: number): Needle {
  let start = 0;
  const part = clamp(beat / totalBeats, 0, 1);

  for (const slice of slices) {
    const inside = beat - start;

    // A slice's edges are closed for some milliseconds, or each would click.
    if (inside < slice)
      return { position: inside, gain: (0.72 + part * 0.28) * clamp(Math.min(inside, slice - inside) * 80, 0, 1) };

    start += slice;
  }

  return { position: 0, gain: 0 };
}

/**
 * Compact 2-beat buzz-roll curve used as the opening stage of a `roll-brake` combo.
 *
 * @param beat - Beats since the mini-roll started (`0` to `2`).
 * @returns The needle position and fader gain.
 */
export function miniRollAt(beat: number): Needle {
  return slicesAt(MINI_ROLL_SLICES, beat, 2);
}

/**
 * What a hand does to a record: the needle's position, which goes back when the hand does.
 *
 * @param move - The transition family.
 * @param beat - Beats since the hand took the record.
 * @param variant - Optional variant of the gesture.
 * @returns The needle position (in beats from the cue) and fader gain.
 *
 * @example
 * needleAt('brake', 3).position; // 1.5: three beats of a record slowing down to a stop
 */
export function needleAt(move: HandMove, beat: number, variant?: TransitionVariant): Needle {
  const active = variant ?? defaultVariantOf(move);
  const beats = handBeatsOf(move, active);
  const part = clamp(beat / beats, 0, 1);

  if (move === 'brake') {
    if (active === 'stutter') {
      // Two punchy 0.5-beat platter catches followed by a steep 2-beat vinyl stop.
      if (beat < 1) {
        const inside = beat % 0.5;
        const p = inside / 0.5;

        return {
          position: inside * (1 - 0.35 * p),
          gain: clamp(Math.min(inside, 0.5 - inside) * 60, 0, 1),
        };
      }

      const p = clamp((beat - 1) / 2, 0, 1);

      return {
        position: 2 * (p - p ** 1.7 / 1.7),
        gain: clamp(Math.min((beat - 1) * 40, (1 - p) * 9), 0, 1),
      };
    }

    const curve = active === 'short' ? 1.7 : 2;
    const position = beats * (part - part ** curve / curve);
    const fade = active === 'short' ? 11 : 8;

    return { position, gain: clamp((1 - part) * fade, 0, 1) };
  }

  if (move === 'spinback') {
    if (active === 'double') {
      // 1-beat zip back, 0.5-beat forward catch, then 2-beat blazing whip-back into the drop.
      if (beat < 1) {
        const p = clamp(beat, 0, 1);

        return {
          position: (-7 * (1 - (1 - p) ** 2)) / 2,
          gain: clamp(Math.min(p * 14, (1 - p) * 7), 0, 1),
        };
      }

      if (beat < 1.5) {
        const p = clamp((beat - 1) / 0.5, 0, 1);

        return {
          position: -3.5 + 0.6 * p,
          gain: clamp(Math.min(p * 12, (1 - p) * 12) * 0.85, 0, 1),
        };
      }

      const p = clamp((beat - 1.5) / 2, 0, 1);

      return {
        position: -2.9 + (-2 * 12.5 * (1 - (1 - p) ** 2.4)) / 2.4,
        gain: clamp(Math.min(p * 16, (1 - p) * 2.8), 0, 1),
      };
    }

    const speed = active === 'whip' ? WHIP_SPIN_SPEED : SPIN_SPEED;

    return { position: (-beats * speed * (1 - (1 - part) ** 2.5)) / 2.5, gain: clamp((1 - part) * 2.5, 0, 1) };
  }

  if (move === 'roll') {
    if (active === 'gap') return slicesAt(GAP_SLICES, beat, beats);

    if (active === 'triplet') return slicesAt(TRIPLET_SLICES, beat, beats);

    return slicesAt(CLIMB_SLICES, beat, beats);
  }

  if (active === 'quick') return strokesAt(QUICK_STROKES, beat, false);

  if (active === 'chop') return strokesAt(CHOP_STROKES, beat, true);

  return strokesAt(BABY_STROKES, beat, false);
}

/** Valid turn lengths (in beats) that land from `fromEntryBeat` onto `exitBeat` within `[minTurn, maxTurn]`. */
function turnsForCue(
  loopBeats: number,
  fromEntryBeat: number,
  exitBeat: number,
  minTurn: number,
  maxTurn: number,
): number[] {
  const raw = (((exitBeat - fromEntryBeat) % loopBeats) + loopBeats) % loopBeats;
  const first = raw === 0 ? loopBeats : raw;
  const turns: number[] = [];

  for (let beats = first; beats <= maxTurn; beats += loopBeats) {
    if (beats >= minTurn) turns.push(beats);
  }

  return turns;
}

/**
 * Plans a coherent DJ transition from `DJ_RECIPES`, matching energy direction, vocal pairing, phrase boundaries, and
 * utility/character/showcase pacing so mixes feel intentional rather than randomly stacked.
 *
 * @param from - The track currently playing.
 * @param fromEntryBeat - The cue beat inside `from`'s loop where `from` started its current turn.
 * @param to - The arriving track.
 * @param history - Recent mixes, oldest first.
 * @param random - Random generator returning a number in `[0, 1)`.
 * @returns A self-consistent `MixPlan`.
 */
export function planMix(
  from: HomeBgmTrack,
  fromEntryBeat: number,
  to: HomeBgmTrack,
  history: readonly MixHistoryEntry[],
  random: () => number,
): MixPlan {
  const recent = [...history].reverse();
  const energy = energyMoveOf(from, to);
  const matching = DJ_RECIPES.filter((recipe) => recipe.energy.includes(energy));
  const [firstMatch, ...restMatches] = matching;

  const allMatching: readonly [DjRecipe, ...DjRecipe[]] =
    firstMatch === undefined ? DJ_RECIPES : [firstMatch, ...restMatches];

  // Showcase restraint: never fire two heavy showcase combos back-to-back, and never repeat the same transition family.
  const last = recent[0];
  const lastTransitions = recent.slice(0, 2).map((entry) => entry.transition);
  const lastRecipes = recent.slice(0, 3).map((entry) => entry.recipeId);

  const restraintPool =
    last?.intensity === 'showcase' ? allMatching.filter((recipe) => recipe.intensity !== 'showcase') : allMatching;

  const noRepeatTransition = restraintPool.filter((recipe) => recipe.transition !== last?.transition);
  const freshTransition = noRepeatTransition.filter((recipe) => !lastTransitions.includes(recipe.transition));
  const freshRecipe = freshTransition.filter((recipe) => !lastRecipes.includes(recipe.id));

  const recipeCandidates =
    freshRecipe.length > 0
      ? freshRecipe
      : freshTransition.length > 0
        ? freshTransition
        : noRepeatTransition.length > 0
          ? noRepeatTransition
          : restraintPool.length > 0
            ? restraintPool
            : allMatching;

  const [firstRecipe, ...restRecipes] = recipeCandidates;
  const recipe = firstRecipe === undefined ? DJ_RECIPES[0] : pickOther([firstRecipe, ...restRecipes], [], random);

  const loopBeats = loopBeatsOf(from);
  const minTurn = Math.max(MIN_TURN_BEATS, Math.max(recipe.cleanLead, recipe.vocalLead) + 16);

  const candidates = from.exits
    .map((exit) => ({ exit, turns: turnsForCue(loopBeats, fromEntryBeat, exit.beat, minTurn, MAX_TURN_BEATS) }))
    .filter(({ turns }) => turns.length > 0);

  const grooveCandidates = recipe.preferGrooveExit ? candidates.filter(({ exit }) => exit.kind === 'groove') : [];
  const exitPool = grooveCandidates.length > 0 ? grooveCandidates : candidates;

  const recentFromExits = recent.filter((entry) => entry.fromSrc === from.src).map((entry) => entry.exitBeat);
  const avoidExits = [...recentFromExits.slice(0, 2), ...(last === undefined ? [] : [last.exitBeat])];

  const [firstExit, ...restExits] = exitPool;

  const chosenExit =
    firstExit === undefined
      ? { exit: from.exits[0], turns: [TURN_BEATS] }
      : (() => {
          const allExits: readonly [typeof firstExit, ...(typeof firstExit)[]] = [firstExit, ...restExits];
          const preferred = allExits.filter(({ exit }) => !avoidExits.includes(exit.beat));
          const fallback = allExits.filter(({ exit }) => !recentFromExits.slice(0, 1).includes(exit.beat));
          const pool = preferred.length > 0 ? preferred : fallback.length > 0 ? fallback : allExits;
          const [head, ...tail] = pool;

          return head === undefined ? firstExit : pickOther([head, ...tail], [], random);
        })();

  const [firstTurn, ...restTurns] = chosenExit.turns;

  const turnBeats =
    firstTurn === undefined
      ? TURN_BEATS
      : pickFresh([firstTurn, ...restTurns], last === undefined ? [] : [last.turnBeats], random);

  // Entry logic:
  // 1. On phaser glides into a track with instrumental entries (Track 1 Drops A/B), prefer instrumental entries so the
  //    leaving vocal lingers cleanly over the incoming instrumental with zero vocal clash.
  // 2. On phaser transitions leaving a quiet break, avoid landing on another quiet break if a groove entry exists.
  const instrumentalEntries =
    recipe.transition === 'phaser' && chosenExit.exit.vocal ? to.entries.filter((entry) => !entry.vocal) : [];

  const grooveEntries =
    recipe.transition === 'phaser' && chosenExit.exit.kind === 'break'
      ? to.entries.filter((entry) => entry.kind === 'groove')
      : [];

  const chosenEntryPool =
    instrumentalEntries.length > 0 ? instrumentalEntries : grooveEntries.length > 0 ? grooveEntries : to.entries;

  const [headEntry, ...tailEntries] = chosenEntryPool;

  const entryList: readonly [TrackCue, ...TrackCue[]] =
    headEntry === undefined ? to.entries : [headEntry, ...tailEntries];

  const recentToEntries = recent
    .filter((entry) => entry.toSrc === to.src)
    .slice(0, 2)
    .map((entry) => entry.entryBeat);

  const entryBeat = pickFresh(
    [entryList[0].beat, ...entryList.slice(1).map((entry) => entry.beat)],
    recentToEntries,
    random,
  );

  const entryCue = to.entries.find((item) => item.beat === entryBeat) ?? to.entries[0];
  const vocalClash = chosenExit.exit.vocal && entryCue.vocal;
  const leadBeats = vocalClash ? recipe.vocalLead : recipe.cleanLead;

  return {
    recipeId: recipe.id,
    intensity: recipe.intensity,
    transition: recipe.transition,
    variant: recipe.variant,
    layer: recipe.layer,
    exitBeat: chosenExit.exit.beat,
    entryBeat,
    turnBeats,
    leadBeats,
    tailBeats: recipe.tailBeats,
    vocalClash,
  };
}

/**
 * Builds a default `MixPlan` when only a bare transition name is given.
 *
 * @param from - Leaving track.
 * @param to - Arriving track.
 * @param transition - Transition family.
 * @returns A default `MixPlan`.
 */
export function defaultMixPlan(from: HomeBgmTrack, to: HomeBgmTrack, transition: Transition): MixPlan {
  const { leadBeats, tailBeats } = blendOf(from, to);

  return {
    recipeId: `default-${transition}`,
    intensity: 'utility',
    transition,
    variant: defaultVariantOf(transition),
    layer: transition === 'brake' || transition === 'spinback' ? 'phaser' : 'none',
    exitBeat: 0,
    entryBeat: 0,
    turnBeats: TURN_BEATS,
    leadBeats,
    tailBeats,
    vocalClash: false,
  };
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
 * Reads the persisted sound toggle preference: `'on'`, `'off'`, or `null` when unset or unavailable.
 *
 * @param storage - Optional storage implementation.
 * @returns The stored preference, or `null`.
 */
export function readStoredSoundPreference(storage: SoundStorage | null | undefined): 'on' | 'off' | null {
  if (storage === null || storage === undefined) return null;

  try {
    const value = storage.getItem(HOME_SOUND_STORAGE_KEY);

    return value === 'on' || value === 'off' ? value : null;
  } catch {
    return null;
  }
}

/**
 * Whether desktop music should start automatically on the visitor's first interaction (`true` unless explicitly muted).
 *
 * @param storage - Optional storage implementation.
 * @returns `false` only when `'off'` was explicitly saved; `true` otherwise.
 */
export function shouldAutoStartSound(storage: SoundStorage | null | undefined): boolean {
  return readStoredSoundPreference(storage) !== 'off';
}

/**
 * Reads the persisted sound toggle preference, falling back quietly to `false` (muted) if unset or unavailable.
 *
 * @param storage - Optional storage implementation (defaults to unavailable).
 * @returns `true` only when `'on'` was persisted; `false` otherwise.
 */
export function readSoundPreference(storage: SoundStorage | null | undefined): boolean {
  return readStoredSoundPreference(storage) === 'on';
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
