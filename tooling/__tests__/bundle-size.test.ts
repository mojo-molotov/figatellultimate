import { describe, expect, it } from 'vitest';

import {
  collectPackageSizes,
  findBudgetExceeded,
  formatBundleReport,
  verifySideEffects,
  type EntrySize,
} from '../bundle-size.ts';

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
    const entries: readonly EntrySize[] = [
      { pkg: '@figatellultimate/a', entry: '.', file: './dist/index.js', raw: 2048, gzip: 1024, brotli: 512 },
      { pkg: '@figatellultimate/b', entry: '.', file: './dist/index.js', raw: 20_480, gzip: 10_240, brotli: 8192 },
    ];

    expect(findBudgetExceeded(entries, 5 * 1024)).toEqual([entries[1]]);

    const report = formatBundleReport(entries);

    expect(report).toContain('| Package | Entry | Raw | Gzip | Brotli (quality 3) |');
    expect(report).toContain('| @figatellultimate/a | . | 2.00 kB | 1.00 kB | 0.50 kB |');
  });

  it('confirms every workspace package currently declares valid sideEffects', () => {
    const { sideEffects } = collectPackageSizes();

    expect(sideEffects.length).toBeGreaterThanOrEqual(18);
    expect(verifySideEffects(sideEffects)).toEqual([]);
  });
});
