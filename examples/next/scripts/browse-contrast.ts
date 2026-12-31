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
 *     - A text is done once each of its lines was seen whole and uncovered, at one step or over several: a paragraph
 *       half under a bar, or a line of code scrolled out sideways, is not judged on the part that showed.
 *     - While its lines are read, the text answers the pointer: drawn with `pointer-events: none`, it would pass for
 *       covered by what lies beneath. A decoration over it that ignores the pointer stays out of the test: what it
 *       draws is in the picture, as the background the text is read against.
 *     - Each step waits for what a scroll starts (images loaded on the way, a bar that turns opaque), and the page's
 *       height is read again: what it adds is reached too.
 *     - A field (`input`, `textarea`, `select`) has no text node: what it shows is measured inside its padding.
 *
 * Invariants, checked by the scenarios of `browse.ts`:
 *     - Both measures agree where axe could tell, on more than a hundred texts ("Code contrast across themes").
 *     - Every text axe left out is measured, and passes ("Full pages pass axe").
 *
 * Limitations: what moves is measured where it stands; a page that grows as it is scrolled stops the measure after a
 * few hundred steps, with an error; a text cut out of its own background (`background-clip`) has no single ink: it is
 * returned as unseen, which fails both scenarios until it is measured another way.
 */
import type { AxeResults, ElementContext, RunOptions } from 'axe-core';
import type { Page } from 'playwright';

import { frames } from './browse-waits.ts';

