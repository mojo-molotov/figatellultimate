/**
 * A Corsicamon in a page (`<Corsicamon>` in the MDX): a mascot that asks the question a reader has at that point, the
 * paragraph after it answering, or shows how a passage feels, with one of its sprites (`public/corsicamojis`).
 *
 *     mini   above the answer, aligned with its text:   [face] ◁ question bubble
 *            the face 72 pixels wide, on the bubble's inline start (its left, in a left-to-right page);
 *            `CorsicamonAsks` alone, the same face and bubble, in a frequently asked question (`questions.tsx`)
 *     big    centered across the page, 14 to 18rem high, an optional bubble above it, an optional caption under it:
 *                       ◁ bubble ▷
 *                        [sprite]
 *                 Castagna vous félicite !
 *            the page's closing recap, on a documentation page whose questions it asked
 *
 * Key design decisions:
 *     - A mini's face is shown at 72 pixels, never less: below that, its expression can no longer be read. It casts a
 *       light shadow toward the bottom and the inline end, so that it stands on the page. Its face is painted on a
 *       layer of its own (`will-change: transform`): iOS otherwise repaints that shadow, and the sprite flashes, each
 *       time the page's height changes under it, as when a question of `questions.tsx` opens.
 *     - The question stands on its own line, the answer below it, at every width, both starting at the text's edge:
 *       the reader meets the question first, as in a comic strip, and reads on down one straight margin.
 *     - A big sprite stands in front of its bubble's shadow, which a dark theme casts 50 pixels down, past the gap:
 *       the bubble is positioned (for its tail), so the sprite is too, and comes after it, at rest as while it wobbles.
 *       Its figure also sits at layer 1, above a CTA's sunburst at layer 0.
 *     - A big sprite's hover box follows the image's width at its display height. The stroller's frame reserves
 *       space before the image loads; `corsicamons.test.ts` checks that each sprite a page names exists.
 *     - The sprite says nothing a reader needs (`alt=""`): the bubble carries the words, the face the tone.
 *     - In a list of questions (`questions.tsx`), every bubble fills the width on a phone (`stretch`), so that the
 *       bubbles of short and long questions line up instead of ending at ragged edges; on a wider screen, each fits its
 *       words.
 *     - A bubble never outgrows the screen: a word too long for it breaks, as `figatellultimate` would on a phone whose
 *       reader enlarged the text.
 *     - The bubble is a block, not a paragraph: Prettier puts its words on their own line in the MDX, which MDX then
 *       wraps in a paragraph of their own, kept without margins. Inside a button (a question of `questions.tsx`), the
 *       face and the bubble are spans, as a button's content must be.
 *     - Its looks come from the theme's tokens (surface, border, radius, shadow), through Tailwind's utilities, so that
 *       it follows the palette, light and dark, as the page does.
 *     - On a computer, a sprite wobbles like jelly each time the pointer comes over it (`gelatine.tsx`), a touch of
 *       play that a phone, with no pointer hovering, and a reader asking for less motion do without.
 *
 *     - A big one's bubble is a block of the figure and its caption the `<figcaption>`: the caption names the
 *       character, as a comic strip's panel names who speaks, and a figure has one caption only.
 *
 * When a page shows one, and which one, is an editorial rule: the docs-writing skill's `references/mascots.md`.
 */
import Image from 'next/image';
import type { ReactNode } from 'react';

import { STROLLERS, type CorsicamonName } from '../strollers';
import { Gelatine } from './gelatine';

export type { CorsicamonName } from '../strollers';

/** A sprite's size: `mini` above the paragraph answering it, `big` across the page. */
export type CorsicamonSize = 'mini' | 'big';

/** What a Corsicamon receives: who, at which size, its mood, and what it says. */
export interface CorsicamonProps {
  readonly who: CorsicamonName;
  readonly size: CorsicamonSize;
  /** The sprite's file name, without `.png`: an emotion of the vocabulary of `references/mascots.md`. */
  readonly mood: string;
  /** What it says, in its bubble: required for a mini, optional for a big one. One sentence. */
  readonly children?: ReactNode;
  /** A big one's line under its sprite, naming it (« Castagna vous félicite&nbsp;! »); ignored for a mini. */
  readonly caption?: string | undefined;
}

/** The one look of a bubble on the site, wherever something speaks. */
export const BUBBLE_LOOK = 'rounded-fig border border-border bg-surface text-fg shadow-fig';

/** The bubble's tail: a square turned 45°, two of its sides bordered, over the bubble's own border. */
const TAIL = 'absolute size-3 rotate-45 border-border bg-surface';

/** Where the tail stands: toward whoever speaks. `answer`: under the bubble on a phone, on its inline start beyond. */
const TAILS = {
  start: 'top-1/2 inset-s-[-7px] -mt-1.5 border-b border-l rtl:border-t rtl:border-r rtl:border-b-0 rtl:border-l-0',
  bottom: 'bottom-[-7px] left-1/2 -ml-1.5 border-r border-b',
  top: 'top-[-7px] left-[var(--tail,50%)] -ml-1.5 border-t border-l',
  answer:
    'border-b max-sm:bottom-[-7px] max-sm:left-1/2 max-sm:-ml-1.5 max-sm:border-r sm:top-1/2 sm:inset-s-[-7px] sm:-mt-1.5 sm:border-l',
} as const;

