/**
 * A post's related posts, at its end: the posts sharing the most of its tags, then of its authors (`related` in the
 * blog's declaration, computed at build time), laid out as a listing's cards. Out of the indexed body.
 */
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { findBlogPostByUrl, type BlogPost } from '#figatellultimate/blog';

import { PostCard } from './cards';
import { cardDataOf } from './posts-data';

/**
 * A post's related posts, as cards under a heading of their own.
 *
 * @param props - The post.
 * @returns The section, or nothing when no post is related to it.
 */
export async function RelatedPosts({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const posts = (await Promise.all(post.related.map((url) => findBlogPostByUrl(url)))).filter(
    (found): found is BlogPost => found !== undefined,
  );

  if (posts.length === 0) return null;

  const t = await getTranslations({ locale: post.locale });
  const cards = await cardDataOf(posts, post.locale);

  return (
    // Named by its heading's text, without an id: the article's own headings are the only ones its contents list.
    <section data-slot="related-posts" aria-label={t('ui.related.title')} data-pagefind-ignore="all">
      <h2 data-slot="page-h2">{t('ui.related.title')}</h2>
      {/* A listing's cards: each theme lays them out as its listings, its adaptive grid included. */}
      <ul data-slot="listing-cards">
        {posts.map((related) => {
          const card = cards[related.url];

          return card === undefined ? null : (
            <li key={related.url}>
              <PostCard card={card} headingLevel={3} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
