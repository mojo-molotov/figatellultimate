/**
 * A page's call to action (`<CallToAction>` in the MDX): one button, centered, toward where a reader starts.
 *
 *     ( Créer mon premier site )    a pill whose 3-pixel outline carries a light jumping from side to side;
 *                                   hovered, the light stops and the outline glows in the theme's accent
 *
 * Key design decisions:
 *     - One button and nothing beside it: a page gives one way in.
 *     - The white radial gradient moves from the top to the right, bottom and left, one side a second. CSS animates
 *       its center and radii, and holds it still for readers who prefer reduced motion.
 *     - An outline of 3 pixels and a light larger than the original's, so that the motion shows on any palette.
 *     - On hover or keyboard focus, the light pauses and crossfades with a separate accent highlight.
 *     - Only the colors are the theme's (surface, text, accent), so that it follows the palette, light and dark; the
 *       light stays white, as in the original. The highlight reads the accent as a CSS variable, so that it follows a
 *       palette changed while the page is open.
 *     - Next's `<Link>`, so that the destination is prefetched and reached without reloading the page.
 *     - Prettier puts the button's words on their own line in the MDX, which MDX then wraps in a paragraph, kept
 *       without margins.
 *
 * Where a page holds one, and what it says, is an editorial rule: the home-copywriting skill.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';

/** What a `<CallToAction>` receives. */
export interface CallToActionProps {
  /** Where the button leads: a URL of the site, in the page's language. */
  readonly href: string;
  /** The button's words, in the reader's voice: what happens there (« Créer mon premier site »). */
  readonly children: ReactNode;
}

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
  return (
    <div data-slot="call-to-action" className="my-10 flex justify-center">
      <Link
        href={href}
        data-slot="call-to-action-button"
        className="relative mx-auto flex h-min w-fit flex-col content-center items-center justify-center gap-10 overflow-visible rounded-full border bg-fg/30 decoration-clone p-[3px] no-underline transition duration-500 hover:bg-fg/10"
      >
        <span className="z-[2] flex w-auto items-center space-x-2 rounded-[inherit] bg-surface px-4 py-2 text-fg [&_p]:m-0">
          {children}
        </span>
        <span aria-hidden="true" data-slot="call-to-action-light" />
        <span aria-hidden="true" data-slot="call-to-action-highlight" />
        <span aria-hidden="true" className="absolute inset-[3px] z-1 flex-none rounded-[100px] bg-surface" />
      </Link>
    </div>
  );
}
