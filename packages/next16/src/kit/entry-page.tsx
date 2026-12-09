/**
 * Turnkey server entry page for Next.js 16: wires `<SearchableContent>` (Pagefind trail & cover metadata), LLM and
 * oEmbed discovery `<link>` tags, schema.org `structuredDataOf` + `translatedBreadcrumbListOf`, automatic article vs.
 * plain layout detection (`keptHeadings` + `sectionOf`), and `<NextSiteShell>`.
 *
 * Key design decision: `article` decides the layout when given, `true` the article's two columns and table of
 * contents, `false` the plain one whatever the headings (a home page, whose headings are its parts, not a reading
 * order); left out, a page outside the section listings is an article when it has headings within the TOC depths.
 */
import { SearchableContent } from '@figatellultimate/search/react';
import {
  breadcrumbOf,
  formatTrail,
  markdownUrlOf,
  sectionOf,
  structuredDataOf,
  translatedBreadcrumbListOf,
  type ListingLocales,
  type MetadataFields,
  type NavigationNode,
  type Person,
  type SeriesRef,
  type Site,
  type SiteEntryWithData,
} from '@figatellultimate/site';
import { keptHeadings, type Heading, type TocOptions } from '@figatellultimate/toc';
import { Breadcrumb, type TableOfContentsLabels } from '@figatellultimate/ui';
import type { ReactNode } from 'react';

import { NextSiteShell } from './site-shell.js';

/** Header render options passed by `NextEntryPage` to the caller's header renderer. */
export interface NextEntryHeaderContext {
  readonly url: string;
  readonly title: string | undefined;
  readonly crumbs: string;
  readonly translates: string;
  readonly listing: ListingLocales | undefined;
  readonly breadcrumb: boolean;
}

/** Props of `NextEntryPage`. */
export interface NextEntryPageProps<K extends string = string> {
  /** Site descriptor used for print URLs and structured data. */
  readonly site: Site;
  /** Collection name applied to `<main data-collection="…">`. */
  readonly collection: string;
  /** Mounted entry with its frontmatter `data`. */
  readonly entry: SiteEntryWithData;
  /** Collection metadata field mapping (`metadataFields[collection]`). */
  readonly fields: MetadataFields;
  /** Page title (frontmatter `title`). */
  readonly title?: string | undefined;
  /** Headings extracted at build time for the table of contents. */
  readonly headings: readonly Heading[];
  /** Optional featured cover image URL emitted as Pagefind metadata. */
  readonly cover?: string | undefined;
  /** Locale's navigation tree (`navigationOf(entry.locale)`). */
  readonly navigation: readonly NavigationNode<K>[];
  /** Translates section message keys in `navigation` and breadcrumbs. */
  readonly translate: (key: K) => string;
  /** Writing direction of the entry's locale. */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Renders the page header given the computed URL, listing and breadcrumb placement. */
  readonly renderHeader: (context: NextEntryHeaderContext) => ReactNode;
  /** Heading depths used for article detection and the table of contents. */
  readonly toc?: TocOptions | undefined;
  /** Translated labels for `<LazyTableOfContents>`. */
  readonly tocLabels: TableOfContentsLabels;
  /** Accessible landmark label for the article `<Breadcrumb>`. */
  readonly breadcrumbLabel: string;
  /** Rendered entry body (wrapped inside `<SearchableContent>`). */
  readonly body: ReactNode;
  /** The layout: `true` the article's (e.g. blog posts), `false` the plain one; left out, from the headings. */
  readonly article?: boolean | undefined;
  /** Authors for schema.org structured data. */
  readonly authors?: readonly Person[] | undefined;
  /** Series reference (`isPartOf`) for schema.org structured data. */
  readonly series?: SeriesRef | undefined;
  /** Whether the entry is exposed to LLMs (`isLlmsExposed`). */
  readonly llmsExposed?: boolean | undefined;
  /** Locale's `llms.txt` URL emitted in `<link rel="describedby">` when `llmsExposed` is `true`. */
  readonly llmsTxtUrl?: string | undefined;
  /** Optional absolute oEmbed URL emitted in `<link rel="alternate" type="application/json+oembed">`. */
  readonly oembed?: string | undefined;
  /** Paged section descriptors per locale for the locale switcher. */
  readonly listing?: ListingLocales | undefined;
  /** Rendered page URL when different from `entry.url` (e.g. `/docs/page/2`). */
  readonly pageUrl?: string | undefined;
  /** Whether Pagefind indexes the body (defaults to `true`; `false` on `/page/2+` slices). */
  readonly indexed?: boolean | undefined;
  /** Optional section page grid rendered outside `<SearchableContent>`. */
  readonly section?: ReactNode;
  /** Optional metadata line above the title (e.g. `<NextPostMeta>`). */
  readonly meta?: ReactNode;
  /** Optional intro block above the body (e.g. `<NextPostSeries>`). */
  readonly intro?: ReactNode;
  /** Optional footer rendered at the end of the article layout (e.g. `<Pager>` or `<NextPostFooter>`). */
  readonly footer?: ReactNode;
}

