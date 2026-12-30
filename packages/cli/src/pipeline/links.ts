/**
 * The content's dead links (`deadLinks` of `@figatellultimate/core`), without the addresses the app's own routes
 * answer: a page written in `app/` is none of the content's, and a link to it is right.
 *
 *     app/[locale]/contact/page.tsx    ──> /contact            answered
 *     app/(shop)/shop/[id]/page.tsx    ──> /shop, /shop/…      answered
 *     app/[locale]/[[...url]]/page.tsx ──> nothing: the content's own route, whose pages the core knows
 *     app/[locale]/[city]/page.tsx     ──> /…                  may be answered: only the app knows which
 *
 * Key design decision: a route with a parameter answers everything under its fixed part, unless that part belongs to a
 * collection or a taxonomy: those addresses are the content's, and hiding them would hide the dead links too.
 *
 * A slot (`@modal`) answers an address only where no page does, and an intercepting route (`(.)photo`) never.
 *
 * Invariant (`e2e.test.ts`): a link to a page of the content or of the app is never reported, one to neither is.
 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import {
  createUrlBuilder,
  deadLinks,
  sourceOf,
  type DeadLinkDiagnostic,
  type Entry,
  type FigatellultimateConfig,
} from '@figatellultimate/core';

/** Where Next reads the routes, the first that exists. */
const APP_FOLDERS = ['app', 'src/app'];
/** Next's older router, whose routes are not read. */
const PAGES_FOLDERS = ['pages', 'src/pages'];
/** A route's file, whatever its extension: the app may add its own (`pageExtensions`), such as `.mdx`. */
const ROUTE = /(?:^|\/)(?:page|route)\.\w+$/;
/** The names a language's parameter goes by. */
const LANGUAGE = /^\[(?:locale|lang|language|lng)\]$/;

const within = (path: string, base: string): boolean => path === base || path.startsWith(`${base}/`);

/** What the app's own routes say of an address. */
export interface AppRoutes {
  /** Whether the app answers it, its language included or not. */
  readonly answers: (link: string) => boolean;
  /** The file, from the project's root, of the app's page with this very address, language and all, no parameter in it. */
  readonly pageAt: (link: string) => string | undefined;
  /**
   * Whether the app may answer it, which only running it would tell: a route with a parameter has its shape, or the
   * routes cannot be read (Next's `pages/`, another framework).
   */
  readonly mayAnswer: (link: string) => boolean;
  /** The folder of an optional catch-all under this route (`/tags`), which answers the route itself: `[[...url]]`. */
  readonly optionalAt: (route: string) => string | undefined;
}

/**
 * The addresses the app's own routes answer, read from their files.
 *
 * @param config - The config: its locales, its collections and its taxonomies.
 * @param directory - The project's root, where `app/` or `src/app/` is.
 * @returns What tells whether the app answers a link, or may.
 *
 * @example
 * (await appRoutesOf(config, directory)).answers('/en/contact'); // true, with app/[locale]/contact/page.tsx
 */
export async function appRoutesOf(config: FigatellultimateConfig, directory: string): Promise<AppRoutes> {
  let files: string[] = [];
  let folder = '';

  for (const app of APP_FOLDERS) {
    files = await readdir(join(directory, app), { recursive: true }).catch(() => []);

    if (files.length > 0) {
      folder = app;
      break;
    }
  }

  const others = await Promise.all(
    PAGES_FOLDERS.map((pages) => readdir(join(directory, pages), { recursive: true }).catch(() => [])),
  );

  const unread = files.length === 0 || others.flat().some((file) => /\.[cm]?[jt]sx?$/.test(file));

  const bases = [
    ...Object.values(config.collections).map(({ base }) => base),
    ...Object.values(config.taxonomies ?? {}).flatMap(({ pages }) => pages?.base ?? []),
  ].filter((base) => base !== '');

  const urls = createUrlBuilder(config.locales, config.urls);
  const pages = new Map<string, string>();
  const fixed = new Set<string>();
  const open = new Set<string>();
  const shapes: string[][] = [];
  const optional = new Map<string, string>();

  // An intercepting route is drawn over a page, at an address its folder does not say.
  const routes = files
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => ROUTE.test(path) && !/(?:^|\/)\(\.{1,3}\)/.test(path));

  const isInSlot = (path: string): boolean => /(?:^|\/)@/.test(path);

  // A slot is drawn beside the page of its address: read first, so that the page, when there is one, takes its place.
  for (const file of [...routes.filter(isInSlot), ...routes.filter((path) => !isInSlot(path))]) {
    const segments = file
      .split('/')
      .slice(0, -1)
      .filter((segment) => !segment.startsWith('(') && !segment.startsWith('@'));

    if (!segments.some((segment) => segment.startsWith('[')))
      pages.set(sourceOf(`/${segments.join('/')}`), `${folder}/${file}`);
    else if (LANGUAGE.test(segments[0] ?? '') && !segments.slice(1).some((segment) => segment.startsWith('[')))
      for (const locale of config.locales.list)
        pages.set(sourceOf(urls.url({ locale, route: `/${segments.slice(1).join('/')}` })), `${folder}/${file}`);

    const localized = LANGUAGE.test(segments[0] ?? '') ? segments.slice(1) : segments;
    const last = localized.at(-1) ?? '';

    if (last.startsWith('[[...') && !localized.slice(0, -1).some((segment) => segment.startsWith('[')))
      optional.set(`/${localized.slice(0, -1).join('/')}`, file.split('/').slice(0, -1).join('/'));

    // The language, the first parameter: an address is compared without its own.
    // A name that is not a language's may be a page's (`app/[city]`): its shape is then kept whole too.
    if (/^\[\w+\]$/.test(segments[0] ?? '')) {
      if (!LANGUAGE.test(segments[0] ?? '') && !segments.some((segment) => segment.includes('[...')))
        shapes.push([...segments]);

      segments.shift();
    }

    const parameter = segments.findIndex((segment) => segment.startsWith('['));
    const path = `/${(parameter === -1 ? segments : segments.slice(0, parameter)).join('/')}`;

    if (parameter === -1) fixed.add(path);
    else if (path !== '/' && !bases.some((base) => within(path, `/${base}`))) open.add(path);
    // A catch-all there is the content's own route, whose pages are known.
    else if (!segments.some((segment) => segment.includes('[...'))) shapes.push(segments);
  }

  const segmentsOf = (link: string): string[] => {
    const segments = (link.split(/[?#]/)[0] ?? '').split('/').filter((segment) => segment !== '');

    if (Object.hasOwn(config.locales.info, segments[0] ?? '')) segments.shift();

    return segments;
  };

  return {
    answers: (link) => {
      const path = `/${segmentsOf(link).join('/')}`;

      return fixed.has(path) || [...open].some((base) => within(path, base));
    },
    pageAt: (link) => pages.get(sourceOf(link)),
    optionalAt: (route) => optional.get(route),
    mayAnswer: (link) => {
      const segments = segmentsOf(link);

      return (
        unread ||
        shapes.some(
          (shape) =>
            shape.length === segments.length &&
            shape.every((segment, index) => segment.startsWith('[') || segment === segments[index]),
        )
      );
    },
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

  const app = await appRoutesOf(config, directory);

  return dead.filter(({ data }) => data.fragment !== undefined || !app.answers(data.link));
}
