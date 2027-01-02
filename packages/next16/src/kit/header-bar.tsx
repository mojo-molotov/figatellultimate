'use client';

/**
 * Turnkey Next.js 16 client header bar: wires `Navbar`, `SearchDialog` (with `formatSearchLabels` and optional
 * Scandola desktop cover thumbnails), `LocaleSwitcher` (following paginated URLs via `usePagedLocaleLinks`), and
 * `AppearancePicker` (with `@wrksz/themes`, theme previews, swatches, and View Transitions).
 */
import { sitePaletteTransition, siteThemeTransition } from '@figatellultimate/visual-effects';
import { usePagedLocaleLinks } from '../facets.js';
import { createSearch } from '@figatellultimate/search';
import {
  formatSearchLabels,
  SearchDialog,
  type SearchBoxFilter,
  type SearchBoxInitial,
  type SerializedSearchLabels,
} from '@figatellultimate/search/react';
import { parseTrail, type ListingLocales, type LocaleLink } from '@figatellultimate/site';
import {
  LAYOUT_PREVIEW_SPECS,
  SCANDOLA_SEARCH_COVER_MEDIA,
  SCANDOLA_SEARCH_COVER_SIZES,
  THEME_SWATCHES,
  type SitePalette,
  type SiteTheme,
} from '@figatellultimate/themes';
import {
  AppearancePicker,
  layoutPreviewsOf,
  LocaleSwitcher,
  Navbar,
  useMedia,
  useSiteTheme,
  type AppearanceLabels,
  type AppearancePickerProps,
  type AppearanceSwatch,
  type NavbarPosition,
  type NavigationNode,
} from '@figatellultimate/ui';
import type { SiteAppearance } from '@figatellultimate/ui/scripts';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { createPrecompiledFormatter } from '@figatellultimate/use-intl/format';
import { useRouter } from 'next/navigation.js';
import { useTheme } from '@wrksz/themes/client';
import { useMemo, type ReactNode } from 'react';

import { NextImage } from './next-interop.js';

const LAYOUT_PREVIEWS = layoutPreviewsOf(LAYOUT_PREVIEW_SPECS);

/** Serializable labels passed from a server header component to `NextHeaderBar`. */
export interface NextHeaderLabels<MTooShort = unknown, MFound = MTooShort, P extends string = SitePalette> {
  /** Navbar navigation landmark and mobile menu button labels. */
  readonly navbar: { readonly nav: string; readonly menu: string };
  /** Serializable search labels produced by `searchLabelsFrom`; left out, the header has no search. */
  readonly search?: SerializedSearchLabels<MTooShort, MFound> | undefined;
  /** Locale switcher accessible label. */
  readonly language: string;
  /** Appearance picker labels (`appearanceLabelsFrom`) and theme/palette option names. */
  readonly appearance: {
    readonly labels: AppearanceLabels;
    readonly names: AppearancePickerProps<SiteTheme, P>['names'];
  };
}

