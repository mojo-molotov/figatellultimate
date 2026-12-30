/**
 * The picture of the hero TV's clip while its tape gives up (`home-hero-tv.tsx`): drawn row by row over the video.
 *
 *     video ──unless frozen──> last frame ──each row shifted by `waveAt`──> canvas ──> its ghost, then the torn band
 *
 * Key design decision: a canvas and not an SVG filter, which browsers do not all apply to a playing video.
 */
import { tapePictureAt, waveAt } from './home-tv-state';

/** Rows moved together: fine enough for a smooth wave, at the size the clip was filmed. */
const ROWS = 2;

/** Draws one moment of the tape. */
export type DrawTape = (progress: number, seconds: number) => void;

/**
 * Prepares the drawing of a clip on a canvas, brought to the clip's own size.
 *
 * @param canvas - Where to draw.
 * @param video - The clip, already playing.
 * @returns What draws a moment of it, or `null` where the clip has no picture or the browser cannot draw.
 */
export function tapePainter(canvas: HTMLCanvasElement, video: HTMLVideoElement): DrawTape | null {
  const { videoWidth: width, videoHeight: height } = video;
  const last = document.createElement('canvas');

  if (width === 0 || height === 0) return null;

  for (const each of [canvas, last]) {
    each.width = width;
    each.height = height;
  }

  const screen = canvas.getContext('2d');
  const frame = last.getContext('2d');

  if (screen === null || frame === null) return null;

  let drawn = false;

  return (progress, seconds) => {
    const { frozen, wave, band } = tapePictureAt(progress);

    if (!frozen || !drawn) {
      frame.drawImage(video, 0, 0, width, height);
      drawn = true;
    }

    // A stuck picture trembles up and down.
    const slip = frozen ? Math.round(Math.sin(seconds * 70) * 3) : 0;

    for (let y = 0; y < height; y += ROWS) {
      const from = (y + slip + height) % height;
      const shift = Math.round(waveAt(y / height, seconds, wave, band) * width);

      screen.drawImage(last, 0, from, width, ROWS, shift, y, width, ROWS);

      // What leaves on one side comes back on the other: no hole at the edges.
      if (shift !== 0) screen.drawImage(last, 0, from, width, ROWS, shift - Math.sign(shift) * width, y, width, ROWS);
    }

    screen.globalAlpha = 0.3;
    screen.drawImage(canvas, Math.round(wave * width * 0.6), 0);
    screen.globalAlpha = 1;

    // The torn band is streaked with white.
    screen.fillStyle = 'rgb(255 255 255 / 0.55)';

    for (let streak = 0; streak < 14; streak += 1) {
      screen.fillRect(
        Math.random() * width,
        (band + (Math.random() - 0.5) * 0.08) * height,
        12 + Math.random() * 70,
        1,
      );
    }
  };
}
