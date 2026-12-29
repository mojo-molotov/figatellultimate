'use client';

/**
 * Example-only hero CTA staging: places a big Corsicamon mascot behind the primary CTA at lower-chest / arm height.
 * On desktop (`>= 1024px`, fine pointer, motion allowed), hover or keyboard focus shows benefit bubbles around the
 * mascot, which spiral into the button one after the other, again and again until the reader leaves it. Mobile and
 * reduced-motion views stay light and static with concise highlight chips.
 *
 * Key design decisions:
 *     - The spiral is CSS alone (`home-cta-spiral`): no timer to clear. The bubbles, mounted anew at each visit,
 *       always start from the first one.
 *     - It is a logarithmic spiral, r = a·e^(-bθ), as a whirlpool or a shell: each turn is a fixed share of the one
 *       before. All the bubbles are on the same arm, at different moments, so that the arm itself is seen. A curve of
 *       its own for each bubble never read as a spiral.
 *     - Each bubble exists three times, a third of a cycle apart, so that the arm is always full.
 *     - The stage draws no sunburst. The button already has its own, and a second one, with other rays around another
 *       center, crossed it. `globals.css` cuts Napoleon's silhouette out of the button's rays instead.
 */
import { DESKTOP_MEDIA, REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useState, type CSSProperties, type ReactNode } from 'react';

import { CallToAction } from './call-to-action';
import { BUBBLE_LOOK } from './corsicamon';
import { HERO_MASCOT, shouldRunHeroChoreography } from './home-cta-stage-state';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';

interface BubbleStyle extends CSSProperties {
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
  const [visit, setVisit] = useState(0);
  const active = hovered || focused;
  const [frameWidth, frameHeight] = HERO_MASCOT.frame;

  const enter = (setActive: (next: boolean) => void): void => {
    if (!active) setVisit((count) => count + 1);

    setActive(true);
  };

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
        {visit > 0 ? (
          <div key={visit} data-slot="home-cta-bubbles" aria-hidden="true">
            {[...bubbles, ...bubbles, ...bubbles].map((text, index) => {
              const style: BubbleStyle = { '--bubble-index': index };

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
