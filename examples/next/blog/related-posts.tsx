/**
 * A post's related posts, at its end: the posts sharing the most of its tags, then of its authors (`related` in the
 * blog's declaration, computed at build time), laid out as a listing's cards. Out of the indexed body.
 *
 * Folded by default, a native disclosure (`<details>`): an offer at the article's end, never in the reader's way; its
 * heading stays an h2 inside the summary, so that the page's outline and its cards' h3 are unchanged, and its cards'
 * lazy images load only once it is opened.
 */
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { findBlogPostByUrl, type BlogPost } from '#figatellultimate/blog';

import { PostCard } from './cards';
import { cardDataOf } from './posts-data';

/**
 * A post's related posts, as cards under a heading of their own, folded.
 *
 * @param props - The post.
 * @returns The disclosure, closed, or nothing when no post is related to it.
 */
export async function RelatedPosts({ post }: { readonly post: BlogPost }): Promise<ReactNode> {
  const posts = (await Promise.all(post.related.map((url) => findBlogPostByUrl(url)))).filter(
    (found): found is BlogPost => found !== undefined,
  );

  if (posts.length === 0) return null;

  const t = await getTranslations({ locale: post.locale });
  const cards = await cardDataOf(posts, post.locale);

  return (
    // Its heading without an id: the article's own headings are the only ones its contents list.
    <details data-slot="related-posts" data-pagefind-ignore="all">
      <summary data-slot="related-posts-summary">
        <h2 data-slot="page-h2">{t('ui.related.title')}</h2>
      </summary>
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
    </details>
  );
}
