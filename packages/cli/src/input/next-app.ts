/**
 * What the app's Next configuration asks of figatellultimate's, checked before the content is built: the settings
 * both must agree on, and the pages that would not answer as figatellultimate promises under Next's own options.
 *
 *     next.config.ts ── withFigatellultimateNext ──> NextSettings ──> nextAppProblem(config, settings, app)
 *         trailingSlash        ──> the same in figatellultimate.config.ts
 *         partialPrefetching   ──> `ensureStatic = 'navigation'` on every page of figatellultimate
 *     i18n/routing.ts (next-intl)
 *         localePrefix         ──> the same as `urls.defaultLocale` in figatellultimate.config.ts
 *
 * Key design decisions:
 *     - figatellultimate works with and without Cache Components (`cacheComponents`), from the same route files, so
 *       that option alone asks nothing. With partial prefetching, which `create-next-app` turns on beside it, Next
 *       sends a page's shell before knowing whether its URL exists: an unknown one shows the 404 page with a 200
 *       status, which link checkers miss. Only a page asking for static navigations keeps its 404, and a page must ask
 *       by itself: Next reads the line in the file. The build stops rather than publish such a site.
 *     - Read from the files, before the build: Next's manifests say nothing of it once built.
 *     - Only figatellultimate's pages, told by what they are written with (the generated URLs, the page factories, the
 *       kit's `Page`): what the reader's other pages do is their own choice. A page that hides it behind a module of
 *       its own is not recognized.
 *     - next-intl's `localePrefix` says where the default language's pages are, as `urls.defaultLocale` does: when they
 *       disagree, every address of the sitemap in that language redirects to another. Only a routing that takes its
 *       languages from figatellultimate (`#figatellultimate/locales`) is read: another one is the reader's own. A value
 *       that is not written there as a text is left alone.
 *
 * Invariants, checked by `next-app.test.ts`:
 *     - A page at a fixed address, or with nothing of figatellultimate's, is never refused.
 *     - The line counts in the page or in any layout above it, and never in a comment.
 *     - A `localePrefix` left out is read as next-intl reads it: `'always'`.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { FigatellultimateConfig } from '@figatellultimate/core';

/** The settings of the app's Next configuration that figatellultimate answers to. */
export interface NextSettings {
  readonly trailingSlash: boolean;
  /** Partial prefetching, which only exists with Cache Components. */
  readonly partialPrefetching: boolean;
}

/** What is wrong, and how to fix it. */
export interface NextAppProblem {
  readonly message: string;
  readonly hint: string;
}

