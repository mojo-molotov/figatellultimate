/**
 * A page's call to action (`<CallToAction>` in the MDX): one button toward where a reader starts, and an optional
 * lighter link beside it, as the home page shows under its lead and at its end.
 *
 *     [ Créer un premier site ]   Parcourir la documentation
 *       primary: the theme's accent    secondary: a plain link
 *
 * Key design decisions:
 *     - One button: a page gives one way in, and the secondary link stays visibly lighter, never a second button.
 *     - Next's `<Link>`, so that the destination is prefetched and reached without reloading the page.
 *     - Its looks come from the theme's tokens (accent, radius), through Tailwind's utilities, light and dark alike.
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
  /** The button's words: what happens there (« Créer un premier site »), never « En savoir plus ». */
  readonly children: ReactNode;
  /** A lighter link beside the button, toward a second destination. */
  readonly secondary?: { readonly href: string; readonly label: string } | undefined;
}

/**
 * A call to action: a button, and an optional lighter link beside it.
 *
 * @param props - The button's destination and words, and the optional secondary link.
 * @returns The block, `data-slot="call-to-action"`.
 *
 * @example
 * <CallToAction href="/docs/installation">Créer un premier site</CallToAction>
 */
export function CallToAction({ href, children, secondary }: CallToActionProps): ReactNode {
  return (
    <div data-slot="call-to-action" className="my-8 flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link
        href={href}
        className="inline-flex items-center rounded-fig bg-accent px-5 py-2.5 font-semibold text-accent-fg no-underline shadow-fig hover:opacity-90 [&_p]:m-0"
      >
        {children}
      </Link>
      {secondary === undefined ? null : (
        <Link href={secondary.href} className="font-semibold">
          {secondary.label}
        </Link>
      )}
    </div>
  );
}
