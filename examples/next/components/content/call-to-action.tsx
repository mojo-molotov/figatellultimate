'use client';

/**
 * A page's call to action (`<CallToAction>` in the MDX): one button, centered, toward where a reader starts.
 *
 *     ( Créer mon premier site )    a pill whose 3-pixel outline carries a light jumping from side to side;
 *                                   hovered, the light stops and the outline glows in the theme's accent
 *
 * Key design decisions:
 *     - One button and nothing beside it: a page gives one way in.
 *     - The light's motion is the hover border gradient's: a white radial gradient set at the top, then the right, the
 *       bottom and the left, one side a second, `motion` interpolating linearly from one to the next. A CSS conic
 *       gradient turning on its own was rejected: its steady rotation has another rhythm.
 *     - An outline of 3 pixels and a light larger than the original's, so that the motion shows on any palette.
 *     - Hovered, the light stops and the highlight fades in over it, two layers crossing by their opacity. Rejected:
 *       animating the light's gradient into the highlight's, which restarts from the side the light is heading to
 *       (it jumps back mid-move) and cannot blend a color of the palette's own format with the light's.
 *     - Only the colors are the theme's (surface, text, accent), so that it follows the palette, light and dark; the
 *       light stays white, as in the original. The highlight reads the accent as a CSS variable, so that it follows a
 *       palette changed while the page is open.
 *     - Next's `<Link>`, so that the destination is prefetched and reached without reloading the page.
 *     - Prettier puts the button's words on their own line in the MDX, which MDX then wraps in a paragraph, kept
 *       without margins.
 *
 * Where a page holds one, and what it says, is an editorial rule: the home-copywriting skill.
 */
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';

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

/** The light on each side, a third larger than the original's. */
const LIGHT: Readonly<Record<Side, string>> = {
  RIGHT: 'radial-gradient(21.6% 55% at 100% 50%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
  BOTTOM: 'radial-gradient(27.6% 66.7% at 50% 100%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
  LEFT: 'radial-gradient(22.1% 57.5% at 0% 50%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
  TOP: 'radial-gradient(27.6% 66.7% at 50% 0%, hsl(0, 0%, 100%) 0%, rgba(255, 255, 255, 0) 100%)',
};

/** The highlight, in the accent of the palette shown. */
const HIGHLIGHT = 'radial-gradient(75% 181.2% at 50% 50%, var(--fig-accent) 0%, rgba(255, 255, 255, 0) 100%)';

/** Seconds the highlight takes to fade in or out. */
const FADE = 0.4;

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
  const [hovered, setHovered] = useState(false);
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
        className="relative mx-auto flex h-min w-fit flex-col content-center items-center justify-center gap-10 overflow-visible rounded-full border bg-fg/30 decoration-clone p-[3px] no-underline transition duration-500 hover:bg-fg/10"
        onMouseEnter={() => {
          setHovered(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
        }}
      >
        <span className="z-[2] flex w-auto items-center space-x-2 rounded-[inherit] bg-surface px-4 py-2 text-fg [&_p]:m-0">
          {children}
        </span>
        <motion.span
          aria-hidden="true"
          data-slot="call-to-action-light"
          style={{ position: 'absolute', filter: 'blur(3px)', height: '100%', width: '100%' }}
          initial={{ background: LIGHT[side], opacity: 1 }}
          animate={{ background: LIGHT[side], opacity: hovered ? 0 : 1 }}
          transition={{ background: { duration: DURATION, ease: 'linear' }, opacity: { duration: FADE } }}
          className="absolute inset-0 z-0 flex-none overflow-hidden rounded-[inherit]"
        />
        <motion.span
          aria-hidden="true"
          data-slot="call-to-action-highlight"
          style={{ position: 'absolute', filter: 'blur(3px)', height: '100%', width: '100%', background: HIGHLIGHT }}
          initial={{ opacity: 0 }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: FADE }}
          className="absolute inset-0 z-0 flex-none overflow-hidden rounded-[inherit]"
        />
        <span aria-hidden="true" className="absolute inset-[3px] z-1 flex-none rounded-[100px] bg-surface" />
      </Link>
    </div>
  );
}
