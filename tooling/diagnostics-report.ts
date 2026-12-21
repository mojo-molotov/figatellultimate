/**
 * Pure project diagnostic aggregator and formatter: collects structured findings with code, location, severity,
 * message and suggested fix, sorts them deterministically, and renders text or structured output.
 *
 *     DiagnosticFinding[] ──> buildDiagnosticsReport ──> frozen DiagnosticsReport
 *                                                    └─> formatDiagnosticsText
 *
 * Invariants, checked by `tooling/__tests__/diagnostics-report.test.ts`:
 *     - Returned report and finding lists are frozen and inputs are never mutated.
 *     - Errors always fail `ok`; warnings fail `ok` only when `strict` is enabled.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Severity level of a diagnostic finding. */
export type DiagnosticSeverity = 'error' | 'warning';

/** One structured diagnostic finding produced by a project check. */
export interface DiagnosticFinding {
  readonly code: string;
  readonly severity: DiagnosticSeverity;
  readonly location: string;
  readonly message: string;
  readonly fix: string;
}

/** Frozen aggregate report returned by `buildDiagnosticsReport`. */
export interface DiagnosticsReport {
  readonly findings: readonly DiagnosticFinding[];
  readonly errorCount: number;
  readonly warningCount: number;
  readonly ok: boolean;
}

/** Aggregates and deterministically sorts diagnostic findings without mutating inputs. */
export function buildDiagnosticsReport(findings: readonly DiagnosticFinding[], strict = false): DiagnosticsReport {
  const sorted = findings
    .map((finding) => Object.freeze({ ...finding }))
    .sort(
      (a, b) =>
        (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1) ||
        a.location.localeCompare(b.location) ||
        a.code.localeCompare(b.code),
    );

  const errorCount = sorted.filter((finding) => finding.severity === 'error').length;
  const warningCount = sorted.length - errorCount;

  return Object.freeze({
    findings: Object.freeze(sorted),
    errorCount,
    warningCount,
    ok: errorCount === 0 && (!strict || warningCount === 0),
  });
}

/** Formats a `DiagnosticsReport` as readable plain text with location and fix hints. */
export function formatDiagnosticsText(report: DiagnosticsReport): string {
  if (report.findings.length === 0) {
    return 'No project diagnostics found.\n';
  }

  const lines: string[] = [];

  for (const finding of report.findings) {
    lines.push(`[${finding.severity.toUpperCase()}] ${finding.code} (${finding.location}): ${finding.message}`);
    lines.push(`  Fix: ${finding.fix}`);
  }

  lines.push('', `Summary: ${String(report.errorCount)} error(s), ${String(report.warningCount)} warning(s).`, '');

  return lines.join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON array of `DiagnosticFinding` entries without type assertions. */
export function parseDiagnosticFindings(raw: unknown): readonly DiagnosticFinding[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Expected diagnostic findings to be a JSON array.');
  }

  const out: DiagnosticFinding[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) {
      throw new TypeError(`Expected diagnostic finding at index ${String(index)} to be an object.`);
    }

    const code = item['code'];
    const severity = item['severity'];
    const location = item['location'];
    const message = item['message'];
    const fix = item['fix'];

    if (
      typeof code !== 'string' ||
      (severity !== 'error' && severity !== 'warning') ||
      typeof location !== 'string' ||
      typeof message !== 'string' ||
      typeof fix !== 'string'
    ) {
      throw new TypeError(`Invalid diagnostic finding at index ${String(index)}.`);
    }

    out.push(Object.freeze({ code, severity, location, message, fix }));
  }

  return Object.freeze(out);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      input: { type: 'string' },
      strict: { type: 'boolean', default: false },
      format: { type: 'string', default: 'text' },
    },
  });

  if (values.input === undefined || values.input.trim() === '') {
    process.stderr.write(
      'Usage: node tooling/diagnostics-report.ts --input <findings.json> [--strict] [--format text|json]\n',
    );
    process.exitCode = 1;

    return;
  }

  const findings = parseDiagnosticFindings(JSON.parse(readFileSync(values.input, 'utf8')));
  const report = buildDiagnosticsReport(findings, values.strict);

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(report, null, 2)}\n` : formatDiagnosticsText(report),
  );

  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
