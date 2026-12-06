/** The header of every page and its breadcrumb, from the content's navigation. */
import { NextHeaderBar } from '@figatellultimate/next16-kit/header';
import { searchLabelsFrom } from '@figatellultimate/search-react';
import { searchShortcutScript } from '@figatellultimate/search-react/scripts';
import {
  breadcrumbOf,
  localeLinksOf,
  searchableCollectionsOf,
  translateNavigation,
  type ListingLocales,
} from '@figatellultimate/site';
import { appearanceLabelsFrom, Breadcrumb } from '@figatellultimate/ui';
import { navbarScript } from '@figatellultimate/ui/scripts';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { localeInfo, locales, type Locale } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { mountedUrls, pageSegment } from '#figatellultimate/urls';

import { compiledFor } from '../../i18n/labels';
import { APPEARANCE, REPOSITORY_URL } from '../../site';
import { GitHubIcon } from './github-icon';

/** The collections the search covers: those the config makes searchable, read from the build, never listed by hand. */
const searchable = searchableCollectionsOf(mountedUrls);

/** Native display names for the locale switcher, serialized once from generated locale metadata. */
const localeNames: Readonly<Record<string, string>> = Object.fromEntries(
  locales.map((code) => [code, localeInfo[code].label]),
);

/** Every text of the client header, built via conventional `ui.*` label builders. */
async function headerLabels(locale: Locale) {
  const [t, compile] = await Promise.all([getTranslations({ locale }), compiledFor(locale)]);

  return {
    navbar: { nav: t('ui.navbar.nav'), menu: t('ui.navbar.menu') },
    search: searchLabelsFrom({
      t,
      compile,
      collections: { pages: t('ui.collections.pages'), blog: t('ui.collections.blog') },
    }),
    language: t('ui.locales.language'),
    appearance: {
      labels: appearanceLabelsFrom(t),
      names: {
        layouts: { maquis: t('ui.appearance.centered'), scandola: t('ui.appearance.full') },
        palettes: {
          maquis: t('ui.appearance.maquis'),
          calanque: t('ui.appearance.calanque'),
          scandola: t('ui.appearance.scandola'),
        },
      },
    },
  };
}

/**
 * The header of every page (server): the navbar generated from the content in the page's locale, the locale
 * switcher's links and every label, passed as data to `NextHeaderBar`; the breadcrumb, rendered here.
 */
export async function SiteHeader({
  locale,
  url,
  title,
  breadcrumb,
  crumbs = url,
  translates = url,
  listing,
}: {
  readonly locale: Locale;
  /** The page's URL: the navbar's current item. */
  readonly url: string;
  /** The URL the locale switcher translates, when not the page's: a 404 has none, it offers the home pages. */
  readonly translates?: string | undefined;
  /** The URL the breadcrumb reads, when not the page's: a folder's further page shows its first page's. */
  readonly crumbs?: string | undefined;
  /** The page's title, the breadcrumb's last step when the navigation does not list it (a blog post). */
  readonly title?: string | undefined;
  /** A paginated listing in each locale, whose pages the browser shows: the switcher follows them. */
  readonly listing?: ListingLocales | undefined;
  /** `false`: the page places the breadcrumb itself (`PageCrumbs`), e.g. a post with its table of contents. */
  readonly breadcrumb?: boolean | undefined;
}): Promise<ReactNode> {
  const items = navigationOf(locale);
  const t = await getTranslations({ locale });

  return (
    <header>
      <NextHeaderBar
        locale={locale}
        dir={localeInfo[locale].dir}
        url={url}
        items={translateNavigation(items, (key) => t(key))}
        links={localeLinksOf(translates, mountedUrls, locales)}
        localeNames={localeNames}
        labels={await headerLabels(locale)}
        appearance={APPEARANCE}
        listing={listing}
        searchable={searchable}
        segment={pageSegment}
        menuEnd={
          <a data-slot="navbar-link" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
            <GitHubIcon size={18} />
            <span>GitHub</span>
          </a>
        }
      />
      {/* The search's shortcut, the reader's keys from the first paint: marked before the navbar is measured. */}
      <script dangerouslySetInnerHTML={{ __html: searchShortcutScript }} />
      {/* Compact from the first paint when the navbar's links do not fit on one line: measured right after it. */}
      <script dangerouslySetInnerHTML={{ __html: navbarScript }} />
      {/* Static: computed with the page, real links. */}
      {breadcrumb === false ? null : (
        <Breadcrumb
          crumbs={breadcrumbOf(items, crumbs, title)}
          t={(key) => t(key)}
          labels={{ nav: t('ui.breadcrumb.nav') }}
        />
      )}
    </header>
  );
}

/** The breadcrumb alone, for a page that places it in its content (server: the steps are computed with the page). */
export async function PageCrumbs({
  locale,
  url,
  title,
}: {
  readonly locale: Locale;
  readonly url: string;
  readonly title?: string | undefined;
}): Promise<ReactNode> {
  const t = await getTranslations({ locale });

  return (
    <Breadcrumb
      crumbs={breadcrumbOf(navigationOf(locale), url, title)}
      t={(key) => t(key)}
      labels={{ nav: t('ui.breadcrumb.nav') }}
    />
  );
}
