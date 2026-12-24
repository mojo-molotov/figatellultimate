/**
 * The contrast of a text with what is really drawn behind it, for what axe leaves out: over a gradient, a blur or a
 * pseudo-element, axe says that it could not tell, and a check that reads its failures alone stays green.
 *
 *     axe ──> the texts it could not measure ──> their ink and their lines
 *     the page, its text made invisible ──> a picture of the window ──> the pixels behind each line
 *                                                       ──> the least favorable of them against the ink
 *
 * Key design decisions:
 *     - The window's picture, one step of scroll after the other, rather than one of the whole page: a background fixed
 *       to the window is not where a tall picture would draw it.
 *     - The fill of the text alone is hidden: its `color` stays, which a background may be drawn from.
 *     - The least favorable hundredth of the pixels, not the very worst one: a single pixel is no obstacle to reading.
 *     - `calibrate` measures the texts axe did measure: the two have to agree there before the rest is believed.
 *
 * Limitation: what moves is measured where it stands, and a text cut out of its own background (`background-clip`) has
 * no single ink: it is returned as unseen.
 */
import type { AxeResults, ElementContext, RunOptions } from 'axe-core';
import type { Page } from 'playwright';

declare global {
  // axe-core, injected into a page for its checks, and the texts it left to be measured on a picture.
  interface Window {
    readonly axe: { run: (context: ElementContext, options: RunOptions) => Promise<AxeResults> };
    __texts?: {
      readonly element: HTMLElement;
      worst: number | undefined;
      readonly axe: number | undefined;
      /** The color axe read, `#rrggbb`. */
      readonly color: string | undefined;
    }[];
  }
}

/** A text whose contrast was measured on the picture. */
export interface Measured {
  readonly text: string;
  readonly ratio: number;
  /** What WCAG AA asks: 3 for a large text, 4.5 for any other. */
  readonly needed: number;
  /** What axe found, when it could tell. */
  readonly axe: number | undefined;
}

/** What a page's texts gave. */
export interface Contrasts {
  readonly measured: readonly Measured[];
  /** The texts that no step of the scroll showed. */
  readonly unseen: readonly string[];
}

const HIDDEN = `*, *::before, *::after {
  -webkit-text-fill-color: transparent !important;
  text-decoration-color: transparent !important;
  text-shadow: none !important;
  transition: none !important;
}`;

/**
 * Measures the texts of a page on its picture. The page needs axe injected, and motion reduced.
 *
 * @param page - The page, as it is to be measured.
 * @param options - `within`, a selector to stay in; `calibrate`, to take the texts axe measured rather than those it
 *     could not.
 * @returns Each text's contrast, and those never seen.
 */
export async function contrastsOf(
  page: Page,
  { within = 'body', calibrate = false }: { readonly within?: string; readonly calibrate?: boolean } = {},
): Promise<Contrasts> {
  const count = await page.evaluate(
    async ([selector, isCalibrating]) => {
      const results = await window.axe.run(
        { include: [[selector]] },
        { runOnly: ['color-contrast'], elementRef: true },
      );

      window.__texts = (isCalibrating ? results.passes : results.incomplete)
        .flatMap((rule) => rule.nodes)
        .flatMap(({ element, any }) => {
          const data: unknown = any[0]?.data;
          const ratio = typeof data === 'object' && data !== null && 'contrastRatio' in data ? data.contrastRatio : 0;

          return element instanceof HTMLElement
            ? [
                {
                  element,
                  worst: undefined,
                  axe: typeof ratio === 'number' && ratio > 0 ? ratio : undefined,
                  color:
                    typeof data === 'object' && data !== null && 'fgColor' in data ? String(data.fgColor) : undefined,
                },
              ]
            : [];
        });

      return window.__texts.length;
    },
    [within, calibrate] as const,
  );

  if (count === 0) return { measured: [], unseen: [] };

  const { height, total } = await page.evaluate(() => ({
    height: window.innerHeight,
    total: document.documentElement.scrollHeight,
  }));

  const picture = async (): Promise<void> => {
    const style = await page.addStyleTag({ content: HIDDEN });
    const image = (await page.screenshot({ scale: 'css' })).toString('base64');

    await style.evaluate((node) => {
      if (node instanceof Element) node.remove();
    });
    await page.evaluate(readPicture, image);
  };

  for (let top = 0; top < total; top += Math.round(height * 0.7)) {
    const isNeeded = await page.evaluate((y) => {
      window.scrollTo({ top: y, behavior: 'instant' });

      return window.__texts?.some(({ element, worst }) => {
        const { top: from, bottom } = element.getBoundingClientRect();

        return worst === undefined && bottom > 0 && from < window.innerHeight;
      });
    }, top);

    if (isNeeded === true) await picture();
  }

  // What the window alone never shows whole: under a bar at each step, or scrolled out sideways in a block of code.
  for (let index = 0; index < count; index += 1) {
    const isNeeded = await page.evaluate((place) => {
      const entry = window.__texts?.[place];

      if (entry === undefined || entry.worst !== undefined) return false;

      entry.element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });

      return true;
    }, index);

    if (isNeeded) await picture();
  }

  return page.evaluate(() => {
    const texts = window.__texts ?? [];
    const nameOf = (element: Element): string => (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);

    return {
      measured: texts.flatMap(({ element, worst, axe }) => {
        if (worst === undefined) return [];

        const { fontSize, fontWeight } = getComputedStyle(element);
        const size = Number.parseFloat(fontSize);
        const isLarge = size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700);

        return [{ text: nameOf(element), ratio: Math.round(worst * 100) / 100, needed: isLarge ? 3 : 4.5, axe }];
      }),
      unseen: texts.filter(({ worst }) => worst === undefined).map(({ element }) => nameOf(element)),
    };
  });
}