declare global {
  // axe-core, injected into a page for its checks, and the texts it left to be measured on a picture.
  interface Window {
    readonly axe: { run: (context: ElementContext, options: RunOptions) => Promise<AxeResults> };
    __texts?: {
      readonly element: HTMLElement;
      /** The lines already measured, `<text node>:<line>`, and what their pixels gave. */
      readonly seen: Set<string>;
      readonly ratios: number[];
      /** Every line of it measured. */
      done: boolean;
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

/** Steps of scroll before a page is taken for one that grows without end. */
const MAX_STEPS = 200;

const HIDDEN = `*, *::before, *::after, *::placeholder {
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
 *
 * @example
 * const { measured, unseen } = await contrastsOf(page, { within: '[data-slot="code-block-pre"]' });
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
                  seen: new Set<string>(),
                  ratios: [],
                  done: false,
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

  const height = await page.evaluate(() => window.innerHeight);

  // What a scroll starts: images loaded as they come near, a bar or a highlight that follows the scroll.
  const settle = async (): Promise<void> => {
    await frames(page);
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images]
          .filter((image) => {
            // A hidden lazy image may never load: nobody sees it, and waiting for it would never end.
            if (image.complete || !image.checkVisibility({ visibilityProperty: true })) return false;

            const { top, bottom, left, right, width, height } = image.getBoundingClientRect();

            return (
              width > 0 && height > 0 && bottom > 0 && top < window.innerHeight && right > 0 && left < window.innerWidth
            );
          })
          .map(async (image) =>
            Promise.race([
              image.decode().catch(() => undefined),
              new Promise((_, reject) => {
                setTimeout(() => {
                  reject(new Error(`An image in view never loaded: ${image.currentSrc || image.src}`));
                }, 15_000);
              }),
            ]),
          ),
      );
    });
    await frames(page);
  };

  const picture = async (): Promise<void> => {
    const style = await page.addStyleTag({ content: HIDDEN });
    const image = (await page.screenshot({ scale: 'css' })).toString('base64');

    await style.evaluate((node) => {
      if (node instanceof Element) node.remove();
    });
    await page.evaluate(readPicture, { picture: image, isCalibrating: calibrate });
  };

  for (let top = 0, step = 0; ; top += Math.round(height * 0.7), step += 1) {
    const total = await page.evaluate(() => document.documentElement.scrollHeight);

    if (top >= total) break;

    // A page that grows as it is scrolled would never end.
    if (step >= MAX_STEPS) throw new Error(`the page still grows after ${String(MAX_STEPS)} steps of scroll`);

    await page.evaluate((y) => {
      window.scrollTo({ top: y, behavior: 'instant' });
    }, top);
    await settle();

    const isNeeded = await page.evaluate(() =>
      window.__texts?.some(({ element, done }) => {
        const { top: from, bottom } = element.getBoundingClientRect();

        return !done && bottom > 0 && from < window.innerHeight;
      }),
    );

    if (isNeeded === true) await picture();
  }

  // What the window alone never shows whole: under a bar at each step, or scrolled out sideways in a block of code.
  for (let index = 0; index < count; index += 1) {
    const isNeeded = await page.evaluate((place) => {
      const entry = window.__texts?.[place];

      if (entry === undefined || entry.done) return false;

      entry.element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });

      return true;
    }, index);

    if (isNeeded) {
      await settle();
      await picture();
    }
  }

  return page.evaluate(() => {
    const texts = window.__texts ?? [];
    const nameOf = (element: Element): string => (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);

    // The least favorable hundredth of every pixel seen; a text no step showed whole keeps what its lines gave.
    const worstOf = (ratios: readonly number[]): number | undefined =>
      [...ratios].sort((one, other) => one - other)[Math.floor(ratios.length / 100)];

    return {
      measured: texts.flatMap(({ element, ratios, axe }) => {
        const worst = worstOf(ratios);

        if (worst === undefined) return [];

        const { fontSize, fontWeight } = getComputedStyle(
          element,
          element.matches(':placeholder-shown') ? '::placeholder' : null,
        );

        const size = Number.parseFloat(fontSize);
        const isLarge = size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700);

        return [{ text: nameOf(element), ratio: Math.round(worst * 100) / 100, needed: isLarge ? 3 : 4.5, axe }];
      }),
      unseen: texts.filter(({ ratios }) => ratios.length === 0).map(({ element }) => nameOf(element)),
    };
  });
}

/** Runs in the page: compares each text in the window with the pixels of the picture behind its lines. */
async function readPicture({ picture, isCalibrating }: { picture: string; isCalibrating: boolean }): Promise<void> {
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

    if (entry.done || style.backgroundClip.includes('text')) continue;

    // Any color a stylesheet can write, as the screen draws it.
    ink.clearRect(0, 0, 1, 1);
    const placeholder = element.matches(':placeholder-shown') ? getComputedStyle(element, '::placeholder') : null;

    ink.fillStyle = placeholder?.color ?? style.color;
    ink.fillRect(0, 0, 1, 1);

    const [red = 0, green = 0, blue = 0, alpha = 0] = ink.getImageData(0, 0, 1, 1).data;
    const color = `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;

    // A table of contents lights the section on screen: its link may no longer be in the color axe read, which a
    // calibration compares with. Measured for itself, a text is measured in the color it has.
    if (isCalibrating && entry.axe !== undefined && alpha === 255 && color !== entry.color) continue;

    let strength = (alpha / 255) * Number(placeholder?.opacity ?? 1);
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

    let lines = 0;
    const pointer = element.style.getPropertyValue('pointer-events');
    const priority = element.style.getPropertyPriority('pointer-events');

    element.style.setProperty('pointer-events', 'auto', 'important');

    // A field has no text of its own in the page: what it shows is drawn inside its padding.
    const isField =
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement;

    const field = (): DOMRect => {
      const outer = element.getBoundingClientRect();

      const inset = (side: 'Left' | 'Right' | 'Top' | 'Bottom'): number =>
        Number.parseFloat(style.getPropertyValue(`padding-${side.toLowerCase()}`)) +
        Number.parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`));

      return new DOMRect(
        outer.left + inset('Left'),
        outer.top + inset('Top'),
        outer.width - inset('Left') - inset('Right'),
        outer.height - inset('Top') - inset('Bottom'),
      );
    };

    const texts = isField
      ? [[field()]]
      : [...element.childNodes].map((node) => {
          if (node.nodeType !== Node.TEXT_NODE || (node.textContent ?? '').trim() === '') return [];

          const range = document.createRange();

          range.selectNodeContents(node);

          return [...range.getClientRects()];
        });

    for (const [place, rects] of texts.entries()) {
      for (const [number, line] of rects.entries()) {
        const key = `${String(place)}:${String(number)}`;

        lines += 1;

        if (entry.seen.has(key)) continue;

        const left = Math.ceil(Math.max(line.left, box.left));
        const top = Math.ceil(Math.max(line.top, box.top));
        const width = Math.floor(Math.min(line.right, box.right)) - left;
        const height = Math.floor(Math.min(line.bottom, box.bottom)) - top;

        if (width <= 0 || height <= 0) continue;

        // A line cut by the window or scrolled out sideways is measured at another step; one wider than what can show
        // of it, once it fills that. A title may clip a pixel or two of its own.
        if (width < Math.min(line.width, box.right - box.left) - 2 || height < line.height * 0.8) continue;

        // Both ends and the middle: a button may cover the end of a line alone.
        const isCovered = [left + 1, left + width / 2, left + width - 1].some((x) => {
          const over = document.elementFromPoint(x, top + height / 2);

          return over === null || !(element.contains(over) || over.contains(element));
        });

        if (isCovered) continue;

        const { data } = context.getImageData(left, top, width, height);

        entry.seen.add(key);

        for (let index = 0; index < data.length; index += 4) {
          const behind = [data[index] ?? 0, data[index + 1] ?? 0, data[index + 2] ?? 0];

          const seen = [red, green, blue].map(
            (channel, place) => channel * strength + (behind[place] ?? 0) * (1 - strength),
          );

          const [high = 0, low = 0] = [light(seen), light(behind)].sort((one, other) => other - one);

          entry.ratios.push((high + 0.05) / (low + 0.05));
        }
      }
    }

    element.style.setProperty('pointer-events', pointer, priority);
    entry.done = lines > 0 && entry.seen.size === lines;
  }
}
