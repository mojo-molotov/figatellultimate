/**
 * The hero TV's clip once the reader scrolls it away or mutes it (`home-hero-tv.tsx`): one of three analog CRT/VHS
 * failure pairs, drawn at random each time the clip is cut.
 *
 *     pickTapeVariant ──> 'tape-drag'     (worn VHS capstan lurches + rolling tracking bar + head switching)
 *                     ├──> 'vertical-roll' (CRT V-hold collapse + VBI black bar + 50 Hz mains hum & bloom)
 *                     └──> 'signal-storm'  (UHF RF interference bursts + H-sync ribbon tear + herringbone)
 *
 *     progress, 0 to 1 ──> tapeSoundAt   ──> video rate/volume + procedural audio cues (hum, hiss, crackle, whine)
 *                      ├──> tapeAt        ──> video playback rate & volume (never below 0.25, Firefox's mute floor)
 *                      └──> tapePictureAt ──> per-frame CRT/VHS picture state ──> waveAt, per scanline
 *
 * Key design decision: never under a quarter of the speed, below which Firefox silences a video, and keep every output
 * a pure function of `progress` and `variant` so a hidden tab freezes both playback rate and visuals cleanly.
 *
 * Invariants, checked by `tooling/__tests__/home-tv.test.ts`:
 *     - Every variant starts at normal speed, volume and clean picture, stays within browser-audible bounds, and dips
 *       below half speed down to 0.25.
 *     - No scanline displacement exceeds half the frame width, and each variant has a distinct audio/visual curve.
 */

/** Milliseconds the tape takes to break down before CRT snow takes over. */
export const TAPE_MS = 4500;

/** The same when the reader goes to another page: hardly more than a hiccup. */
export const LEAVING_TAPE_MS = 1000;

/** The three paired audio + picture malfunction profiles. */
export const TAPE_VARIANTS = ['tape-drag', 'vertical-roll', 'signal-storm'] as const;

/** One paired audio + picture malfunction profile. */
export type TapeVariant = (typeof TAPE_VARIANTS)[number];

/** The slowest speed browsers still play aloud. */
const SLOWEST = 0.25;

/** The fastest speed allowed during brief motor catch-ups. */
const FASTEST = 1.45;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Draws one of the three malfunction variants uniformly at random.
 *
 * @param random - Source of uniform numbers in `[0, 1)`.
 * @returns The chosen paired sound and picture variant.
 */
export function pickTapeVariant(random: () => number = Math.random): TapeVariant {
  const index = Math.floor(clamp(random(), 0, 0.999_999) * TAPE_VARIANTS.length);

  return TAPE_VARIANTS[index] ?? TAPE_VARIANTS[0];
}

/** Asymmetric capstan motor effort: sharper stall drops, sluggish catch-ups, 0 at progress 0. */
function capstanAt(at: number, lurches = 8): number {
  const phase = at * Math.PI * 2 * lurches;

  return Math.sin(phase) * (1 - 0.2 * Math.cos(phase));
}

/** Cumulative vertical-hold roll turns for `'vertical-roll'`, starting at 0 with an initial hesitation slip. */
function vRollTurnsAt(at: number): number {
  return 4.2 * at ** 1.35 + 0.16 * Math.sin(at * Math.PI * 6) * (1 - at);
}

/** How close the rolling VBI blanking bar is to the middle of the tube (`0` away, `1` dead center). */
function vbiCenterAt(roll: number): number {
  return Math.exp(-(((roll - 0.5) / 0.18) ** 2));
}

/** Sharp electromagnetic RF interference gusts for `'signal-storm'`, 0 at progress 0. */
function rfBurstAt(at: number): number {
  const onset = Math.min(1, at * 10);
  const raw = Math.sin(at * Math.PI * 10) * 0.65 + Math.sin(at * Math.PI * 30 + 0.25) * 0.35;

  return clamp(onset * Math.max(0, raw) * (0.65 + 0.35 * at), 0, 1);
}