/**
 * What a Corsicamon says: the site's only speech bubble.
 *
 * @param props - The side of the tail, the element to render, its layout classes and its words.
 * @returns The bubble (`data-slot="corsicamon-bubble"`) and its tail.
 *
 * @example
 * <CorsicamonBubble tail="top">Ready!</CorsicamonBubble>
 */
export function CorsicamonBubble({
  tail,
  as: Element = 'div',
  className = '',
  children,
}: {
  readonly tail: keyof typeof TAILS;
  readonly as?: 'div' | 'span' | undefined;
  readonly className?: string | undefined;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <Element data-slot="corsicamon-bubble" className={`relative px-4 py-2 [&_p]:m-0 ${BUBBLE_LOOK} ${className}`}>
      {children}
      <span aria-hidden="true" className={`${TAIL} ${TAILS[tail]}`} />
    </Element>
  );
}

/** What a `<CorsicamonAsks>` receives. */
export interface CorsicamonAsksProps {
  readonly who: CorsicamonName;
  /** The mini sprite's file name, without `.png`. */
  readonly mood: string;
  /** The question, in the bubble. */
  readonly children: ReactNode;
  /** `span` inside a button, whose content is phrasing only; `div` (the default) where the words are paragraphs. */
  readonly as?: 'div' | 'span' | undefined;
  /** On a phone (below Tailwind's `sm`), the bubble takes all the width left by the face. Default: `false`. */
  readonly stretch?: boolean | undefined;
}

/**
 * A mini Corsicamon's face and its bubble, side by side: the reader's question.
 *
 * @param props - Who, its mood, the question, the elements to render, and whether the bubble fills a phone's width.
 * @returns The face, then the bubble pointing at it.
 *
 * @example
 * <CorsicamonAsks who="pietra" mood="thinking" as="span">Will visitors be able to search the site?</CorsicamonAsks>
 */
export function CorsicamonAsks({
  who,
  mood,
  children,
  as: Element = 'div',
  stretch = false,
}: CorsicamonAsksProps): ReactNode {
  return (
    <Element className={`flex max-w-full items-center gap-4 ${stretch ? 'max-sm:min-w-0 max-sm:flex-1' : ''}`}>
      <Gelatine className="relative block size-[72px] shrink-0 will-change-transform">
        <Image
          data-slot="corsicamon-sprite"
          src={`/corsicamojis/${who}/mini/${mood}.png`}
          alt=""
          fill
          sizes="72px"
          className="object-contain drop-shadow-[2px_3px_2px_rgb(0_0_0/0.3)] rtl:drop-shadow-[-2px_3px_2px_rgb(0_0_0/0.3)]"
        />
      </Gelatine>
      <CorsicamonBubble
        tail="start"
        as={Element}
        className={`m-0 block min-w-0 wrap-break-word ${stretch ? 'max-sm:flex-1' : ''}`}
      >
        {children}
      </CorsicamonBubble>
    </Element>
  );
}

/**
 * A Corsicamon, small above the paragraph answering its question, or big across the page.
 *
 * @param props - Who, at which size, its mood, what it says, and a big one's caption.
 * @returns The mini's face and bubble (`data-corsicamon="mini"`), or the big one's figure (`data-corsicamon="big"`).
 * @throws {Error} When a mini has nothing to say.
 *
 * @example
 * <Corsicamon who="donkey-sausage" size="mini" mood="confused">And if a translation is missing?</Corsicamon>
 */
export function Corsicamon({ who, size, mood, children, caption }: CorsicamonProps): ReactNode {
  const src = `/corsicamojis/${who}/${size}/${mood}.png`;

  if (size === 'big') {
    const [width, height] = STROLLERS[who].frame;

    return (
      <figure
        data-corsicamon="big"
        className="relative z-1 mx-auto my-8 flex w-fit max-w-full flex-col items-center gap-4"
      >
        {children === undefined ? null : (
          <CorsicamonBubble tail="bottom" className="max-w-md text-center">
            {children}
          </CorsicamonBubble>
        )}
        <Gelatine className="relative block h-56 w-fit max-w-full sm:h-72">
          <Image
            data-slot="corsicamon-sprite"
            src={src}
            alt=""
            width={width}
            height={height}
            sizes="(min-width: 40rem) 27rem, 21rem"
            className="block h-full w-auto max-w-full object-contain"
          />
        </Gelatine>
        {caption === undefined ? null : (
          <figcaption data-slot="corsicamon-caption" className="text-center text-sm font-semibold text-muted">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (children === undefined || children === null || children === '') {
    throw new Error(`<Corsicamon who="${who}" size="mini">: a mini says something, its bubble's text as children.`);
  }

  return (
    <div data-corsicamon="mini" className="mt-8 mb-4">
      <CorsicamonAsks who={who} mood={mood}>
        {children}
      </CorsicamonAsks>
    </div>
  );
}
