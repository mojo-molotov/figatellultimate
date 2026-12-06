/**
 * Single 100 % SSG page shell delegating to `NextSiteShell` of `@figatellultimate/next16-kit` and binding this app's
 * `<SiteHeader>`, `<PageCrumbs>`, `site`, and TOC labels.
 */
import { NextSiteShell, type MainAttributes } from '@figatellultimate/next16-kit';
import type { ListingLocales, StructuredData } from '@figatellultimate/site';
import type { Heading } from '@figatellultimate/toc';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Locale } from '#figatellultimate/locales';

import { site } from '../../site';
import { PageCrumbs, SiteHeader } from './site-header';

/** Props of `PageShell`. */
export interface PageShellProps {
  readonly locale: Locale;
  /** Current page URL (active navbar item and print footer); `''` on 404. */
  readonly url: string;
  /** Page title (breadcrumb's final step and print header). */
  readonly title?: string | undefined;
  /** URL used for breadcrumb lookup when different from `url` (e.g. a paginated folder's first page). */
  readonly crumbs?: string | undefined;
  /** URL used for locale switcher alternates when different from `url` (e.g. home on 404). */
  readonly translates?: string | undefined;
  /** Paginated listing descriptors per locale so the locale switcher follows `/page/N`. */
  readonly listing?: ListingLocales | undefined;
  /** Set `false` to omit the header breadcrumb (e.g. 404). Ignored when `article` is set. */
  readonly breadcrumb?: boolean | undefined;
  /** Optional JSON-LD schemas emitted in `<StructuredDataScript>`. */
  readonly structuredData?: readonly StructuredData[] | undefined;
  /** Optional head elements (`<link rel="alternate">`, `<title>` on 404). */
  readonly head?: ReactNode;
  /** Optional `data-*` attributes on `<main id="content">`. */
  readonly main?: MainAttributes | undefined;
  /** When set, renders the two-column article layout with `<LazyTableOfContents>` in the margin and `<PageCrumbs>` inside `<main>`. */
  readonly article?:
    | {
        readonly headings: readonly Heading[];
        readonly crumbsUrl: string;
        readonly crumbsTitle: string;
      }
    | undefined;
  readonly children: ReactNode;
}

/**
 * Shared 100 % SSG page shell wrapping every route of the site.
 *
 * @param props - Locale, page URL, header/breadcrumb/listing metadata, structured data, optional article TOC and body.
 * @returns The full page body inside the locale layout.
 */
export async function PageShell({
  locale,
  url,
  title,
  crumbs,
  translates,
  listing,
  breadcrumb,
  structuredData,
  head,
  main,
  article,
  children,
}: PageShellProps): Promise<ReactNode> {
  if (article !== undefined) {
    const t = await getTranslations({ locale });

    return (
      <NextSiteShell
        site={site}
        url={url}
        title={title}
        header={<SiteHeader locale={locale} url={url} translates={translates} listing={listing} breadcrumb={false} />}
        structuredData={structuredData}
        head={head}
        main={main}
        article={{
          headings: article.headings,
          tocLabels: { title: t('ui.toc.title'), toggle: t('ui.toc.toggle') },
          crumbs: <PageCrumbs locale={locale} url={article.crumbsUrl} title={article.crumbsTitle} />,
        }}
      >
        {children}
      </NextSiteShell>
    );
  }

  return (
    <NextSiteShell
      site={site}
      url={url}
      title={title}
      header={
        <SiteHeader
          locale={locale}
          url={url}
          title={title}
          crumbs={crumbs}
          translates={translates}
          listing={listing}
          breadcrumb={breadcrumb}
        />
      }
      structuredData={structuredData}
      head={head}
      main={main}
    >
      {children}
    </NextSiteShell>
  );
}
