// The example's search index, after `next build`: `figatellultimate search` on the folders where Next wrote the
// prerendered pages, then copied into the deployment adapter's output when there is one (Vercel), where a bundle
// written to `public/pagefind` only would not be deployed. Next's layout is `@figatellultimate/next16/build`'s.
import { join, relative } from 'node:path';
import process, { argv } from 'node:process';

import { main } from '@figatellultimate/cli';
import { copyIntoOutput, prerenderedSites } from '@figatellultimate/next16/build';

const next = join(import.meta.dirname, '..', '.next');
// Under an adapter, each route writes its pages in a folder of its own: a route per base (`splitRoutes`), and the
// post with a page of its own.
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

if (code === 0 && copyIntoOutput({ next, from: out, to: 'pagefind' }))
  console.log('Copied the search index into the adapter’s output (.next/output/static/pagefind)');
