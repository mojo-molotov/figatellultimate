/**
 * `@figatellultimate/fs-node/next-build`: where Next.js 16 wrote prerendered pages and deployment output, shared by
 * the Next adapter and the CLI's post-build search indexing without coupling their dependency graphs.
 *
 *     without an adapter (local, CI)   .next/server/app/<locale>/<path>.html
 *     with one (Vercel's adapterPath)  .next/server/route-cache/APP_PAGE/<sha256 of route>/$/<locale>/<path>.html
 *                                      and the deployment assembled in .next/output
 *
 * Invariants, checked by `build.test.ts` in next16:
 *     - Every route's pages are found with or without an adapter, the folder holding them winning over a leftover one.
 *     - A copy into the output only happens when that output exists.
 *
 * Limitation: Next's internal layout, read as Next 16 writes it; a new major version needs a new adapter.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

import { createRangeError } from '@figatellultimate/core';

/**
 * The folders where `next build` wrote the prerendered pages, one per route under an adapter.
 *
 * @param options - `next`: the build's folder (`.next`).
 * @returns Each route's folder holding its pages, read from Next's prerender manifest: `<next>/server/app` without
 *   an adapter, the route's own under one; `[<next>/server/app]` when none is found, for the step reading it to
 *   report what is missing.
 *
 * @example
 * const sites = prerenderedSites({ next: '.next' });
 */
export function prerenderedSites(options: { readonly next: string }): string[] {
  const plain = join(options.next, 'server', 'app');
  const firstPages = new Map<string, string>();
  const appPaths = applicationPaths(join(options.next, 'server', 'app-paths-manifest.json'));

  for (const [url, route] of manifestRoutes(join(options.next, 'prerender-manifest.json'))) {
    const page = pageForRoute(route, appPaths);
    const clean = url.replace(/(?<!\/)\/+$/, '');
    const file = clean === '' ? 'index.html' : `${clean.slice(1)}.html`;

    if (!firstPages.has(page)) firstPages.set(page, file);
  }

  const sites = [...firstPages].flatMap(([page, file]) => {
    const hashed = join(
      options.next,
      'server',
      'route-cache',
      'APP_PAGE',
      createHash('sha256').update(page).digest('hex'),
      '$',
    );

    return [plain, hashed].filter((folder) => existsSync(join(folder, file))).slice(0, 1);
  });

  return sites.length === 0 ? [plain] : [...new Set(sites)];
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
}

/** Next's full page paths, including route groups, which its adapter hashes. */
function applicationPaths(path: string): readonly string[] {
  if (!existsSync(path)) return [];

  const manifest = readJson(path);

  if (!isRecord(manifest)) return [];

  return Object.keys(manifest).filter((key) => key.endsWith('/page'));
}

const routeOfPage = (page: string): string => {
  const route = page.slice(0, -'/page'.length);

  return route === '' ? '/' : route;
};

const withoutRouteGroups = (route: string): string => {
  const stripped = route.replaceAll(/\/\([^/]+\)/g, '');

  return stripped === '' ? '/' : stripped;
};

function pageForRoute(route: string, appPaths: readonly string[]): string {
  const found = appPaths.find((page) => {
    const candidate = routeOfPage(page);

    return candidate === route || withoutRouteGroups(candidate) === route;
  });

  return found ?? `${route === '/' ? '' : route}/page`;
}

/** Each prerendered page's URL and source route (`/[locale]/[[...url]]`), from Next's prerender manifest. */
function manifestRoutes(path: string): (readonly [url: string, route: string])[] {
  if (!existsSync(path)) return [];

  const manifest = readJson(path);
  const routes = isRecord(manifest) ? manifest['routes'] : undefined;

  if (!isRecord(routes)) return [];

  return Object.entries(routes).flatMap(([url, route]) =>
    isRecord(route) && route['routeType'] === 'page' && typeof route['srcRoute'] === 'string'
      ? [[url, route['srcRoute']] as const]
      : [],
  );
}

/**
 * Copies a folder written after the build into the deployment adapter's static output, when there is one.
 *
 * @param options - `next`: the build's folder; `from`: the folder to copy (e.g. `public/pagefind`); `to`: its path
 *   among the deployment's static files (e.g. `pagefind`), a folder of its own: a previous copy is replaced whole.
 * @returns `true` when copied; `false` without an adapter's output, `public/` then served as is.
 *
 * @example
 * if (copyIntoOutput({ next: '.next', from: 'public/pagefind', to: 'pagefind' })) console.log('copied');
 */
export function copyIntoOutput(options: {
  readonly next: string;
  readonly from: string;
  readonly to: string;
}): boolean {
  const output = join(options.next, 'output');

  if (!existsSync(output)) return false;

  const staticRoot = resolve(output, 'static');
  const destination = resolve(staticRoot, options.to);
  const rel = relative(staticRoot, destination);

  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw createRangeError(
      'invalid-filesystem-path',
      `copyIntoOutput: destination "${options.to}" escapes "${staticRoot}". Pass a relative path inside the static output directory.`,
    );
  }

  // A missing source throws here, before the previous copy is removed.
  statSync(options.from);

  // The output can outlive a build: the previous copy's files would stay, deployed beside the new ones.
  if (rel !== '') rmSync(destination, { recursive: true, force: true });

  cpSync(options.from, destination, { recursive: true });

  return true;
}
