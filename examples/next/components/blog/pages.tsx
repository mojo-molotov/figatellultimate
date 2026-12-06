/**
 * Server-rendered blog index pages: folder pages (blog root, category, subcategory), author pages, and series pages.
 * Every page shares `<PageShell>`, `<NextPostCard>`, `<NextBlogPosts>`, `<NextBlogFolderSections>`, and explicit
 * desktop LCP image preloading via `preloadDesktopCards`.
 */
import { pageItems } from '@figatellultimate/facets';
import { preloadDesktopCards } from '@figatellultimate/next16/images';
import { NextPostCard } from '@figatellultimate/next16-kit';
import { NextBlogFolderSections, NextBlogPosts } from '@figatellultimate/next16-kit/blog';
import { creativeWorkSeriesOf, listingLocalesOf, personOf, translatedBreadcrumbListOf } from '@figatellultimate/site';
import { itemsOf, listingFacets, pagedFolderOf, pagedListingOf, subfolderKey } from '@figatellultimate/site/blog';
import { CATEGORY_CARD_IMAGE_SIZES } from '@figatellultimate/themes';
import { ENTRY_CARD_IMAGE_SIZES, entryCardLabelsFrom } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import NextImage from 'next/image';
import type { ReactNode } from 'react';

import type { BlogFolder, BlogPost } from '#figatellultimate/blog';
import { localeInfo, type Locale } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { taxonomies } from '#figatellultimate/taxonomies';
import {
  findAuthorsTermByUrl,
  findSeriesTermByUrl,
  type AuthorsTermPage,
  type SeriesTermPage,
} from '#figatellultimate/terms';
import { metadataFields, pageSegment } from '#figatellultimate/urls';

import { cardDataOf, folderLocalesOf, postsOf, sectionDataOf } from '../../lib/blog/data';
import { listingLabels } from '../../lib/blog/labels';
import { site } from '../../site';
import { Body } from '../content/mdx';
import { PageShell } from '../layout/page-shell';

/** Above-the-fold eager/preload card counts per blog page kind. */
const BLOG_PRIORITY = {
  root: { mobile: 1, desktop: 4 },
  category: { mobile: 1, desktop: 4 },
  listing: { mobile: 1, desktop: 2 },
} as const;

async function cardsOf(
  posts: readonly BlogPost[],
  locale: Locale,
  currentAuthor?: string,
): Promise<Record<string, ReactNode>> {
  const data = await cardDataOf(posts, locale, currentAuthor);
  const entries = Object.entries(data);

  preloadDesktopCards(
    entries.map(([, card]) => card.image),
    { ...BLOG_PRIORITY.listing, sizes: ENTRY_CARD_IMAGE_SIZES },
  );

  return Object.fromEntries(
    entries.map(([url, card], index) => [
      url,
      <NextPostCard key={url} card={card} priority={index < BLOG_PRIORITY.listing.mobile} />,
    ]),
  );
}

/** A folder page's localized title: its content message, or the blog label at root. */
export async function folderTitle(folder: BlogFolder): Promise<string> {
  const t = await getTranslations({ locale: folder.locale });

  return folder.label === null ? t('nav.blog') : t(folder.label);
}

/** An author's localized name. */
export async function authorName(page: AuthorsTermPage): Promise<string> {
  const t = await getTranslations({ locale: page.locale });

  return t(`taxonomies.authors.${page.term}.name`);
}

/** A series' localized title and description. */
export async function seriesTexts(
  page: SeriesTermPage,
): Promise<{ readonly title: string; readonly description: string }> {
  const t = await getTranslations({ locale: page.locale });

  return {
    title: t(`taxonomies.series.${page.term}.title`),
    description: t(`taxonomies.series.${page.term}.description`),
  };
}

