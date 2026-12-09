/**
 * The local search: a Pagefind index of the built pages, which the site's search dialog already reads.
 *
 *     next build ──> .next/…/<route> pages ──> node scripts/search.ts ──> public/pagefind/<locale>/
 *                                                                    └──> the adapter's output, when there is one
 *
 * Key design decisions:
 *     - The example's script (`scripts/search.ts`): `figatellultimate search` on the folders where Next wrote the
 *       pages (`prerenderedSites`: every route, an app's own page at an entry's URL included), one index per locale,
 *       then copied into a deployment adapter's output, where `public/` written after the build would not be deployed.
 *     - The index is built after `next build`, by the `search` script: the base's `build` runs it when the search is
 *       chosen at creation. Added later to a project, the search leaves the user's `build` script alone and the next
 *       steps say to run it.
 *     - The search dialog is the site kit's own and needs no wiring: without an index it shows the search as
 *       unavailable, so a project without this brick keeps working.
 *
 * Invariants, checked by `catalog.test.ts`:
 *     - The plan of every selection applies without conflict to an empty folder.
 */
import { defineFeature, type Feature } from '../features/define.js';

/** A Pagefind index of the built pages. */
export const search: Feature<'search'> = defineFeature({
  id: 'search',
  kind: 'addon',
  summary: 'Local search over the built pages (Pagefind)',
  requires: ['pages'],
  files: () => [{ path: 'scripts/search.ts', content: script() }],
  detect: [{ kind: 'file', path: 'scripts/search.ts' }],
  scripts: () => ({ search: 'node scripts/search.ts' }),
});

function script(): string {
  return `// The search index, after \`next build\`: \`figatellultimate search\` on the folders where Next wrote the indexed
// pages, then copied into the deployment adapter's output when there is one, where a bundle written to
// \`public/pagefind\` only would not be deployed.
import { join, relative } from 'node:path';
import process, { argv } from 'node:process';

import { main } from '@figatellultimate/cli';
import { copyIntoOutput, prerenderedSites } from '@figatellultimate/next16/build';

const next = join(import.meta.dirname, '..', '.next');
// Under an adapter, each route writes its pages in a folder of its own.
const sites = prerenderedSites({ next });
const out = join(import.meta.dirname, '..', 'public', 'pagefind');

const shown = (path: string): string => relative(process.cwd(), path);
const code = await main([
  'search',
  ...sites.flatMap((site) => ['--site', shown(site)]),
  '--out',
  shown(out),
  '--locale-folders',
  ...argv.slice(2),
]);

process.exitCode = code;

if (code === 0 && copyIntoOutput({ next, from: out, to: 'pagefind' })) console.log('Copied the search index');
`;
}