/** Where Next reads the routes, the first that exists. */
const APP_FOLDERS = ['app', 'src/app'];
const PAGE = /(?:^|\/)page\.[jt]sx?$/;
const LAYOUT = /(?:^|\/)layout\.[jt]sx?$/;
const ENSURED = /^export const ensureStatic\b[^=\n]*=\s*(['"`])navigation\1/m;
const FROM_FIGATELLULTIMATE = /from\s+['"](?:#figatellultimate\/urls|@figatellultimate\/next16\/pages)['"]/;

/** Where next-intl's guides write its routing, the first that exists. */
const ROUTING_FILES = ['i18n/routing.ts', 'src/i18n/routing.ts', 'i18n/routing.js', 'src/i18n/routing.js'];
const FIGATELLULTIMATE_LOCALES = /from\s+['"]#figatellultimate\/locales['"]/;
const LOCALE_PREFIX = /\blocalePrefix\s*:\s*(?:\{[^}]*?\bmode\s*:\s*)?(['"`])(always|as-needed|never)\1/;
const COMMENT = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;

/** Whether a page is written with the kit, the page factories or the generated URLs. */
const isOwn = (source: string): boolean =>
  FROM_FIGATELLULTIMATE.test(source) || (/\bgenerateStaticParams\b/.test(source) && /\w\.Page\b/.test(source));

const folderOf = (path: string): string => path.slice(0, path.lastIndexOf('/') + 1);

/** The files of the app's routes, with `/`, or `undefined` without such a folder. */
async function filesOf(folder: string): Promise<readonly string[] | undefined> {
  try {
    return (await readdir(folder, { recursive: true })).map((path) => path.replaceAll('\\', '/')).sort();
  } catch {
    return undefined;
  }
}

/** The pages of figatellultimate that would answer 200 to an unknown URL, relative to the app's folder. */
async function unguardedPages(directory: string): Promise<readonly string[]> {
  for (const app of APP_FOLDERS) {
    const files = await filesOf(join(directory, app));

    if (files === undefined) continue;

    const read = (path: string): Promise<string> => readFile(join(directory, app, path), 'utf8');
    const guarded: string[] = [];
    const pages: string[] = [];

    for (const path of files) {
      if (LAYOUT.test(path) && ENSURED.test(await read(path))) guarded.push(folderOf(path));

      // Only a page with a parameter in its address is asked for one that does not exist.
      if (!PAGE.test(path) || !path.includes('[')) continue;

      const source = await read(path);

      if (isOwn(source) && !ENSURED.test(source)) pages.push(path);
    }

    return pages.filter((path) => !guarded.some((folder) => path.startsWith(folder))).map((path) => `${app}/${path}`);
  }

  return [];
}

/** next-intl's routing file and its `localePrefix`, or `undefined` when there is none to compare. */
async function localePrefixOf(
  directory: string,
): Promise<{ readonly file: string; readonly prefix: string; readonly written: boolean } | undefined> {
  for (const file of ROUTING_FILES) {
    let source: string;

    try {
      source = (await readFile(join(directory, file), 'utf8')).replace(COMMENT, '');
    } catch {
      continue;
    }

    if (!FIGATELLULTIMATE_LOCALES.test(source) || !/\bdefineRouting\s*\(/.test(source)) return undefined;

    if (!/\blocalePrefix\b/.test(source)) return { file, prefix: 'always', written: false };

    const prefix = LOCALE_PREFIX.exec(source)?.[2];

    return prefix === undefined ? undefined : { file, prefix, written: true };
  }

  return undefined;
}

/** What is wrong between the default language's address and the one next-intl gives it. */
async function routingProblem(
  config: Pick<FigatellultimateConfig, 'urls'>,
  directory: string,
): Promise<NextAppProblem | undefined> {
  const found = await localePrefixOf(directory);
  const own = config.urls?.defaultLocale ?? 'implicit';
  const expected = own === 'explicit' ? 'always' : 'as-needed';

  if (found === undefined || found.prefix === expected) return undefined;

  const { file, prefix, written } = found;
  const other = prefix === 'always' ? 'explicit' : 'implicit';

  return {
    message: `defaultLocale is '${own}' in figatellultimate.config.ts (\`urls\`) and localePrefix is '${prefix}'${written ? '' : ' (next-intl’s default)'} in ${file}: the default language's pages would be redirected to another address.`,
    hint:
      prefix === 'never'
        ? `write localePrefix: '${expected}' in ${file}`
        : `write localePrefix: '${expected}' in ${file}, or urls: { defaultLocale: '${other}' } in figatellultimate.config.ts`,
  };
}

/**
 * What is wrong between the app and its Next configuration.
 *
 * @param config - figatellultimate's config, its URL rules only.
 * @param next - The settings read from Next's.
 * @param directory - The app's folder, absolute: where `app/` or `src/app/` is.
 * @returns The first problem, or `undefined` when both agree.
 */
export async function nextAppProblem(
  config: Pick<FigatellultimateConfig, 'urls'>,
  next: NextSettings,
  directory: string,
): Promise<NextAppProblem | undefined> {
  const own = config.urls?.trailingSlash === true;

  if (own !== next.trailingSlash) {
    return {
      message: `trailingSlash is ${String(own)} in figatellultimate.config.ts (\`urls\`) and ${String(next.trailingSlash)} in next.config.ts: every link would be redirected.`,
      hint: `write urls: { trailingSlash: ${String(next.trailingSlash)} } in figatellultimate.config.ts, or trailingSlash: ${String(own)} in next.config.ts`,
    };
  }

  const routing = await routingProblem(config, directory);

  if (routing !== undefined) return routing;

  const pages = next.partialPrefetching ? await unguardedPages(directory) : [];

  if (pages.length === 0) return undefined;

  return {
    message: `partialPrefetching is on in next.config.ts: an unknown URL would answer 200 instead of 404, from ${pages.join(', ')}.`,
    hint: `add \`export const ensureStatic = 'navigation';\` to ${pages.length === 1 ? 'this page' : 'each of these pages'}, or turn partialPrefetching off`,
  };
}
