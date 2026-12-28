'use client';

/**
 * Example-only framed showcase switcher on the home page:
 * - Desktop (`>= 1024px`): dual-column retro-screen preview on the left + 3x3 numbered selector grid on the right,
 *   global `1`–`9` shortcuts guarded against inputs and modifier keys, and a brief 150 ms low-res static-noise
 *   `<canvas>` burst between selections (disabled under `prefers-reduced-motion: reduce`).
 * - Mobile (`< 1024px`): lightweight horizontal scrollable card strip with zero canvas loops and zero digit listeners.
 * - Without JS / in print: readable static list of all 9 showcase entries.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';

import {
  channelIndexForKeyEvent,
  formatChannelNumber,
  isEditableElement,
  STATIC_BURST_MS,
} from './home-showcase-state';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const NOISE_WIDTH = 120;
const NOISE_HEIGHT = 72;

/** One showcase channel entry localized in `messages/fr.ts` and `messages/en.ts`. */
export interface ShowcaseItem {
  readonly title: string;
  readonly badge: string;
  readonly summary: string;
  readonly detail: string;
}

/** Localized copy rendered by `<HomeShowcase>`. */
export interface HomeShowcaseCopy {
  readonly title: string;
  readonly lead: string;
  readonly shortcutHint: string;
  readonly gridLabel: string;
  readonly items: readonly [ShowcaseItem, ...ShowcaseItem[]];
}

/**
 * Framed showcase switcher with desktop 3x3 channel selector, `1`–`9` shortcuts and brief canvas static burst.
 *
 * @param props - Localized showcase entries and labels.
 * @returns The showcase section (`data-slot="home-showcase"`).
 */
export function HomeShowcase({ copy }: { readonly copy: HomeShowcaseCopy }): ReactNode {
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [burstTick, setBurstTick] = useState(0);
  const [bursting, setBursting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstFrameRef = useRef<number | null>(null);

  const selectChannel = useCallback(
    (nextIndex: number): void => {
      if (nextIndex < 0 || nextIndex >= copy.items.length) return;

      setActiveIndex(nextIndex);

      if (desktop && !reducedMotion) {
        setBursting(true);
        setBurstTick((tick) => tick + 1);
      }
    },
    [copy.items.length, desktop, reducedMotion],
  );

  const handleSectionKeyDown = (event: ReactKeyboardEvent<HTMLElement>): void => {
    if (!desktop || event.defaultPrevented || event.nativeEvent.isComposing) return;

    const target = event.target instanceof HTMLElement ? event.target : null;

    if (target?.closest('[role="dialog"], dialog[open]') !== null && target !== null) return;

    const ariaRole = target?.getAttribute('role');
    const isAriaEditable = ariaRole === 'textbox' || ariaRole === 'searchbox' || ariaRole === 'combobox';
    const editableTarget = isAriaEditable || isEditableElement(target?.tagName, target?.isContentEditable ?? false);

    const channel = channelIndexForKeyEvent(
      {
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        altKey: event.altKey,
        editableTarget,
      },
      copy.items.length,
    );

    if (channel !== null) selectChannel(channel);
  };

  useEffect(() => {
    if (burstTick === 0 || !desktop || reducedMotion) return undefined;

    const canvas = canvasRef.current;

    if (canvas === null) return undefined;

    const ctx = canvas.getContext('2d');

    if (ctx === null) return undefined;

    let start: number | null = null;

    const drawNoise = (now: number): void => {
      if (start === null) start = now;

      const elapsed = now - start;

      if (elapsed >= STATIC_BURST_MS) {
        ctx.clearRect(0, 0, NOISE_WIDTH, NOISE_HEIGHT);
        burstFrameRef.current = null;
        setBursting(false);

        return;
      }

      const image = ctx.createImageData(NOISE_WIDTH, NOISE_HEIGHT);
      const pixels = image.data;

      for (let offset = 0; offset < pixels.length; offset += 4) {
        const shade = Math.floor(Math.random() * 255);

        pixels[offset] = shade;
        pixels[offset + 1] = shade;
        pixels[offset + 2] = shade;
        pixels[offset + 3] = 155;
      }

      ctx.putImageData(image, 0, 0);
      burstFrameRef.current = window.requestAnimationFrame(drawNoise);
    };

    burstFrameRef.current = window.requestAnimationFrame(drawNoise);

    return () => {
      if (burstFrameRef.current !== null) {
        window.cancelAnimationFrame(burstFrameRef.current);
        burstFrameRef.current = null;
      }

      ctx.clearRect(0, 0, NOISE_WIDTH, NOISE_HEIGHT);
    };
  }, [burstTick, desktop, reducedMotion]);

  const activeItem = copy.items[activeIndex] ?? copy.items[0];

  return (
    <section data-slot="home-showcase" aria-labelledby="home-showcase-title" onKeyDown={handleSectionKeyDown}>
      <div data-slot="showcase-header">
        <div>
          <h3 data-slot="mdx-h3" id="home-showcase-title">
            {copy.title}
          </h3>
          <p data-slot="mdx-p">{copy.lead}</p>
        </div>
        {desktop ? <span data-slot="showcase-hint">{copy.shortcutHint}</span> : null}
      </div>

      <div data-slot="showcase-interactive">
        {desktop ? (
          <div data-slot="showcase-desktop">
            <div data-slot="showcase-screen" role="status">
              <div data-slot="showcase-screen-top">
                <b>CH {formatChannelNumber(activeIndex)}</b>
                <span>{activeItem.badge}</span>
              </div>
              <strong data-slot="showcase-screen-title">{activeItem.title}</strong>
              <p data-slot="mdx-p">{activeItem.summary}</p>
              <p data-slot="showcase-screen-detail">{activeItem.detail}</p>
              {!reducedMotion ? (
                <canvas
                  ref={canvasRef}
                  data-slot="showcase-static"
                  data-bursting={bursting ? 'true' : 'false'}
                  width={NOISE_WIDTH}
                  height={NOISE_HEIGHT}
                  aria-hidden="true"
                />
              ) : null}
            </div>

            <div data-slot="showcase-grid" role="group" aria-label={copy.gridLabel}>
              {copy.items.map((item, index) => {
                const selected = index === activeIndex;

                return (
                  <button
                    key={item.title}
                    type="button"
                    data-slot="showcase-tile"
                    aria-pressed={selected}
                    onClick={() => selectChannel(index)}
                  >
                    <b>{formatChannelNumber(index)}</b>
                    <span>{item.title}</span>
                    <small>{item.badge}</small>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div data-slot="showcase-mobile">
            {copy.items.map((item, index) => (
              <article key={item.title} data-slot="showcase-card">
                <div>
                  <b>{formatChannelNumber(index)}</b>
                  <span>{item.badge}</span>
                </div>
                <strong>{item.title}</strong>
                <p data-slot="mdx-p">{item.summary}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      <ul data-slot="showcase-static-list">
        {copy.items.map((item, index) => (
          <li key={item.title} data-slot="mdx-li">
            <strong>
              {formatChannelNumber(index)} · {item.title}
            </strong>{' '}
            ({item.badge}) — {item.summary}
          </li>
        ))}
      </ul>
    </section>
  );
}
