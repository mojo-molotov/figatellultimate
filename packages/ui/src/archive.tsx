/**
 * Chronological archive list grouped by year: server-safe, styled via `data-slot="archive*"` in
 * `@figatellultimate/themes/base.css`, and routing links through `LinkProvider`.
 */
import { formatDate, type ArchiveYear } from '@figatellultimate/site';
import type { ReactNode } from 'react';

import { Link } from './link.js';

/** One entry rendered by `<Archive>`. */
export interface ArchiveItem {
  readonly url: string;
  readonly title: string;
  readonly date: string;
}

/** Props of `Archive`. */
export interface ArchiveProps {
  /** Years grouped by `archiveOf` of `@figatellultimate/site`, newest first. */
  readonly years: readonly ArchiveYear<ArchiveItem>[];
  /** Locale used to format each entry's day and month. */
  readonly locale: string;
  /** Optional prefix for year heading `id`s (default `'archive-'`). */
  readonly idPrefix?: string | undefined;
}

/**
 * Renders a chronological archive grouped by year, excluded from Pagefind indexing (`data-pagefind-ignore="all"`).
 *
 * @param props - Grouped archive years, locale, and optional heading ID prefix.
 * @returns The archive markup with `data-slot="archive*"`.
 *
 * @example
 * <Archive years={archiveOf(posts, (post) => post.date)} locale="fr" />
 */
export function Archive({ years, locale, idPrefix = 'archive-' }: ArchiveProps): ReactNode {
  return (
    <div data-slot="archive" data-pagefind-ignore="all">
      {years.map(({ year, entries }) => {
        const headingId = `${idPrefix}${String(year)}`;

        return (
          <section key={year} data-slot="archive-year" aria-labelledby={headingId}>
            <h2 data-slot="page-h2" id={headingId}>
              {year}
            </h2>
            <ol data-slot="archive-posts">
              {entries.map((entry) => (
                <li key={entry.url} data-slot="archive-post">
                  <time data-slot="archive-date" dateTime={entry.date}>
                    {formatDate(entry.date, locale, { day: 'numeric', month: 'long' })}
                  </time>
                  <span>
                    <Link data-slot="archive-link" href={entry.url}>
                      {entry.title}
                    </Link>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
