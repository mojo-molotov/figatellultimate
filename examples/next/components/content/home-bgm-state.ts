/**
 * Pure audio math, track selection, loop scheduling and preference helpers for the desktop home page background music
 * (`home-bgm.tsx`).
 *
 *     viewport + CTA centers ──> ctaProximity ──> cutoffForProximity & ctaWetForProximity
 *     track duration         ──> loopTimingForDuration ──> safe fade-in, brake, spin-up & A/B overlap windows
 *     crossfade progress     ──> equalPowerCrossfade ──> cos / sin deck gains (constant power)
 *
 * Key design decision: all DSP curves, proximity math, loop timing clamps and storage fallbacks live here as pure
 * functions so unit tests verify every boundary without a Web Audio context or browser timers.
 */

/** Available background music tracks bundled in `examples/next/public/audio/bgm/`. */
export const HOME_BGM_TRACKS = [
  '/audio/bgm/homepage-background-music-1.ogg',
  '/audio/bgm/homepage-background-music-2.ogg',
  '/audio/bgm/homepage-background-music-3.ogg',
] as const;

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

/** Clamped loop and transition timings adapted to any decoded track duration. */
export interface LoopTiming {
  readonly fadeInSec: number;
  readonly crossfadeSec: number;
  readonly brakeSec: number;
  readonly spinUpSec: number;
  readonly handoffAtSec: number;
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
 * @returns The selected track URL.
 *
 * @example
 * pickInitialTrack(HOME_BGM_TRACKS, () => 0.5); // '/audio/bgm/homepage-background-music-2.ogg'
 */
export function pickInitialTrack(tracks: readonly [string, ...string[]], random: () => number): string {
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
 * Combines scroll-reactive CTA phaser wet mix with the unconditional loop-boundary phaser sweep without clipping.
 *
 * @param ctaWet - Scroll-reactive wet amount in `[0, 1]`.
 * @param loopWet - Loop-transition sweep wet amount in `[0, 1]`.
 * @returns Bounded combined wet mix in `[0, 1]`.
 *
 * @example
 * combinedPhaserWet(0.2, 0.9); // 0.9
 */
export function combinedPhaserWet(ctaWet: number, loopWet: number): number {
  return clamp(Math.max(clamp(ctaWet, 0, 1), clamp(loopWet, 0, 1)), 0, 1);
}

/**
 * Computes equal-power crossfade gains (`cos` / `sin`) so perceived loudness stays flat across an A/B deck overlap.
 *
 * @param progress - Crossfade progress in `[0, 1]` (`0` = full outgoing, `1` = full incoming).
 * @returns Outgoing and incoming linear gain multipliers.
 *
 * @example
 * equalPowerCrossfade(0.5); // { outgoing: ~0.7071, incoming: ~0.7071 }
 */
export function equalPowerCrossfade(progress: number): { readonly outgoing: number; readonly incoming: number } {
  const t = clamp(progress, 0, 1);
  const angle = (t * Math.PI) / 2;

  return {
    outgoing: Math.cos(angle),
    incoming: Math.sin(angle),
  };
}

/**
 * Computes safe fade-in, pronounced vinyl-brake/spin-up and A/B crossfade timings adapted to any track duration.
 *
 * @param durationSeconds - Decoded `AudioBuffer.duration` in seconds.
 * @returns Clamped timings guaranteeing `handoffAtSec > 0` and `crossfadeSec < durationSeconds`.
 */
export function loopTimingForDuration(durationSeconds: number): LoopTiming {
  const safeDuration = Math.max(0.5, Number.isFinite(durationSeconds) ? durationSeconds : 0.5);
  const crossfadeSec = clamp(Math.min(3.6, safeDuration * 0.25), 0.15, safeDuration * 0.4);
  const fadeInSec = clamp(Math.min(2.2, safeDuration * 0.2), 0.1, safeDuration * 0.35);
  const brakeSec = clamp(crossfadeSec * 0.65, 0.1, crossfadeSec);
  const spinUpSec = clamp(crossfadeSec * 0.55, 0.1, crossfadeSec);
  const handoffAtSec = Math.max(0.1, safeDuration - crossfadeSec);

  return { fadeInSec, crossfadeSec, brakeSec, spinUpSec, handoffAtSec };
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
