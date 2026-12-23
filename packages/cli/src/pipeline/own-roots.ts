/**
 * What is at the root of the term pages (`/tags`), beside the pages of the terms (`/tags/guide`), against what the
 * config says: our list of the terms, a page the site writes by itself, or nothing.
 *
 *     `pages.root` │ a page of the site's own     │ the app's page that lists the terms │ no page there
 *     ─────────────┼──────────────────────────────┼─────────────────────────────────────┼───────────────────────────
 *     `'list'`     │ a warning: say `'own'`       │ nothing                             │ a warning: write its page
 *     `'own'`      │ nothing                      │ a warning: it has no list           │ a warning: nothing is there
 *     `'none'`     │ a warning: say what it is    │ a warning: it has no list           │ nothing
 *     left out     │ nothing                      │ nothing                             │ nothing
 *
 * Key design decisions:
 *     - A warning, not an error: the terms' route (`[...url]`) only answers what is under its base, so both pages
 *       open. Two errors, `route-shadowed`, where a page of the content cannot open: an optional route
 *       (`[[...url]]`) answers the base too, and the list's page, left without a list, answers a 404 there. One
 *       language's published page is enough, whatever the others are.
 *     - `blogPreset` asks for the list, which comes without being asked for. A taxonomy declared by hand is told
 *       nothing unless it sets the option.
 *     - Read here and not in the core: the page may be the app's (`app/[locale]/tags/page.tsx`), not only the
 *       content's. The list's page is told from the site's own by its text, which reads the list generated for it
 *       (`tagListRoute`, `tagsTermLists`): running the app is the only other way to know. A component's name says
 *       nothing: a page of the site's own may have a `TagList`, or be built with our `NextTagListPage`.
 *     - A warning only when it is certain: `app/[city]/tags` may be `/tags` in the language `[city]`, or the tags of a
 *       city; it neither asks for the option nor contradicts it.
 *     - A draft counts as a page: the config would otherwise have to change on the day it is published.
 *
 * Limitations:
 *     - An app whose routes are not read (Next's `pages/`) is told nothing.
 *     - A page that reads the list through a file of the site's own is taken for one of the site's own.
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

/** A file's code without its comments, which may name what it does not use. */
const withoutComments = (code: string): string =>
  code.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/(^|\s)\/\/.*$/gm, '$1');

/** Whether a page reads the list generated for a taxonomy: by the blog kit's route, or the taxonomy's own data. */
const readsTheList = (code: string, taxonomy: string): boolean =>
  /\btagListRoute\b/.test(code) || new RegExp(`(?<![\\w$])${taxonomy}TermLists\\b`).test(code);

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

  const mounted = Object.entries(taxonomies).flatMap(([taxonomy, { pages }]) =>
    pages === null ? [] : [{ taxonomy, base: pages.base, pages }],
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

      // A base that a collection has too: the page it has there is its own to serve.
      if (bases.has(base) && site.answers(url)) return [];

      const isAtRoot = (page: EntryDescriptor): boolean =>
        page.route === route && collections[page.collection]?.mounted === true;

      const whereOf = (entry: EntryDescriptor | undefined) => ({
        collection: entry?.collection ?? taxonomy,
        sourcePath: entry?.sourcePath ?? null,
        suggestions: [],
      });

      /** The first published page of the content that a folder of the app hides, among these addresses. */
      const shadowed = (folder: string, hidden: readonly string[]): RouteShadowedDiagnostic[] =>
        hidden
          .filter((address) => published.answers(address))
          .slice(0, 1)
          .map((address) => {
            const locale = locales.list[addresses.indexOf(address)];

            return {
              code: 'route-shadowed',
              severity: 'error',
              ...whereOf(
                descriptors.find((page) => isAtRoot(page) && page.locale === locale) ?? descriptors.find(isAtRoot),
              ),
              data: { url: address, route: '', shadowedBy: base, folder, taxonomy },
            };
          });

      const optional = app.optionalAt(route);
      const underOptional = optional === undefined ? [] : shadowed(optional, addresses);

      if (underOptional.length > 0) return underOptional;

      const declared =
        termListOptionsOf(pages) !== undefined
          ? 'list'
          : pages.root === 'own' || pages.root === 'none'
            ? pages.root
            : null;

      if (declared === null) return [];

      const files = [...new Set(addresses.flatMap((address) => app.pageAt(address) ?? []))];
      const texts = await Promise.all(files.map((file) => readFile(join(directory, file), 'utf8').catch(() => '')));
      const listed = files[texts.findIndex((text) => readsTheList(withoutComments(text), taxonomy))];

      const ownRoot = (
        at: EntryDescriptor | undefined,
        found: OwnRootDiagnostic['data']['found'],
      ): OwnRootDiagnostic => ({
        code: 'own-root',
        severity: 'warning',
        ...whereOf(at),
        data: { url, taxonomy, base, declared, found },
      });

      if (listed !== undefined) {
        const folder = listed.replace(/^(?:src\/)?app\//, '').replace(/\/[^/]+$/, '');

        const underList = shadowed(
          folder,
          addresses.filter((address) => app.pageAt(address) === listed),
        );

        if (underList.length > 0) return underList;

        return declared === 'list' ? [] : [ownRoot(undefined, 'list')];
      }

      const isThere = site.answers(url) || files.length > 0;
      const isPossible = isThere || app.answers(route) || app.mayAnswer(url);
      // No term in use, no list to serve.
      const isAwaited = declared === 'own' || (declared === 'list' && lists.some((list) => list.taxonomy === taxonomy));

      if (declared === 'own' ? isPossible : !isThere && (isPossible || !isAwaited)) return [];

      return [ownRoot(content.structure.find(isAtRoot), isThere ? 'own' : null)];
    },
  );

  return (await Promise.all(found)).flat();
}
