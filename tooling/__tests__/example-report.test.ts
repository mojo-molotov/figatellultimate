import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ocarinaResults, readOcarinaResults, renderExampleReport } from '../../examples/next/scripts/report.ts';

describe('the Example app report', () => {
  it('renders its step results, content, rendering, artifacts, failures and console output', () => {
    const markdown = renderExampleReport({
      os: 'Linux',
      node: 'v26.0.0',
      steps: [
        { name: 'Build the app', command: 'pnpm example:build', outcome: 'success', log: '> build\n✓ built' },
        { name: 'Verify the generated site', command: 'pnpm example:verify', outcome: 'failure', log: 'bad metadata' },
        { name: 'Run the browser acceptance suite', command: 'pnpm example:browse', outcome: 'skipped', log: '' },
      ],
      locales: [
        { locale: 'fr', mounted: 120, posts: 80 },
        { locale: 'en', mounted: 118, posts: 79 },
      ],
      routes: { mounted: 238, prerendered: 240, static: 239, other: ['/drafts (PARTIAL)'] },
      verify: {
        criteria: [
          { area: 'Metadata', criterion: 'Canonical URLs', checks: 654, problems: ['/docs: wrong | canonical\nretry'] },
          { area: 'Metadata', criterion: 'Alternates', checks: 0, problems: [], skipped: 'No localized test content' },
          { area: 'Metadata', criterion: 'Open Graph', checks: 0, problems: [], blocked: 'Page data unavailable' },
        ],
      },
      ocarina: { criteria: [{ area: 'Phones', criterion: 'Phone layout', checks: 22, problems: [] }] },
      artifacts: [{ name: 'Prerendered HTML', files: 240, raw: 2_048_000, gzip: 512_000, brotli: 409_600 }],
    });

    expect(markdown).toContain('- results: 1 passed, 1 failed, 1 skipped');
    expect(markdown).toContain('654 assertions executed');
    expect(markdown).toContain('22 steps executed');
    expect(markdown).toContain('| Area | Criterion | Steps | Result |');
    expect(markdown).toContain('| fr | 120 | 80 |');
    expect(markdown).toContain('| Fully static routes | 239 |');
    expect(markdown).toContain('| Metadata | Canonical URLs | 654 | Failed |');
    expect(markdown).toContain('| Metadata | Alternates | 0 | Skipped |');
    expect(markdown).toContain('| Alternates | No localized test content |');
    expect(markdown).toContain('| Metadata | Open Graph | 0 | Blocked |');
    expect(markdown).toContain('| Open Graph | Page data unavailable |');
    expect(markdown).toContain('| Prerendered HTML | 240 | 2000.0 KiB | 500.0 KiB | 400.0 KiB |');
    expect(markdown).toContain('| /drafts (PARTIAL) |');
    expect(markdown).toContain('| Canonical URLs | /docs: wrong ｜ canonical retry |');
    expect(markdown).toContain('## Browser acceptance\n\nThe step was skipped.');
    expect(markdown).toContain(
      '<details><summary>Build the app</summary>\n\n```text\n> build\n✓ built\n```\n\n</details>',
    );
    expect(markdown).toContain('No console output: the step did not run.');
  });

  it('gives Ocarina the Playwright of the other browser suite, so that both drive the same Chromium', () => {
    const read = (path: string): string =>
      readFileSync(new URL(`../../examples/next/${path}`, import.meta.url), 'utf8');

    const node = /"playwright": "([^"]+)"/.exec(read('package.json'))?.[1];
    const python = /"playwright==([^"]+)"/.exec(read('ocarina/pyproject.toml'))?.[1];
    const locked = /name = "playwright"\nversion = "([^"]+)"/.exec(read('ocarina/uv.lock'))?.[1];

    expect(node).toMatch(/^\d+\.\d+\.\d+$/);
    expect([python, locked]).toEqual([node, node]);
  });

  it('reports an interrupted run with screenshots but no results, then reads the completed run', () => {
    const dir = mkdtempSync(join(tmpdir(), 'example-results-'));

    try {
      mkdirSync(join(dir, 'ocarina', 'screenshots'), { recursive: true });
      expect(readOcarinaResults(dir)).toBeUndefined();
      const results = join(dir, 'ocarina', 'results');

      mkdirSync(results);
      writeFileSync(
        join(results, 'run.json'),
        JSON.stringify({ Readers: { Phones: { Layout: [{ status: 'success' }, 22, 'layout'] } } }),
      );
      expect(readOcarinaResults(dir)?.criteria).toEqual([
        { area: 'Phones', criterion: 'Layout', checks: 22, problems: [] },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('reads the results Ocarina writes: passed, failed and never run', () => {
    const results = ocarinaResults(
      JSON.stringify({
        Readers: {
          'Looks, screens and pages': {
            'Phone 320x700 - maquis': [{ status: 'success', duration_s: 4.2, retried: false }, 22, 'phone-320-maquis'],
            'Policy - calanque': [
              { status: 'fail', error: '/: blocked img-src', retried: false },
              3,
              'policy-calanque',
            ],
            'Tailwind - maquis': [null, -1, 'tailwind-maquis'],
          },
        },
      }),
    );

    const area = 'Looks, screens and pages';

    expect(results?.criteria).toEqual([
      { area, criterion: 'Phone 320x700 - maquis', checks: 22, problems: [] },
      { area, criterion: 'Policy - calanque', checks: 3, problems: ['/: blocked img-src'] },
      { area, criterion: 'Tailwind - maquis', checks: 0, problems: [], blocked: 'The test did not run' },
    ]);
    expect(ocarinaResults('')).toBeUndefined();
    expect(ocarinaResults('{}')).toBeUndefined();
  });
});
