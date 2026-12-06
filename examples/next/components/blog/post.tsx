/**
 * Blog post chrome: binds translated labels and post lookups into `PostMeta` and `PostFooter` of `@figatellultimate/ui`.
 */
import { absoluteUrl, formatDate } from '@figatellultimate/site';
import { authorPillOf } from '@figatellultimate/site/blog';
import { PostFooter as UiPostFooter, PostMeta as UiPostMeta } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { findBlogPostByUrl, type BlogPost } from '#figatellultimate/blog';

import { authorsOf } from '../../lib/blog/authors';
import { site } from '../../site';

/** A post's publication date, modification date (when updated), and reading time. */
export async function PostMeta({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const t = await getTranslations({ locale: post.locale });
  const { date, updated } = post.data;

  return (
    <UiPostMeta
      date={date}
      locale={post.locale}
      updated={updated}
      updatedLabel={
        updated === undefined
          ? undefined
          : t('ui.article.updated', { date: formatDate(updated, post.locale) ?? updated })
      }
      reading={t('ui.article.reading', { minutes: post.reading.minutes })}
    />
  );
}

/** A post's footer: tags, author pills + date signature, related posts, and share button. */
export async function PostFooter({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const [t, authors, relatedPosts] = await Promise.all([
    getTranslations({ locale: post.locale }),
    authorsOf(post.terms.authors, post.locale),
    Promise.all(post.related.map((url) => findBlogPostByUrl(url))),
  ]);

  return (
    <UiPostFooter
      date={post.data.date}
      locale={post.locale}
      tags={post.terms.tags.map((key) => ({ key, label: t(`taxonomies.tags.${key}.label`) }))}
      authors={authors.map((author) => authorPillOf(author))}
      related={relatedPosts
        .filter((found): found is BlogPost => found !== undefined)
        .map((related) => ({
          url: related.url,
          title: related.data.title,
          date: related.data.date,
          reading: t('ui.article.reading', { minutes: related.reading.minutes }),
        }))}
      share={{
        url: absoluteUrl(site, post.url),
        title: post.data.title,
        labels: { share: t('ui.share.share'), copy: t('ui.share.copy'), copied: t('ui.share.copied') },
      }}
      labels={{ tags: t('ui.card.tags'), authors: t('ui.card.authors'), related: t('ui.related.title') }}
    />
  );
}
