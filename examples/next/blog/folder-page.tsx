/**
 * The blog's folder pages: the blog, a category, and a subcategory with its faceted list. Each paginated: a page holds
 * its slice, prerendered; the pages around it come from their batches (`folder.batches`), shown in the browser, a
 * listing's posts (`posts.tsx`) or a folder's sections (`folder-sections.tsx`).
 */
import { pageItems } from '@figatellultimate/facets';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { BlogFolder, BlogPost } from '#figatellultimate/blog';
import type { Locale } from '#figatellultimate/locales';
import { pageSegment } from '#figatellultimate/urls';

import { SiteHeader } from '../components/site-header';
import { cardPriority, type CardsPage } from '../lib/priority';
import { listingFacets } from './facets';
import { PostCard } from './cards';
import { FolderSections } from './folder-sections';
import { Listing } from './listing';
import { listingLabels } from './listing-labels';
import { cardDataOf, folderLocalesOf, indexOf, itemsOf, postsOf, sectionDataOf, subfolderKey } from './posts-data';

/**
 * The cards of some posts, keyed by URL: rendered once on the server, reordered by key on the client.
 *
 * @param posts - The page's posts, in its order.
 * @param locale - The page's locale.
 * @param page - The kind of page, whose first cards load their images at once (`PRIORITY_CARDS`).
 * @param currentAuthor - On an author's page, the author, left out of each card's authors.
 * @returns Each post's card, by URL.
 */
export async function cardsOf(
  posts: readonly BlogPost[],
  locale: Locale,
  page: CardsPage,
  currentAuthor?: string,
): Promise<Record<string, ReactNode>> {
  const data = await cardDataOf(posts, locale, currentAuthor);

  // The page's first posts: their cards' images are its largest paint, loaded at once.
  return Object.fromEntries(
    Object.entries(data).map(([url, card], index) => [
      url,
      <PostCard key={url} card={card} priority={cardPriority(page, index, card.image)} />,
    ]),
  );
}

/** A folder page's title: its content message, or the blog's own for the root. */
export async function folderTitle(folder: BlogFolder): Promise<string> {
  const t = await getTranslations({ locale: folder.locale });

  return folder.label === null ? t('nav.blog') : t(folder.label);
}

/**
 * A blog folder page, rendered from figatellultimate's neutral data, one page at a time (`perPage`, each page prerendered
 * with its slice): the blog lists its categories, each with its description; a category shows each subcategory with
 * its latest posts and "see more", in the folders' order; a subcategory lists its posts with facets, sorts and
 * pagination.
 */
export async function BlogFolderPage({ folder }: { readonly folder: BlogFolder }): Promise<ReactNode> {
  const { locale } = folder;
  const t = await getTranslations({ locale });
  const title = await folderTitle(folder);
  // A folder the browser pages through (its batches): the switcher follows its page.
  const listing = folder.batches === undefined ? undefined : folderLocalesOf(folder);
  const header = <SiteHeader locale={locale} url={folder.url} crumbs={folder.first} title={title} listing={listing} />;
  const labels = await listingLabels(locale);

  if (folder.subfolders.length === 0) {
    // The page's posts only: the others are their own pages, or the index for a filter.
    const posts = await postsOf(pageItems(folder.entries, folder.page, folder.perPage));

    return (
      <>
        {header}
        <main id="content" data-listing={Object.values(folder.segments).join('/')}>
          <Listing
            heading={<h1>{title}</h1>}
            labels={labels}
            items={itemsOf(posts, locale)}
            locale={locale}
            cards={await cardsOf(posts, locale, 'subcategory')}
            priorityCards="subcategory"
            facets={listingFacets(folder.facets)}
            paged={{
              page: folder.page,
              pages: folder.pages,
              total: folder.entries.length,
              perPage: folder.perPage ?? folder.entries.length,
              first: folder.first,
              segment: pageSegment,
              index: indexOf(folder),
            }}
          />
        </main>
      </>
    );
  }

  // The page's subfolders, in the folders' order: each page is a fixed slice of it; the others from their batches.
  const subfolders = pageItems(folder.subfolders, folder.page, folder.perPage);
  const sectionData = await sectionDataOf(subfolders, locale, folder.level === null);

  // Preload desktop-only above-the-fold card images on the server so client bundles stay free of `getImageProps`.
  if (folder.level === null) {
    subfolders.forEach((sub, index) => {
      cardPriority('blog', index, sectionData[subfolderKey(sub)]?.image);
    });
  } else {
    let rank = 0;

    for (const sub of subfolders) {
      for (const card of sectionData[subfolderKey(sub)]?.posts ?? []) {
        cardPriority('category', rank, card.image);
        rank += 1;
      }
    }
  }

  const scrollBatches = folder.page === 1 && folder.pages > 1 && folder.batches !== undefined;

  return (
    <>
      {header}
      <main id="content" data-folder={folder.level ?? 'root'} data-scroll-batches={scrollBatches ? '' : undefined}>
        <FolderSections
          level={folder.level}
          title={title}
          keys={subfolders.map(subfolderKey)}
          sections={sectionData}
          paged={{
            page: folder.page,
            pages: folder.pages,
            total: folder.subfolders.length,
            perPage: folder.perPage ?? folder.subfolders.length,
            first: folder.first,
            segment: pageSegment,
            batches: folder.batches,
          }}
          locale={locale}
          labels={labels.pagination}
          failureLabels={labels.failure}
          cardLabels={{ tags: t('ui.card.tags'), authors: t('ui.card.authors'), more: t('ui.card.more') }}
        />
      </main>
    </>
  );
}
