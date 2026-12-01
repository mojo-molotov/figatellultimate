/** The header of every page and its breadcrumb, from the content's navigation. */
import { SEARCH_SORTS } from '@figatellultimate/search';
import { breadcrumbOf, localeLinksOf, type ListingLocales } from '@figatellultimate/site';
import type { NavigationNode } from '@figatellultimate/ui';
import { searchShortcutScript } from '@figatellultimate/search-react/scripts';
import { navbarScript } from '@figatellultimate/ui/scripts';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { locales, type Locale } from '#figatellultimate/locales';
import type { MessageKey } from '#figatellultimate/messages';
import { navigationOf } from '#figatellultimate/navigation';
import { mountedUrls, pageSegment } from '#figatellultimate/urls';

import { compiled } from '../i18n/labels';
import { Crumbs } from './crumbs';
import { HeaderBar, type HeaderLabels } from './header-bar';

/** The collections the search covers: those the config makes searchable, read from the build, never listed by hand. */
const searchable = [
  ...new Set(mountedUrls.flatMap((item) => (item.kind === 'entry' && item.searchable ? [item.collection] : []))),
];

/** The navigation with its sections' labels translated: the client header receives text, not message keys. */
const translated = (items: readonly NavigationNode<MessageKey>[], t: (key: MessageKey) => string): NavigationNode[] =>
  items.map((item) =>
    item.kind === 'entry' ? item : { ...item, label: t(item.label), children: translated(item.children, t) },
  );

/** Every text of the client header, formatted here; the two that take a count, precompiled. */
async function headerLabels(locale: Locale): Promise<HeaderLabels> {
  const ui = await getTranslations({ locale, namespace: 'ui' });

  return {
    navbar: { nav: ui('navbar.nav'), menu: ui('navbar.menu') },
    search: {
      trigger: ui('search.trigger'),
      shortcut: { mac: ui('search.shortcut.mac'), other: ui('search.shortcut.other') },
      title: ui('search.title'),
      close: ui('search.close'),
      input: ui('search.input'),
      placeholder: ui('search.placeholder'),
      results: ui('search.results'),
      searching: ui('search.searching'),
      unavailable: ui('search.unavailable'),
      more: ui('search.more'),
      pause: ui('search.pause'),
      sortTrigger: ui('search.sort.trigger'),
      // Relevance is the search's own; the other sorts are named as the listings name them, shown and read alike.
      sorts: Object.fromEntries(
        SEARCH_SORTS.map((sort) => [sort, sort === 'relevance' ? ui('search.sort.relevance') : ui(`sort.${sort}`)]),
      ),
      spoken: { 'title-asc': ui('sort.spoken.title-asc'), 'title-desc': ui('sort.spoken.title-desc') },
      collections: { pages: ui('collections.pages'), blog: ui('collections.blog') },
      tooShort: await compiled(locale, 'ui.search.tooShort'),
      found: await compiled(locale, 'ui.search.found'),
    },
    language: ui('locales.language'),
    appearance: {
      labels: {
        trigger: ui('appearance.trigger'),
        layouts: ui('appearance.layouts'),
        brightness: ui('appearance.brightness'),
        system: ui('appearance.system'),
        light: ui('appearance.light'),
        dark: ui('appearance.dark'),
        colors: ui('appearance.colors'),
        close: ui('appearance.close'),
      },
      names: {
        layouts: { maquis: ui('appearance.maquis'), scandola: ui('appearance.scandola') },
        palettes: {
          maquis: ui('appearance.maquis'),
          calanque: ui('appearance.calanque'),
          scandola: ui('appearance.scandola'),
        },
      },
    },
  };
}

/**
 * The header of every page (server): the navbar generated from the content in the page's locale, the locale
 * switcher's links and every label, passed as data to the client header; the breadcrumb, rendered here.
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
      <HeaderBar
        locale={locale}
        url={url}
        items={translated(items, (key) => t(key))}
        links={localeLinksOf(translates, mountedUrls, locales)}
        labels={await headerLabels(locale)}
        listing={listing}
        searchable={searchable}
        segment={pageSegment}
      />
      {/* The search's shortcut, the reader's keys from the first paint: marked before the navbar is measured. */}
      <script dangerouslySetInnerHTML={{ __html: searchShortcutScript }} />
      {/* Compact from the first paint when the navbar's links do not fit on one line: measured right after it. */}
      <script dangerouslySetInnerHTML={{ __html: navbarScript }} />
      {/* Static: computed with the page, real links. */}
      {breadcrumb === false ? null : <Crumbs locale={locale} crumbs={breadcrumbOf(items, crumbs, title)} />}
    </header>
  );
}

/** The breadcrumb alone, for a page that places it in its content (server: the steps are computed with the page). */
export function PageCrumbs({
  locale,
  url,
  title,
}: {
  readonly locale: Locale;
  readonly url: string;
  readonly title?: string | undefined;
}): ReactNode {
  return <Crumbs locale={locale} crumbs={breadcrumbOf(navigationOf(locale), url, title)} />;
}
