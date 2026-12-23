/**
 * The page a site writes by itself at the root of its term pages (`/tags`, an index of the tags), beside the pages of
 * the terms (`/tags/guide`). Both can live together, but the first may also be a leftover of the time the site had no
 * tag pages: the config says which.
 *
 *     `pages.ownRoot` │ a page at `/tags`       │ no page there
 *     ────────────────┼─────────────────────────┼──────────────────────────
 *     `false`         │ a warning: say it is so │ nothing
 *     `true`          │ nothing                 │ a warning: nothing is there
 *     left out        │ nothing                 │ nothing
 *
 * Key design decisions:
 *     - A warning, not an error: the terms' route (`[...url]`) only answers what is under its base, so both pages
 *       open. An optional one (`[[...url]]`) answers the base too and hides a page of the content: `route-shadowed`,
 *       an error, whatever `ownRoot` says.
 *     - `blogPreset` sets `false` for its tags, whose pages come without being asked for. A taxonomy declared by hand
 *       asked for its pages: it is told nothing unless it sets the option.
 *     - Read here and not in the core: the page may be the app's (`app/[locale]/tags/page.tsx`), not only the
 *       content's.
 *     - A warning only when it is certain: `app/[city]/tags` may be `/tags` in the language `[city]`, or the tags of a
 *       city; it neither asks for the option nor contradicts it.
 *     - A draft counts as a page: the config would otherwise have to change on the day it is published.
 *
 * Limitation: an app whose routes are not read (Next's `pages/`) is told nothing.
 *
 * Invariant, checked by `e2e.test.ts`:
 *     - A page of the content and one of the app count alike, and term pages turned off say nothing.
 */
import {
  createUrlBuilder,
  siteAddressesOf,
  type Assembly,
  type EntryDescriptor,
  type FigatellultimateConfig,
  type OwnRootDiagnostic,
  type RouteShadowedDiagnostic,
} from '@figatellultimate/core';

import { appRoutesOf } from './links.js';

/**
 * What a run says of the pages at the root of its term pages.
 *
 * @param config - The config: its locales, its collections, its taxonomies and its URL rules.
 * @param directory - The project's root, where `app/` or `src/app/` is.
 * @param content - The run's entries, and the structure of every valid file, those left out (a draft) included.
 * @returns A warning per taxonomy whose `ownRoot` and pages disagree, an error per page the app's own route hides.
 *
 * @example
 * await ownRootsOf(config, directory, assembly); // [{ code: 'own-root', data: { url: '/tags', … }, … }]
 */
export async function ownRootsOf(
  config: FigatellultimateConfig,
  directory: string,
  content: Pick<Assembly, 'entries' | 'structure'>,
): Promise<(OwnRootDiagnostic | RouteShadowedDiagnostic)[]> {
  const { locales, collections, taxonomies = {} } = config;
  const bases = new Set(Object.values(collections).map(({ base }) => base));

  // A base that a collection has too is that collection's to answer.
  const mounted = Object.entries(taxonomies).flatMap(([taxonomy, { pages }]) =>
    pages === null || bases.has(pages.base) ? [] : [{ taxonomy, base: pages.base, declared: pages.ownRoot }],
  );

  if (mounted.length === 0) return [];

  const app = await appRoutesOf(config, directory);
  const urls = createUrlBuilder(locales, config.urls);

  const addressesOf = (descriptors: readonly EntryDescriptor[]) =>
    siteAddressesOf({
      locales,
      collections,
      taxonomies,
      entries: descriptors.map((descriptor) => ({ descriptor, terms: {}, body: '' })),
      urls,
    });

  const site = addressesOf(content.structure);
  const published = addressesOf(content.entries.map(({ descriptor }) => descriptor));

  return mounted.flatMap(({ taxonomy, base, declared }): (OwnRootDiagnostic | RouteShadowedDiagnostic)[] => {
    const route = `/${base}`;
    const addresses = locales.list.map((locale) => urls.url({ locale, route }));
    const url = addresses.find((address) => site.answers(address)) ?? addresses[0] ?? route;

    const entry = content.structure.find(
      (page) => page.route === route && collections[page.collection]?.mounted === true,
    );

    const where = { collection: entry?.collection ?? taxonomy, sourcePath: entry?.sourcePath ?? null, suggestions: [] };
    const folder = app.optionalAt(route);

    if (folder !== undefined && published.answers(url))
      return [
        {
          code: 'route-shadowed',
          severity: 'error',
          ...where,
          data: { url, route: '', shadowedBy: base, folder, taxonomy },
        },
      ];

    if (declared === undefined) return [];

    const found = site.answers(url) || addresses.some((address) => app.hasPage(address));
    const possible = found || app.answers(route) || app.mayAnswer(url);

    if (declared ? possible : !found) return [];

    return [{ code: 'own-root', severity: 'warning', ...where, data: { url, taxonomy, declared } }];
  });
}
