/**
 * 100 % SSG site shell combining `<PrintMargins>`, `<StructuredDataScript>`, optional `<head>` elements, optional
 * two-column article layout (`<LazyTableOfContents>` + margin breadcrumbs), and `<main id="content">`.
 *
 * Key design decision: the article layout says whether a table of contents is coming (`data-with-toc`), for a
 * stylesheet to keep its column. React streams it after the article: without it, the text took the whole width, then
 * gave it back once the table of contents arrived. A chunk that fails to load leaves that column empty.
 *
 * Invariant, checked by `kit-site.test.tsx`: the mark is there only with headings within the depth bounds.
 */
import { absoluteUrl, type Site, type StructuredData } from '@figatellultimate/site';
import { keptHeadings, type Heading, type TocOptions } from '@figatellultimate/toc';
import {
  LazyTableOfContents,
  PrintMargins,
  StructuredDataScript,
  type TableOfContentsLabels,
} from '@figatellultimate/ui';
import type { ReactNode } from 'react';

/** `data-*` attributes applied to `<main id="content">`. */
export interface MainAttributes {
  readonly 'data-collection'?: string | undefined;
  readonly 'data-listing'?: string | undefined;
  readonly 'data-folder'?: string | undefined;
  readonly 'data-scroll-batches'?: string | undefined;
  readonly 'data-page'?: string | undefined;
}

/** Article margin configuration for `NextSiteShell`. */
export interface NextSiteShellArticle {
  /** Headings extracted for the floating/sidebar table of contents. */
  readonly headings: readonly Heading[];
  /** Heading depths included in the table of contents. */
  readonly toc?: TocOptions | undefined;
  /** Translated labels for `<LazyTableOfContents>`. */
  readonly tocLabels: TableOfContentsLabels;
  /** Optional breadcrumb element rendered inside `<main id="content">` above the article body. */
  readonly crumbs?: ReactNode;
}

/** Props of `NextSiteShell`. */
export interface NextSiteShellProps {
  /** Site descriptor used to build absolute print-footer URLs. */
  readonly site: Site;
  /** Current page URL (active navbar item and print footer); `''` on 404. */
  readonly url: string;
  /** Page title used for print headers. */
  readonly title?: string | undefined;
  /** Rendered header element (e.g. an app's `<SiteHeader>`). */
  readonly header: ReactNode;
  /** Optional JSON-LD schemas emitted in `<StructuredDataScript>`. */
  readonly structuredData?: readonly StructuredData[] | undefined;
  /** Optional head elements (`<link rel="alternate">`, `<title>` on 404). */
  readonly head?: ReactNode;
  /** Optional `data-*` attributes on `<main id="content">`. */
  readonly main?: MainAttributes | undefined;
  /** When set, renders the two-column article layout with `<LazyTableOfContents>` in the margin. */
  readonly article?: NextSiteShellArticle | undefined;
  readonly children: ReactNode;
}

/**
 * Shared 100 % SSG page shell wrapping any route of a Next.js site.
 *
 * @param props - Site descriptor, page URL, header, structured data, optional article TOC layout, and body.
 * @returns The full page body inside the locale layout.
 *
 * @example
 * <NextSiteShell site={site} url={url} title={title} header={<SiteHeader locale={locale} url={url} />}>
 *   {children}
 * </NextSiteShell>
 */
export function NextSiteShell({
  site,
  url,
  title,
  header,
  structuredData,
  head,
  main,
  article,
  children,
}: NextSiteShellProps): ReactNode {
  const chrome = (
    <>
      {head}
      {title === undefined || url === '' ? null : <PrintMargins title={title} url={absoluteUrl(site, url)} />}
      {structuredData === undefined || structuredData.length === 0 ? null : (
        <StructuredDataScript data={structuredData} />
      )}
    </>
  );

  if (article !== undefined) {
    // Streamed after the article: the layout says at once that its column is taken.
    const withToc = keptHeadings(article.headings, article.toc).length > 0;

    return (
      <div data-layout="article" data-with-toc={withToc ? '' : undefined}>
        {chrome}
        {header}
        <LazyTableOfContents
          headings={article.headings}
          labels={article.tocLabels}
          minDepth={article.toc?.minDepth}
          maxDepth={article.toc?.maxDepth}
        />
        <main id="content" {...main}>
          {article.crumbs}
          {children}
        </main>
      </div>
    );
  }

  return (
    <>
      {chrome}
      {header}
      <main id="content" {...main}>
        {children}
      </main>
    </>
  );
}
