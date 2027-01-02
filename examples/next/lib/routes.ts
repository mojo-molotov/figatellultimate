/**
 * Pure server site core and protocol routes (`siteCore`, `sectionBatches`, `archiveBatches`, `blogRoutes`) built from
 * the generated `siteManifest` (`#figatellultimate/site`). Contains zero React, `next/link`, `next/image` or client
 * code so every Next.js 16 Route Handler (`route.ts`, `robots.ts`) can import it safely.
 */
import { llmsMarkdownOf, remarkCitations } from '@figatellultimate/content-collections/llms';
import {
  createNextArchiveBatches,
  createNextBlogRoutes,
  createNextSectionBatches,
  createNextSiteCore,
} from '@figatellultimate/next16/kit/routes';
import { getLocale, getTranslations } from 'next-intl/server';

import { siteManifest } from '#figatellultimate/site';

import bibliography from '../bibliography.json' with { type: 'json' };
import { compiledFor } from '../i18n/precompiled';
import { site } from '../site';
import { agentCatalog } from './agents';
import { remarkFileTrees } from './file-trees';
import { remarkPrompts } from './prompts';

/** Pure server core shared by `llms*`, `sitemap`, `robots`, ARD routes and the React UI kits. */
export const siteCore = createNextSiteCore(siteManifest, {
  site,
  i18n: {
    getTranslations: (locale) => getTranslations({ locale }),
    getLocale,
    compileFor: compiledFor,
  },
  toMarkdown: (body, options) =>
    llmsMarkdownOf(body, {
      ...options,
      remarkPlugins: [remarkFileTrees, remarkPrompts, [remarkCitations, bibliography]],
    }),
  agents: { catalog: agentCatalog },
});

/** Pure server section-batch helpers and static `section-batches` JSON route (`4` cards per batch). */
export const sectionBatches = createNextSectionBatches(siteCore, siteManifest.collections.pages, { batchSize: 4 });

/** Pure server archive-batch helpers and static `archive-batches` JSON route (`50` posts per batch). */
export const archiveBatches = createNextArchiveBatches(siteCore, siteManifest.collections.blog, {
  segments: ['archive'],
  batchSize: 50,
});

/** Pure server blog routes (`feed.xml`, `oembed`, `listing`, `author-listing`, `tag-listing`) and reusable data loaders. */
export const blogRoutes = createNextBlogRoutes(siteCore, siteManifest.collections.blog);
