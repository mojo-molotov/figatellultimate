/**
 * The content's dead links (`deadLinks` of `@figatellultimate/core`), without the addresses the app's own routes
 * answer: a page written in `app/` is none of the content's, and a link to it is right.
 *
 *     app/[locale]/contact/page.tsx    ──> /contact            answered
 *     app/(shop)/shop/[id]/page.tsx    ──> /shop, /shop/…      answered
 *     app/[locale]/[[...url]]/page.tsx ──> nothing: the content's own route, whose pages the core knows
 *
 * Key design decision: a route with a parameter answers everything under its fixed part, unless that part belongs to a
 * collection or a taxonomy: those addresses are the content's, and hiding them would hide the dead links too.
 *
 * Invariant (`e2e.test.ts`): a link to a page of the content or of the app is never reported, one to neither is.
 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import {
  createUrlBuilder,
  deadLinks,
  type DeadLinkDiagnostic,
  type Entry,
  type FigatellultimateConfig,
} from '@figatellultimate/core';

/** Where Next reads the routes, the first that exists. */
const APP_FOLDERS = ['app', 'src/app'];
const ROUTE = /(?:^|\/)(?:page|route)\.[cm]?[jt]sx?$/;

const within = (path: string, base: string): boolean => path === base || path.startsWith(`${base}/`);

/**
 * The addresses the app's own routes answer, read from their files.
 *
 * @param config - The config: its locales, its collections and its taxonomies.
 * @param directory - The project's root, where `app/` or `src/app/` is.
 * @returns Whether the app answers a link, its language included or not.
 *
 * @example
 * (await answeredByApp(config, directory))('/en/contact'); // true, with app/[locale]/contact/page.tsx
 */
export async function answeredByApp(
  config: FigatellultimateConfig,
  directory: string,
): Promise<(link: string) => boolean> {
  let files: string[] = [];

  for (const app of APP_FOLDERS) {
    files = await readdir(join(directory, app), { recursive: true }).catch(() => []);

    if (files.length > 0) break;
  }

  const bases = [
    ...Object.values(config.collections).map(({ base }) => base),
    ...Object.values(config.taxonomies ?? {}).flatMap(({ pages }) => pages?.base ?? []),
  ].filter((base) => base !== '');

  const fixed = new Set<string>();
  const open = new Set<string>();

  for (const file of files.map((path) => path.replaceAll('\\', '/')).filter((path) => ROUTE.test(path))) {
    const segments = file
      .split('/')
      .slice(0, -1)
      .filter((segment) => !segment.startsWith('(') && !segment.startsWith('@'));

    // The language, the first parameter: an address is compared without its own.
    if (/^\[\w+\]$/.test(segments[0] ?? '')) segments.shift();

    const parameter = segments.findIndex((segment) => segment.startsWith('['));
    const path = `/${(parameter === -1 ? segments : segments.slice(0, parameter)).join('/')}`;

    if (parameter === -1) fixed.add(path);
    else if (path !== '/' && !bases.some((base) => within(path, `/${base}`))) open.add(path);
  }

  return (link) => {
    const segments = (link.split(/[?#]/)[0] ?? '').split('/').filter((segment) => segment !== '');

    if (Object.hasOwn(config.locales.info, segments[0] ?? '')) segments.shift();

    const path = `/${segments.join('/')}`;

    return fixed.has(path) || [...open].some((base) => within(path, base));
  };
}

/**
 * The `dead-link` warnings of a run.
 *
 * @param config - The config: its locales, its collections, its taxonomies and its URL rules.
 * @param directory - The project's root, where `app/` or `src/app/` is.
 * @param entries - The run's entries, with their bodies.
 * @returns One warning per entry and address that neither the content nor the app answers.
 */
export async function deadLinksOf(
  config: FigatellultimateConfig,
  directory: string,
  entries: readonly Entry[],
): Promise<DeadLinkDiagnostic[]> {
  const { locales, collections, taxonomies = {} } = config;
  const dead = deadLinks({ locales, collections, taxonomies, entries, urls: createUrlBuilder(locales, config.urls) });

  if (dead.length === 0) return dead;

  const answered = await answeredByApp(config, directory);

  return dead.filter(({ data }) => !answered(data.link));
}
