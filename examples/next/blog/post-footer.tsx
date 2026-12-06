/** The end of a post: its tags, authors and date, its related posts, then its share button. */
import { absoluteUrl, formatDate } from '@figatellultimate/site';
import { EntryCardAuthor, ShareButton } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { BlogPost } from '#figatellultimate/blog';

import { authorPillOf } from '@figatellultimate/site/blog';
import { authorsOf } from '../lib/authors';
import { site } from '../site';
import { RelatedPosts } from './related-posts';

/**
 * The end of a post: its tags, and its signature at the end of the line (its authors, then its date), as on its card: the same pills, each author linking their page with the preview of their bio. A
 * post's own: no other page shares itself (a documentation page is no article to pass on). Out of the indexed body:
 * the search indexes what the post says.
 */
export async function PostFooter({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const t = await getTranslations({ locale: post.locale });
  const { tags } = post.terms;
  const authors = await authorsOf(post.terms.authors, post.locale);
  // As on its card: a long date for the locale, in UTC so that it never shifts by a day.
  const date = formatDate(post.data.date, post.locale);

  return (
    <footer data-slot="post-footer">
      {tags.length === 0 ? null : (
        <ul data-slot="entry-card-tags" aria-label={t('ui.card.tags')}>
          {tags.map((key) => (
            <li key={key} data-slot="entry-card-tag" data-tag={key}>
              {t(`taxonomies.tags.${key}.label`)}
            </li>
          ))}
        </ul>
      )}
      {/* Signed at the end of the line, as a letter: the authors, then the date under them. */}
      <div data-slot="post-signature">
        {authors.length === 0 ? null : (
          <ul data-slot="entry-card-authors" aria-label={t('ui.card.authors')}>
            {authors.map((author) => (
              <li key={author.key}>
                <EntryCardAuthor author={authorPillOf(author)} />
              </li>
            ))}
          </ul>
        )}
        <time data-slot="entry-card-date" dateTime={post.data.date}>
          {date}
        </time>
      </div>
      <RelatedPosts post={post} />
      {/* The post's own: under its related posts, at the line's start, the footer's last row. */}
      <div data-slot="post-share">
        <ShareButton
          url={absoluteUrl(site, post.url)}
          title={post.data.title}
          labels={{ share: t('ui.share.share'), copy: t('ui.share.copy'), copied: t('ui.share.copied') }}
        />
      </div>
    </footer>
  );
}
