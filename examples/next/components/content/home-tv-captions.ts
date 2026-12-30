/**
 * The texts over the hero TV's clip, drawn into its picture as it breaks down (`home-hero-tv.tsx`): the badge at the
 * top and the ticker at the bottom.
 *
 *     texts of the page ──their boxes, as the clip covers the screen──> the clip's own pixels ──> `tapePainter`
 *
 * Key design decision: they join the picture before the malfunction works on it, and so roll, tear, freeze and lose
 * their colors with it. Left above, they stayed straight and still over a picture that was falling apart. Their places
 * are read from the page at each frame: nothing jumps as one takes over from the other.
 */

/** Draws the texts over a frame of the clip, in the clip's pixels. */
export type DrawCaptions = (frame: CanvasRenderingContext2D) => void;

/**
 * Prepares the drawing of the texts.
 *
 * @param tv - The TV, which holds the badge and the ticker.
 * @param video - The clip, which covers the screen.
 * @returns What draws them on a frame as large as the clip.
 */
export function captionPainter(tv: HTMLElement, video: HTMLVideoElement): DrawCaptions {
  return (frame) => {
    const screen = video.getBoundingClientRect();
    const { videoWidth, videoHeight } = video;
    const scale = Math.max(screen.width / videoWidth, screen.height / videoHeight);

    if (!(scale > 0)) return;

    const left = screen.left + (screen.width - videoWidth * scale) / 2;
    const top = screen.top + (screen.height - videoHeight * scale) / 2;

    const placeOf = (element: Element) => {
      const box = element.getBoundingClientRect();

      return {
        x: (box.left - left) / scale,
        y: (box.top - top) / scale,
        width: box.width / scale,
        height: box.height / scale,
      };
    };

    const shade = (element: Element, solid: number, strength: number, atTop: boolean): void => {
      const { y, height } = placeOf(element);
      const from = atTop ? 0 : videoHeight;
      const to = atTop ? y + height : y;
      const gradient = frame.createLinearGradient(0, from, 0, to);
      const dark = `rgb(0 0 0 / ${String(strength)})`;

      gradient.addColorStop(0, dark);
      gradient.addColorStop(solid, dark);
      gradient.addColorStop(1, 'rgb(0 0 0 / 0)');
      frame.fillStyle = gradient;
      frame.fillRect(0, Math.min(from, to), videoWidth, Math.abs(to - from));
    };

    const write = (element: Element): void => {
      const { x, y, height } = placeOf(element);
      const { color, fontFamily, fontSize, fontWeight, letterSpacing } = getComputedStyle(element);

      frame.font = `${fontWeight} ${String(Number.parseFloat(fontSize) / scale)}px ${fontFamily}`;
      frame.letterSpacing = `${String((Number.parseFloat(letterSpacing) || 0) / scale)}px`;
      frame.textBaseline = 'middle';
      frame.fillStyle = color;
      frame.fillText(element.textContent, x, y + height / 2);
    };

    const badge = tv.querySelector('[data-slot="hero-tv-hud"]');
    const ticker = tv.querySelector('[data-slot="hero-tv-ticker"]');

    frame.save();

    if (badge !== null) {
      shade(badge, 0, 0.58, true);

      for (const part of badge.querySelectorAll('[data-slot="hero-tv-live"] > span')) {
        if (part.textContent !== '') {
          write(part);

          continue;
        }

        const { x, y, width, height } = placeOf(part);

        frame.fillStyle = getComputedStyle(part).backgroundColor;
        frame.beginPath();
        frame.arc(x + width / 2, y + height / 2, width / 2, 0, Math.PI * 2);
        frame.fill();
      }
    }

    if (ticker !== null) {
      shade(ticker, 0.72, 1, false);

      for (const copy of ticker.querySelectorAll('[data-slot="hero-tv-ticker-track"] > span')) write(copy);
    }

    frame.restore();
  };
}
