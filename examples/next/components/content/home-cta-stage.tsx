'use client';

/**
 * Example-only hero CTA staging: places a big Corsicamon mascot behind the primary CTA at lower-chest / arm height.
 * On desktop (`>= 1024px`, fine pointer, motion allowed), hover or keyboard focus reveals a radial sunburst masked
 * cleanly by Napoleon's silhouette (bottom-anchored, hooves cropped out, strictly behind all page content) and plays
 * a spiral of comic benefit bubbles that spring in and fly into the button. Mobile and reduced-motion views stay light
 * and static with concise highlight chips.
 */
import { DESKTOP_MEDIA, REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

import { CallToAction } from './call-to-action';
import {
  bubbleFlightVector,
  bubblePhasesForStep,
  CTA_BUBBLE_ARC,
  HERO_MASCOT,
  NAPOLEON_SILHOUETTE,
  shouldRunHeroChoreography,
  type BubblePhase,
} from './home-cta-stage-state';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const REVEAL_STAGGER_MS = 140;
const HOLD_BEFORE_ABSORB_MS = 950;
const ABSORB_STAGGER_MS = 130;

const subscribeNever = (): (() => void) => () => {};
const getBody = (): HTMLElement => document.body;
const getNoBody = (): undefined => undefined;

interface BubbleStyle extends CSSProperties {
  readonly '--bubble-x': string;
  readonly '--bubble-y': string;
  readonly '--bubble-rotate': string;
  readonly '--dx': string;
  readonly '--dy': string;
}

interface SunburstRaysStyle extends CSSProperties {
  readonly '--silhouette-image': string;
  readonly '--silhouette-crop': string;
}

const SILHOUETTE_CROP_RATIO = Number(
  (((1 - NAPOLEON_SILHOUETTE.visibleHeightRatio) * NAPOLEON_SILHOUETTE.height) / NAPOLEON_SILHOUETTE.width).toFixed(4),
);

const SUNBURST_RAYS_STYLE: SunburstRaysStyle = {
  '--silhouette-image': `url('${NAPOLEON_SILHOUETTE.src}')`,
  '--silhouette-crop': String(SILHOUETTE_CROP_RATIO),
};

function InteractiveHeroCta({
  href,
  action,
  bubbles,
}: {
  readonly href: string;
  readonly action: string;
  readonly bubbles: readonly string[];
}): ReactNode {
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const bubbleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);
  const portal = useSyncExternalStore(subscribeNever, getBody, getNoBody);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState(0);

  const [vectors, setVectors] = useState<readonly { readonly dx: number; readonly dy: number }[]>(() =>
    bubbles.map(() => ({ dx: 0, dy: 0 })),
  );

  const active = hovered || focused;
  const [frameWidth, frameHeight] = HERO_MASCOT.frame;

  const clearTimers = useCallback((): void => {
    for (const timer of timersRef.current) window.clearTimeout(timer);

    timersRef.current = [];
  }, []);

  useEffect(() => {
    clearTimers();

    if (!active) return undefined;

    const count = bubbles.length;

    const schedule = (fn: () => void, delay: number): void => {
      timersRef.current.push(window.setTimeout(fn, delay));
    };

    for (let index = 0; index < count; index += 1) {
      schedule(() => {
        setStep(index + 1);
      }, index * REVEAL_STAGGER_MS);
    }

    const absorbStart = count * REVEAL_STAGGER_MS + HOLD_BEFORE_ABSORB_MS;

    schedule(() => {
      const ctaRect = ctaWrapRef.current?.getBoundingClientRect();

      if (ctaRect !== undefined) {
        setVectors(
          bubbles.map((_, index) => {
            const rect = bubbleRefs.current[index]?.getBoundingClientRect();

            return rect === undefined ? { dx: 0, dy: 0 } : bubbleFlightVector(rect, ctaRect);
          }),
        );
      }

      setStep(count + 1);
    }, absorbStart);

    for (let index = 1; index < count; index += 1) {
      schedule(
        () => {
          setStep(count + index + 1);
        },
        absorbStart + index * ABSORB_STAGGER_MS,
      );
    }

    return clearTimers;
  }, [active, bubbles, clearTimers]);

  const phases: readonly BubblePhase[] = active
    ? bubblePhasesForStep(bubbles.length, step)
    : bubblePhasesForStep(bubbles.length, 0);

  return (
    <div data-slot="home-cta-stage" data-active={active ? 'true' : 'false'}>
      <div data-slot="home-cta-presenter">
        <div data-slot="home-cta-mascot" data-corsicamon="big" aria-hidden="true">
          <Image
            src={`/corsicamojis/${HERO_MASCOT.who}/big/${HERO_MASCOT.mood}.png`}
            alt=""
            width={frameWidth}
            height={frameHeight}
            sizes="(min-width: 1024px) 10rem, 6.5rem"
            priority
          />
        </div>
        <div
          ref={ctaWrapRef}
          data-slot="home-cta-trigger"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setHovered(true);
          }}
          onPointerLeave={() => {
            setHovered(false);

            if (!focused) setStep(0);
          }}
          onFocus={(event) => {
            if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) setFocused(true);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setFocused(false);

              if (!hovered) setStep(0);
            }
          }}
        >
          <CallToAction href={href}>{action}</CallToAction>
        </div>
        <div data-slot="home-cta-bubbles" aria-hidden="true">
          {bubbles.map((text, index) => {
            const placement = CTA_BUBBLE_ARC[index % CTA_BUBBLE_ARC.length] ?? CTA_BUBBLE_ARC[0]!;
            const vector = vectors[index] ?? { dx: 0, dy: 0 };
            const phase = phases[index] ?? 'hidden';

            const style: BubbleStyle = {
              '--bubble-x': placement.offsetX,
              '--bubble-y': placement.offsetY,
              '--bubble-rotate': placement.rotate,
              '--dx': `${String(vector.dx)}px`,
              '--dy': `${String(vector.dy)}px`,
            };

            return (
              <span
                key={text}
                ref={(node) => {
                  bubbleRefs.current[index] = node;
                }}
                data-slot="home-cta-bubble"
                data-phase={phase}
                style={style}
              >
                {text}
              </span>
            );
          })}
        </div>
      </div>
      <ul data-slot="home-cta-highlights" data-screen-only="true">
        {bubbles.map((text) => (
          <li key={text} data-slot="mdx-li">
            {text}
          </li>
        ))}
      </ul>
      {portal !== undefined
        ? createPortal(
            <div data-slot="home-cta-sunburst" data-active={active ? 'true' : 'false'} aria-hidden="true">
              <div data-slot="home-cta-sunburst-rays" style={SUNBURST_RAYS_STYLE} />
            </div>,
            portal,
          )
        : null}
    </div>
  );
}

