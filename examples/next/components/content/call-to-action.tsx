'use client';

/**
 * A page's call to action (`<CallToAction>` in the MDX): one button, centered, toward where a reader starts.
 *
 *     ( Créer mon premier site )    a pill whose 1-pixel outline carries a light jumping from side to side;
 *                                   hovered, the light stops and the outline glows in the theme's accent
 *
 * Key design decisions:
 *     - One button and nothing beside it: a page gives one way in.
 *     - The light's motion is the hover border gradient's, as written: a white radial gradient set at the top, then
 *       the right, the bottom and the left, one side a second, `motion` interpolating linearly from one to the next;
 *       hovered, the light stops on its side and fades into the highlight. A CSS conic gradient turning on its own
 *       was rejected: its steady rotation has another rhythm.
 *     - Only the colors are the theme's (surface, text, accent), so that it follows the palette, light and dark; the
 *       light stays white, as in the original. The accent is read from the palette shown when the button is hovered:
 *       `motion` interpolates colors, never a `var()`.
 *     - Next's `<Link>`, so that the destination is prefetched and reached without reloading the page.
 *     - Prettier puts the button's words on their own line in the MDX, which MDX then wraps in a paragraph, kept
 *       without margins.
 *
 * Where a page holds one, and what it says, is an editorial rule: the home-copywriting skill.
 */
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';

/** What a `<CallToAction>` receives. */
export interface CallToActionProps {
  /** Where the button leads: a URL of the site, in the page's language. */
  readonly href: string;
  /** The button's words, in the reader's voice: what happens there (« Créer mon premier site »). */
  readonly children: ReactNode;
}

type Side = 'TOP' | 'LEFT' | 'BOTTOM' | 'RIGHT';

/** The sides, read backward by the light: top, right, bottom, left. */
const SIDES: readonly Side[] = ['TOP', 'LEFT', 'BOTTOM', 'RIGHT'];

/** Seconds the light stays on a side, and takes to move to the next one. */
const DURATION = 1;

const LIGHT: Readonly<Record<Side, string>> = {
  RIGHT: 'radial-gradient(16.2% 41.2% at 100% 50%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
  BOTTOM: 'radial-gradient(20.7% 50% at 50% 100%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
  LEFT: 'radial-gradient(16.6% 43.1% at 0% 50%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
  TOP: 'radial-gradient(20.7% 50% at 50% 0%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
};

/** The highlight, in the accent of the palette shown: read when hovered, so that `motion` interpolates a color. */
const highlightOf = (element: HTMLElement): string =>
  `radial-gradient(75% 181.2% at 50% 50%, ${getComputedStyle(element).getPropertyValue('--fig-accent').trim()} 0%, rgba(255, 255, 255, 0) 100%)`;

const nextSide = (side: Side): Side => SIDES[(SIDES.indexOf(side) - 1 + SIDES.length) % SIDES.length] ?? 'TOP';

/**
 * A call to action: a centered button whose outline carries a light moving from side to side.
 *
 * @param props - The button's destination and words.
 * @returns The block, `data-slot="call-to-action"`.
 *
 * @example
 * <CallToAction href="/docs/installation">Créer mon premier site</CallToAction>
 */
export function CallToAction({ href, children }: CallToActionProps): ReactNode {
  /** The highlight while hovered, `null` otherwise. */
  const [highlight, setHighlight] = useState<string | null>(null);
  const hovered = highlight !== null;
  const [side, setSide] = useState<Side>('TOP');

  useEffect(() => {
    if (hovered) return undefined;

    const interval = setInterval(() => {
      setSide(nextSide);
    }, DURATION * 1000);

    return () => {
      clearInterval(interval);
    };
  }, [hovered]);

  return (
    <div data-slot="call-to-action" className="my-10 flex justify-center">
      <Link
        href={href}
        data-slot="call-to-action-button"
        className="relative mx-auto flex h-min w-fit flex-col content-center items-center justify-center gap-10 overflow-visible rounded-full border bg-fg/20 decoration-clone p-px no-underline transition duration-500 hover:bg-fg/10"
        onMouseEnter={(event: MouseEvent<HTMLAnchorElement>) => {
          setHighlight(highlightOf(event.currentTarget));
        }}
        onMouseLeave={() => {
          setHighlight(null);
        }}
      >
        <span className="z-[2] flex w-auto items-center space-x-2 rounded-[inherit] bg-surface px-4 py-2 text-fg [&_p]:m-0">
          {children}
        </span>
        <motion.span
          aria-hidden="true"
          data-slot="call-to-action-light"
          style={{ position: 'absolute', filter: 'blur(2px)', height: '100%', width: '100%' }}
          initial={{ background: LIGHT[side] }}
          animate={{ background: highlight === null ? LIGHT[side] : [LIGHT[side], highlight] }}
          transition={{ duration: DURATION, ease: 'linear' }}
          className="absolute inset-0 z-0 flex-none overflow-hidden rounded-[inherit]"
        />
        <span aria-hidden="true" className="absolute inset-[2px] z-1 flex-none rounded-[100px] bg-surface" />
      </Link>
    </div>
  );
}
