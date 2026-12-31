/**
 * Pixel-level analog CRT/VHS raster renderer for the hero TV's malfunction (`home-hero-tv.tsx`).
 *
 *     video, its texts ──unless frozen──> offscreen frame
 *                                              ──> per-scanline geometry (wave, V-hold roll + VBI, H-flagging,
 *                                                  head switching, sheared ribbons)
 *                                              ──> Y/Cr/Cb composite chroma lag & low-pass color bleed + color-killer
 *                                              ──> phosphor persistence, hum bar, herringbone, snow & oxide comets
 *                                              ──> canvas
 *
 * Key design decision: direct `ImageData` processing on the native 352×288 clip resolution with pre-allocated scratch
 * buffers and an inline xorshift PRNG for smooth 60 fps analog chroma lag/smear and full cross-browser reliability
 * without relying on SVG filters over `<video>`.
 */
import { captionPainter, type DrawCaptions } from './home-tv-captions';
import { tapePictureAt, waveAt, type TapePicture, type TapeVariant } from './home-tv-state';

/** Draws one moment of the malfunction onto the canvas. */
type DrawTape = (progress: number, seconds: number) => void;

/** Fast 32-bit xorshift step returning an unsigned integer (avoids `Math.random` overhead in inner pixel loops). */
function nextRng(seed: number): number {
  let state = seed | 0;

  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;

  return state >>> 0;
}

