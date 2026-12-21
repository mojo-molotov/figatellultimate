/**
 * Read-only unified project diagnostics runner: composes environment checks (`doctor.ts`), Markdown structure and
 * accessibility lint (`content-lint.ts`), and structured report formatting (`diagnostics-report.ts`) without
 * mutating the project.
 *
 *     environment + content dirs ──> collectProjectDiagnostics ──> buildDiagnosticsReport ──> text | JSON
 *
 * Key design decisions:
 *     - Strictly read-only: inspects tool versions and Markdown/MDX files, never writes or repairs project files.
 *     - Shares existing helpers (`checkEnvironment`, `lintMarkdownContent`, `buildDiagnosticsReport`) so CLI, CI
 *       and Studio diagnostics emit the same stable codes and fixes.
 *     - Pure evaluation (`collectProjectDiagnostics`) accepts probed versions and file contents for offline tests.
 *
 * Invariants, checked by `tooling/__tests__/project-diagnostics.test.ts`:
 *     - Every finding carries a stable code, severity, location, message, and actionable fix.
 *     - Healthy environments and valid Markdown yield zero findings and `ok: true`.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { collectMarkdownFiles, lintMarkdownContent } from './content-lint.ts';
import {
  buildDiagnosticsReport,
  formatDiagnosticsText,
  type DiagnosticFinding,
  type DiagnosticsReport,
} from './diagnostics-report.ts';
import {
  checkEnvironment,
  probeEnvironment,
  readRequirements,
  type EnvironmentProbe,
  type EnvironmentRequirements,
} from './doctor.ts';

/** One Markdown document passed into `collectProjectDiagnostics`. */
export interface ContentDocumentInput {
  readonly path: string;
  readonly content: string;
}

/** Inputs consumed by the pure diagnostics aggregator. */
export interface ProjectDiagnosticsInput {
  readonly probe?: EnvironmentProbe | undefined;
  readonly requirements?: EnvironmentRequirements | undefined;
  readonly documents?: readonly ContentDocumentInput[] | undefined;
  readonly strict?: boolean | undefined;
}

const CONTENT_FIX: Readonly<Record<'heading-skip' | 'multiple-h1' | 'missing-image-alt', string>> = {
  'heading-skip': 'Adjust heading levels so they step down by one level at a time (e.g. h2 -> h3).',
  'multiple-h1': 'Keep a single top-level `#` heading per document and use `##` for sections.',
  'missing-image-alt': 'Add descriptive alt text inside `![description](url)` (or mark decorative images clearly).',
};

/**
 * Evaluates environment and content checks into a unified frozen `DiagnosticsReport`.
 *
 * @param input - Optional environment probe, requirements, Markdown documents, and strict mode flag.
 * @returns Frozen diagnostics report with stable codes, locations, severities, and fixes.
 *
 * @example
 * const report = collectProjectDiagnostics({ documents: [{ path: 'docs/a.md', content: '# Title\n' }] });
 */
export function collectProjectDiagnostics(input: ProjectDiagnosticsInput = {}): DiagnosticsReport {
  const findings: DiagnosticFinding[] = [];

  if (input.probe !== undefined && input.requirements !== undefined) {
    for (const check of checkEnvironment(input.probe, input.requirements)) {
      if (check.status === 'ok') continue;

      const fix =
        check.fix === undefined
          ? 'Install or update the required tool version.'
          : `${check.fix.macos} (macOS) | ${check.fix.linux} (Linux) | ${check.fix.windows} (Windows)`;

      findings.push(
        Object.freeze({
          code: `env-${check.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`,
          severity: check.status === 'fail' ? 'error' : 'warning',
          location: 'environment',
          message: `${check.name}: ${check.detail}`,
          fix,
        }),
      );
    }
  }

  for (const doc of input.documents ?? []) {
    for (const issue of lintMarkdownContent(doc.content)) {
      findings.push(
        Object.freeze({
          code: `content-${issue.rule}`,
          severity: 'warning',
          location: `${doc.path}:${String(issue.line)}`,
          message: issue.message,
          fix: CONTENT_FIX[issue.rule],
        }),
      );
    }
  }

  return buildDiagnosticsReport(findings, input.strict ?? false);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      content: { type: 'string', multiple: true, default: [] },
      manifest: { type: 'string', default: 'package.json' },
      format: { type: 'string', default: 'text' },
      strict: { type: 'boolean', default: false },
    },
  });

  const requirements = readRequirements(resolve(values.manifest));

  const documents: ContentDocumentInput[] = values.content.flatMap((target) =>
    collectMarkdownFiles(target).map((filePath) => ({
      path: filePath,
      content: readFileSync(filePath, 'utf8'),
    })),
  );

  const report = collectProjectDiagnostics({
    requirements,
    probe: probeEnvironment(),
    documents,
    strict: values.strict,
  });

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(report, null, 2)}\n` : formatDiagnosticsText(report),
  );

  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
