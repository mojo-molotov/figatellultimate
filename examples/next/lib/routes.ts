/**
 * Pure server site core and protocol routes (`siteCore`, `sectionBatches`, `blogRoutes`) built via
 * `@figatellultimate/next16-kit/routes`. Contains zero React, `next/link`, `next/image` or client code so every
 * Next.js 16 Route Handler (`route.ts`, `sitemap.ts`, `robots.ts`) can import it safely.
 */
import { llmsMarkdownOf } from '@figatellultimate/content-collections/llms';
import {
  createNextBlogRoutes,
  createNextSectionBatches,
  createNextSiteCore,
} from '@figatellultimate/next16-kit/routes';
import { getLocale, getTranslations } from 'next-intl/server';

import {
  blogFolderBatches,
  blogIndex,
  blogListingIndexes,
  findBlogFolderByUrl,
  findBlogPostByUrl,
} from '#figatellultimate/blog';
import { defaultLocale, localeInfo, locales } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { findPageByUrl } from '#figatellultimate/pages';
import { taxonomies } from '#figatellultimate/taxonomies';
import {
  authorsListingIndexes,
  authorsTermUrl,
  findAuthorsTermByUrl,
  findSeriesTermByUrl,
  seriesTermUrl,
} from '#figatellultimate/terms';
import {
  findByUrl,
  metadataFields,
  mountedUrls,
  pageAt,
  pageSegment,
  routeParamsOf,
  segmentsOf,
  urlOf,
} from '#figatellultimate/urls';

import { compiledFor } from '../i18n/labels';
import { site } from '../site';
import { agentCatalog } from './agents';

/** Pure server core shared by `llms*`, `sitemap`, `robots`, ARD routes and the React UI kits. */
export const siteCore = createNextSiteCore({
  site,
  locales: { list: locales, default: defaultLocale, info: localeInfo },
  urls: {
    mounted: mountedUrls,
    findByUrl,
    pageAt,
    routeParamsOf,
    segmentsOf,
    urlOf,
    metadataFields,
    pageSegment,
  },
  navigationOf,
  i18n: {
    getTranslations: (locale) => getTranslations({ locale }),
    getLocale,
    compileFor: compiledFor,
  },
  toMarkdown: llmsMarkdownOf,
  agents: { catalog: agentCatalog },
});

/** Pure server section-batch helpers and static `section-batches` JSON route (`4` cards per batch). */
export const sectionBatches = createNextSectionBatches(siteCore, {
  collection: 'pages',
  findPageByUrl,
  batchSize: 4,
});

/** Pure server blog routes (`feed.xml`, `oembed`, `listing`, `author-listing`) and reusable data loaders. */
export const blogRoutes = createNextBlogRoutes(siteCore, {
  collection: 'blog',
  base: 'blog',
  authorsBase: 'authors',
  seriesBase: 'series',
  index: blogIndex,
  findPostByUrl: findBlogPostByUrl,
  findFolderByUrl: findBlogFolderByUrl,
  listingIndexes: blogListingIndexes,
  folderBatches: blogFolderBatches,
  taxonomies,
  authors: {
    findByUrl: findAuthorsTermByUrl,
    termUrl: authorsTermUrl,
    listingIndexes: authorsListingIndexes,
  },
  series: {
    findByUrl: findSeriesTermByUrl,
    termUrl: seriesTermUrl,
  },
});
