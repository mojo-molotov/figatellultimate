/** Measured loop points, logo tempo, scroll effects and the homepage sound preference. */
export interface HomeBgmTrack {
  readonly src: string;
  readonly bpm: number;
  readonly dropSec: number;
  readonly loopEndSec: number;
}

function track(id: number, bpm: number, firstBeatSec: number, drop: number, end: number): HomeBgmTrack {
  return {
    src: `/audio/bgm/homepage-background-music-${String(id)}.ogg`,
    bpm,
    dropSec: firstBeatSec + (drop * 60) / bpm,
    loopEndSec: firstBeatSec + (end * 60) / bpm,
  };
}

/** The measured first beat and phrase boundaries of the three recordings. */
export const HOME_BGM_TRACKS = [
  track(1, 171, 0.032, 36, 164),
  track(2, 170.08, 0.358, 31, 95),
  track(3, 169.86, 0.329, 67, 99),
] as const;

/**
 * Blend the last quarter beat into the lead-in to the first beat, once per decoded channel.
 * The next sample is then the natural continuation of the recording, with no change in loop length.
 *
 * @param samples - One decoded channel, modified in place.
 * @param rate - Samples per second.
 * @param recording - Measured loop and tempo.
 */
export function blendLoopSeam(samples: Float32Array, rate: number, recording: HomeBgmTrack): void {
  const start = Math.round(recording.dropSec * rate);
  const end = Math.round(recording.loopEndSec * rate);
  const length = Math.round((15 * rate) / recording.bpm);

  for (let i = 0; i < length; i += 1) {
    const angle = (i / (length - 1)) * (Math.PI / 2);
    const tail = samples[end - length + i] ?? 0;
    const lead = samples[start - length + i] ?? 0;

    samples[end - length + i] = tail * Math.cos(angle) + lead * Math.sin(angle);
  }
}

/** The tempo every track is played at, in beats a minute. */
export const TEMPO = 170.3;

/** One beat at that tempo, in seconds. The logo's animation counts on it (`globals.css`). */
export const BEAT_SEC = 60 / TEMPO;

/** How many times the last beat is heard again once the reader leaves the page. */
export const FAREWELL_BEATS = 7;

/**
 * The beat to repeat when the reader leaves: the one being heard, from the moment it ends.
 *
 * @param elapsed - Seconds since the first drop, at `TEMPO`.
 * @param recording - Measured loop and tempo.
 * @returns Seconds before it ends, and where it starts and how long it is in the recording.
 *
 * @example
 * lastBeat(0, HOME_BGM_TRACKS[0]).startSec === HOME_BGM_TRACKS[0].dropSec; // true
 */
export function lastBeat(
  elapsed: number,
  { bpm, dropSec, loopEndSec }: HomeBgmTrack,
): { readonly endsIn: number; readonly startSec: number; readonly lengthSec: number } {
  const lengthSec = 60 / bpm;
  const beats = Math.round((loopEndSec - dropSec) / lengthSec);
  const beat = Math.max(0, Math.floor(elapsed / BEAT_SEC));

  return { endsIn: (beat + 1) * BEAT_SEC - elapsed, startSec: dropSec + (beat % beats) * lengthSec, lengthSec };
}

/**
 * How a repeat of the last beat sounds: softer and more muffled each time, down to nothing.
 *
 * @param repeat - Which one, from `0`; `FAREWELL_BEATS` is the silence after them.
 * @returns Its gain and its low-pass cutoff in Hz.
 */
export function farewellAt(repeat: number): { readonly gain: number; readonly cutoff: number } {
  const left = clamp(1 - repeat / FAREWELL_BEATS, 0, 1);

  return { gain: 0.85 * left ** 1.4, cutoff: Math.round(300 * (9000 / 300) ** left) };
}

/** One move of the hand on the record: how long it takes, and where it brings the needle, both in beats. */
type Stroke = readonly [length: number, to: number];

/** What a hand does to a record before it lets it go on the drop. */
export interface Scratch {
  readonly strokes: readonly Stroke[];
  /** The fader is chopped meanwhile, eight times a beat. */
  readonly chop: boolean;
}

/** The scratches a hand may play, each ending where it started: on the drop. */
const SCRATCHES: readonly [Scratch, ...Scratch[]] = [
  // Back and forth, wide.
  {
    chop: false,
    strokes: [
      [0.5, 1.4],
      [0.5, 0],
      [0.25, 0.8],
      [0.25, 0],
      [0.25, 0.8],
      [0.25, 0],
      [0.5, 1.7],
      [0.5, 0],
    ],
  },
  // Chopped by the fader.
  {
    chop: true,
    strokes: [
      [0.5, 0.95],
      [0.5, 0.05],
      [0.5, 1.2],
      [0.5, 0],
      [0.25, 0.65],
      [0.25, 0],
      [0.5, 1.4],
      [0.5, 0],
    ],
  },
  // Frantic.
  {
    chop: false,
    strokes: [
      [0.25, 1.1],
      [0.25, 0],
      [0.125, 0.6],
      [0.125, 0],
      [0.125, 0.6],
      [0.125, 0],
      [0.25, 1.3],
      [0.25, 0.2],
      [0.125, 0.8],
      [0.125, 0],
      [0.125, 0.8],
      [0.125, 0],
      [0.5, 2.1],
      [0.5, 0],
    ],
  },
  // Spun back, then caught.
  {
    chop: false,
    strokes: [
      [1.25, -9],
      [0.5, -7.6],
      [0.25, -8.4],
      [0.25, -7.4],
      [0.25, -8.2],
      [1, 0],
    ],
  },
];

/**
 * Draws a scratch: one of a few, never played twice the same.
 *
 * @param random - Source of randomness, from `0` to `1`.
 * @returns The strokes to play.
 */
export function drawScratch(random: () => number): Scratch {
  const { strokes, chop } = SCRATCHES[Math.floor(random() * SCRATCHES.length)] ?? SCRATCHES[0];

  return { chop, strokes: strokes.map(([length, to]) => [length, to * (0.85 + random() * 0.35)]) };
}

/**
 * How long a scratch lasts.
 *
 * @param scratch - The scratch.
 * @returns Its length in beats.
 */
export function scratchBeats({ strokes }: Scratch): number {
  return strokes.reduce((beats, [length]) => beats + length, 0);
}

/**
 * Where the needle is during a scratch: it goes back when the hand does.
 *
 * @param scratch - The scratch.
 * @param beat - Beats since the hand took the record.
 * @returns The needle's place, in beats from the drop, and the fader's gain.
 */
export function needleAt(
  { strokes, chop }: Scratch,
  beat: number,
): { readonly position: number; readonly gain: number } {
  let start = 0;
  let from = 0;

  for (const [length, to] of strokes) {
    const inside = (beat - start) / length;

    if (inside < 1) {
      // Closed as the hand turns back, and at each chop: neither clicks.
      const turn = clamp(Math.sin(Math.PI * inside) * 3.5, 0, 1);
      const gate = chop ? clamp(Math.sin(Math.PI * beat * 8) * 5 + 0.1, 0, 1) : 1;

      return { position: from + ((to - from) * (1 - Math.cos(Math.PI * inside))) / 2, gain: turn * gate };
    }

    start += length;
    from = to;
  }

  return { position: 0, gain: 0 };
}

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
