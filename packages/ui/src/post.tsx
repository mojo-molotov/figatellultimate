/**
 * Article/post chrome components: `PostMeta` (publication date, modification date, reading time, share button),
 * `RelatedPosts` (compact related links list), and `PostFooter` (tags, author signature, related posts).
 *
 * Key design decision: the share button ends the date's line, on screen as the post opens and without a row of its own,
 * at every width. Rejected: above the tags, which it crowds at the end of the page, and alone under the text, a row
 * lined up with nothing. `PostFooter` still takes one, for a page whose `PostMeta` has none.
 *
 * Server-safe: styled via `data-slot="post-*"` and `data-slot="related-*"` in `@figatellultimate/themes/base.css`,
 * routing links through `LinkProvider`, with only `EntryCardAuthor` and `ShareButton` hydrating on the client.
 */
import { formatDate } from '@figatellultimate/site';
import type { ReactNode } from 'react';

import { EntryCardAuthor, type EntryAuthor } from './entry-card-author.js';
import { Link } from './link.js';
import { ShareButton, type ShareButtonLabels } from './share-button.js';

/** Props of `PostMeta`. */
export interface PostMetaProps {
  /** Publication date (ISO string formatted with `formatDate`). */
  readonly date: string;
  readonly locale: string;
  /** Optional modification date; omitted when absent or equal to `date`. */
  readonly updated?: string | undefined;
  /** Pre-formatted modification label (e.g. `"Updated on …"`), required to display `updated`. */
  readonly updatedLabel?: string | undefined;
  /** Pre-formatted reading time label (e.g. `"4 min read"`). */
  readonly reading?: string | undefined;
  /** The share button at the end of the line; none without it. */
  readonly share?: PostFooterShare | undefined;
}

/**
 * Renders the post metadata line above an article's title, excluded from Pagefind indexing.
 *
 * @param props - Publication date, locale, optional update date/label, reading time and share button.
 * @returns The metadata paragraph with `data-slot="post-meta"`, in a `post-meta-bar` with the button when it has one.
 *
 * @example
 * <PostMeta date={post.data.date} locale={post.locale} reading="4 min read" />
 */
export function PostMeta({ date, locale, updated, updatedLabel, reading, share }: PostMetaProps): ReactNode {
  const published = formatDate(date, locale);

  const line = (
    <p data-slot="post-meta" data-pagefind-ignore="all">
      {published === undefined ? null : (
        <time data-slot="post-meta-date" dateTime={date}>
          {published}
        </time>
      )}
      {updated === undefined || updated === date || updatedLabel === undefined ? null : (
        <time data-slot="post-meta-updated" dateTime={updated}>
          {updatedLabel}
        </time>
      )}
      {reading === undefined ? null : <span data-slot="post-meta-reading">{reading}</span>}
    </p>
  );

  if (share === undefined) return line;

  return (
    <div data-slot="post-meta-bar" data-pagefind-ignore="all">
      {line}
      <PostShare {...share} />
    </div>
  );
}

function PostShare({ url, title, labels }: PostFooterShare): ReactNode {
  return (
    <div data-slot="post-share">
      <ShareButton url={url} title={title} labels={labels} />
    </div>
  );
}

/** One entry rendered by `RelatedPosts`. */
export interface RelatedPostItem {
  readonly url: string;
  readonly title: string;
  readonly date: string;
  readonly reading?: string | undefined;
}

/** Props of `RelatedPosts`. */
export interface RelatedPostsProps {
  /** Related entries to list; renders nothing when empty. */
  readonly items: readonly RelatedPostItem[];
  /** Locale used to format each entry's publication date. */
  readonly locale: string;
  /** Localized section heading (e.g. `"Related posts"`). */
  readonly title: string;
}

/**
 * Renders a compact related posts section with links routed through `LinkProvider`.
 *
 * @param props - Related items, locale and localized heading.
 * @returns The section (`data-slot="related-posts"`), or `null` when `items` is empty.
 *
 * @example
 * <RelatedPosts items={related} locale="en" title="Related posts" />
 */
