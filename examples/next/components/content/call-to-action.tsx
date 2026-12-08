/**
 * A page's call to action (`<CallToAction>` in the MDX): one button, centered, toward where a reader starts.
 *
 *     ( Créer mon premier site )    a pill whose 1-pixel outline carries a light turning around it;
 *                                   hovered, the outline glows in the theme's accent
 *
 * Key design decisions:
 *     - One button and nothing beside it: a page gives one way in.
 *     - The light turns in CSS alone (a conic gradient whose angle is animated, `app/globals.css`), with no script and
 *       no animation library; a reader asking for less motion sees it still.
 *     - Its colors are the theme's tokens (surface, text, accent), so that it follows the palette, light and dark.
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
 * A call to action: a centered button whose outline carries a turning light.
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
        className="group relative isolate inline-flex overflow-hidden rounded-full border border-border bg-fg/20 p-px no-underline transition-colors duration-500 hover:bg-fg/10"
      >
        <span aria-hidden="true" data-slot="call-to-action-orbit" className="absolute inset-0 -z-10 blur-[2px]" />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(75%_181.2%_at_50%_50%,var(--fig-accent)_0%,transparent_100%)] opacity-0 blur-[2px] transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
        <span className="rounded-full bg-surface px-5 py-2.5 font-semibold text-fg [&_p]:m-0">{children}</span>
      </Link>
    </div>
  );
}
