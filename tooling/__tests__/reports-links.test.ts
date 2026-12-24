import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { findDeadReportLinks, formatDeadLinks } from '../reports-links.ts';

describe('tooling/reports-links', () => {
  it('accepts valid relative, parent, directory, asset, and external links while flagging dead or escaping targets', () => {
    const root = mkdtempSync(join(tmpdir(), 'fig-report-links-'));

    try {
      mkdirSync(join(root, 'benchmarks', 'report'), { recursive: true });
      writeFileSync(join(root, 'index.html'), '<a href="benchmarks/">ok</a><a href="https://example.com">ext</a>');
      writeFileSync(
        join(root, 'benchmarks', 'index.html'),
        '<a href="../">root</a><a href="report/">rep</a><img src="chart.svg" alt=""><img src="run%201.svg" alt="">',
      );
      writeFileSync(join(root, 'benchmarks', 'chart.svg'), '<svg></svg>');
      writeFileSync(join(root, 'benchmarks', 'run 1.svg'), '<svg></svg>');
      writeFileSync(
        join(root, 'benchmarks', 'report', 'index.html'),
        '<a href="../">parent</a><a href="../../missing/">dead</a><a href="../../../outside.html">escape</a>',
      );

      expect(findDeadReportLinks(root)).toEqual([
        { source: 'benchmarks/report/index.html', target: '../../missing/', reason: 'missing' },
        { source: 'benchmarks/report/index.html', target: '../../../outside.html', reason: 'escapes-root' },
      ]);
      expect(formatDeadLinks(findDeadReportLinks(root))).toContain('benchmarks/report/index.html -> ../../missing/');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