/** Blog root, category, or subcategory page. */
export async function BlogFolderPage({ folder }: { readonly folder: BlogFolder }): Promise<ReactNode> {
  const { locale } = folder;
  const dir = localeInfo[locale].dir;
  const t = await getTranslations({ locale });
  const title = await folderTitle(folder);
  const listing = folder.batches === undefined ? undefined : folderLocalesOf(folder);
  const labels = await listingLabels(locale);
  const structuredData = [translatedBreadcrumbListOf(navigationOf(locale), folder.first, t, site)];

  if (folder.subfolders.length === 0) {
    const posts = await postsOf(pageItems(folder.entries, folder.page, folder.perPage));

    return (
      <PageShell
        locale={locale}
        url={folder.url}
        crumbs={folder.first}
        title={title}
        listing={listing}
        structuredData={structuredData}
        main={{ 'data-listing': Object.values(folder.segments).join('/') }}
      >
        <NextBlogPosts
          heading={<h1>{title}</h1>}
          labels={labels}
          items={itemsOf(posts, locale, metadataFields.blog)}
          locale={locale}
          dir={dir}
          cards={await cardsOf(posts, locale)}
          eagerCards={BLOG_PRIORITY.listing.mobile}
          facets={listingFacets(folder.facets)}
          paged={pagedListingOf(folder, pageSegment)}
        />
      </PageShell>
    );
  }

  const subfolders = pageItems(folder.subfolders, folder.page, folder.perPage);
  const sectionData = await sectionDataOf(subfolders, locale, folder.level === null);

  if (folder.level === null) {
    preloadDesktopCards(
      subfolders.map((sub) => sectionData[subfolderKey(sub)]?.image),
      { ...BLOG_PRIORITY.root, sizes: ENTRY_CARD_IMAGE_SIZES },
    );
  } else {
    preloadDesktopCards(
      subfolders.flatMap((sub) => (sectionData[subfolderKey(sub)]?.posts ?? []).map((card) => card.image)),
      { ...BLOG_PRIORITY.category, sizes: CATEGORY_CARD_IMAGE_SIZES },
    );
  }

  const scrollBatches = folder.page === 1 && folder.pages > 1 && folder.batches !== undefined;

  return (
    <PageShell
      locale={locale}
      url={folder.url}
      crumbs={folder.first}
      title={title}
      listing={listing}
      structuredData={structuredData}
      main={{ 'data-folder': folder.level ?? 'root', 'data-scroll-batches': scrollBatches ? '' : undefined }}
    >
      <NextBlogFolderSections
        level={folder.level}
        title={title}
        keys={subfolders.map(subfolderKey)}
        sections={sectionData}
        paged={pagedFolderOf(folder, pageSegment)}
        locale={locale}
        dir={dir}
        labels={labels.pagination}
        failureLabels={labels.failure}
        cardLabels={entryCardLabelsFrom(t)}
        eagerCategories={BLOG_PRIORITY.root.mobile}
        eagerPosts={BLOG_PRIORITY.category.mobile}
      />
    </PageShell>
  );
}

/** Author profile page: avatar, short/long bios, schema.org Person, and paginated posts. */
export async function AuthorPage({ page }: { readonly page: AuthorsTermPage }): Promise<ReactNode> {
  const { locale, term } = page;
  const t = await getTranslations({ locale });
  const name = await authorName(page);
  const posts = await postsOf(pageItems(page.entries, page.page, page.perPage));
  const bio = await page.content?.load();
  const avatar = taxonomies.authors.data[term].avatar;
  const person = personOf(
    { name, url: page.first, image: avatar, description: t(`taxonomies.authors.${term}.bio`) },
    site,
  );

  return (
    <PageShell
      locale={locale}
      url={page.url}
      title={name}
      listing={listingLocalesOf(findAuthorsTermByUrl(page.first) ?? page, findAuthorsTermByUrl)}
      structuredData={[person]}
      main={{ 'data-listing': 'author' }}
    >
      <header data-slot="author-header">
        <NextImage src={avatar} alt="" width={96} height={96} priority />
        <div>
          <h1>{name}</h1>
          <p>{t(`taxonomies.authors.${term}.bio`)}</p>
        </div>
      </header>
      {bio === undefined ? null : (
        <section data-slot="author-bio">
          <Body code={bio.data.mdx} />
        </section>
      )}
      <NextBlogPosts
        labels={await listingLabels(locale)}
        items={itemsOf(posts, locale, metadataFields.blog)}
        locale={locale}
        dir={localeInfo[locale].dir}
        cards={await cardsOf(posts, locale, term)}
        eagerCards={BLOG_PRIORITY.listing.mobile}
        facets={listingFacets(page.facets)}
        paged={pagedListingOf(page, pageSegment)}
      />
    </PageShell>
  );
}

/** Series page: title, description, schema.org CreativeWorkSeries, and parts in reading order. */
export async function SeriesPage({ page }: { readonly page: SeriesTermPage }): Promise<ReactNode> {
  const { locale } = page;
  const { title, description } = await seriesTexts(page);
  const posts = await postsOf(page.entries.map((entry) => entry.item));
  const cards = await cardsOf(posts, locale);
  const series = creativeWorkSeriesOf(
    {
      name: title,
      url: page.url,
      description,
      locale,
      parts: posts.map((post, index) => ({ name: post.data.title, url: post.url, position: index + 1 })),
    },
    site,
  );

  return (
    <PageShell
      locale={locale}
      url={page.url}
      title={title}
      listing={listingLocalesOf(findSeriesTermByUrl(page.first) ?? page, findSeriesTermByUrl)}
      structuredData={[series]}
      main={{ 'data-listing': 'series' }}
    >
      <header data-slot="series-header">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <ol data-slot="listing-cards">
        {posts.map((post) => (
          <li key={post.url}>{cards[post.url]}</li>
        ))}
      </ol>
    </PageShell>
  );
}