function clampByte(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

/** Wraps an integer coordinate cleanly into `[0, span)`. */
function wrapIndex(value: number, span: number): number {
  const mod = value % span;

  return mod < 0 ? mod + span : mod;
}

/** Draws analog VHS oxide-dropout comets (bright RF spark head + dark envelope-recovery tail) directly into `out`. */
function stampComets(
  out: Uint8ClampedArray,
  width: number,
  height: number,
  picture: TapePicture,
  variant: TapeVariant,
  seedStart: number,
): number {
  const count =
    variant === 'tape-drag'
      ? Math.round(6 + picture.tear * 18)
      : variant === 'signal-storm'
        ? Math.round(8 + picture.tear * 24)
        : Math.round(picture.tear * 6);

  if (count <= 0) return seedStart;

  let rng = seedStart;
  const bandCenter = picture.band * height;
  const bandRadius = Math.max(8, picture.bandWidth * height * 0.7);

  for (let i = 0; i < count; i += 1) {
    rng = nextRng(rng);
    const inBand = (rng & 3) !== 0;

    rng = nextRng(rng);
    const offset = ((rng & 1023) / 1023 - 0.5) * 2 * bandRadius;

    const y = inBand ? wrapIndex(Math.round(bandCenter + offset), height) : wrapIndex(rng % height, height);

    rng = nextRng(rng);
    const x = rng % width;

    rng = nextRng(rng);
    const length = 10 + (rng % 46);

    rng = nextRng(rng);
    const bright = 195 + (rng % 60);

    const rowBase = y * width;
    const headLen = Math.max(2, Math.min(5, Math.floor(length * 0.16)));

    for (let dx = 0; dx < length; dx += 1) {
      const px = x + dx;

      if (px >= width) break;

      const idx = (rowBase + px) * 4;

      rng = nextRng(rng);
      const jitter = ((rng & 31) - 16) | 0;

      if (dx < headLen) {
        // Bright RF dropout spark at the leading edge.
        const mix = 1 - dx / (headLen + 1);
        const target = clampByte(bright + jitter);

        out[idx] = clampByte((out[idx] ?? 0) * (1 - mix * 0.85) + target * mix * 0.85);
        out[idx + 1] = clampByte((out[idx + 1] ?? 0) * (1 - mix * 0.85) + target * mix * 0.85);
        out[idx + 2] = clampByte((out[idx + 2] ?? 0) * (1 - mix * 0.85) + target * mix * 0.85);
      } else {
        // Dark envelope-recovery tail trailing right after the spark.
        const decay = 1 - (dx - headLen) / Math.max(1, length - headLen);
        const pull = decay * decay * 0.72;
        const dark = clampByte(24 + jitter);

        out[idx] = clampByte((out[idx] ?? 0) * (1 - pull) + dark * pull);
        out[idx + 1] = clampByte((out[idx + 1] ?? 0) * (1 - pull) + dark * pull);
        out[idx + 2] = clampByte((out[idx + 2] ?? 0) * (1 - pull) + dark * pull);
      }
    }
  }

  return rng;
}

/** What each scanline needs before its pixels: how far it slides, and how much snow covers it. */
interface Rows {
  readonly shifts: Int16Array;
  readonly noise: Float32Array;
}

/** Works out each scanline's horizontal shift and local tracking-bar noise density. Returns the generator's next seed. */
function shiftRows(
  { shifts, noise }: Rows,
  width: number,
  picture: TapePicture,
  variant: TapeVariant,
  seconds: number,
  seedStart: number,
): number {
  const height = shifts.length;
  let rng = seedStart;
  const headSwitchRows = Math.round(picture.headSwitch * height);
  const headSwitchStart = height - headSwitchRows;
  const bandHalf = Math.max(0.025, picture.bandWidth * 0.5);

  let ribbonShift = 0;

  for (let y = 0; y < height; y += 1) {
    const normY = y / height;
    let shift = Math.round(waveAt(normY, seconds, picture.wave, picture.band, variant) * width);

    // Distance to the traveling tracking / interference band (wraps cleanly at top/bottom).
    const rawDist = Math.abs(normY - picture.band);
    const bandDist = Math.min(rawDist, 1 - rawDist);
    const inBand = bandDist < bandHalf ? 1 - bandDist / bandHalf : 0;

    // Tracking bar scanline micro-jitter.
    if (inBand > 0 && picture.tear > 0) {
      rng = nextRng(rng);
      const chatter = ((rng & 255) / 255 - 0.5) * 2;

      shift += Math.round(chatter * inBand * picture.tear * width * (variant === 'signal-storm' ? 0.11 : 0.065));
    }

    // Sheared horizontal scanline ribbons for `'signal-storm'` interference hits.
    if (variant === 'signal-storm' && picture.tear > 0.25) {
      if (y % 7 === 0) {
        rng = nextRng(rng);
        const trigger = (rng & 255) / 255;

        ribbonShift =
          trigger < picture.tear * 0.45
            ? Math.round((((rng >>> 8) & 255) / 255 - 0.5) * 2 * picture.tear * width * 0.16)
            : 0;
      }

      shift += ribbonShift;
    }

    // Top-of-frame H-sync flagging curl.
    if (picture.flagging > 0 && normY < 0.26) {
      const flagCurve = (1 - normY / 0.26) ** 2;

      shift += Math.round(flagCurve * picture.flagging * width * 0.05 * Math.sin(seconds * 13 + normY * 6));
    }

    // Bottom VHS helical head-switching ragged strip.
    if (headSwitchRows > 0 && y >= headSwitchStart) {
      const depth = (y - headSwitchStart + 1) / headSwitchRows;

      rng = nextRng(rng);
      const rag = ((rng & 127) / 127 - 0.35) * 2;

      shift += Math.round((depth * depth * 0.14 + rag * 0.045 * depth) * width);
    }

    shifts[y] = shift;
    noise[y] = Math.min(
      0.95,
      picture.snow +
        (variant !== 'vertical-roll' ? inBand * picture.tear * 0.52 : inBand * 0.08) +
        (headSwitchRows > 0 && y >= headSwitchStart && y < headSwitchStart + 3 ? 0.42 : 0),
    );
  }

  return rng;
}

/**
 * Paints one row of the Vertical Blanking Interval: its black bar and the flickering VITC/teletext pulses. Returns the
 * generator's next seed.
 */
function paintBlanking(
  out: Uint8ClampedArray,
  outRow: number,
  width: number,
  vbiRow: number,
  vbiHeight: number,
  snow: number,
  seconds: number,
  seedStart: number,
): number {
  let rng = seedStart;
  const isVitcLine = vbiRow === 3 || vbiRow === 5;
  const isEdge = vbiRow === 0 || vbiRow === vbiHeight - 1;

  for (let x = 0; x < width; x += 1) {
    const dst = (outRow + x) * 4;

    rng = nextRng(rng);
    let v = isEdge ? 18 + (rng & 15) : 7 + (rng & 7);

    // Flickering closed-caption / VITC binary timecode pulses along two distinct VBI scanlines.
    if (isVitcLine && x > 14 && x < width - 14) {
      const pulseWidth = vbiRow === 3 ? x >> 2 : (x + 1) >> 1;
      const bit = (pulseWidth + vbiRow * 37 + Math.floor(seconds * 28) * 3) * 2654435761;

      if (bit >>> 28 > (vbiRow === 3 ? 10 : 11)) v = 108 + (rng & 55);
    }

    // Blend closing snow evenly over the VBI bar too so the final handoff stays seamless.
    if (snow > 0.25) {
      const grain = rng & 255;
      const mix = (snow - 0.25) * 0.9;

      v = v * (1 - mix) + grain * mix;
    }

    const clamped = clampByte(v);

    out[dst] = clamped;
    out[dst + 1] = clamped;
    out[dst + 2] = clamped;
    out[dst + 3] = 255;
  }

  return rng;
}

/**
 * Prepares the pixel-level analog malfunction renderer on a canvas sized to the clip's own dimensions.
 *
 * @param canvas - Destination overlay canvas inside the TV screen.
 * @param video - Playing video element providing live frames.
 * @param variant - Active paired malfunction profile.
 * @param drawCaptions - Draws the texts over each frame of the clip.
 * @returns Frame painter callback, or `null` when the clip has no decoded dimensions or 2D context fails.
 */
function tapePainter(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  variant: TapeVariant,
  drawCaptions: DrawCaptions,
): DrawTape | null {
  const { videoWidth: width, videoHeight: height } = video;

  if (width === 0 || height === 0) return null;

  const offscreen = document.createElement('canvas');

  for (const each of [canvas, offscreen]) {
    each.width = width;
    each.height = height;
  }

  const screen = canvas.getContext('2d');
  const frameCtx = offscreen.getContext('2d', { willReadFrequently: true });

  if (screen === null || frameCtx === null) return null;

  const output = screen.createImageData(width, height);
  const out = output.data;
  // Previous frame luma memory for subtle CRT phosphor persistence.
  const prevLuma = new Uint8Array(width * height);
  const rows: Rows = { shifts: new Int16Array(height), noise: new Float32Array(height) };

  let sourcePixels: Uint8ClampedArray = new Uint8ClampedArray(width * height * 4);
  let drawn = false;
  let frameTick = 0;

  // VBI blanking bar height (~8.5% of frame) exposed during vertical hold roll.
  const vbiHeight = Math.max(14, Math.round(height * 0.085));

  return (progress, seconds) => {
    const picture = tapePictureAt(progress, variant);

    if (!picture.frozen || !drawn) {
      frameCtx.drawImage(video, 0, 0, width, height);
      drawCaptions(frameCtx);
      sourcePixels = frameCtx.getImageData(0, 0, width, height).data;
      drawn = true;
    }

    frameTick += 1;

    let rng = nextRng(((seconds * 1000) | 0) ^ (frameTick * 0x9e37_79b9) ^ 0x517c_c1b7);

    // Interlaced field jitter on frozen VHS frames: odd and even fields alternate 1-2px vertically.
    const fieldParity = frameTick & 1;
    const freezeSlip = picture.frozen ? (fieldParity === 0 ? -1 : 1) + Math.round(Math.sin(seconds * 52) * 1.4) : 0;

    // Total vertical cycle includes the VBI black bar when vertical hold collapses.
    const hasVbi = variant === 'vertical-roll' && picture.roll > 0.002;
    const cycleHeight = hasVbi ? height + vbiHeight : height;

    const rollOffset = hasVbi
      ? Math.round(picture.roll * cycleHeight)
      : picture.roll > 0
        ? Math.round(picture.roll * height)
        : 0;

    const chromaPx = Math.round(picture.chroma * (variant === 'signal-storm' ? 9 : 6));
    const saturation = 1 - picture.colorKill;
    // VHS chroma horizontal low-pass filter factor (higher = softer, more smeared color).
    const chromaHold = 0.45 + picture.chroma * 0.32;
    const chromaTake = 1 - chromaHold;
    const phosphorTrail = variant === 'vertical-roll' ? 0.22 : 0.16;

    rng = shiftRows(rows, width, picture, variant, seconds, rng);

    // Main scanline pixel pass.
    for (let y = 0; y < height; y += 1) {
      const virtualY = wrapIndex(y + rollOffset, cycleHeight);
      const outRow = y * width;

      if (hasVbi && virtualY >= height) {
        rng = paintBlanking(out, outRow, width, virtualY - height, vbiHeight, picture.snow, seconds, rng);

        continue;
      }

      // Interlaced field bob on frozen frames (odd scanlines shift by 1px relative to even scanlines).
      const fieldOffset = picture.frozen && (y & 1) === fieldParity ? freezeSlip : Math.trunc(freezeSlip * 0.5);
      const srcY = wrapIndex(virtualY + fieldOffset, height);
      const srcRow = srcY * width;
      const shift = rows.shifts[y] ?? 0;
      const localSnow = rows.noise[y] ?? picture.snow;
      const scanWeight = (y & 1) === 0 ? 1 : 0.92;

      // 50 Hz AC mains hum luminance ripple band for `'vertical-roll'`.
      let humGain = 1;

      if (variant === 'vertical-roll') {
        const normY = y / height;
        const humWave = Math.sin((normY - picture.band) * Math.PI * 2);

        humGain = 1 + humWave * 0.14 * (0.4 + picture.bloom * 0.6);
      }

      // Subtle AGC brightness/contrast pulse on `'signal-storm'` hits.
      const agcGain =
        variant === 'signal-storm' ? 1 + picture.bloom * 0.22 * Math.sin(seconds * 31) : 1 + picture.bloom * 0.12;

      const rowGain = scanWeight * humGain * agcGain;
      const herringPhase = y * 0.68 + seconds * 26;
      const herringAmp = picture.herringbone * 28;
      const bloomBoost = picture.bloom * 0.34;

      // Reset horizontal low-pass chroma state at the left edge of each scanline.
      let crSmooth = 0;
      let cbSmooth = 0;

      for (let x = 0; x < width; x += 1) {
        const sx = wrapIndex(x + shift, width);
        const lumaIdx = (srcRow + sx) * 4;
        const sr = sourcePixels[lumaIdx] ?? 0;
        const sg = sourcePixels[lumaIdx + 1] ?? 0;
        const sb = sourcePixels[lumaIdx + 2] ?? 0;

        // Exact BT.601 luma at the unshifted-chroma scanline position.
        let luma = (77 * sr + 150 * sg + 29 * sb) >> 8;

        // Sample lagged red/blue chroma subcarriers and apply horizontal VHS low-pass smear.
        let cr = sr - luma;
        let cb = sb - luma;

        if (chromaPx > 0) {
          const rx = wrapIndex(sx + chromaPx, width);
          const bx = wrapIndex(sx - chromaPx, width);
          const rIdx = (srcRow + rx) * 4;
          const bIdx = (srcRow + bx) * 4;

          const rY =
            (77 * (sourcePixels[rIdx] ?? 0) +
              150 * (sourcePixels[rIdx + 1] ?? 0) +
              29 * (sourcePixels[rIdx + 2] ?? 0)) >>
            8;

          const bY =
            (77 * (sourcePixels[bIdx] ?? 0) +
              150 * (sourcePixels[bIdx + 1] ?? 0) +
              29 * (sourcePixels[bIdx + 2] ?? 0)) >>
            8;

          cr = (sourcePixels[rIdx] ?? 0) - rY;
          cb = (sourcePixels[bIdx + 2] ?? 0) - bY;
        }

        crSmooth = crSmooth * chromaHold + cr * chromaTake;
        cbSmooth = cbSmooth * chromaHold + cb * chromaTake;

        // CRT phosphor persistence: bright areas leave a subtle fading trail from the previous frame.
        const pixelIndex = outRow + x;
        const prev = prevLuma[pixelIndex] ?? 0;

        if (prev > luma) luma = luma + (prev - luma) * phosphorTrail;

        // CRT phosphor bloom lifts highlights softly during voltage sag / sync hits.
        if (bloomBoost > 0 && luma > 135) luma += (luma - 135) * bloomBoost;

        // Diagonal RF carrier herringbone interference shimmer (`'signal-storm'`).
        if (herringAmp > 0.5) luma += Math.sin(x * 0.44 + herringPhase) * herringAmp;

        luma *= rowGain;
        prevLuma[pixelIndex] = clampByte(luma);

        // Reconstruct RGB from luma + low-pass smeared chroma scaled by color-killer survival.
        let r = luma + crSmooth * saturation;
        let g = luma - (0.5094 * crSmooth + 0.1942 * cbSmooth) * saturation;
        let b = luma + cbSmooth * saturation;

        // Analog RF snow grain + occasional faint chroma-confetti specks during heavy storms.
        if (localSnow > 0.01) {
          rng = nextRng(rng);
          const snowSample = rng & 255;

          if (localSnow > 0.35 && ((rng >>> 8) & 15) === 0 && variant === 'signal-storm') {
            // Subtle SECAM/PAL chroma noise confetti speck inside heavy RF static.
            const tint = (rng >>> 12) & 3;

            r = r * (1 - localSnow) + (tint === 0 ? 235 : snowSample) * localSnow;
            g = g * (1 - localSnow) + (tint === 1 ? 215 : snowSample) * localSnow;
            b = b * (1 - localSnow) + (tint === 2 ? 240 : snowSample) * localSnow;
          } else {
            const keep = 1 - localSnow;

            r = r * keep + snowSample * localSnow;
            g = g * keep + snowSample * localSnow;
            b = b * keep + snowSample * localSnow;
          }
        }

        const dst = pixelIndex * 4;

        out[dst] = clampByte(r);
        out[dst + 1] = clampByte(g);
        out[dst + 2] = clampByte(b);
        out[dst + 3] = 255;
      }
    }

    stampComets(out, width, height, picture, variant, rng);
    screen.putImageData(output, 0, 0);
  };
}

/** The picture of the clip as it breaks down, its texts in it. */
export interface BrokenPicture {
  /** Draws one moment on the canvas, once both the canvas and the clip's first frame are there. */
  readonly paint: (canvas: HTMLCanvasElement | null, progress: number, seconds: number) => void;
  /** Gives the page its texts back. */
  readonly clear: () => void;
}

/**
 * Breaks the clip's picture down with the texts over it.
 *
 * @param tv - The TV, which holds the texts. Marked `data-captions="painted"` while the picture has them.
 * @param video - The clip, whose speed the ticker follows.
 * @param variant - The malfunction.
 * @returns What draws each moment, and what puts the page's texts back.
 */
export function breakPicture(tv: HTMLElement, video: HTMLVideoElement, variant: TapeVariant): BrokenPicture {
  const ticker = tv.querySelector('[data-slot="hero-tv-ticker-track"]')?.getAnimations() ?? [];
  const drawCaptions = captionPainter(tv, video);
  let draw: DrawTape | null = null;

  return {
    paint(canvas, progress, seconds) {
      for (const animation of ticker) animation.playbackRate = video.playbackRate;

      // Cut before its first frame, the clip has no picture yet.
      if (canvas !== null) draw ??= tapePainter(canvas, video, variant, drawCaptions);

      if (draw === null) return;

      draw(progress, seconds);
      // Only once the picture holds them: hidden any sooner, the texts would blink.
      tv.dataset['captions'] = 'painted';
    },
    clear() {
      delete tv.dataset['captions'];
    },
  };
}
