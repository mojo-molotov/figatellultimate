/**
 * The series box: an ordered list of articles belonging to a series, shown on an article page (e.g. above the body)
 * inside a native collapsible `<details>` disclosure (zero client JavaScript required).
 *
 * Key design decisions:
 *     - Native `<details>` / `<summary>`: accessible to keyboard and screen readers, works without JavaScript, starts
 *       collapsed by default (`defaultOpen = false`) and opens per article when `defaultOpen` is `true` (Blowfish's
 *       `seriesOpened`).
 *     - No text of its own: the landmark's name, progress text ("Part 2 of 4") and optional overview link label come
 *       from the app's translated `labels`.
 *     - A long list scrolls inside the box (`styles/content.css`), so that an open one never pushes the page's title
 *       off the screen.
 *     - Current part marked with `aria-current="page"` and rendered as plain text (never a link to the page itself).
 *
 * Invariants, checked by `series.test.tsx`:
 *     - Navigation landmark, native disclosure closed by default or open with `defaultOpen`, links in reading order,
 *       current part marked and non-interactive, axe clean, nothing rendered when `parts` is empty.
 */
import type { ComponentProps, ReactNode } from 'react';

import { Link } from './link.js';

/** One episode in the series list. */
export interface SeriesPartItem {
  readonly url: string;
  readonly title: string;
  /** Optional explicit reading-order number; defaults to the 1-based list position. */
  readonly order?: number | undefined;
  readonly current: boolean;
}

/** Translated labels for `<Series>`. */
export interface SeriesLabels {
  /** Accessible name of the `<nav>` landmark (e.g. `"Series: Type discipline"`). */
  readonly nav: string;
  /** Progress text shown above or beside the series title (e.g. `"Part 2 of 4"`). */
  readonly progress: string;
  /** Optional link text to the series overview page (e.g. `"View all parts"`). */
  readonly overview?: string | undefined;
}

/** Props for `<Series>`. */
export interface SeriesProps extends Omit<ComponentProps<'nav'>, 'title'> {
  readonly title: string;
  readonly parts: readonly SeriesPartItem[];
  readonly labels: SeriesLabels;
  /** Optional URL of the series overview page (`/series/<slug>`). */
  readonly href?: string | undefined;
  /** Whether the episode list starts expanded. Default: `false`. */
  readonly defaultOpen?: boolean | undefined;
}

/**
 * Collapsible series navigation box listing every part of a series in reading order.
 *
 * @param props - Series title, ordered parts, translated labels, optional overview URL, and `defaultOpen`.
 * @returns A `data-slot="series"` navigation landmark, or `null` when `parts` is empty.
 *
 * @example
 * <Series title="Type discipline" parts={nav.parts} href="/series/type-discipline"
 *   labels={{ nav: 'Series: Type discipline', progress: 'Part 2 of 4', overview: 'View all parts' }} />
 */
export function Series({ title, parts, labels, href, defaultOpen = false, ...props }: SeriesProps): ReactNode {
  if (parts.length === 0) return null;

  return (
    <nav aria-label={labels.nav} data-slot="series" {...props}>
      <details data-slot="series-details" open={defaultOpen ? true : undefined}>
        <summary data-slot="series-summary">
          <span data-slot="series-heading">
            <span data-slot="series-progress">{labels.progress}</span>
            <span data-slot="series-title">{title}</span>
          </span>
          <span data-slot="series-chevron" aria-hidden="true" />
        </summary>
        <div data-slot="series-body">
          <ol data-slot="series-list">
            {parts.map((part, index) => (
              <li key={part.url} data-slot="series-item" data-current={part.current ? '' : undefined}>
                <span data-slot="series-index" aria-hidden="true">
                  {part.order ?? index + 1}
                </span>
                {part.current ? (
                  <span data-slot="series-current" aria-current="page">
                    {part.title}
                  </span>
                ) : (
                  <Link href={part.url} data-slot="series-link">
                    {part.title}
                  </Link>
                )}
              </li>
            ))}
          </ol>
          {href === undefined || labels.overview === undefined ? null : (
            <Link href={href} data-slot="series-overview">
              {labels.overview}
            </Link>
          )}
        </div>
      </details>
    </nav>
  );
}
