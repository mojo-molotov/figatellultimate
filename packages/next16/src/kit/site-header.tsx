/**
 * Server-rendered site header combining `<NextHeaderBar>`, the first-paint search-shortcut and navbar measurement
 * scripts, and the static `<Breadcrumb>`.
 */
import type { SearchBoxFilter, SearchBoxInitial } from '@figatellultimate/search/react';
import { searchShortcutScript } from '@figatellultimate/search/scripts';
import {
  breadcrumbOf,
  translateNavigation,
  type ListingLocales,
  type LocaleLink,
  type NavigationNode,
} from '@figatellultimate/site';
import type { SitePalette, SiteTheme } from '@figatellultimate/themes';
import { Breadcrumb, type AppearanceSwatch, type NavbarPosition } from '@figatellultimate/ui';
import { navbarScript, type SiteAppearance } from '@figatellultimate/ui/scripts';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import type { ReactNode } from 'react';

import { NextHeaderBar, type NextHeaderLabels } from './header-bar.js';

/** Props of `NextSiteHeader`. */
export interface NextSiteHeaderProps<
  K extends string = string,
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  P extends string = SitePalette,
> {
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Current page URL (active navbar item and dimmed search result). */
  readonly url: string;
  /** Untranslated navigation tree from `#figatellultimate/navigation`. */
  readonly navigation: readonly NavigationNode<K>[];
  /** Translates section label message keys in `navigation` and breadcrumbs. */
  readonly translate: (key: K) => string;
  /** Alternate locale links for the current page (e.g. from `localeLinksOf`). */
  readonly links: readonly LocaleLink[];
  /** Serializable map from locale code to native display label. */
  readonly localeNames: Readonly<Record<string, string>>;
  readonly labels: NextHeaderLabels<Precompiled<KTooShort>, Precompiled<KFound>, P>;
  /** Accessible landmark label for `<Breadcrumb>`. */
  readonly breadcrumbLabel: string;
  /** Site appearance definition passed to `<AppearancePicker>`. */
  readonly appearance: SiteAppearance<SiteTheme, P>;
  /** Optional swatch overrides or custom palette swatches merged with shipped `THEME_SWATCHES`. */
  readonly swatches?: Readonly<Partial<Record<P, AppearanceSwatch | undefined>>> | undefined;
  /** Searchable collection names mounted in Pagefind. */
  readonly searchable: readonly string[];
  /** URL segment used for paginated pages (`pageSegment`). */
  readonly segment: string;
  /** Page title appended as the final breadcrumb step when not listed in `navigation`. */
  readonly title?: string | undefined;
  /** The page above this one in the breadcrumb, when `navigation` lists neither (the list of the tags, for a tag). */
  readonly parent?: { readonly url: string; readonly title: string } | undefined;
  /** URL used for breadcrumb lookup when different from `url`. */
  readonly crumbs?: string | undefined;
  /** Paginated listing descriptors per locale so the locale switcher follows `/page/N`. */
  readonly listing?: ListingLocales | undefined;
  /** Set `false` to omit the header breadcrumb (e.g. article pages placing it inside `<main>` or 404). */
  readonly breadcrumb?: boolean | undefined;
  /** Maximum depth rendered in navbar dropdown menus (defaults to `1`). */
  readonly menuDepth?: number | undefined;
  /** Where the navbar stays on this page; left out, the theme decides. */
  readonly navbarPosition?: NavbarPosition | undefined;
  /** Optional trailing content inside the navbar menu. */
  readonly menuEnd?: ReactNode;
  /** Number of search results loaded per batch (defaults to `6`). */
  readonly searchBatch?: number | undefined;
  /** Show featured cover thumbnails in search results on wide Scandola viewports (defaults to `true`). */
  readonly scandolaSearchCovers?: boolean | undefined;
  /** Optional multi-select filter toolbar inside the search dialog (collections or declared scopes). */
  readonly searchFilter?: SearchBoxFilter<string> | undefined;
  /** What the search dialog checks and sorts by on each opening; its field always starts empty. */
  readonly searchInitial?: SearchBoxInitial | undefined;
}

/**
 * Renders the complete server `<header>` for a Next.js 16 page: translated `<NextHeaderBar>`, first-paint shortcut
 * and navbar scripts, and optional `<Breadcrumb>`.
 *
 * @param props - Navigation, translator, locale links, labels, appearance config and optional breadcrumb settings.
 * @returns The `<header>` element.
 *
 * @example
 * <NextSiteHeader
 *   locale={locale}
 *   dir={dir}
 *   url={url}
 *   navigation={navigationOf(locale)}
 *   translate={t}
 *   links={links}
 *   localeNames={localeNames}
 *   labels={labels}
 *   breadcrumbLabel={t('ui.breadcrumb.nav')}
 *   appearance={APPEARANCE}
 *   searchable={searchable}
 *   segment={pageSegment}
 * />
 */
export function NextSiteHeader<
  K extends string = string,
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  P extends string = SitePalette,
>({
  locale,
  dir,
  url,
  navigation,
  translate,
  links,
  localeNames,
  labels,
  breadcrumbLabel,
  appearance,
  swatches,
  searchable,
  segment,
  title,
  parent,
  crumbs = url,
  listing,
  breadcrumb = true,
  menuDepth,
  navbarPosition,
  menuEnd,
  searchBatch,
  scandolaSearchCovers,
  searchFilter,
  searchInitial,
}: NextSiteHeaderProps<K, KTooShort, KFound, P>): ReactNode {
  return (
    <header>
      <NextHeaderBar
        locale={locale}
        dir={dir}
        url={url}
        items={translateNavigation(navigation, translate)}
        links={links}
        localeNames={localeNames}
        labels={labels}
        appearance={appearance}
        swatches={swatches}
        listing={listing}
        searchable={searchable}
        segment={segment}
        menuDepth={menuDepth}
        navbarPosition={navbarPosition}
        menuEnd={menuEnd}
        searchBatch={searchBatch}
        scandolaSearchCovers={scandolaSearchCovers}
        searchFilter={searchFilter}
        searchInitial={searchInitial}
      />
      {labels.search === undefined ? null : <script dangerouslySetInnerHTML={{ __html: searchShortcutScript }} />}
      <script dangerouslySetInnerHTML={{ __html: navbarScript }} />
      {breadcrumb ? (
        <Breadcrumb
          crumbs={breadcrumbOf(navigation, crumbs, title, parent)}
          t={translate}
          labels={{ nav: breadcrumbLabel }}
        />
      ) : null}
    </header>
  );
}