export function RelatedPosts({ items, locale, title }: RelatedPostsProps): ReactNode {
  if (items.length === 0) return null;

  return (
    <section data-slot="related-posts">
      <h2 data-slot="related-posts-title">{title}</h2>
      <ul data-slot="related-list">
        {items.map((item) => {
          const published = formatDate(item.date, locale);

          return (
            <li key={item.url} data-slot="related-item">
              <span>
                <Link data-slot="related-link" href={item.url}>
                  {item.title}
                </Link>
              </span>
              <span data-slot="related-meta">
                {published === undefined ? null : <time dateTime={item.date}>{published}</time>}
                {item.reading === undefined ? null : <span>{item.reading}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** One tag pill rendered in `PostFooter`. */
export interface PostFooterTag {
  readonly key: string;
  readonly label: string;
  /** Its page; a plain pill without one. */
  readonly href?: string | undefined;
}

/** Localized accessible labels for `PostFooter`. */
export interface PostFooterLabels {
  /** Accessible name of the tags list. */
  readonly tags: string;
  /** Accessible name of the authors list. */
  readonly authors: string;
  /** Heading of the related posts section (required when `related` is non-empty). */
  readonly related?: string | undefined;
}

/** What a post's share button shares, for `PostMeta` or `PostFooter`. */
export interface PostFooterShare {
  /** Absolute URL of the post being shared. */
  readonly url: string;
  readonly title: string;
  readonly labels: ShareButtonLabels;
}

/** Props of `PostFooter`. */
export interface PostFooterProps {
  /** Publication date (ISO string formatted with `formatDate`). */
  readonly date: string;
  readonly locale: string;
  readonly tags?: readonly PostFooterTag[] | undefined;
  /** Optional list of author pills rendered via `EntryCardAuthor`. */
  readonly authors?: readonly EntryAuthor[] | undefined;
  /** Optional list of related posts rendered via `RelatedPosts`. */
  readonly related?: readonly RelatedPostItem[] | undefined;
  /** A share button under everything else, for a page whose `PostMeta` has none. */
  readonly share?: PostFooterShare | undefined;
  readonly labels: PostFooterLabels;
}

/**
 * Renders a post's footer: tags, author signature and date, related posts, and share button.
 *
 * @param props - Date, locale, optional tags/authors/related/share and localized labels.
 * @returns The footer element with `data-slot="post-footer"`.
 *
 * @example
 * <PostFooter date={post.data.date} locale={post.locale} tags={tags} authors={authors} labels={labels} />
 */
export function PostFooter({
  date,
  locale,
  tags = [],
  authors = [],
  related = [],
  share,
  labels,
}: PostFooterProps): ReactNode {
  const published = formatDate(date, locale);

  return (
    <footer data-slot="post-footer">
      {tags.length === 0 ? null : (
        <ul data-slot="entry-card-tags" aria-label={labels.tags}>
          {tags.map((tag) => (
            <li key={tag.key} data-slot="entry-card-tag" data-tag={tag.key}>
              {tag.href === undefined ? (
                tag.label
              ) : (
                <Link data-slot="post-tag-link" href={tag.href}>
                  {tag.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
      <div data-slot="post-signature">
        {authors.length === 0 ? null : (
          <ul data-slot="entry-card-authors" aria-label={labels.authors}>
            {authors.map((author) => (
              <li key={author.key}>
                <EntryCardAuthor author={author} />
              </li>
            ))}
          </ul>
        )}
        {published === undefined ? null : (
          <time data-slot="entry-card-date" dateTime={date}>
            {published}
          </time>
        )}
      </div>
      {related.length > 0 && labels.related !== undefined ? (
        <RelatedPosts items={related} locale={locale} title={labels.related} />
      ) : null}
      {share === undefined ? null : <PostShare {...share} />}
    </footer>
  );
}
