/**
 * Post-release npm registry verification script: checks that every public workspace package resolves at its expected
 * version and requested dist-tag (default `latest`) without reading local workspace sources.
 *
 *     packages/<name>/package.json ──> verifyPublishedPackages ──> ok | mismatch findings
 *
 * Invariants, checked by `tooling/release/__tests__/verify-published.test.ts`:
 *     - Every mismatch, missing package, or query error produces a structured finding without throwing.
 *     - Private packages are skipped unless explicitly included in the expected list.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** One public package and its expected published version. */
export interface ExpectedPackage {
  readonly name: string;
  readonly version: string;
}

/** Result of querying a single package on the configured npm registry. */
export interface PackageVerificationResult {
  readonly name: string;
  readonly expected: string;
  readonly actual: string | undefined;
  readonly ok: boolean;
  readonly error?: string;
}

/** Summary report returned by `verifyPublishedPackages`. */
export interface PublishedVerificationReport {
  readonly tag: string;
  readonly results: readonly PackageVerificationResult[];
  readonly ok: boolean;
}

/** Injectable dist-tag lookup returning the published version string (or throwing on network/404 failure). */
export type DistTagLookup = (name: string, tag: string) => string | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Reads every non-private package manifest under `packagesDir` sorted by package name. */
export function readPublicWorkspacePackages(packagesDir = 'packages'): readonly ExpectedPackage[] {
  const root = resolve(packagesDir);
  const dirs = readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  const out: ExpectedPackage[] = [];

  for (const dir of dirs) {
    let parsed: unknown;

    try {
      parsed = JSON.parse(readFileSync(join(root, dir.name, 'package.json'), 'utf8'));
    } catch {
      continue;
    }

    if (!isRecord(parsed) || parsed['private'] === true) continue;

    const name = parsed['name'];
    const version = parsed['version'];

    if (typeof name === 'string' && typeof version === 'string') {
      out.push(Object.freeze({ name, version }));
    }
  }

  out.sort((a, b) => a.name.localeCompare(b.name));

  return Object.freeze(out);
}

/** Verifies every expected package version against `tag` using the provided `lookup` function. */
export function verifyPublishedPackages(
  expected: readonly ExpectedPackage[],
  tag = 'latest',
  lookup: DistTagLookup = defaultLookup,
): PublishedVerificationReport {
  const results: PackageVerificationResult[] = [];

  for (const pkg of expected) {
    try {
      const actual = lookup(pkg.name, tag);

      results.push(
        Object.freeze({
          name: pkg.name,
          expected: pkg.version,
          actual,
          ok: actual === pkg.version,
          ...(actual === undefined ? { error: `dist-tag "${tag}" not found` } : {}),
        }),
      );
    } catch (error) {
      results.push(
        Object.freeze({
          name: pkg.name,
          expected: pkg.version,
          actual: undefined,
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }

  return Object.freeze({
    tag,
    results: Object.freeze(results),
    ok: results.every((entry) => entry.ok),
  });
}

function defaultLookup(name: string, tag: string): string | undefined {
  const output = execFileSync('npm', ['view', name, `dist-tags.${tag}`, '--json'], { encoding: 'utf8' }).trim();

  if (output === '') return undefined;

  const parsed: unknown = JSON.parse(output);

  return typeof parsed === 'string' ? parsed : undefined;
}

/** Formats a verification report as concise Markdown lines. */
export function formatPublishedReport(report: PublishedVerificationReport): string {
  const lines: string[] = [`# Published package check (dist-tag: \`${report.tag}\`)`, ''];

  for (const entry of report.results) {
    if (entry.ok) {
      lines.push(`- OK ${entry.name}@${entry.expected}`);
    } else if (entry.error !== undefined) {
      lines.push(`- FAIL ${entry.name}: expected ${entry.expected}, error: ${entry.error}`);
    } else {
      lines.push(`- FAIL ${entry.name}: expected ${entry.expected}, found ${entry.actual ?? 'missing'}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

function main(): void {
  const { values } = parseArgs({
    options: {
      tag: { type: 'string', default: 'latest' },
      'packages-dir': { type: 'string', default: 'packages' },
    },
  });

  const expected = readPublicWorkspacePackages(values['packages-dir']);
  const report = verifyPublishedPackages(expected, values.tag);

  process.stdout.write(formatPublishedReport(report));

  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
