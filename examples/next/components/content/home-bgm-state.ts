/**
 * Pure audio math, track selection, loop scheduling and preference helpers for the desktop home page background music
 * (`home-bgm.tsx`).
 *
 *     viewport + CTA centers ──> ctaProximity ──> cutoffForProximity & ctaWetForProximity
 *     deck start + brake point ──> loopTimeline ──> brake, standstill and next start, on the audio clock
 *
 * Key design decisions:
 *     - All DSP curves, proximity math, loop times and storage fallbacks live here as pure functions so unit tests
 *       verify every boundary without a Web Audio context or browser timers.
 *     - The loop is one turntable: a pass stops before the next one starts. Two passes bent in speed at once are out of
 *       tune with each other, whatever their crossfade.
 *     - Each track brakes on its last beat at full level (`brakeAtSec`, measured), not near the end of its file: a
 *       track that dies away for eight seconds would brake in silence.
 */

/** A bundled track, and the second of its last beat at full level, where the turntable brakes. */
export interface HomeBgmTrack {
  readonly src: string;
  readonly brakeAtSec: number;
}

/** Available background music tracks bundled in `examples/next/public/audio/bgm/`. */
export const HOME_BGM_TRACKS = [
  { src: '/audio/bgm/homepage-background-music-1.ogg', brakeAtSec: 65.64 },
  { src: '/audio/bgm/homepage-background-music-2.ogg', brakeAtSec: 43.04 },
  { src: '/audio/bgm/homepage-background-music-3.ogg', brakeAtSec: 41.99 },
] as const satisfies readonly HomeBgmTrack[];

/** How long the turntable takes to stop, in seconds. */
export const BRAKE_SEC = 1.2;

/** How long it stands still before the next pass, in seconds. */
export const STANDSTILL_SEC = 0.3;

/** How long it takes to reach full speed: it then has played 0.35 s, just before the first beat of each track. */
export const SPIN_UP_SEC = 0.7;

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

/** When a pass brakes, stands still and gives way to the next one, in seconds of the audio clock. */
export interface LoopTimeline {
  readonly brakesAt: number;
  readonly stopsAt: number;
  readonly nextStartsAt: number;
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
 * Picks one track randomly from `tracks` on initial home page load.
 *
 * @param tracks - Non-empty track list.
 * @param random - Random generator returning a number in `[0, 1)`.
 * @returns The selected track.
 *
 * @example
 * pickInitialTrack(HOME_BGM_TRACKS, () => 0.5).src; // '/audio/bgm/homepage-background-music-2.ogg'
 */
export function pickInitialTrack(
  tracks: readonly [HomeBgmTrack, ...HomeBgmTrack[]],
  random: () => number,
): HomeBgmTrack {
  const index = clamp(Math.floor(random() * tracks.length), 0, tracks.length - 1);

  return tracks[index] ?? tracks[0];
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
 * Computes when a pass brakes and when the next one starts.
 *
 * A turntable that gains speed evenly plays half of what it would at full speed, so a pass that spins up reaches its
 * brake point later than one that starts at full speed.
 *
 * @param startsAt - Audio clock time at which the pass starts.
 * @param brakeAtSec - Position in the track where the turntable brakes.
 * @param spinsUp - Whether the pass starts from a standstill, as every pass but the first does.
 * @returns The times of the audio clock at which the pass brakes and stops, and the next one starts.
 *
 * @example
 * loopTimeline(10, 40, false); // { brakesAt: 50, stopsAt: 51.2, nextStartsAt: 51.5 }
 */
export function loopTimeline(startsAt: number, brakeAtSec: number, spinsUp: boolean): LoopTimeline {
  const brakesAt = startsAt + brakeAtSec + (spinsUp ? SPIN_UP_SEC / 2 : 0);
  const stopsAt = brakesAt + BRAKE_SEC;

  return { brakesAt, stopsAt, nextStartsAt: stopsAt + STANDSTILL_SEC };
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
