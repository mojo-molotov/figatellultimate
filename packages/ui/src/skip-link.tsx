/**
 * The skip link: the page's first focusable element, out of sight until the keyboard reaches it, that takes the reader
 * past the repeated header straight to the page's content (WCAG 2.4.1). A server component: a plain link to a
 * fragment, nothing shipped to the browser.
 *
 * Key design decisions:
 *     - A link to the content's id (`#content` by default), never a script moving the focus: the browser moves the
 *       reading and the focus point itself, without JavaScript too.
 *     - Out of sight, never out of reach (`display: none` would take it out of the tab order): moved onto the page
 *       above the header once focused, in the system's tokens.
 *     - No text of its own: its label is the app's, in the page's language.
 *
 * Invariants, checked by `skip-link.test.tsx`:
 *     - A link to the content by its label, the first one the keyboard reaches.
 *     - Axe.
 */
import type { AnchorHTMLAttributes, ReactNode } from 'react';

/** The skip link's props: its label, the content's id, and a link's attributes. */
export interface SkipLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> {
  /** Its text and accessible name, e.g. "Skip to content". */
  readonly label: string;
  /** The id of the page's content, its `<main>`; default `content`. */
  readonly target?: string | undefined;
}

/**
 * A link past the header to the page's content, shown once focused. Put it first in `<body>`, and the `target` id on
 * the page's `<main>`.
 *
 * @param props - Its label, the content's id (default `content`), and a link's attributes.
 * @returns A link to `#<target>`, out of sight until it is focused.
 *
 * @example
 * <body><SkipLink label="Aller au contenu" /><Header /><main id="content">…</main></body>
 */
export function SkipLink({ label, target = 'content', ...props }: SkipLinkProps): ReactNode {
  return (
    <a data-slot="skip-link" href={`#${target}`} {...props}>
      {label}
    </a>
  );
}
