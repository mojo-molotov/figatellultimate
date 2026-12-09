/**
 * `@figatellultimate/next16/build`, a Node entry: where `next build` wrote what a step after it reads or adds to, such
 * as the search index (`figatellultimate search`), whether a deployment adapter is plugged in or not.
 *
 *     without an adapter (local, CI)   .next/server/app/<locale>/<path>.html
 *     with one (Vercel's adapterPath)  .next/server/route-cache/APP_PAGE/<sha256 of the route>/$/<locale>/<path>.html
 *                                      and the deployment assembled in .next/output during `next build`
 *
 * Key design decisions:
 *     - The routes come from Next's prerender manifest (`.next/prerender-manifest.json`), so that every route is
 *       found, an app's own `page.tsx` at a content entry's URL included: under an adapter it writes its pages in a
 *       folder of its own. Rejected: listing the routes in the app's script, which misses such a page.
 *     - The folder holding a route's page wins: a hashed folder can be left over from an earlier build, so its
 *       presence alone says nothing.
 *     - A file a step adds after the build is copied into the adapter's output too (`copyIntoOutput`): written to
 *       `public/` only, it would not be deployed.
 *     - Rejected: pointing the search at the hashed folder from a script (the hash is Next's internal layout, and a
 *       shell substitution does not run on Windows); turning the adapter off (it is how Vercel serves Next).
 *
 * Invariants, checked by `build.test.ts`:
 *     - Every route's pages found with or without an adapter, the folder holding them winning over a leftover one.
 *     - A copy into the output only when there is one.
 *
 * Limitation: Next's internal layout, read as Next 16 writes it; a new major version of Next is a new adapter.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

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

  for (const [url, route] of manifestRoutes(join(options.next, 'prerender-manifest.json'))) {
    if (!firstPages.has(route)) firstPages.set(route, url === '/' ? 'index.html' : `${url.slice(1)}.html`);
  }

  const sites = [...firstPages].flatMap(([route, page]) => {
    const hashed = join(
      options.next,
      'server',
      'route-cache',
      'APP_PAGE',
      createHash('sha256').update(`${route}/page`).digest('hex'),
      '$',
    );

    return [plain, hashed].filter((folder) => existsSync(join(folder, page))).slice(0, 1);
  });

  return sites.length === 0 ? [plain] : [...new Set(sites)];
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** Each prerendered page's URL and source route (`/[locale]/[[...url]]`), from Next's prerender manifest. */
function manifestRoutes(path: string): (readonly [url: string, route: string])[] {
  if (!existsSync(path)) return [];

  const manifest: unknown = JSON.parse(readFileSync(path, 'utf8'));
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
 *   among the deployment's static files (e.g. `pagefind`).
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

  cpSync(options.from, join(output, 'static', options.to), { recursive: true });

  return true;
}
