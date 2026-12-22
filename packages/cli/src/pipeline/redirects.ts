/**
 * The site's redirect table (`redirects.json`, written by `migrate` or by hand), checked by `build`, `check` and
 * `watch` when the site keeps one: an old address must lead its reader to a page, in one hop.
 *
 *     redirects.json ──> loop, chain, duplicate, no such content   ──> `invalid-redirect`, an error
 *                    ──> unknown target, second hop, hidden page   ──> `doubtful-redirect`, a warning
 *     git            ──> renamed files, old address not redirected ──> `missing-redirect`, a warning
 *
 * Key design decisions:
 *     - Opted in by the file: a site without a table redirects its old addresses elsewhere (its host, its Next
 *       config), and is told nothing.
 *     - Renames come from git, not from the previous build: the warning lasts until the redirect is written, and a CI
 *       that never built the site gives it too.
 *     - An error only for what is a fault for certain: it stops the build. A missing target is one under a
 *       collection's base alone, where pages come from the content. Elsewhere the app may answer in ways no file tells
 *       (a parameter, a rewrite, a file of `public/`), and under a taxonomy's the term of an article to come has its
 *       page then: a warning. So is a missing redirect: the page may never have been published. Rejected: the addresses
 *       the site answers declared in the config, when a full address (`https://…`) already says that the target is
 *       elsewhere.
 *     - A target this build leaves out (a draft, a scheduled article) is accepted: `migrate` writes such redirects, and
 *       the page is to come.
 *     - Targets are not checked while the content has errors: a page left out by its own would look missing.
 *
 * Invariants, checked by `redirects-e2e.test.ts`:
 *     - A target the content, the app or another site answers is accepted.
 *     - A target outside the content's own addresses never stops the build.
 *     - A renamed page is reported until its old address is redirected or used again.
 *
 * Limitations: a renamed folder is reported by its entries, not by its own page. An old address is the one today's
 * config would give the old file: after a change of `base` or of default locale, it may never have existed. A shallow
 * clone reports only the renames it holds. A target that a rewrite answers looks missing: written in full, it is not.
 */
import { readFile } from 'node:fs/promises';
import { join, posix } from 'node:path';

import {
  analyze,
  createUrlBuilder,
  findUnredirectedRenames,
  siteAddressesOf,
  validateRedirects,
  type Diagnostic,
  type DoubtfulRedirectDiagnostic,
  type Entry,
  type EntryDescriptor,
  type FigatellultimateConfig,
  type MigrationRedirect,
} from '@figatellultimate/core';
import { readGitRenames } from '@figatellultimate/fs-node';

import { appRoutesOf, pathOf } from './links.js';

/** The redirect table's file, at the project's root. */
export const REDIRECTS_FILE = 'redirects.json';

const LOCATED = { collection: 'redirects', sourcePath: REDIRECTS_FILE } as const;

/**
 * Reads the project's redirect table.
 *
 * @param directory - The project's root.
 * @param read - Reads a file as text; the disk by default.
 * @returns The table; `undefined` without a file, `'invalid'` when it is not a list of `{ from, to }`.
 *
 * @example
 * await readRedirects('/site'); // [{ from: '/blog/news/launch', to: '/blog/news/first-version' }]
 */
export async function readRedirects(
  directory: string,
  read: (path: string) => Promise<string> = (path) => readFile(path, 'utf8'),
): Promise<readonly MigrationRedirect[] | 'invalid' | undefined> {
  let text: string;

  try {
    text = await read(join(directory, REDIRECTS_FILE));
  } catch (error) {
    return error instanceof Error && 'code' in error && error.code === 'ENOENT' ? undefined : 'invalid';
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    return 'invalid';
  }

  if (!Array.isArray(parsed)) return 'invalid';

  // Widened from JSON's `any[]`: each item is checked below.
  const items: readonly unknown[] = parsed;
  const table: MigrationRedirect[] = [];

  for (const item of items) {
    if (typeof item !== 'object' || item === null || !('from' in item) || !('to' in item)) return 'invalid';

    const { from, to } = item;

    if (typeof from !== 'string' || typeof to !== 'string') return 'invalid';

    table.push({ from, to });
  }

  return table;
}