/**
 * Hero CTA presented by a Corsicamon mascot with desktop sunburst + Napoleon silhouette cutout + comic-bubble spiral.
 *
 * @param props - Primary CTA destination, label and localized short benefit highlights.
 * @returns The staged CTA container (`data-slot="home-cta-stage"`).
 *
 * @example
 * <HomeCtaStage href="/en/docs/installation" action="Create my first site" bubbles={['Write in plain files']} />
 */
export function HomeCtaStage({
  href,
  action,
  bubbles,
}: {
  readonly href: string;
  readonly action: string;
  readonly bubbles: readonly string[];
}): ReactNode {
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const finePointer = useMedia(DESKTOP_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const interactive = shouldRunHeroChoreography({ desktop, finePointer, reducedMotion });

  if (interactive) return <InteractiveHeroCta href={href} action={action} bubbles={bubbles} />;

  const [frameWidth, frameHeight] = HERO_MASCOT.frame;

  return (
    <div data-slot="home-cta-stage" data-active="false">
      <div data-slot="home-cta-presenter">
        <div data-slot="home-cta-mascot" data-corsicamon="big" aria-hidden="true">
          <Image
            src={`/corsicamojis/${HERO_MASCOT.who}/big/${HERO_MASCOT.mood}.png`}
            alt=""
            width={frameWidth}
            height={frameHeight}
            sizes="(min-width: 1024px) 10rem, 6.5rem"
            priority
          />
        </div>
        <div data-slot="home-cta-trigger">
          <CallToAction href={href}>{action}</CallToAction>
        </div>
      </div>
      <ul data-slot="home-cta-highlights">
        {bubbles.map((text) => (
          <li key={text} data-slot="mdx-li">
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
