/**
 * What is at the root of the term pages (`/tags`), beside the pages of the terms (`/tags/guide`), against what the
 * config says: our list of the terms, a page the site writes by itself, or nothing.
 *
 *     `pages.root` │ a page of the site's own     │ the list's page │ no page there
 *     ─────────────┼──────────────────────────────┼─────────────────┼───────────────────────────
 *     `'list'`     │ a warning: say `'own'`       │ nothing         │ a warning: write its page
 *     `'own'`      │ nothing                      │ nothing         │ a warning: nothing is there
 *     `'none'`     │ a warning: say what it is    │ the same        │ nothing
 *     left out     │ nothing                      │ nothing         │ nothing
 *
 * Key design decisions:
 *     - A warning, not an error: the terms' route (`[...url]`) only answers what is under its base, so both pages
 *       open. Two errors, `route-shadowed`, where a page of the content cannot open: an optional route
 *       (`[[...url]]`) answers the base too, and the list's page, left without a list, answers a 404 there.
 *     - `blogPreset` asks for the list, which comes without being asked for. A taxonomy declared by hand is told
 *       nothing unless it sets the option.
 *     - Read here and not in the core: the page may be the app's (`app/[locale]/tags/page.tsx`), not only the
 *       content's. The list's page is told from the site's own by its text, which names the list (`tagListRoute`):
 *       running the app is the only other way to know, and one word in the config ends a wrong warning.
 *     - A warning only when it is certain: `app/[city]/tags` may be `/tags` in the language `[city]`, or the tags of a
 *       city; it neither asks for the option nor contradicts it.
 *     - A draft counts as a page: the config would otherwise have to change on the day it is published.
 *
 * Limitation: an app whose routes are not read (Next's `pages/`) is told nothing.
 *
 * Invariant, checked by `e2e.test.ts`:
 *     - A page of the content and one of the app count alike, and term pages turned off say nothing.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import {
  createUrlBuilder,
  folderPagesOf,
  siteAddressesOf,
  termListOptionsOf,
  termListsOf,
  termPagesOf,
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
 * @returns A warning per taxonomy whose `root` and pages disagree, an error per page of the content the app hides.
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
    pages === null || bases.has(pages.base) ? [] : [{ taxonomy, base: pages.base, pages }],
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

  const input = { locales, collections, taxonomies, urls, entries: content.entries };
  const descriptors = content.entries.map(({ descriptor }) => descriptor);

  // With the site's own page left out, whose address the list would leave to it.
  const lists = termListsOf(
    input,
    termPagesOf(input),
    folderPagesOf({ locales, collections, urls, entries: descriptors }),
  );

  const found = mounted.map(
    async ({ taxonomy, base, pages }): Promise<(OwnRootDiagnostic | RouteShadowedDiagnostic)[]> => {
      const route = `/${base}`;
      const addresses = locales.list.map((locale) => urls.url({ locale, route }));
      const url = addresses.find((address) => site.answers(address)) ?? addresses[0] ?? route;

      const entry = content.structure.find(
        (page) => page.route === route && collections[page.collection]?.mounted === true,
      );

      const where = {
        collection: entry?.collection ?? taxonomy,
        sourcePath: entry?.sourcePath ?? null,
        suggestions: [],
      };

      const shadowedBy = (folder: string): RouteShadowedDiagnostic => ({
        code: 'route-shadowed',
        severity: 'error',
        ...where,
        data: { url, route: '', shadowedBy: base, folder, taxonomy },
      });

      const optional = app.optionalAt(route);

      if (optional !== undefined && published.answers(url)) return [shadowedBy(optional)];

      const declared =
        termListOptionsOf(pages) !== undefined
          ? 'list'
          : pages.root === 'own' || pages.root === 'none'
            ? pages.root
            : null;

      if (declared === null) return [];

      const files = [...new Set(addresses.flatMap((address) => app.pageAt(address) ?? []))];
      const texts = await Promise.all(files.map((file) => readFile(join(directory, file), 'utf8').catch(() => '')));
      const listed = files[texts.findIndex((text) => /List/.test(text))];

      if (declared === 'list' && listed !== undefined) {
        return published.answers(url) ? [shadowedBy(listed.split('/').slice(1, -1).join('/'))] : [];
      }

      const isThere = site.answers(url) || files.length > 0;
      const isPossible = isThere || app.answers(route) || app.mayAnswer(url);
      // No term in use, no list to serve.
      const isAwaited = declared === 'own' || (declared === 'list' && lists.some((list) => list.taxonomy === taxonomy));

      if (declared === 'own' ? isPossible : !isThere && (isPossible || !isAwaited)) return [];

      return [{ code: 'own-root', severity: 'warning', ...where, data: { url, taxonomy, declared, found: isThere } }];
    },
  );

  return (await Promise.all(found)).flat();
}
