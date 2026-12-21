import { describe, expect, it } from 'vitest';

import {
  buildDiagnosticsReport,
  formatDiagnosticsText,
  parseDiagnosticFindings,
  type DiagnosticFinding,
  type DiagnosticSeverity,
  type DiagnosticsReport,
} from '../diagnostics-report.ts';

describe('diagnostics-report', () => {
  it('reports ok for empty findings', () => {
    const report: DiagnosticsReport = buildDiagnosticsReport([]);

    expect(report.ok).toBe(true);
    expect(report.errorCount).toBe(0);
    expect(report.warningCount).toBe(0);
    expect(formatDiagnosticsText(report)).toBe('No project diagnostics found.\n');
  });

  it('sorts errors before warnings and honors strict mode', () => {
    const severity: DiagnosticSeverity = 'warning';

    const warning: DiagnosticFinding = {
      code: 'FIG-0100',
      severity,
      location: 'b.mdx',
      message: 'Missing alt text',
      fix: 'Add alt.',
    };

    const findings: readonly DiagnosticFinding[] = [
      warning,
      { code: 'FIG-0001', severity: 'error', location: 'a.mdx', message: 'Missing title', fix: 'Add title.' },
    ];

    const nonStrict = buildDiagnosticsReport(findings, false);
    const strictWarnings = buildDiagnosticsReport([warning], true);
    const normalWarnings = buildDiagnosticsReport([warning], false);

    expect(nonStrict.ok).toBe(false);
    expect(nonStrict.findings.map((f) => f.code)).toEqual(['FIG-0001', 'FIG-0100']);
    expect(strictWarnings.ok).toBe(false);
    expect(normalWarnings.ok).toBe(true);

    const text = formatDiagnosticsText(nonStrict);

    expect(text).toContain('[ERROR] FIG-0001 (a.mdx): Missing title');
    expect(text).toContain('Fix: Add title.');
    expect(text).toContain('Summary: 1 error(s), 1 warning(s).');
  });

  it('parses valid JSON findings and rejects malformed payloads', () => {
    const parsed = parseDiagnosticFindings([
      { code: 'FIG-0001', severity: 'error', location: 'a.mdx', message: 'Missing title', fix: 'Add title.' },
    ]);

    expect(parsed).toHaveLength(1);
    expect(() => parseDiagnosticFindings({})).toThrow(TypeError);
    expect(() =>
      parseDiagnosticFindings([{ code: 'X', severity: 'info', location: 'a', message: 'b', fix: 'c' }]),
    ).toThrow(TypeError);
  });
});
