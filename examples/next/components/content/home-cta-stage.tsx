'use client';

/** Two clockwise rounds share one clock. Each corner starts its next label before the previous flight ends.
 * A quick return to the button resumes the same wave during the leave fade.
 */
import { DESKTOP_MEDIA, REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';

import { CallToAction } from './call-to-action';
import { BUBBLE_LOOK } from './corsicamon';
import { CTA_PULSE, ctaPulseDelay, HERO_MASCOT, shouldRunHeroChoreography } from './home-cta-stage-state';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
/** Matches the CSS leave fade-out (`950ms`) with a small margin before unmounting idle bubbles. */
const BUBBLE_UNMOUNT_MS = 1050;

// Vertical stops in rem. Each clockwise round takes different bends in the same four quadrants.
const FLIGHTS = [
  [-4, -6, -3, -4.25],
  [-5.75, -3.25, -5.25, -2.75],
  [3, 4.25, 2.5, 3.75],
  [4.25, 2.75, 4, 2.25],
  [-5.5, -3.5, -5.75, -3],
  [-3.75, -5.5, -2.75, -4.5],
  [4, 2.5, 4.25, 2.5],
  [3.25, 4, 2.25, 3.5],
] as const;

interface BubbleStyle extends CSSProperties {
  readonly '--start-y': number;
  readonly '--first-y': number;
  readonly '--second-y': number;
  readonly '--third-y': number;
  readonly '--bubble-index': number;
}

function BubbleWave({ bubbles }: { readonly bubbles: readonly string[] }): ReactNode {
  const [labels, setLabels] = useState([...bubbles, ...bubbles]);

  return labels.map((text, index) => {
    const [start, first, second, third] = FLIGHTS[index] ?? FLIGHTS[0];

    const style: BubbleStyle = {
      '--bubble-index': index,
      '--start-y': start,
      '--first-y': first,
      '--second-y': second,
      '--third-y': third,
    };

    const refresh = (): void => {
      const draw = Math.random();

      setLabels((current) => {
        // Avoid the outgoing label in this corner and the two most recent arrivals elsewhere.
        const previous = (steps: number) => current[(index + current.length - steps) % current.length];
        const recent = [previous(bubbles.length), previous(1), previous(2)];
        const choices = bubbles.filter((label) => !recent.includes(label));
        const next = choices[Math.floor(draw * choices.length)] ?? text;

        return current.map((label, i) => (i === index ? next : label));
      });
    };

    return (
      <span
        key={index}
        data-slot="home-cta-bubble"
        data-corner={index % bubbles.length}
        className={BUBBLE_LOOK}
        style={style}
        onAnimationStart={(event) => {
          if (index >= bubbles.length && event.animationName === 'home-cta-pop') refresh();
        }}
        onAnimationIteration={(event) => {
          if (event.animationName === 'home-cta-pop') refresh();
        }}
      >
        {text}
      </span>
    );
  });
}

/** The button swells now and then while nobody uses it, on phones too. It stays still for a reader who asks for less motion. */
function useCtaPulse(): RefObject<HTMLDivElement | null> {
  const triggerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);

  useEffect(() => {
    if (reducedMotion) return undefined;

    let timer = 0;

    const rest = (): void => {
      timer = window.setTimeout(() => {
        const button = triggerRef.current?.querySelector('[data-slot="call-to-action-button"]');

        if (button?.matches(':hover, :focus, :active') === false) {
          button.animate([...CTA_PULSE.keyframes], {
            id: 'home-cta-pulse',
            duration: CTA_PULSE.duration,
            easing: 'ease-in-out',
          });
        }

        rest();
      }, ctaPulseDelay(Math.random()));
    };

    rest();

    return () => {
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);

  return triggerRef;
}

function InteractiveHeroCta({
  href,
  action,
  bubbles,
}: {
  readonly href: string;
  readonly action: string;
  readonly bubbles: readonly string[];
}): ReactNode {
  const triggerRef = useCtaPulse();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const active = hovered || focused;
  const [frameWidth, frameHeight] = HERO_MASCOT.frame;

  const enter = (setActive: (next: boolean) => void): void => {
    setMounted(true);
    setActive(true);
  };

  useEffect(() => {
    if (active || !mounted) return undefined;

    const timer = window.setTimeout(() => {
      setMounted(false);
    }, BUBBLE_UNMOUNT_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, mounted]);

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
          ref={triggerRef}
          data-slot="home-cta-trigger"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') enter(setHovered);
          }}
          onPointerLeave={() => {
            setHovered(false);
          }}
          onFocus={(event) => {
            if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) enter(setFocused);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <CallToAction href={href}>{action}</CallToAction>
        </div>
        {mounted ? (
          <div data-slot="home-cta-bubbles" aria-hidden="true">
            <BubbleWave bubbles={bubbles} />
          </div>
        ) : null}
      </div>
      <ul data-slot="home-cta-highlights" data-screen-only="true">
        {bubbles.map((text) => (
          <li key={text} data-slot="mdx-li">
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StaticHeroCta({
  href,
  action,
  bubbles,
}: {
  readonly href: string;
  readonly action: string;
  readonly bubbles: readonly string[];
}): ReactNode {
  const triggerRef = useCtaPulse();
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
        <div ref={triggerRef} data-slot="home-cta-trigger">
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

/**
 * Hero CTA presented by a Corsicamon mascot with a desktop comic-bubble wave.
 *
 * @param props - Primary CTA destination, label and localized short benefit highlights.
 * @returns The staged CTA container (`data-slot="home-cta-stage"`).
 *
 * @example
 * <HomeCtaStage href="/en/docs/installation" action="Create my site" bubbles={['Write in plain files']} />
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

  return <StaticHeroCta href={href} action={action} bubbles={bubbles} />;
}
