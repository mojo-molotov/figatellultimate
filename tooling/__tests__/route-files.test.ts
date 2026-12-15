/**
 * The route files figatellultimate writes, shows or runs, the same with and without Cache Components: Next refuses its
 * segment configs of before (`dynamic`, `dynamicParams`, `revalidate`, `fetchCache`) once `cacheComponents` is on,
 * which `create-next-app` does, and no route of figatellultimate needs one.
 *
 *     examples/next/app/**                         the routes of the example
 *     packages/scaffold/src/catalog/**             those a created site gets
 *     examples/next/content/**, public/skills/**   those the documentation and the agent skill show
 *     packages/next16/src/**                       those of the factories' JSDoc
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');

const FOLDERS = [
  'examples/next/app',
  'examples/next/content',
  'examples/next/public/skills',
  'packages/next16/src',
  'packages/scaffold/src/catalog',
];

/** A segment config written as Next reads it: an export, behind a JSDoc's star or in a string too. */
const REFUSED = /\bexport const (?:dynamic|dynamicParams|revalidate|fetchCache)\s*=/;

describe('route files, the same in both modes of Next', () => {
  it.each(FOLDERS)('%s: exports no segment config that Cache Components refuse', (folder) => {
    const files = readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' }).filter((path) =>
      /\.(?:tsx?|mdx?)$/.test(path),
    );

    // Precondition: the files were found.
    expect(files.length).toBeGreaterThan(0);

    const refused = files.flatMap((path) =>
      readFileSync(join(ROOT, folder, path), 'utf8')
        .split('\n')
        .flatMap((line, index) =>
          REFUSED.test(line) ? [`${folder}/${path}:${String(index + 1)} ${line.trim()}`] : [],
        ),
    );

    expect(refused).toEqual([]);
  });
});
