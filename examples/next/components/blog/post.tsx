/**
 * Blog post chrome: `PostMeta` (date, modification date, reading time above the title) and `PostFooter` (tags, author
 * signature, related posts and share button below the body).
 */
import { absoluteUrl, formatDate } from '@figatellultimate/site';
import { authorPillOf } from '@figatellultimate/site/blog';
import { EntryCardAuthor, ShareButton } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { findBlogPostByUrl, type BlogPost } from '#figatellultimate/blog';

import { authorsOf } from '../../lib/blog/authors';
import { site } from '../../site';

/** A post's publication date, modification date (when updated), and reading time. */
export async function PostMeta({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const t = await getTranslations({ locale: post.locale });
  const { date, updated } = post.data;

  return (
    <p data-slot="post-meta" data-pagefind-ignore="all">
      <time data-slot="post-meta-date" dateTime={date}>
        {formatDate(date, post.locale)}
      </time>
      {updated === undefined || updated === date ? null : (
        <time data-slot="post-meta-updated" dateTime={updated}>
          {t('ui.article.updated', { date: formatDate(updated, post.locale) ?? updated })}
        </time>
      )}
      <span data-slot="post-meta-reading">{t('ui.article.reading', { minutes: post.reading.minutes })}</span>
    </p>
  );
}

async function RelatedPosts({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const posts = (await Promise.all(post.related.map((url) => findBlogPostByUrl(url)))).filter(
    (found): found is BlogPost => found !== undefined,
  );

  if (posts.length === 0) return null;

  const t = await getTranslations({ locale: post.locale });

  return (
    <section data-slot="related-posts">
      <h2 data-slot="related-posts-title">{t('ui.related.title')}</h2>
      <ul data-slot="related-list">
        {posts.map((related) => (
          <li key={related.url} data-slot="related-item">
            <span>
              <NextLink data-slot="related-link" href={related.url}>
                {related.data.title}
              </NextLink>
            </span>
            <span data-slot="related-meta">
              <time dateTime={related.data.date}>{formatDate(related.data.date, post.locale)}</time>
              <span>{t('ui.article.reading', { minutes: related.reading.minutes })}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A post's footer: tags, author pills + date signature, related posts, and share button. */
export async function PostFooter({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const t = await getTranslations({ locale: post.locale });
  const { tags } = post.terms;
  const authors = await authorsOf(post.terms.authors, post.locale);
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
