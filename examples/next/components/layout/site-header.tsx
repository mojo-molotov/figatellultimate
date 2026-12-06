/** The header of every page and its breadcrumb, delegating to `NextSiteHeader` of `@figatellultimate/next16-kit/header`. */
import { NextSiteHeader } from '@figatellultimate/next16-kit/header';
import { searchLabelsFrom } from '@figatellultimate/search-react';
import { localeLinksOf, searchableCollectionsOf, type ListingLocales } from '@figatellultimate/site';
import { appearanceLabelsFrom } from '@figatellultimate/ui';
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
 * The header of every page (server): delegates navbar, search, locale switcher, appearance picker, first-paint
 * scripts and breadcrumb rendering to `NextSiteHeader`.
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
  readonly url: string;
  readonly translates?: string | undefined;
  readonly crumbs?: string | undefined;
  readonly title?: string | undefined;
  readonly listing?: ListingLocales | undefined;
  readonly breadcrumb?: boolean | undefined;
}): Promise<ReactNode> {
  const t = await getTranslations({ locale });

  return (
    <NextSiteHeader
      locale={locale}
      dir={localeInfo[locale].dir}
      url={url}
      navigation={navigationOf(locale)}
      translate={(key) => t(key)}
      links={localeLinksOf(translates, mountedUrls, locales)}
      localeNames={localeNames}
      labels={await headerLabels(locale)}
      breadcrumbLabel={t('ui.breadcrumb.nav')}
      appearance={APPEARANCE}
      searchable={searchable}
      segment={pageSegment}
      title={title}
      crumbs={crumbs}
      listing={listing}
      breadcrumb={breadcrumb}
      menuEnd={
        <a data-slot="navbar-link" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
          <GitHubIcon size={18} />
          <span>GitHub</span>
        </a>
      }
    />
  );
}