/** Shared end-of-tape snow swell so every variant blends smoothly into the closing CRT static. */
function endingSnowAt(at: number): number {
  if (at <= 0.84) return 0;

  return ((at - 0.84) / 0.16) ** 1.6 * 0.78;
}

/** Shared base volume fade over the last quarter of the malfunction. */
function baseVolumeAt(at: number): number {
  return at < 0.75 ? 1 : 1 - 0.7 * ((at - 0.75) / 0.25);
}

/** Per-frame audio state driving both `<video>` playback and the procedural analog hardware layer. */
export interface TapeSound {
  /** Video playback rate (`[0.25, 1.45]`, pitch-unlocked). */
  readonly rate: number;
  /** Video audio volume (`[0, 1]`), including variant-specific dropouts and tremolo. */
  readonly volume: number;
  /** 50 Hz / 100 Hz / 150 Hz European AC mains & motor hum level (`[0, 1]`). */
  readonly hum: number;
  /** Hum fundamental pitch multiplier (`[0.72, 1.05]`, sags when a motor stalls). */
  readonly humPitch: number;
  /** Bandpass tape hiss / UHF RF static bed level (`[0, 1]`). */
  readonly hiss: number;
  /** Center frequency of the static bandpass filter in hertz (`[1000, 4600]`). */
  readonly hissHz: number;
  /** Oxide dropout / coax spark crackle level (`[0, 1]`). */
  readonly crackle: number;
  /** Soft CRT flyback / off-channel heterodyne carrier whistle level (`[0, 1]`). */
  readonly whine: number;
  /** Carrier or flyback harmonic frequency in hertz (`[1500, 4200]`). */
  readonly whineHz: number;
}

/**
 * Full paired audio state for one moment of the chosen malfunction variant.
 *
 * @param progress - How far along the malfunction is, from 0 to 1; clamped when outside.
 * @param variant - Which paired malfunction profile is active.
 * @param lurches - Optional override for `'tape-drag'` motor lurch count (used by short page-exit fades).
 * @returns Video speed/volume and procedural analog audio bed parameters.
 */
