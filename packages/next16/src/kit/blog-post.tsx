/**
 * Server-rendered blog post chrome for Next.js 16: binds `formatDate`, `absoluteUrl`, and `authorPillOf` into
 * `@figatellultimate/ui`'s `PostMeta`, `PostFooter`, `Series`, and `Pager`.
 */
import { absoluteUrl, formatDate, type Site } from '@figatellultimate/site';
import { authorPillOf, type BlogAuthor, type BlogPostSeries } from '@figatellultimate/site/blog';
import {
  Pager,
  PostFooter,
  PostMeta,
  Series,
  type PagerLabels,
  type PostFooterLabels,
  type PostFooterProps,
  type PostFooterShare,
  type SeriesLabels,
  type ShareButtonLabels,
} from '@figatellultimate/ui';
import type { ReactNode } from 'react';

/** Props of `NextPostMeta`. */
export interface NextPostMetaProps {
  /** ISO publication date (`YYYY-MM-DD`). */
  readonly date: string;
  readonly locale: string;
  /** Optional ISO modification date (`YYYY-MM-DD`). */
  readonly updated?: string | undefined;
  /** Formats the localized updated date string (e.g. `(date) => t('ui.article.updated', { date })`). */
  readonly formatUpdated?: ((formattedDate: string) => string) | undefined;
  /** Localized reading time text (e.g. `t('ui.article.reading', { minutes })`). */
  readonly reading?: string | undefined;
  /** The share button at the end of the line; none without it. */
  readonly share?: PostFooterShare | undefined;
}

/**
 * Renders a post's publication date, formatted modification date (when updated), reading time, and share button.
 *
 * @param props - Dates, locale, optional `formatUpdated` callback, reading time text and share button.
 * @returns `<PostMeta>` element.
 *
 * @example
 * <NextPostMeta date={post.data.date} locale={post.locale} updated={post.data.updated} formatUpdated={(d) => `Updated ${d}`} reading="4 min read" />
 */
export function NextPostMeta({ date, locale, updated, formatUpdated, reading, share }: NextPostMetaProps): ReactNode {
  const updatedLabel =
    updated === undefined || formatUpdated === undefined
      ? undefined
      : formatUpdated(formatDate(updated, locale) ?? updated);

  return (
    <PostMeta
      date={date}
      locale={locale}
      updated={updated}
      updatedLabel={updatedLabel}
      reading={reading}
      share={share}
    />
  );
}

/** Props of `NextPostFooter`. */
export interface NextPostFooterProps {
  /** Site descriptor used to build the absolute share URL. */
  readonly site: Site;
  readonly url: string;
  /** Post title passed to the Web Share API. */
  readonly title: string;
  /** ISO publication date. */
  readonly date: string;
  readonly locale: string;
  readonly tags: PostFooterProps['tags'];
  /** Post authors resolved via `@figatellultimate/site/blog`. */
  readonly authors: readonly BlogAuthor[];
  /** Related posts in display order. */
  readonly related: PostFooterProps['related'];
  /** A share button under everything else, for a page whose `NextPostMeta` has none. */
  readonly shareLabels?: ShareButtonLabels | undefined;
  /** Localized tags, authors and related section labels. */
  readonly labels: PostFooterLabels;
}

/**
 * Renders a post's footer (tags, author pills, date signature and related posts).
 *
 * @param props - Site, post metadata, localized tags/authors/related posts and labels.
 * @returns `<PostFooter>` element.
 *
 * @example
 * <NextPostFooter site={site} url={post.url} title={post.data.title} date={post.data.date} locale={post.locale} tags={tags} authors={authors} related={related} labels={labels} />
 */
export function NextPostFooter({
  site,
  url,
  title,
  date,
  locale,
  tags,
  authors,
  related,
  shareLabels,
  labels,
}: NextPostFooterProps): ReactNode {
  return (
    <PostFooter
      date={date}
      locale={locale}
      tags={tags}
      authors={authors.map((author) => authorPillOf(author))}
      related={related}
      share={shareLabels && { url: absoluteUrl(site, url), title, labels: shareLabels }}
      labels={labels}
    />
  );
}

/** Props of `NextPostSeries`. */
export interface NextPostSeriesProps {
  /** Resolved series data from `blogSeriesOf`. */
  readonly series: BlogPostSeries;
  /** Whether the series box starts expanded. */
  readonly defaultOpen?: boolean | undefined;
  readonly labels: SeriesLabels;
}

/**
 * Renders a blog post's series overview box from `blogSeriesOf` output.
 *
 * @param props - Resolved series, initial open state and localized labels.
 * @returns `<Series>` element.
 *
 * @example
 * <NextPostSeries series={series} labels={{ nav: 'Series', progress: 'Part 1 of 3', overview: 'All parts' }} />
 */
export function NextPostSeries({ series, defaultOpen, labels }: NextPostSeriesProps): ReactNode {
  return (
    <Series
      title={series.title}
      parts={series.navigation.parts}
      href={series.url}
      defaultOpen={defaultOpen}
      labels={labels}
    />
  );
}

/** Props of `NextPostSeriesPager`. */
export interface NextPostSeriesPagerProps {
  /** Resolved series data from `blogSeriesOf`. */
  readonly series: BlogPostSeries;
  /** Localized previous/next pager labels. */
  readonly labels: PagerLabels;
}

/**
 * Renders the previous/next part pager for a blog post belonging to a series.
 *
 * @param props - Resolved series and pager labels.
 * @returns `<Pager>` element.
 *
 * @example
 * <NextPostSeriesPager series={series} labels={{ nav: 'Series parts', previous: 'Previous', next: 'Next' }} />
 */
export function NextPostSeriesPager({ series, labels }: NextPostSeriesPagerProps): ReactNode {
  return <Pager previous={series.navigation.previous} next={series.navigation.next} labels={labels} />;
}
