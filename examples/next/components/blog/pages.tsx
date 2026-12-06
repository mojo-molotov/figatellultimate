/**
 * Server-rendered blog index pages: delegates folder pages, author pages and series pages to `NextBlogFolderPage`,
 * `NextAuthorPage` and `NextSeriesPage` of `@figatellultimate/next16-kit/blog`.
 */
import { pageItems } from '@figatellultimate/facets';
import { NextAuthorPage, NextBlogFolderPage, NextSeriesPage } from '@figatellultimate/next16-kit/blog';
import { listingLocalesOf } from '@figatellultimate/site';
import { itemsOf, listingFacets, pagedFolderOf, pagedListingOf, subfolderKey } from '@figatellultimate/site/blog';
import { entryCardLabelsFrom } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { BlogFolder } from '#figatellultimate/blog';
import { localeInfo } from '#figatellultimate/locales';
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
import { SiteHeader } from '../layout/site-header';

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
  const [t, title, labels] = await Promise.all([
    getTranslations({ locale }),
    folderTitle(folder),
    listingLabels(locale),
  ]);
  const listing = folder.batches === undefined ? undefined : folderLocalesOf(folder);
  const header = <SiteHeader locale={locale} url={folder.url} crumbs={folder.first} title={title} listing={listing} />;

  if (folder.subfolders.length === 0) {
    const posts = await postsOf(pageItems(folder.entries, folder.page, folder.perPage));

    return (
      <NextBlogFolderPage
        site={site}
        locale={locale}
        dir={localeInfo[locale].dir}
        url={folder.url}
        first={folder.first}
        title={title}
        header={header}
        navigation={navigationOf(locale)}
        translate={(key) => t(key)}
        view={{
          kind: 'listing',
          listingKey: Object.values(folder.segments).join('/'),
          items: itemsOf(posts, locale, metadataFields.blog),
          cards: await cardDataOf(posts, locale),
          facets: listingFacets(folder.facets),
          paged: pagedListingOf(folder, pageSegment),
          labels,
        }}
      />
    );
  }

  const subfolders = pageItems(folder.subfolders, folder.page, folder.perPage);
  const sections = await sectionDataOf(subfolders, locale, folder.level === null);

  return (
    <NextBlogFolderPage
      site={site}
      locale={locale}
      dir={localeInfo[locale].dir}
      url={folder.url}
      first={folder.first}
      title={title}
      header={header}
      navigation={navigationOf(locale)}
      translate={(key) => t(key)}
      view={{
        kind: 'sections',
        level: folder.level,
        keys: subfolders.map(subfolderKey),
        sections,
        paged: pagedFolderOf(folder, pageSegment),
        scrollBatches: folder.page === 1 && folder.pages > 1 && folder.batches !== undefined,
        paginationLabels: labels.pagination,
        failureLabels: labels.failure,
        cardLabels: entryCardLabelsFrom(t),
      }}
    />
  );
}

/** Author profile page: avatar, short/long bios, schema.org Person, and paginated posts. */
export async function AuthorPage({ page }: { readonly page: AuthorsTermPage }): Promise<ReactNode> {
  const { locale, term } = page;
  const [t, name, posts, bio, labels] = await Promise.all([
    getTranslations({ locale }),
    authorName(page),
    postsOf(pageItems(page.entries, page.page, page.perPage)),
    page.content?.load(),
    listingLabels(locale),
  ]);
  const listing = listingLocalesOf(findAuthorsTermByUrl(page.first) ?? page, findAuthorsTermByUrl);

  return (
    <NextAuthorPage
      site={site}
      locale={locale}
      dir={localeInfo[locale].dir}
      url={page.url}
      first={page.first}
      name={name}
      bio={t(`taxonomies.authors.${term}.bio`)}
      avatar={taxonomies.authors.data[term].avatar}
      bioContent={bio === undefined ? undefined : <Body code={bio.data.mdx} />}
      header={<SiteHeader locale={locale} url={page.url} title={name} listing={listing} />}
      items={itemsOf(posts, locale, metadataFields.blog)}
      cards={await cardDataOf(posts, locale, term)}
      labels={labels}
      facets={listingFacets(page.facets)}
      paged={pagedListingOf(page, pageSegment)}
    />
  );
}

/** Series page: title, description, schema.org CreativeWorkSeries, and parts in reading order. */
export async function SeriesPage({ page }: { readonly page: SeriesTermPage }): Promise<ReactNode> {
  const { locale } = page;
  const [{ title, description }, posts] = await Promise.all([
    seriesTexts(page),
    postsOf(page.entries.map((entry) => entry.item)),
  ]);
  const listing = listingLocalesOf(findSeriesTermByUrl(page.first) ?? page, findSeriesTermByUrl);

  return (
    <NextSeriesPage
      site={site}
      locale={locale}
      url={page.url}
      title={title}
      description={description}
      header={<SiteHeader locale={locale} url={page.url} title={title} listing={listing} />}
      parts={posts.map((post) => ({ url: post.url, title: post.data.title }))}
      cards={await cardDataOf(posts, locale)}
    />
  );
}
