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
 *     - A warning, never an error: the terms' route only answers what is under its base, so both pages open.
 *     - `blogPreset` sets `false` for its tags, whose pages come without being asked for. A taxonomy declared by hand
 *       asked for its pages: it is told nothing unless it sets the option.
 *     - Read here and not in the core: the page may be the app's (`app/[locale]/tags/page.tsx`), not only the
 *       content's.
 *
 * Limitation: an app whose routes are not read (Next's `pages/`) is never told that its page is missing.
 *
 * Invariant, checked by `e2e.test.ts`:
 *     - A page of the content and one of the app count alike, and term pages turned off say nothing.
 */
import {
  createUrlBuilder,
  type Entry,
  type FigatellultimateConfig,
  type OwnRootDiagnostic,
} from '@figatellultimate/core';

import { appRoutesOf } from './links.js';

/**
 * The `own-root` warnings of a run.
 *
 * @param config - The config: its locales, its taxonomies and its URL rules.
 * @param directory - The project's root, where `app/` or `src/app/` is.
 * @param entries - The run's entries.
 * @returns One warning per taxonomy whose `ownRoot` and pages disagree.
 *
 * @example
 * await ownRootsOf(config, directory, entries); // [{ code: 'own-root', data: { url: '/tags', taxonomy: 'tags', declared: false }, … }]
 */
export async function ownRootsOf(
  config: FigatellultimateConfig,
  directory: string,
  entries: readonly Entry[],
): Promise<OwnRootDiagnostic[]> {
  const asked = Object.entries(config.taxonomies ?? {}).flatMap(([taxonomy, { pages }]) =>
    pages?.ownRoot === undefined ? [] : [{ taxonomy, base: pages.base, declared: pages.ownRoot }],
  );

  if (asked.length === 0) return [];

  const app = await appRoutesOf(config, directory);
  const urls = createUrlBuilder(config.locales, config.urls);

  return asked.flatMap(({ taxonomy, base, declared }): OwnRootDiagnostic[] => {
    const route = `/${base}`;
    const addresses = config.locales.list.map((locale) => urls.url({ locale, route }));
    const url = addresses[0] ?? route;

    const entry = entries.find(
      ({ descriptor }) =>
        descriptor.route === route &&
        !descriptor.reserved &&
        config.collections[descriptor.collection]?.mounted === true,
    );

    const found = entry !== undefined || addresses.some((address) => app.hasPage(address));

    if (found === declared || (declared && app.mayAnswer(url))) return [];

    return [
      {
        code: 'own-root',
        severity: 'warning',
        collection: entry?.descriptor.collection ?? taxonomy,
        sourcePath: entry?.descriptor.sourcePath ?? null,
        data: { url, taxonomy, declared },
        suggestions: [],
      },
    ];
  });
}