export function tapeSoundAt(progress: number, variant: TapeVariant = 'tape-drag', lurches = 8): TapeSound {
  const at = clamp(progress, 0, 1);
  const onset = Math.min(1, at * 10);
  const tail = 1 - at;
  const fade = baseVolumeAt(at);

  if (variant === 'vertical-roll') {
    const roll = ((vRollTurnsAt(at) % 1) + 1) % 1;
    const vbi = onset * vbiCenterAt(roll);
    const sag = 1 - (1 - SLOWEST) * at ** 0.72;
    const swell = 0.24 * Math.sin(at * Math.PI * 4.5) * tail ** 0.85;
    const wow = 0.045 * Math.sin(at * Math.PI * 16) * tail;
    const tremolo = at === 0 || at === 1 ? 1 : 1 - 0.28 * vbi * (0.6 + 0.4 * tail);

    return {
      rate: clamp(sag + swell + wow, SLOWEST, FASTEST),
      volume: clamp(fade * tremolo, 0, 1),
      hum: clamp(onset * (0.52 + 0.36 * vbi + 0.12 * at), 0, 1),
      humPitch: clamp(1 - 0.06 * at - 0.04 * vbi, 0.72, 1.05),
      hiss: clamp(onset * (0.08 + 0.24 * at + 0.16 * vbi) + endingSnowAt(at) * 0.35, 0, 1),
      hissHz: clamp(1400 + 620 * vbi + 400 * at, 1000, 4600),
      crackle: clamp(onset * (0.06 + 0.26 * vbi), 0, 1),
      whine: clamp(onset * (0.34 + 0.34 * at + 0.2 * vbi) * (0.35 + 0.65 * tail), 0, 1),
      whineHz: clamp(3550 - 1150 * at + 240 * Math.sin(at * Math.PI * 4.5), 1500, 4200),
    };
  }

  if (variant === 'signal-storm') {
    const burst = rfBurstAt(at);
    const base = 1 - (1 - SLOWEST) * at ** 1.15;
    const stumble = -0.28 * burst * (0.35 + 0.65 * tail);
    const warble = 0.095 * Math.sin(at * Math.PI * 64) * tail * (0.35 + 0.65 * burst);
    const recover = onset * tail * 0.28 * Math.exp(-(((at - 0.54) / 0.07) ** 2));
    const gate = at === 0 || at === 1 ? 1 : 1 - 0.74 * burst * (0.48 + 0.52 * tail);

    return {
      rate: clamp(base + stumble + warble + recover, SLOWEST, FASTEST),
      volume: clamp(fade * gate, 0, 1),
      hum: clamp(onset * (0.14 + 0.22 * burst), 0, 1),
      humPitch: 1,
      hiss: clamp(onset * (0.26 + 0.58 * burst + 0.14 * at) + endingSnowAt(at) * 0.35, 0, 1),
      hissHz: clamp(1500 + 2700 * burst, 1000, 4600),
      crackle: clamp(onset * (0.36 + 0.64 * burst), 0, 1),
      whine: clamp(onset * (0.2 + 0.44 * burst) * (0.3 + 0.7 * tail), 0, 1),
      whineHz: clamp(2950 - 1150 * at + 620 * Math.sin(at * Math.PI * 9), 1500, 4200),
    };
  }

  // Default: `'tape-drag'`, worn VHS capstan fighting back with rhythmic lurches and oxide dropouts.
  const motor = capstanAt(at, lurches);
  const stall = Math.max(0, -motor);
  const lurch = 0.34 * motor * tail ** 0.7;
  const flutter = 0.055 * Math.sin(at * Math.PI * 86) * tail;
  const dropout = at === 0 || at === 1 ? 1 : 1 - 0.22 * onset * stall * (0.5 + 0.5 * Math.sin(at * Math.PI * 37));

  return {
    rate: clamp(1 - (1 - SLOWEST) * at ** 0.9 + lurch + flutter, SLOWEST, FASTEST),
    volume: clamp(fade * dropout, 0, 1),
    hum: clamp(onset * (0.26 + 0.44 * stall + 0.18 * at), 0, 1),
    humPitch: clamp(1 - 0.16 * at - 0.12 * stall, 0.72, 1.05),
    hiss: clamp(onset * (0.18 + 0.36 * at + 0.22 * stall) + endingSnowAt(at) * 0.35, 0, 1),
    hissHz: clamp(1900 + 950 * stall + 300 * at, 1000, 4600),
    crackle: clamp(onset * (0.24 + 0.56 * stall + 0.16 * at), 0, 1),
    whine: 0,
    whineHz: 2400,
  };
}

/**
 * The tape's video speed and volume while it breaks down.
 *
 * @param progress - How far along it is, from 0 to 1; clamped when outside.
 * @param variantOrLurches - Malfunction variant, or lurch count for `'tape-drag'` (used by `letTapeDie`).
 * @returns Its playback rate and its volume.
 *
 * @example
 * tapeAt(0); // { rate: 1, volume: 1 }
 */
export function tapeAt(
  progress: number,
  variantOrLurches: TapeVariant | number = 'tape-drag',
): { readonly rate: number; readonly volume: number } {
  const sound =
    typeof variantOrLurches === 'number'
      ? tapeSoundAt(progress, 'tape-drag', variantOrLurches)
      : tapeSoundAt(progress, variantOrLurches);

  return { rate: sound.rate, volume: sound.volume };
}

