/**
 * The hero TV's clip once the reader scrolls it away or mutes it (`home-hero-tv.tsx`): a VHS tape that gives up.
 *
 *     progress, 0 to 1 ──> tapeAt ──> speed: 1 ──lurching──> a quarter · volume: full, then lower at the end
 *                      └──> tapePictureAt ──> stuck when the motor stalls · waves, wider and wider ──> waveAt, per row
 *
 * Key design decision: never under a quarter of the speed, below which Firefox silences a video.
 *
 * Invariants, checked by `tooling/__tests__/home-tv.test.ts`:
 *     - The tape starts at its own speed and volume, and stays within what browsers play aloud.
 *     - The picture is stuck only while the sound drags, and no row leaves the screen.
 */

/** Milliseconds the tape takes to slow down. */
export const TAPE_MS = 4500;

/** The same when the reader goes to another page: hardly more than a hiccup. */
export const LEAVING_TAPE_MS = 1000;

/** The slowest speed browsers still play aloud. */
const SLOWEST = 0.25;

/** The motor's effort, from -1 (it stalls) to 1 (it catches up). */
function motorAt(at: number, lurches = 8): number {
  return Math.sin(at * Math.PI * 2 * lurches);
}

/**
 * The tape's speed and volume while it slows down.
 *
 * @param progress - How far along it is, from 0 to 1; brought back inside when past them.
 * @param lurches - How many times the motor fights back.
 * @returns Its playback rate and its volume.
 *
 * @example
 * tapeAt(0); // { rate: 1, volume: 1 }
 */
export function tapeAt(progress: number, lurches = 8): { readonly rate: number; readonly volume: number } {
  const at = Math.min(1, Math.max(0, progress));
  // The motor fights back: it lurches, less and less, and the band flutters all along.
  const lurch = 0.38 * motorAt(at, lurches) * (1 - at) ** 0.7;
  const flutter = 0.06 * Math.sin(at * Math.PI * 86) * (1 - at);

  return {
    rate: Math.max(SLOWEST, 1 - (1 - SLOWEST) * at ** 0.9 + lurch + flutter),
    volume: at < 0.75 ? 1 : 1 - 0.7 * ((at - 0.75) / 0.25),
  };
}

/** The picture at one moment of the tape. */
export interface TapePicture {
  /** Stuck on its last frame. */
  readonly frozen: boolean;
  /** How far the waves push a row, as a share of the width. */
  readonly wave: number;
  /** Where the torn band is, from 0 (top) to 1 (bottom). */
  readonly band: number;
}

/**
 * The tape's picture while it slows down: it freezes each time the motor stalls, longer and longer, then for good.
 *
 * @param progress - How far along the tape is, from 0 to 1; brought back inside when past them.
 * @returns Whether it is stuck, the strength of its waves, and the place of its torn band.
 */
export function tapePictureAt(progress: number): TapePicture {
  const at = Math.min(1, Math.max(0, progress));
  const motor = motorAt(at);

  return {
    frozen: at > 0.94 || motor < -0.4 + 0.35 * at,
    wave: Math.min(1, at * 12) * (0.02 + 0.06 * at + 0.03 * Math.max(0, -motor)),
    band: (at * 3.3) % 1,
  };
}

/**
 * How far a row of the picture is pushed sideways: two waves that cross, and a tear around the band.
 *
 * @param row - The row, from 0 (top) to 1 (bottom).
 * @param seconds - The time, which makes the waves travel.
 * @param wave - Their strength.
 * @param band - Where the torn band is.
 * @returns The shift, as a share of the width; negative to the left.
 */
export function waveAt(row: number, seconds: number, wave: number, band: number): number {
  const slow = 0.7 * Math.sin(row * Math.PI * 5 + seconds * 9);
  const quick = 0.3 * Math.sin(row * Math.PI * 17 - seconds * 23);
  const tear = 2 * Math.exp(-(((row - band) / 0.05) ** 2));

  return wave * (slow + quick + tear);
}
