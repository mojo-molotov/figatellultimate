/**
 * An entry's page, whatever route serves it (pages, blog, landing pages): delegates Pagefind metadata, discovery
 * links, structured data, TOC layout detection and `<NextSiteShell>` to `NextEntryPage` (`@figatellultimate/next16-kit`).
 */
import { toNextMetadata } from '@figatellultimate/next16';
import { NextEntryPage } from '@figatellultimate/next16-kit';
import { metadataOf, type ListingLocales, type Person, type SeriesRef } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { localeInfo } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { metadataFields, urlOf, type UrlEntry } from '#figatellultimate/urls';

import { isExposed } from '../../lib/llms';
import { site } from '../../site';
import { SiteHeader } from '../layout/site-header';
import { Body } from './mdx';

/** A mounted entry, as `findByUrl` finds it. */
export type FoundEntry = Extract<UrlEntry, { kind: 'entry' }>;

/** An entry's metadata, from its frontmatter and optional translated authors. */
export function entryMetadata(
  found: FoundEntry,
  extra?: { readonly authors?: readonly Person[] | undefined; readonly authorLabel?: string | undefined },
): Metadata {
  return toNextMetadata(metadataOf(found.entry, metadataFields[found.collection], site, extra));
}

/** Renders any mounted entry through `NextEntryPage` with this app's `<SiteHeader>`, `<Body>` and LLM links. */
export async function EntryPage({
  found,
  article,
  authors,
  section,
  meta,
  intro,
  series,
  oembed,
  footer,
  listing,
  pageUrl,
  indexed,
}: {
  readonly found: FoundEntry;
  readonly article?: boolean;
  readonly authors?: readonly Person[];
  readonly section?: ReactNode;
  readonly meta?: ReactNode;
  readonly intro?: ReactNode;
  readonly series?: SeriesRef | undefined;
  readonly oembed?: string | undefined;
  readonly footer?: ReactNode;
  readonly listing?: ListingLocales | undefined;
  readonly pageUrl?: string | undefined;
  readonly indexed?: boolean | undefined;
}): Promise<ReactNode> {
  const { entry } = found;
  const t = await getTranslations({ locale: entry.locale });

  return (
    <NextEntryPage
      site={site}
      collection={found.collection}
      entry={entry}
      fields={metadataFields[found.collection]}
      title={entry.data.title}
      headings={entry.data.headings}
      cover={entry.data.featuredPictureUrl}
      navigation={navigationOf(entry.locale)}
      translate={(key) => t(key)}
      dir={localeInfo[entry.locale].dir}
      renderHeader={(ctx) => <SiteHeader locale={entry.locale} {...ctx} />}
      tocLabels={{ title: t('ui.toc.title'), toggle: t('ui.toc.toggle') }}
      breadcrumbLabel={t('ui.breadcrumb.nav')}
      body={<Body code={entry.data.mdx} />}
      article={article}
      authors={authors}
      series={series}
      llmsExposed={isExposed(entry.url)}
      llmsTxtUrl={urlOf(entry.locale, ['llms.txt'])}
      oembed={oembed}
      listing={listing}
      pageUrl={pageUrl}
      indexed={indexed}
      section={section}
      meta={meta}
      intro={intro}
      footer={footer}
    />
  );
}