/** The picture state at one moment of the malfunction. */
export interface TapePicture {
  /** Stuck on its last frame (with interlaced field jitter in the painter). */
  readonly frozen: boolean;
  /** How far the horizontal wave pushes a scanline, as a share of the width. */
  readonly wave: number;
  /** Primary tracking, hum, or interference band position from 0 (top) to 1 (bottom). */
  readonly band: number;
  /** Vertical height of that band, as a share of the frame. */
  readonly bandWidth: number;
  /** Vertical hold roll offset from 0 to 1 (`0` when vertically locked). */
  readonly roll: number;
  /** Analog composite chroma lag and bleed intensity (`[0, 1]`). */
  readonly chroma: number;
  /** Color-killer monochrome collapse (`0` full color, `1` grayscale). */
  readonly colorKill: number;
  /** Full-frame analog RF snow grain (`[0, 1]`), ramping into closing static. */
  readonly snow: number;
  /** Tracking noise bar / H-sync ribbon shear & oxide dropout intensity (`[0, 1]`). */
  readonly tear: number;
  /** Top-of-frame horizontal sync flagging bend (`[0, 1]`). */
  readonly flagging: number;
  /** Bottom VHS helical head-switching noise strip height as a share of the frame. */
  readonly headSwitch: number;
  /** CRT phosphor bloom / AGC brightness surge (`[0, 1]`). */
  readonly bloom: number;
  /** Diagonal RF carrier herringbone interference intensity (`[0, 1]`). */
  readonly herringbone: number;
}

/**
 * The tape's picture parameters while it breaks down, paired with `tapeSoundAt(progress, variant)`.
 *
 * @param progress - How far along the malfunction is, from 0 to 1; clamped when outside.
 * @param variant - Which paired malfunction profile is active.
 * @returns Visual distortion parameters for the canvas raster renderer.
 */
export function tapePictureAt(progress: number, variant: TapeVariant = 'tape-drag'): TapePicture {
  const at = clamp(progress, 0, 1);
  const onset = Math.min(1, at * 10);
  const endSnow = endingSnowAt(at);

  if (variant === 'vertical-roll') {
    const roll = at === 0 ? 0 : ((vRollTurnsAt(at) % 1) + 1) % 1;
    const vbi = onset * vbiCenterAt(roll);

    return {
      frozen: at > 0.94,
      wave: onset * (0.014 + 0.028 * at + 0.018 * vbi),
      band: (1 - ((at * 1.45) % 1)) % 1,
      bandWidth: 0.19,
      roll,
      chroma: clamp(onset * (0.16 + 0.34 * at + 0.24 * vbi), 0, 1),
      colorKill: clamp(onset * (0.2 * at + 0.42 * vbi) + (at > 0.78 ? (at - 0.78) * 2.5 : 0), 0, 0.92),
      snow: clamp(onset * (0.05 + 0.14 * at + 0.12 * vbi) + endSnow, 0, 0.92),
      tear: clamp(onset * (0.12 + 0.24 * vbi), 0, 1),
      flagging: onset * 0.15,
      headSwitch: 0,
      bloom: clamp(onset * (0.24 + 0.44 * vbi + 0.18 * at), 0, 1),
      herringbone: 0,
    };
  }

  if (variant === 'signal-storm') {
    const burst = rfBurstAt(at);

    return {
      frozen: at > 0.9 || (at > 0.14 && burst > 0.56),
      wave: onset * (0.012 + 0.024 * at + 0.038 * burst),
      band: (at * 5.7) % 1,
      bandWidth: 0.09 + 0.12 * burst,
      roll: burst > 0.52 ? (burst - 0.52) * 0.16 : 0,
      chroma: clamp(onset * (0.34 + 0.62 * burst + 0.18 * at), 0, 1),
      colorKill: clamp(onset * (0.12 * at + (burst > 0.44 ? 0.65 : 0)) + (at > 0.82 ? (at - 0.82) * 3.8 : 0), 0, 0.95),
      snow: clamp(onset * (0.12 + 0.18 * at + 0.48 * burst) + endSnow, 0, 0.95),
      tear: clamp(onset * (0.28 + 0.72 * burst), 0, 1),
      flagging: clamp(onset * (0.34 + 0.56 * burst), 0, 1),
      headSwitch: 0,
      bloom: clamp(onset * (0.1 + 0.56 * burst), 0, 1),
      herringbone: clamp(onset * (0.26 + 0.64 * burst), 0, 1),
    };
  }

  // Default: `'tape-drag'`, worn VHS tape with stall freezes, tracking noise bar, and head switching.
  const motor = capstanAt(at);
  const stall = Math.max(0, -motor);

  return {
    frozen: at > 0.92 || (at > 0.04 && motor < -0.38 + 0.32 * at),
    wave: onset * (0.015 + 0.042 * at + 0.026 * stall),
    band: (0.18 + at * 2.6) % 1,
    bandWidth: 0.075 + 0.055 * at + 0.04 * stall,
    roll: 0,
    chroma: clamp(onset * (0.26 + 0.52 * at + 0.18 * stall), 0, 1),
    colorKill: clamp(onset * (0.16 * at + 0.52 * stall) + (at > 0.8 ? (at - 0.8) * 3 : 0), 0, 0.92),
    snow: clamp(onset * (0.06 + 0.16 * at + 0.18 * stall) + endSnow, 0, 0.92),
    tear: clamp(onset * (0.34 + 0.44 * at + 0.22 * stall), 0, 1),
    flagging: clamp(onset * (0.26 + 0.5 * at), 0, 1),
    headSwitch: onset * (0.055 + 0.065 * at),
    bloom: clamp(onset * 0.16 * stall, 0, 1),
    herringbone: 0,
  };
}

