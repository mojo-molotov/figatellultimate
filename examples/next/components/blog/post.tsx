/** Blog post chrome: binds translated labels and post lookups into `NextPostMeta` and `NextPostFooter`. */
import { NextPostFooter, NextPostMeta } from '@figatellultimate/next16-kit/blog';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { findBlogPostByUrl, type BlogPost } from '#figatellultimate/blog';

import { authorsOf } from '../../lib/blog/authors';
import { site } from '../../site';

/** A post's publication date, modification date (when updated), and reading time. */
export async function PostMeta({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const t = await getTranslations({ locale: post.locale });

  return (
    <NextPostMeta
      date={post.data.date}
      locale={post.locale}
      updated={post.data.updated}
      formatUpdated={(date) => t('ui.article.updated', { date })}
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
    <NextPostFooter
      site={site}
      url={post.url}
      title={post.data.title}
      date={post.data.date}
      locale={post.locale}
      tags={post.terms.tags.map((key) => ({ key, label: t(`taxonomies.tags.${key}.label`) }))}
      authors={authors}
      related={relatedPosts
        .filter((found): found is BlogPost => found !== undefined)
        .map((related) => ({
          url: related.url,
          title: related.data.title,
          date: related.data.date,
          reading: t('ui.article.reading', { minutes: related.reading.minutes }),
        }))}
      shareLabels={{ share: t('ui.share.share'), copy: t('ui.share.copy'), copied: t('ui.share.copied') }}
      labels={{ tags: t('ui.card.tags'), authors: t('ui.card.authors'), related: t('ui.related.title') }}
    />
  );
}
