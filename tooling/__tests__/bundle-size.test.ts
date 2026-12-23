import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import {
  collectPackageSizes,
  entrySizesOf,
  findBudgetExceeded,
  formatBundleReport,
  verifySideEffects,
  type EntrySize,
} from '../bundle-size.ts';
import { sizesOf } from '../sizes.ts';

const fs = new FileSystem(join(tmpdir(), `figatellultimate-sizes-${String(process.pid)}`));

afterEach(() => fs.cleanup());

describe('tooling/bundle-size', () => {
  it('accepts false and non-empty string arrays for sideEffects and rejects everything else', () => {
    expect(
      verifySideEffects([
        { pkg: '@figatellultimate/core', declared: false },
        { pkg: '@figatellultimate/themes', declared: ['*.css'] },
      ]),
    ).toEqual([]);

    const problems = verifySideEffects([
      { pkg: '@figatellultimate/missing', declared: undefined },
      { pkg: '@figatellultimate/empty', declared: [] },
      { pkg: '@figatellultimate/bad', declared: true },
    ]);

    expect(problems).toHaveLength(3);
  });

  it('flags entries exceeding the gzip budget and formats a Markdown table', () => {
    const loaded = { files: 1, dependencies: [] };

    const entries: readonly EntrySize[] = [
      {
        pkg: '@figatellultimate/a',
        entry: '.',
        file: './dist/index.js',
        raw: 2048,
        gzip: 1024,
        brotli: 512,
        ...loaded,
      },
      {
        pkg: '@figatellultimate/b',
        entry: '.',
        file: './dist/index.js',
        raw: 20_480,
        gzip: 10_240,
        brotli: 8192,
        ...loaded,
      },
    ];

    expect(findBudgetExceeded(entries, 5 * 1024)).toEqual([entries[1]]);

    const report = formatBundleReport(entries);

    expect(report).toContain('| Package | Entry | Raw | Gzip | Brotli (quality 3) |');
    expect(report).toContain('| @figatellultimate/a | . | 2.00 kB | 1.00 kB | 0.50 kB |');
  });

  it('weighs an entry with every file of its package it imports, once each, and names its dependencies', async () => {
    const [entry, shared, late] = [
      // The quotes of a regular expression are no string: what follows them is read too.
      "import { a } from './shared.js'; import { useMemo } from 'react'; const r = /[`'\"]/; import('./late.js');",
      "import x from '@scope/lib/deep'; export const a = 1;",
      "export { a } from './shared.js';",
    ];

    await fs.create(
      'package.json',
      JSON.stringify({ name: 'pkg', exports: { '.': './dist/index.js', './none': './dist/none.js' } }),
    );
    await fs.create('dist/index.js', entry);
    await fs.create('dist/shared.js', shared);
    await fs.create('dist/late.js', late);
    await fs.create('dist/unused.js', 'export const unused = 1;');

    expect(entrySizesOf(fs.basePath)).toEqual([
      {
        pkg: 'pkg',
        entry: '.',
        file: './dist/index.js',
        files: 3,
        dependencies: ['@scope/lib', 'react'],
        ...sizesOf([entry, shared, late]),
      },
    ]);
  });

  it('confirms every workspace package currently declares valid sideEffects', () => {
    const { sideEffects } = collectPackageSizes();

    expect(sideEffects.length).toBeGreaterThanOrEqual(18);
    expect(verifySideEffects(sideEffects)).toEqual([]);
  });
});