/**
 * Renders any mounted content entry with full Pagefind metadata, LLM/oEmbed discovery links, schema.org JSON-LD,
 * automatic article TOC layout detection, and `<NextSiteShell>`.
 *
 * @param props - Entry metadata, navigation, header renderer, body and optional article chrome.
 * @returns The full SSG entry page inside `<NextSiteShell>`.
 *
 * @example
 * <NextEntryPage
 *   site={site}
 *   collection={found.collection}
 *   entry={found.entry}
 *   fields={metadataFields[found.collection]}
 *   title={found.entry.data.title}
 *   headings={found.entry.data.headings}
 *   navigation={navigationOf(found.entry.locale)}
 *   translate={t}
 *   renderHeader={(ctx) => <SiteHeader locale={found.entry.locale} {...ctx} />}
 *   tocLabels={{ title: t('ui.toc.title'), toggle: t('ui.toc.toggle') }}
 *   breadcrumbLabel={t('ui.breadcrumb.nav')}
 *   body={<Body code={found.entry.data.mdx} />}
 * />
 */
export function NextEntryPage<K extends string = string>({
  site,
  collection,
  entry,
  fields,
  title,
  headings,
  cover,
  navigation,
  translate,
  dir = 'ltr',
  renderHeader,
  toc,
  tocLabels,
  breadcrumbLabel,
  body,
  article,
  authors = [],
  series,
  llmsExposed = false,
  llmsTxtUrl,
  oembed,
  listing,
  pageUrl,
  indexed = true,
  section,
  meta,
  intro,
  footer,
}: NextEntryPageProps<K>): ReactNode {
  const currentUrl = pageUrl ?? entry.url;
  const trail = formatTrail(breadcrumbOf(navigation, entry.url), translate, dir);
  const isSection = sectionOf(navigation, entry.url) !== undefined;
  const useArticle = article ?? (!isSection && keptHeadings(headings, toc).length > 0);
  const resolvedUrl = useArticle ? entry.url : currentUrl;
  const resolvedListing = useArticle ? undefined : listing;

  const head = (
    <>
      {llmsExposed ? (
        <>
          <link rel="alternate" type="text/markdown" href={markdownUrlOf(entry.url)} />
          {llmsTxtUrl === undefined ? null : <link rel="describedby" href={llmsTxtUrl} />}
        </>
      ) : null}
      {oembed === undefined ? null : (
        <link rel="alternate" type="application/json+oembed" href={oembed} title={title} />
      )}
    </>
  );

  const structuredData = [
    structuredDataOf({ ...entry, url: currentUrl }, fields, site, { authors, series }),
    translatedBreadcrumbListOf(navigation, entry.url, translate, site, title),
  ];

  return (
    <NextSiteShell
      site={site}
      url={resolvedUrl}
      title={title}
      header={renderHeader({
        url: resolvedUrl,
        title,
        crumbs: entry.url,
        translates: entry.url,
        listing: resolvedListing,
        breadcrumb: !useArticle,
      })}
      head={head}
      structuredData={structuredData}
      main={{ 'data-collection': collection }}
      article={
        useArticle
          ? {
              headings,
              toc,
              tocLabels,
              crumbs: (
                <Breadcrumb
                  crumbs={breadcrumbOf(navigation, entry.url, title)}
                  t={translate}
                  labels={{ nav: breadcrumbLabel }}
                />
              ),
            }
          : undefined
      }
    >
      {meta}
      {intro}
      <SearchableContent indexed={indexed} trail={trail} cover={cover}>
        {body}
      </SearchableContent>
      {section}
      {useArticle ? footer : null}
    </NextSiteShell>
  );
}
