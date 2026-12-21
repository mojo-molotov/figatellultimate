/**
 * Workspace license verification CLI (`pnpm check:licenses`): reads every workspace package manifest under
 * `packages/<name>` and validates declared SPDX licenses against a permissive allowlist via `checkLicenses`.
 *
 *     workspace manifests ──> readWorkspaceLicenses ──> checkLicenses ──> Markdown | JSON report (exit 0 | 1)
 *
 * Key design decisions:
 *     - Reuses `checkLicenses` from `tooling/license-check.ts` so allowlist matching has one source of truth.
 *     - Exits with code `1` whenever any workspace package is missing a license or uses a disallowed identifier.
 *
 * Invariants, checked by `licenses.test.ts`:
 *     - Workspace packages with allowed SPDX licenses produce `ok: true` and an affirmative Markdown summary.
 *     - Non-allowlisted or missing licenses are formatted cleanly and set `ok: false`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { checkLicenses, type LicenseCheckReport, type PackageLicense } from './license-check.ts';

/** Default permissive SPDX license identifiers allowed for workspace packages. */
export const DEFAULT_ALLOWED_LICENSES: readonly string[] = Object.freeze([
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
]);

/** Reads package names and declared `license` strings from each package manifest under `<root>/packages`. */
export function readWorkspaceLicenses(root: string): readonly PackageLicense[] {
  const packagesDir = join(root, 'packages');
  const results: PackageLicense[] = [];

  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const manifestPath = join(packagesDir, entry.name, 'package.json');
    let parsed: unknown;

    try {
      parsed = JSON.parse(readFileSync(manifestPath, 'utf8'));
    } catch {
      continue;
    }

    if (typeof parsed !== 'object' || parsed === null) continue;

    const name: unknown = Reflect.get(parsed, 'name');
    const license: unknown = Reflect.get(parsed, 'license');

    if (typeof name !== 'string') continue;

    results.push({
      name,
      license: typeof license === 'string' ? license : undefined,
    });
  }

  return results;
}

/** Formats a `LicenseCheckReport` as concise Markdown. */
export function formatLicenseReportMarkdown(report: LicenseCheckReport): string {
  const lines: string[] = ['# Workspace license check', ''];

  if (report.ok) {
    lines.push('All workspace packages declare an allowed SPDX license.', '');

    return lines.join('\n');
  }

  if (report.missing.length > 0) {
    lines.push('## Missing licenses', '', ...report.missing.map((name) => `- ${name}`), '');
  }

  if (report.disallowed.length > 0) {
    lines.push('## Disallowed licenses', '', ...report.disallowed.map((item) => `- ${item.name}: ${item.license}`), '');
  }

  return lines.join('\n');
}

function main(): void {
  const { values } = parseArgs({
    options: {
      format: { type: 'string', default: 'markdown' },
    },
  });

  const root = join(import.meta.dirname, '..');
  const report = checkLicenses(readWorkspaceLicenses(root), DEFAULT_ALLOWED_LICENSES);

  const rendered =
    values.format === 'json' ? `${JSON.stringify(report, null, 2)}\n` : formatLicenseReportMarkdown(report);

  process.stdout.write(rendered);

  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
