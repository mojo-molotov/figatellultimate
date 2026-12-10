/**
 * A page's call to action (`<CallToAction>` in the MDX): one button, centered, toward where a reader starts.
 *
 *     ( Créer mon premier site )    a pill with a light travelling around its 3-pixel outline
 *
 * Key design decisions:
 *     - One button and nothing beside it: a page gives one way in.
 *     - CSS moves the accent light around the outline, one second per side. Readers who prefer reduced motion
 *       get a static outline.
 *     - The outline mixes the palette's accent and surface colors, with a stronger accent on hover and keyboard focus.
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
        className="relative inline-flex overflow-hidden rounded-full p-[3px] no-underline"
      >
        <span className="relative rounded-[inherit] bg-surface px-4 py-2 text-fg [&_p]:m-0">{children}</span>
      </Link>
    </div>
  );
}