/**
 * How far a scanline is displaced sideways for the active variant, always strictly bounded inside half the frame width.
 *
 * @param row - Normalized scanline from 0 (top) to 1 (bottom).
 * @param seconds - Wall clock time in seconds, driving wave travel.
 * @param wave - Wave amplitude from `tapePictureAt`.
 * @param band - Primary distortion band vertical center from `tapePictureAt`.
 * @param variant - Active paired malfunction profile.
 * @returns Horizontal shift as a share of the frame width; negative shifts left.
 */
export function waveAt(
  row: number,
  seconds: number,
  wave: number,
  band: number,
  variant: TapeVariant = 'tape-drag',
): number {
  const safeWave = clamp(wave, 0, 0.14);

  if (safeWave === 0) return 0;

  if (variant === 'vertical-roll') {
    // Broad 50 Hz AC mains bow across the tube plus a deflection bend near the traveling hum band.
    const acBow = 0.82 * Math.sin(row * Math.PI * 2.4 + seconds * 5.2);
    const ripple = 0.22 * Math.sin(row * Math.PI * 8 - seconds * 13);
    const humBump = 0.95 * Math.exp(-(((row - band) / 0.11) ** 2)) * Math.sin(seconds * 19 + row * 18);

    return clamp(safeWave * (acBow + ripple + humBump), -0.45, 0.45);
  }

  if (variant === 'signal-storm') {
    // Nervous high-frequency H-sync jitter with sheared scanline ribbons and sharp top-of-frame flagging.
    const ribbon = Math.floor(row * 26);
    const jitter = 0.55 * Math.sin(row * Math.PI * 13 + seconds * 27);
    const shear = 0.85 * Math.sin(ribbon * 4.7 + Math.floor(seconds * 18) * 2.3);
    const tearBand = 1.65 * Math.exp(-(((row - band) / 0.06) ** 2)) * Math.sign(Math.sin(ribbon * 3.1 + seconds * 40));
    const flag = 0.8 * Math.exp(-row / 0.16) * Math.sin(seconds * 15);

    return clamp(safeWave * (jitter + shear + tearBand + flag), -0.45, 0.45);
  }

  // Default: `'tape-drag'`, dual-harmonic VHS capstan wave, tracking-band tear, and top H-sync flagging.
  const slow = 0.68 * Math.sin(row * Math.PI * 4.2 + seconds * 7.8);
  const quick = 0.28 * Math.sin(row * Math.PI * 15 - seconds * 21);
  const tear = 1.85 * Math.exp(-(((row - band) / 0.05) ** 2));
  const flag = 0.72 * Math.exp(-row / 0.16) * (0.65 + 0.35 * Math.sin(seconds * 11));

  return clamp(safeWave * (slow + quick + tear + flag), -0.45, 0.45);
}
