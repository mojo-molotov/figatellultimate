import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { classifyTests, formatFlakyReport, readAllureResults } from '../flaky-tests.ts';

describe('tooling/flaky-tests', () => {
  it('separates flaky tests from consistently failing and passing ones on the same revision', () => {
    const report = classifyTests([
      { name: 'suite > flaky', revision: 'abc', platform: 'linux', status: 'passed' },
      { name: 'suite > flaky', revision: 'abc', platform: 'linux', status: 'failed' },
      { name: 'suite > flaky', revision: 'abc', platform: 'linux', status: 'passed' },
      { name: 'suite > broken', revision: 'abc', platform: 'linux', status: 'broken' },
      { name: 'suite > broken', revision: 'abc', platform: 'linux', status: 'failed' },
      { name: 'suite > stable', revision: 'abc', platform: 'linux', status: 'passed' },
      { name: 'suite > skipped', revision: 'abc', platform: 'linux', status: 'skipped' },
    ]);

    expect(report.totalTests).toBe(3);
    expect(report.flaky).toEqual([
      {
        name: 'suite > flaky',
        revision: 'abc',
        platform: 'linux',
        passes: 2,
        failures: 1,
        total: 3,
        failureRate: 1 / 3,
      },
    ]);
    expect(report.consistentFailures).toEqual([
      { name: 'suite > broken', revision: 'abc', platform: 'linux', passes: 0, failures: 2, total: 2, failureRate: 1 },
    ]);

    const markdown = formatFlakyReport(report);

    expect(markdown).toContain('### Flaky tests');
    expect(markdown).toContain('33.3%');
    expect(markdown).toContain('### Consistently failing tests');
  });

  it('does not mark a test as flaky when outcomes are on different revisions', () => {
    const report = classifyTests([
      { name: 'suite > fixed', revision: 'old', platform: 'linux', status: 'failed' },
      { name: 'suite > fixed', revision: 'new', platform: 'linux', status: 'passed' },
    ]);

    expect(report.flaky).toEqual([]);
    expect(report.consistentFailures).toHaveLength(1);
    expect(formatFlakyReport(report)).toContain('No flaky tests detected.');
  });

  it.each([
    ['one platform only', { revision: 'abc', platform: 'win32' }, 0, 1, 'No flaky tests detected.'],
    ['a commit nobody knows', { platform: 'linux' }, 1, 0, 'No flaky tests detected.'],
  ])('does not call flaky what failed on %s', (_, where, undated, broken, sentence) => {
    const report = classifyTests([
      { name: 'suite | test', revision: 'abc', platform: 'linux', status: 'passed' },
      { name: 'suite | test', ...where, status: 'failed' },
    ]);

    expect(report.flaky).toEqual([]);
    expect(report.undated).toBe(undated);
    expect(report.consistentFailures).toHaveLength(broken);

    const markdown = formatFlakyReport(report);

    expect(markdown).toContain(sentence);
    expect(markdown.includes('1 results left out')).toBe(undated === 1);
    // A title's bar does not cut its row.
    expect(markdown.includes(String.raw`suite \| test`)).toBe(broken === 1);
  });

  it('says there was nothing to compare, never that no test is flaky', () => {
    const markdown = formatFlakyReport(classifyTests([{ name: 'suite > test', platform: 'linux', status: 'passed' }]));

    expect(markdown).toContain('Nothing to compare.');
    expect(markdown).not.toContain('No flaky tests');
  });

  it('reads Allure result JSON files and uses labels or fallback revision', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fig-flaky-'));

    try {
      writeFileSync(
        join(dir, 'one-result.json'),
        JSON.stringify({
          fullName: 'pkg > test one',
          status: 'passed',
          labels: [
            { name: 'revision', value: 'rev-1' },
            { name: 'os', value: 'linux' },
            { name: 'node', value: '24' },
          ],
        }),
      );
      writeFileSync(
        join(dir, 'two-result.json'),
        JSON.stringify({
          name: 'fallback name',
          status: 'failed',
        }),
      );

      expect(readAllureResults([dir], 'rev-fallback')).toEqual([
        { name: 'pkg > test one', revision: 'rev-1', platform: 'linux, Node 24', status: 'passed' },
        { name: 'fallback name', revision: 'rev-fallback', platform: '', status: 'failed' },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
