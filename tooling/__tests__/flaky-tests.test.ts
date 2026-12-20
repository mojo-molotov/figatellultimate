import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { classifyTests, formatFlakyReport, readAllureResults } from '../flaky-tests.ts';

describe('tooling/flaky-tests', () => {
  it('separates flaky tests from consistently failing and passing ones on the same revision', () => {
    const report = classifyTests([
      { name: 'suite > flaky', revision: 'abc', status: 'passed' },
      { name: 'suite > flaky', revision: 'abc', status: 'failed' },
      { name: 'suite > flaky', revision: 'abc', status: 'passed' },
      { name: 'suite > broken', revision: 'abc', status: 'broken' },
      { name: 'suite > broken', revision: 'abc', status: 'failed' },
      { name: 'suite > stable', revision: 'abc', status: 'passed' },
      { name: 'suite > skipped', revision: 'abc', status: 'skipped' },
    ]);

    expect(report.totalTests).toBe(3);
    expect(report.flaky).toEqual([
      { name: 'suite > flaky', revision: 'abc', passes: 2, failures: 1, total: 3, failureRate: 1 / 3 },
    ]);
    expect(report.consistentFailures).toEqual([
      { name: 'suite > broken', revision: 'abc', passes: 0, failures: 2, total: 2, failureRate: 1 },
    ]);

    const markdown = formatFlakyReport(report);

    expect(markdown).toContain('### Flaky tests');
    expect(markdown).toContain('33.3%');
    expect(markdown).toContain('### Consistently failing tests');
  });

  it('does not mark a test as flaky when outcomes are on different revisions', () => {
    const report = classifyTests([
      { name: 'suite > fixed', revision: 'old', status: 'failed' },
      { name: 'suite > fixed', revision: 'new', status: 'passed' },
    ]);

    expect(report.flaky).toEqual([]);
    expect(report.consistentFailures).toHaveLength(1);
    expect(formatFlakyReport(report)).toContain('No flaky tests detected.');
  });

  it('reads Allure result JSON files and uses labels or fallback revision', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fig-flaky-'));

    try {
      writeFileSync(
        join(dir, 'one-result.json'),
        JSON.stringify({
          fullName: 'pkg > test one',
          status: 'passed',
          labels: [{ name: 'revision', value: 'rev-1' }],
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
        { name: 'pkg > test one', revision: 'rev-1', status: 'passed' },
        { name: 'fallback name', revision: 'rev-fallback', status: 'failed' },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
