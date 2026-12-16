#!/usr/bin/env node
/**
 * Writes the snippets of a documentation page into a site, to compile and build them exactly as a reader would paste
 * them.
 *
 *     page.mdx ──> ts, tsx and css blocks opening on a path (`// lib/x.ts`) ──> <site>/lib/x.ts
 *                  a part of a file (a `…`, or no import nor export) ──> skipped, and said
 *
 * Key design decisions:
 *     - The first whole block of a path wins: the next ones show a change to it, not the file.
 *     - `--map from=to` moves a file where the site wants it (`app/blog/page.tsx` under `app/[locale]/…`).
 *     - Nothing is compiled here: the site has its own `tsc` and `next build`, the ones a reader runs.
 *
 * Limitations: a file of the site at the same path is overwritten, so the site is a disposable one.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import console from 'node:console';
import process from 'node:process';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { map: { type: 'string', multiple: true, default: [] } },
});

const [page, site] = positionals;

if (page === undefined || site === undefined) {
  console.error(
    'Usage: extract-snippets.mts <page.mdx> <site folder> [--map app/blog/page.tsx=app/[locale]/x/page.tsx]',
  );
  process.exit(2);
}

const moved = new Map(values.map.map((pair) => [pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1)]));
const written = new Set<string>();

/** A module says what it takes or gives; a property or a call shown alone is a part of one. */
const isWhole = (path: string, body: string): boolean =>
  !body.includes('…') && (path.endsWith('.css') || /^(?:import|export) /m.test(body));

for (const [, body = ''] of readFileSync(page, 'utf8').matchAll(/^```(?:tsx?|css)[^\n]*\n([\s\S]*?)^```$/gm)) {
  const path = /^(?:\/\/|\/\*) ([\w@[\].()-]+(?:\/[\w@[\].()-]+)*\.(?:tsx?|css))/.exec(body)?.[1];

  if (path === undefined || written.has(path)) continue;

  if (!isWhole(path, body)) {
    console.log(`skipped ${path}: a part of the file`);
    continue;
  }

  const target = join(site, moved.get(path) ?? path);

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, body);
  written.add(path);
  console.log(`wrote ${target}`);
}