/** Runs in the page: compares each text in the window with the pixels of the picture behind its lines. */
async function readPicture(picture: string): Promise<void> {
  const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob());
  const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true });
  const ink = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });

  if (context === null || ink === null) throw new Error('no 2d context');

  context.drawImage(bitmap, 0, 0);

  const light = (channels: readonly number[]): number => {
    const [red = 0, green = 0, blue = 0] = channels.map((channel) => {
      const part = channel / 255;

      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };

  for (const entry of window.__texts ?? []) {
    const { element } = entry;
    const style = getComputedStyle(element);

    if (entry.worst !== undefined || style.backgroundClip.includes('text')) continue;

    // Any color a stylesheet can write, as the screen draws it.
    ink.clearRect(0, 0, 1, 1);
    ink.fillStyle = style.color;
    ink.fillRect(0, 0, 1, 1);

    const [red = 0, green = 0, blue = 0, alpha = 0] = ink.getImageData(0, 0, 1, 1).data;
    const color = `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;

    // A table of contents lights the section on screen: its link may no longer be in the color axe read.
    if (entry.axe !== undefined && alpha === 255 && color !== entry.color) continue;

    let strength = alpha / 255;
    // What shows of it: the window, less what a scrolling parent hides.
    let box = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };

    for (let parent: Element | null = element; parent !== null; parent = parent.parentElement) {
      const { opacity, overflowX, overflowY } = getComputedStyle(parent);

      strength *= Number(opacity);

      if (parent === element || (overflowX === 'visible' && overflowY === 'visible')) continue;

      if (parent === document.body || parent === document.documentElement) continue;

      // Inside its border, which would pass for the background of a line cut there.
      const outer = parent.getBoundingClientRect();
      const left = outer.left + parent.clientLeft;
      const top = outer.top + parent.clientTop;

      box = {
        left: Math.max(box.left, left),
        top: Math.max(box.top, top),
        right: Math.min(box.right, left + parent.clientWidth),
        bottom: Math.min(box.bottom, top + parent.clientHeight),
      };
    }

    const ratios: number[] = [];

    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || (node.textContent ?? '').trim() === '') continue;

      const range = document.createRange();

      range.selectNodeContents(node);

      for (const line of range.getClientRects()) {
        const left = Math.ceil(Math.max(line.left, box.left));
        const top = Math.ceil(Math.max(line.top, box.top));
        const width = Math.floor(Math.min(line.right, box.right)) - left;
        const height = Math.floor(Math.min(line.bottom, box.bottom)) - top;

        // A line cut by the window is measured at another step. A title may clip a pixel or two of its own.
        if (width < 1 || height < line.height * 0.8) continue;

        // Both ends and the middle: a button may cover the end of a line alone.
        const isCovered = [left + 1, left + width / 2, left + width - 1].some((x) => {
          const over = document.elementFromPoint(x, top + height / 2);

          return over === null || !(element.contains(over) || over.contains(element));
        });

        if (isCovered) continue;

        const { data } = context.getImageData(left, top, width, height);

        for (let index = 0; index < data.length; index += 4) {
          const behind = [data[index] ?? 0, data[index + 1] ?? 0, data[index + 2] ?? 0];

          const seen = [red, green, blue].map(
            (channel, place) => channel * strength + (behind[place] ?? 0) * (1 - strength),
          );

          const [high = 0, low = 0] = [light(seen), light(behind)].sort((one, other) => other - one);

          ratios.push((high + 0.05) / (low + 0.05));
        }
      }
    }

    ratios.sort((one, other) => one - other);
    entry.worst = ratios[Math.floor(ratios.length / 100)];
  }
}