/** Whether an address's path ends with a slash. */
const slashed = (address: string): boolean => (address.split(/[?#]/)[0] ?? '').endsWith('/');

/** What `redirectProblems` reads of a run. */
export interface RedirectsInput {
  readonly config: FigatellultimateConfig;
  readonly directory: string;
  /** Each collection's folder, from the project's root. */
  readonly directories: Readonly<Record<string, string>>;
  readonly entries: readonly Entry[];
  /** Every page of the content, those this build leaves out included. */
  readonly structure: readonly EntryDescriptor[];
  /** Whether the content has no error: only then are the pages all known. */
  readonly readable: boolean;
}

/** The pages renamed since the table joined the repository: their old address, and today's. */
function renamedPages({ config, directory, directories, entries }: RedirectsInput): MigrationRedirect[] {
  const { locales, collections, extensions } = config;
  const urls = createUrlBuilder(locales, config.urls);

  const folders = Object.entries(directories)
    .filter(([name]) => collections[name]?.mounted === true)
    .map(([name, folder]) => [name, posix.normalize(folder.replaceAll('\\', '/'))] as const);

  const placeOf = (path: string): { collection: string; sourcePath: string } | undefined => {
    const place = folders.find(([, folder]) => path.startsWith(`${folder}/`));

    return place === undefined ? undefined : { collection: place[0], sourcePath: path.slice(place[1].length + 1) };
  };

  const today = new Map<string, EntryDescriptor>(
    entries.map(({ descriptor }) => [`${descriptor.collection}\0${descriptor.sourcePath}`, descriptor]),
  );

  return readGitRenames(
    directory,
    REDIRECTS_FILE,
    folders.map(([, folder]) => folder),
  ).flatMap((rename) => {
    const [old, current] = [placeOf(rename.from), placeOf(rename.to)];
    const page = current && today.get(`${current.collection}\0${current.sourcePath}`);

    if (old === undefined || page === undefined || page.reserved) return [];

    // Read alone, as it was: a path the collection refuses never had a page.
    const [was] = analyze({
      locales,
      collections,
      sources: [old],
      urls,
      ...(extensions === undefined ? {} : { extensions }),
    }).entries;

    return was === undefined || was.reserved ? [] : [{ from: urls.url(was), to: urls.url(page) }];
  });
}

/**
 * The problems of the site's redirects: a table that cannot be read, a redirect that leads nowhere, a renamed page
 * whose old address is not redirected.
 *
 * @param input - The config, the project's folders and the run's entries.
 * @returns The diagnostics; none when the site keeps no `redirects.json`.
 *
 * @example
 * await redirectProblems({ config, directory, directories, entries, structure, readable: true });
 * // [{ code: 'invalid-redirect', data: { problem: 'loop', from: '/a', to: '/a', end: null }, … }]
 */
export async function redirectProblems(input: RedirectsInput): Promise<Diagnostic[]> {
  const { config, directory, entries, structure, readable } = input;
  const table = await readRedirects(directory);

  if (table === undefined) return [];

  if (table === 'invalid')
    return [
      {
        code: 'invalid-redirects-file',
        severity: 'error',
        ...LOCATED,
        data: { expected: '{ "from": "/old", "to": "/new" }' },
        suggestions: [],
      },
    ];

  const { locales, collections, taxonomies = {} } = config;

  const urls = createUrlBuilder(locales, config.urls);
  const site = siteAddressesOf({ locales, collections, taxonomies, entries, urls });

  const planned = siteAddressesOf({
    locales,
    collections,
    taxonomies,
    entries: structure.map((descriptor) => ({ descriptor, terms: {}, body: '' })),
    urls,
  });

  const app = await appRoutesOf(config, directory);
  const live = (link: string): boolean => site.answers(link) || app.answers(link);
  const accepted = (link: string): boolean => live(link) || planned.answers(link);

  const urlOf = (base: string): string => `/${base}`;
  const within = (path: string, base: string): boolean => path === base || path.startsWith(`${base}/`);
  const terms = Object.values(taxonomies).flatMap(({ pages }) => (pages === null ? [] : [urlOf(pages.base)]));

  const bases = Object.values(collections)
    .filter(({ base, mounted }) => mounted && base !== '')
    .map(({ base }) => urlOf(base));

  /** Whether only the content could answer an address: nothing else is known to, and nothing else may. */
  const isContent = (link: string): boolean => {
    const [, first = '', ...others] = (link.split(/[?#]/)[0] ?? '').split('/');
    const path = Object.hasOwn(locales.info, first) ? `/${others.join('/')}` : `/${[first, ...others].join('/')}`;

    return (
      !app.mayAnswer(link) && !terms.some((base) => within(path, base)) && bases.some((base) => within(path, base))
    );
  };

  const doubtful = (
    problem: DoubtfulRedirectDiagnostic['data']['problem'],
    { from, to }: MigrationRedirect,
    end: string | null,
    suggestions: readonly string[] = [],
  ): Diagnostic => ({
    code: 'doubtful-redirect',
    severity: 'warning',
    ...LOCATED,
    data: { problem, from, to, end },
    suggestions,
  });

  const issues = validateRedirects(table, readable ? table.map(({ to }) => to).filter(accepted) : undefined);

  const broken = issues.map(({ kind, from, to, end = null }): Diagnostic =>
    kind === 'missing-target' && !isContent(to)
      ? doubtful(kind, { from, to }, end, site.closest(to))
      : {
          code: 'invalid-redirect',
          severity: 'error',
          ...LOCATED,
          data: { problem: kind, from, to, end },
          suggestions: kind === 'missing-target' ? site.closest(to) : [],
        },
  );

  if (!readable) return broken;

  const forgotten = findUnredirectedRenames(renamedPages(input), table)
    .filter(({ from }) => !live(from))
    .map(({ from, to }): Diagnostic => ({
      code: 'missing-redirect',
      severity: 'warning',
      ...LOCATED,
      data: { from, to },
      suggestions: [],
    }));

  const useless = new Set(
    issues.filter(({ kind }) => kind === 'invalid' || kind === 'loop').map(({ from, to }) => `${from}\0${to}`),
  );

  const others = table.flatMap((redirect): Diagnostic[] => {
    const { from, to } = redirect;

    // Already an error, whose fix comes first: it never applies, or never arrives.
    if (useless.has(`${from}\0${to}`)) return [];

    const own = site.addressOf(from);

    // A redirect is read before the pages: this one keeps its readers from the page that has its address.
    if ((own !== undefined && pathOf(own) === pathOf(from)) || (from !== '/' && app.hasPage(from)))
      return [doubtful('hidden-page', redirect, null)];

    const end = app.answers(to) ? undefined : site.addressOf(to);

    // Here the final slash counts: the site redirects the writing that is not its own.
    return end === undefined || (pathOf(end) === pathOf(to) && slashed(end) === slashed(to))
      ? []
      : [doubtful('chain', redirect, end)];
  });

  return [...broken, ...others, ...forgotten];
}