/** Props of `NextHeaderBar`. */
export interface NextHeaderBarProps<
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  P extends string = SitePalette,
> {
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Current page URL (active navbar item and dimmed search result). */
  readonly url: string;
  /** Server-translated navigation tree. */
  readonly items: readonly NavigationNode[];
  /** Alternate locale links for the current page. */
  readonly links: readonly LocaleLink[];
  /** Serializable map from locale code to native display label (e.g. `{ fr: 'Français', en: 'English' }`). */
  readonly localeNames: Readonly<Record<string, string>>;
  readonly labels: NextHeaderLabels<Precompiled<KTooShort>, Precompiled<KFound>, P>;
  /** Site appearance definition passed to `<AppearancePicker>`. */
  readonly appearance: SiteAppearance<SiteTheme, P>;
  /** Optional swatch overrides or custom palette swatches merged with shipped `THEME_SWATCHES`. */
  readonly swatches?: Readonly<Partial<Record<P, AppearanceSwatch | undefined>>> | undefined;
  /** Paginated listing descriptors per locale so the locale switcher follows `/page/N`. */
  readonly listing?: ListingLocales | undefined;
  /** Searchable collection names mounted in Pagefind. */
  readonly searchable: readonly string[];
  /** URL segment used for paginated pages (`pageSegment`). */
  readonly segment: string;
  /** Maximum depth rendered in navbar dropdown menus (defaults to `1`). */
  readonly menuDepth?: number | undefined;
  /** Where the navbar stays on this page; left out, the theme decides. */
  readonly navbarPosition?: NavbarPosition | undefined;
  /** Optional trailing content inside the navbar menu (e.g. an external repository link). */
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
 * Complete Next.js 16 client header bar combining `Navbar`, `SearchDialog`, `LocaleSwitcher` and `AppearancePicker`.
 *
 * @param props - Locale, current URL, translated navigation, locale links, serializable labels and appearance config.
 * @returns The interactive header bar.
 *
 * @example
 * <NextHeaderBar
 *   locale={locale}
 *   dir={dir}
 *   url={url}
 *   items={items}
 *   links={links}
 *   localeNames={localeNames}
 *   labels={labels}
 *   appearance={APPEARANCE}
 *   searchable={searchable}
 *   segment={pageSegment}
 * />
 */
export function NextHeaderBar<
  KTooShort extends keyof RegisteredTable = keyof RegisteredTable,
  KFound extends keyof RegisteredTable = keyof RegisteredTable,
  P extends string = SitePalette,
>({
  locale,
  dir,
  url,
  items,
  links: serverLinks,
  localeNames,
  labels,
  appearance,
  swatches,
  listing,
  searchable,
  segment,
  menuDepth = 1,
  navbarPosition,
  menuEnd,
  searchBatch = 6,
  scandolaSearchCovers = true,
  searchFilter,
  searchInitial,
}: NextHeaderBarProps<KTooShort, KFound, P>): ReactNode {
  const links = usePagedLocaleLinks(serverLinks, { locale, listing, segment });
  const { theme, setTheme } = useTheme();

  const resolvedSwatches: Readonly<Partial<Record<string, AppearanceSwatch | undefined>>> =
    swatches === undefined ? THEME_SWATCHES : { ...THEME_SWATCHES, ...swatches };

  return (
    <Navbar
      items={items}
      current={url}
      t={(label) => label}
      labels={labels.navbar}
      {...(dir === undefined ? {} : { dir })}
      menuDepth={menuDepth}
      position={navbarPosition}
      menuEnd={menuEnd}
    >
      {labels.search === undefined ? null : (
        <HeaderSearch
          locale={locale}
          dir={dir}
          url={url}
          labels={labels.search}
          searchable={searchable}
          batch={searchBatch}
          covers={scandolaSearchCovers}
          filter={searchFilter}
          initial={searchInitial}
        />
      )}
      <LocaleSwitcher
        links={links}
        locale={locale}
        names={(code) => localeNames[code] ?? code}
        codes={(code) => code.toUpperCase()}
        labels={{ language: labels.language }}
        {...(dir === undefined ? {} : { dir })}
      />
      <AppearancePicker
        {...appearance}
        names={labels.appearance.names}
        labels={labels.appearance.labels}
        previews={LAYOUT_PREVIEWS}
        swatches={resolvedSwatches}
        transition={siteThemeTransition}
        paletteTransition={sitePaletteTransition}
        brightness={theme}
        onBrightnessChange={setTheme}
      />
    </Navbar>
  );
}

/** The header's search: its dialog, the Pagefind index of the locale and, on wide Scandola viewports, the covers. */
function HeaderSearch<KTooShort extends keyof RegisteredTable, KFound extends keyof RegisteredTable>({
  locale,
  dir,
  url,
  labels,
  searchable,
  batch,
  covers,
  filter,
  initial,
}: {
  readonly locale: string;
  readonly dir: 'ltr' | 'rtl' | undefined;
  readonly url: string;
  readonly labels: SerializedSearchLabels<Precompiled<KTooShort>, Precompiled<KFound>>;
  readonly searchable: readonly string[];
  readonly batch: number;
  readonly covers: boolean;
  readonly filter: SearchBoxFilter<string> | undefined;
  readonly initial: SearchBoxInitial | undefined;
}): ReactNode {
  const router = useRouter();
  const wideSearch = useMedia(SCANDOLA_SEARCH_COVER_MEDIA);
  const siteTheme = useSiteTheme();
  const showSearchCovers = covers && wideSearch && siteTheme === 'scandola';

  const search = useMemo(() => createSearch({ locale, collections: searchable, batch }), [locale, searchable, batch]);

  const formattedSearch = useMemo(
    () =>
      formatSearchLabels(labels, {
        minLength: search.minLength,
        format: createPrecompiledFormatter(locale),
      }),
    [labels, search.minLength, locale],
  );

  return (
    <SearchDialog
      search={search}
      {...(filter === undefined ? {} : { filter })}
      {...(initial === undefined ? {} : { initial })}
      {...(dir === undefined ? {} : { dir })}
      trail={(result) => parseTrail(result.meta['breadcrumb'])}
      media={
        showSearchCovers
          ? (result) => {
              const cover = result.meta['cover'];

              return cover === undefined ? undefined : (
                <NextImage src={cover} alt="" width={400} height={250} sizes={SCANDOLA_SEARCH_COVER_SIZES} />
              );
            }
          : undefined
      }
      current={url}
      locale={locale}
      sort={formattedSearch.sort}
      labels={formattedSearch.dialog}
      boxLabels={formattedSearch.box}
      onNavigate={(target) => {
        router.push(target);
      }}
      onHighlight={(target) => {
        router.prefetch(target);
      }}
    />
  );
}
