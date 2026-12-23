/**
 * The load test's report (`tooling/load-report.ts`), from given measurements: the files a reader opens from the page
 * exist, and the charts draw what the JSON holds.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { weighScripts, writeLoadReport, type LoadMeasurements } from '../load-report.ts';
import { renderMarkdownPage } from '../reports-index.ts';

const fs = new FileSystem(join(import.meta.dirname, '..', '.tmp', randomUUID()));

afterAll(() => fs.cleanup());

const measurements = {
  measuredAt: '2026-12-16T12:00:00.000Z',
  posts: 40,
  environment: { cpuModel: 'Some CPU', cpuCores: 4, nodeVersion: 'v26.0.0', platform: 'linux-x64' },
  times: [
    { step: 'next build', seconds: 20 },
    { step: 'typecheck <tsc>', seconds: 5 },
  ],
  sizes: {
    typedGetterCalls: 80,
    blogFiles: 90,
    generatedBytes: 2048,
    clientScripts: { files: 3, bytes: 4096 },
    searchIndexBytes: 1024,
  },
  pages: [
    {
      url: '/',
      html: { raw: 9000, gzip: 3000, brotli: 2500 },
      scripts: { raw: 8000, gzip: 2000, brotli: 1500 },
      ownScripts: { raw: 1000, gzip: 512, brotli: 400 },
    },
  ],
  shell: { files: 2, scripts: { raw: 7000, gzip: 1536, brotli: 1100 } },
  navigation: [
    {
      step: 'open the home page',
      kind: 'load',
      rscRequests: 0,
      bytes: { HTML: 9216, RSC: 0, JS: 102400, image: 0, other: 0 },
    },
    {
      step: 'open a post',
      kind: 'transition',
      rscRequests: 2,
      bytes: { HTML: 0, RSC: 1024, JS: 2048, image: 3072, other: 0 },
    },
    {
      step: 'sort',
      kind: 'in place',
      rscRequests: 0,
      bytes: { HTML: 0, RSC: 0, JS: 0, image: 0, other: 51200 },
    },
    {
      step: 'an author',
      kind: 'transition',
      rscRequests: 1,
      bytes: { HTML: 0, RSC: 2048, JS: 0, image: 0, other: 0 },
    },
  ],
  pagination: {
    serverDelayMs: 300,
    listings: [
      {
        url: '/blog/a',
        withoutBatches: { medianMs: 400, worstMs: 800, clicksMs: [400, 800] },
        withBatches: { medianMs: 40, worstMs: 80, clicksMs: [40, 80] },
      },
    ],
  },
  budgets: [
    { label: 'kept', measured: 9.99, atMost: 10 },
    { label: 'exceeded', measured: 12, atMost: 10 },
    { label: 'missing', measured: Infinity, atMost: 10 },
  ],
} as const satisfies LoadMeasurements;

/** The widths of a chart's bars, read from their paths (the straight part and the rounded tip). */
const widthsOf = (svg: string): readonly number[] =>
  [...svg.matchAll(/<path class="[^"]+" d="M[\d.]+ [\d.]+h([\d.]+)q([\d.]+)/g)].map(
    ([, straight, radius]) => Number(straight) + Number(radius),
  );

describe('the load test report', () => {
  const directory = join(fs.basePath, 'full');
  const summary = writeLoadReport(directory, measurements);
  const read = (file: string): string => readFileSync(join(directory, file), 'utf8');

  it('links the raw measurements and shows the charts it wrote, the summary naming no file', () => {
    const html = renderMarkdownPage('Load test', read('load-report.md'), '../');
    const files = [...new Set([...html.matchAll(/(?:href|src)="(files\/[^"]+)"/g)].map((match) => match[1] ?? ''))];

    expect(files.sort()).toEqual([
      'files/budgets.svg',
      'files/load-test.json',
      'files/navigation.svg',
      'files/pagination.svg',
      'files/times.svg',
    ]);
    expect(files.filter((file) => !existsSync(join(directory, file)))).toEqual([]);
    expect(summary).not.toContain('files/');
    expect(read('load-summary.md')).toBe(summary);
  });

  it('keeps every measurement in the JSON, one not taken as null and over its budget', () => {
    const json: unknown = JSON.parse(read('files/load-test.json'));

    expect(json).toEqual({
      ...measurements,
      // Of the two changes of page: neither the first load, the heaviest, nor what the sort fetched.
      transitions: {
        count: 2,
        medianBytes: 4096,
        medianScriptBytes: 1024,
        heaviest: { step: 'open a post', bytes: 6144 },
      },
      budgets: [measurements.budgets[0], measurements.budgets[1], { label: 'missing', measured: null, atMost: 10 }],
    });
    expect(JSON.parse(read('results.json'))).toEqual({ passed: 1, failed: 2, skipped: 0 });
  });

  it('tells the scripts every page loads from those of each, none counted twice', () => {
    const scripts = (files: Readonly<Record<string, string>>) => new Map(Object.entries(files));

    const { shell, own } = weighScripts(
      new Map([
        ['/', scripts({ 'main.js': 'main', 'router.js': 'router' })],
        ['/blog', scripts({ 'main.js': 'main', 'list.js': 'the list', 'router.js': 'router' })],
        ['/docs', scripts({ 'router.js': 'router', 'main.js': 'main', 'list.js': 'the list' })],
        ['/blog/not-built', scripts({})],
      ]),
    );

    expect(shell).toMatchObject({ files: 2, scripts: { raw: 'main'.length + 'router'.length } });
    expect([...own].map(([url, { raw }]) => [url, raw])).toEqual([
      ['/', 0],
      ['/blog', 'the list'.length],
      ['/docs', 'the list'.length],
      ['/blog/not-built', 0],
    ]);
  });

  it('draws each bar in proportion to its value, and one over its budget apart', () => {
    const [long = 0, short = 0] = widthsOf(read('files/times.svg'));
    const budgets = read('files/budgets.svg');

    expect(long / short).toBeCloseTo(4, 1);
    expect(read('files/times.svg')).toContain('typecheck &lt;tsc&gt;');
    expect(widthsOf(read('files/navigation.svg'))).toHaveLength(7);
    expect(budgets.match(/<path class="(\w+)"/g)).toEqual([
      '<path class="s0"',
      '<path class="over"',
      '<path class="over"',
    ]);
    expect(budgets).toContain('>99 %</text>');
    expect(budgets).toContain('not measured');
    expect(read('files/budgets.svg')).not.toContain('NaN');
  });

  it('leaves out the sections and the charts of a navigation that was skipped', () => {
    const skipped = join(fs.basePath, 'skipped');

    const text = writeLoadReport(skipped, { ...measurements, navigation: [], pagination: undefined });

    expect(text).not.toMatch(/Navigation|Pagination/);
    expect(existsSync(join(skipped, 'files', 'navigation.svg'))).toBe(false);
    expect(existsSync(join(skipped, 'files', 'pagination.svg'))).toBe(false);
  });
});
