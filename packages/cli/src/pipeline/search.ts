/**
 * `figatellultimate search`: after the framework's static build, the mounted entries of searchable collections read
 * from the built site and indexed per locale by `@figatellultimate/pagefind`, each with its title and date as sort
 * keys.
 *
 * Key design decision: every built page is looked for before the first one is indexed, so that a missing page leaves
 * the last index in place, but each is read only when its turn comes: thousands of pages are never held at once.
 *
 * Invariants, checked by `search-e2e.test.ts`, against real Pagefind:
 *     - Only mounted, searchable entries are indexed, each read from the first built folder holding it.
 *     - Entry-level robots exclusions apply to Pagefind without inheriting the collection's SEO default.
 *     - A missing page, or one without `data-pagefind-body` content, fails without showing an absolute path.
 */
import { readFile, stat } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve } from 'node:path';

import {
  createUrlBuilder,
  entryIndexing,
  parseContentDate,
  searchScopesOf,
  type FigatellultimateConfig,
} from '@figatellultimate/core';
import { indexSite, type IndexedSite, type SearchPage } from '@figatellultimate/pagefind';

import { runOnce, type RunResult } from './run.js';

/**
 * What an indexing needs: the config, the built site, where to write the bundles, and how the framework names its
 * pages.
 *
 */
export interface SearchInput {
  readonly config: FigatellultimateConfig;
  /** Absolute project root. */
  readonly directory: string;
  /**
   * The folders of the framework's built HTML (relative to the working directory, or absolute): one per route writing
   * its own (Next under an adapter); each page read from the first holding it.
   */
  readonly sites: readonly string[];
  /** Where to write one Pagefind bundle per locale. */
  readonly out: string;
  /** The build writes every locale in its own folder, the default one included (e.g. next-intl's `app/[locale]`). */
  readonly localeFolders?: boolean | undefined;
  readonly cwd: string;
}

/** Why a mounted entry could not be indexed: the safety net of static generation. */
export interface SearchDiagnostic {
  readonly code: 'missing-built-page' | IndexedSite['problems'][number]['code'];
  /** The page's URL; `null` when the problem is the whole index's. */
  readonly url: string | null;
  /** The built file, relative to the working directory (never an absolute path). */
  readonly file: string;
  readonly message?: string | undefined;
}

/**
 * What an indexing found and did: per locale, the pages and words indexed, and every problem.
 *
 */
export interface SearchResult {
  /** The content run: indexing only starts when it has no error. */
  readonly run: RunResult;
  readonly indexed?: IndexedSite['locales'] | undefined;
  readonly diagnostics: readonly SearchDiagnostic[];
  /** Pages skipped because their collection is not searchable or the entry explicitly forbids indexing. */
  readonly skipped: number;
}

/**
 * `/` → `index.html`, `/en/docs` → `en/docs.html` (a trailing slash dropped): how static builds name pages.
 *
 * @param url - A mounted URL.
 * @returns Its built HTML file, relative to the site's folder.
 */
export function builtFileOf(url: string): string {
  const path = url.replace(/^\/+|(?<!\/)\/+$/g, '');

  return path === '' ? 'index.html' : `${path}.html`;
}

const isFile = (path: string): Promise<boolean> =>
  stat(path).then(
    (stats) => stats.isFile(),
    () => false,
  );

/**
 * `figatellultimate search`: the content run of `build` in production (same URL rule), then every mounted entry
 * of a searchable collection is read from the built site and indexed by locale.
 *
 * @param input - The config, the built site, the output, and whether every locale has its own folder.
 * @returns The indexed pages per locale, or the diagnostics: a missing built page, a page without indexable
 *   content.
 */
export async function runSearch(input: SearchInput): Promise<SearchResult> {
  const { config, directory, cwd } = input;
  const run = await runOnce({ config, directory, mode: 'production', write: false, redirects: false });

  if (run.hasErrors) return { run, diagnostics: [], skipped: 0 };

  const urls = createUrlBuilder(config.locales, config.urls);
  const sites = input.sites.map((site) => resolve(cwd, site));

  // Relative to the working directory; on another drive (Windows), only the built file's own name (no leak).
  const shown = (path: string, url: string): string => {
    const rel = relative(cwd, path).replaceAll('\\', '/');

    return isAbsolute(rel) ? builtFileOf(url) : rel;
  };

  const diagnostics: SearchDiagnostic[] = [];
  const pages: SearchPage[] = [];
  const files = new Map<string, string>();
  let skipped = 0;

  for (const { descriptor, data } of run.assembly.entries) {
    if (descriptor.reserved) continue;

    const collection = config.collections[descriptor.collection];
    const fields = collection?.metadata ?? {};

    const read = (field: string | undefined): unknown => (field === undefined ? undefined : data[field]);
    const { entryNoindex } = entryIndexing(read(fields.robots), read(fields.noindex));

    if (collection?.searchable === false || entryNoindex) {
      skipped += 1;
      continue;
    }

    const url = urls.url(descriptor);

    // Where the framework wrote it: at the public URL, or under its locale's folder (`/about` → `fr/about.html`).
    const built =
      input.localeFolders === true ? builtFileOf(`/${descriptor.locale}${descriptor.route}`) : builtFileOf(url);

    const indexFallback = built === 'index.html' ? undefined : `${built.slice(0, -'.html'.length)}/index.html`;

    const paths = sites.flatMap((site) =>
      indexFallback === undefined
        ? [join(site, ...built.split('/'))]
        : [join(site, ...built.split('/')), join(site, ...indexFallback.split('/'))],
    );

    let found = false;
    let path = paths[0] ?? built;

    for (const candidate of paths) {
      found = await isFile(candidate);

      if (found) {
        path = candidate;
        break;
      }
    }

    files.set(url, shown(path, url));

    // Missing from every folder: shown where the first one would hold it.
    if (!found) {
      diagnostics.push({ code: 'missing-built-page', url, file: shown(path, url) });
      continue;
    }

    // The sort keys: the title and publication date its collection declares (normalized to UTC ISO for consistent sort).
    const text = (field: string | undefined): string | undefined => {
      const value = field === undefined ? undefined : data[field];

      return typeof value === 'string' && value !== '' ? value : undefined;
    };

    const title = text(fields.title);
    const date = text(fields.publishedTime);
    const dateOrder = date === undefined ? undefined : (parseContentDate(date)?.toISOString() ?? date);

    const scopes = searchScopesOf(config.search?.filters, descriptor);

    pages.push({
      url,
      locale: descriptor.locale,
      collection: descriptor.collection,
      ...(scopes.length === 0 ? {} : { scopes }),
      html: () => readFile(path, 'utf8'),
      sort: {
        ...(title === undefined ? {} : { title }),
        ...(date === undefined ? {} : { date }),
        ...(dateOrder === undefined ? {} : { dateOrder }),
      },
    });
  }

  if (diagnostics.length > 0) return { run, diagnostics, skipped };

  const indexed = await indexSite({ pages, outputDirectory: resolve(cwd, input.out) });

  for (const problem of indexed.problems) {
    diagnostics.push({
      code: problem.code,
      url: problem.url,
      file: problem.url === null ? input.out : (files.get(problem.url) ?? problem.url),
      message: problem.message,
    });
  }

  return { run, indexed: indexed.locales, diagnostics, skipped };
}
