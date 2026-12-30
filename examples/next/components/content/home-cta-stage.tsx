'use client';

/**
 * Example-only hero CTA staging: places a big Corsicamon mascot behind the primary CTA at lower-chest / arm height.
 * On desktop (`>= 1024px`, fine pointer, motion allowed), hover or keyboard focus shows benefit bubbles around the
 * mascot, which spiral into the button one after the other, again and again until the reader leaves it. Mobile and
 * reduced-motion views stay light and static with concise highlight chips.
 *
 * Key design decisions:
 *     - The four benefit labels spawn from the four corners around the button and curve gently inward along their own
 *       corner arm, sliding under the button in a readable four-arm spiral instead of orbiting across each other.
 *     - Leaving the button fades the bubbles out slowly while their motion continues, matching the sunburst; hovering
 *       back before the fade finishes cancels unmount and fades them right back in from where they were.
 *     - The stage draws no sunburst. The button already has its own, and a second one, with other rays around another
 *       center, crossed it. `globals.css` cuts Napoleon's silhouette out of the button's rays instead.
 */
import { DESKTOP_MEDIA, REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

import { CallToAction } from './call-to-action';
import { BUBBLE_LOOK } from './corsicamon';
import { HERO_MASCOT, shouldRunHeroChoreography } from './home-cta-stage-state';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
/** Matches the CSS leave fade-out (`950ms`) with a small margin before unmounting idle bubbles. */
const BUBBLE_UNMOUNT_MS = 1050;

interface BubbleStyle extends CSSProperties {
  readonly '--bubble-wave': number;
  readonly '--bubble-index': number;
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
            {[...bubbles, ...bubbles].map((text, index) => {
              const style: BubbleStyle = {
                '--bubble-wave': Math.floor(index / 4),
                '--bubble-index': index,
              };

              return (
                <span key={index} data-slot="home-cta-bubble" className={BUBBLE_LOOK} style={style}>
                  {text}
                </span>
              );
            })}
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
