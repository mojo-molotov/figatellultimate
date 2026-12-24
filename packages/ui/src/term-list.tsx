/**
 * The terms of a taxonomy, each a pill that leads to its page, with its number of entries: the page at `/tags`.
 *
 *     [data-slot='term-list']                 the list, wrapping
 *       └─ [data-slot='term-list-link']       a term's link, a pill as tall as a tag
 *            └─ [data-slot='term-list-count'] its number of entries, hidden from assistive technologies
 *
 * Key design decision: the number is shown bare and read in full (`3 posts`), a number alone after a name saying
 * nothing of what it counts.
 *
 * Invariant, checked by `post.test.tsx`:
 *     - A link is named by its term and the full count, never by the bare number.
 */
import { VisuallyHidden } from 'radix-ui';
import type { ReactNode } from 'react';

import { Link } from './link.js';

/** A term of the list. */
export interface TermListItem {
  readonly key: string;
  readonly label: string;
  readonly href: string;
  /** Its number of entries: as shown (`3`), and as read (`3 posts`). None without it. */
  readonly count?: { readonly short: string; readonly full: string } | undefined;
}

/** Props of `TermList`. */
export interface TermListProps {
  /** The terms, in the order they are shown. */
  readonly terms: readonly TermListItem[];
  /** The list's accessible name. */
  readonly label: string;
}

/**
 * The list of a taxonomy's terms, each leading to its page.
 *
 * @param props - The terms in order, and the list's accessible name.
 * @returns The list, or nothing without a term.
 *
 * @example
 * <TermList terms={[{ key: 'guide', label: 'Guide', href: '/tags/guide', count: { short: '3', full: '3 posts' } }]} label="Tags" />
 */
export function TermList({ terms, label }: TermListProps): ReactNode {
  if (terms.length === 0) return null;

  return (
    <ul data-slot="term-list" aria-label={label}>
      {terms.map((term) => (
        <li key={term.key} data-term={term.key}>
          <Link data-slot="term-list-link" href={term.href}>
            {term.label}
            {term.count === undefined ? null : (
              <>
                <VisuallyHidden.Root> {term.count.full}</VisuallyHidden.Root>
                <span data-slot="term-list-count" aria-hidden>
                  {term.count.short}
                </span>
              </>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
