/**
 * A post's related posts, at its end: the posts sharing the most of its tags, then of its authors (`related` in the
 * blog's declaration, computed at build time), as a compact list. Out of the indexed body.
 *
 * The end of the post's footer (`PostFooter`), after its tags and its signature, never a section of its own after
 * it: the post's own next step, under a quiet label (an h2, for those who browse a page by its headings). A compact
 * list rather than cards: one low line a post, its title, then its date and reading time.
 */
import { formatDate } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { findBlogPostByUrl, type BlogPost } from '#figatellultimate/blog';

/**
 * A post's related posts, a line each under a quiet label.
 *
 * @param props - The post.
 * @returns The list, or nothing when no post is related to it.
 */
export async function RelatedPosts({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const posts = (await Promise.all(post.related.map((url) => findBlogPostByUrl(url)))).filter(
    (found): found is BlogPost => found !== undefined,
  );

  if (posts.length === 0) return null;

  const t = await getTranslations({ locale: post.locale });

  return (
    // Its heading without an id: the article's own headings are the only ones its contents list.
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
