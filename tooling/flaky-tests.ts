/**
 * Detects flaky tests across Allure result directories (`pnpm flaky:tests`): compares outcomes on the same revision
 * and separates flaky tests (both pass and fail on the same revision) from consistently failing ones.
 *
 * Key design decisions:
 *     - Pure classification and formatting helpers (`classifyTests`, `formatFlakyReport`) take normalized outcomes so
 *       unit tests verify every case without relying on CI artifacts or network calls.
 *     - Reads standard Allure `*-result.json` files using only Node built-ins; writes Markdown suitable for
 *       `$GITHUB_STEP_SUMMARY` or PR comments.
 *
 *     - One revision on one platform (the `os` and `node` labels of `tooling/allure.ts`): a test that fails on Windows
 *       alone is broken there, not flaky.
 *     - A result whose revision is not known is left out and counted. The results kept on a machine come from every
 *       state of the code, a fault put there on purpose included: read together, each fixed test looked flaky.
 *
 * Invariants, checked by `__tests__/flaky-tests.test.ts`:
 *     - A test that both passed and failed/broke on the same revision is classified as flaky with its failure rate.
 *     - Nothing to compare is an error, never "no flaky tests".
 *     - A test that only failed/broke on a revision is classified as consistently failing, never flaky.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Normalized outcome of one test execution. */
export interface TestOutcome {
  readonly name: string;
  /** The commit it ran on; absent when neither its labels nor the caller say it. */
  readonly revision?: string | undefined;
  /** Where it ran, `win32, Node 24`; empty when its labels do not say. */
  readonly platform: string;
  readonly status: 'passed' | 'failed' | 'broken' | 'skipped' | 'unknown';
}

/** Aggregated stats for one test, on one revision and one platform. */
export interface ClassifiedTest {
  readonly name: string;
  readonly revision: string;
  readonly platform: string;
  readonly passes: number;
  readonly failures: number;
  readonly total: number;
  readonly failureRate: number;
}

/** Output of `classifyTests`. */
export interface FlakyReport {
  readonly flaky: readonly ClassifiedTest[];
  readonly consistentFailures: readonly ClassifiedTest[];
  readonly totalTests: number;
  /** Results left out, their revision not known. */
  readonly undated: number;
}

function isFailure(status: TestOutcome['status']): boolean {
  return status === 'failed' || status === 'broken';
}

function normalizeStatus(raw: unknown): TestOutcome['status'] {
  if (raw === 'passed' || raw === 'failed' || raw === 'broken' || raw === 'skipped') return raw;

  return 'unknown';
}

/** Groups outcomes by name, revision and platform, and separates flaky tests from consistent failures. */
export function classifyTests(outcomes: readonly TestOutcome[]): FlakyReport {
  const buckets = new Map<
    string,
    { name: string; revision: string; platform: string; passes: number; failures: number }
  >();

  let undated = 0;

  for (const outcome of outcomes) {
    if (outcome.status === 'skipped' || outcome.status === 'unknown') continue;

    const { name, revision, platform } = outcome;

    if (revision === undefined) {
      undated += 1;
      continue;
    }

    const key = `${revision}\0${platform}\0${name}`;
    const current = buckets.get(key) ?? { name, revision, platform, passes: 0, failures: 0 };

    if (outcome.status === 'passed') current.passes += 1;
    else if (isFailure(outcome.status)) current.failures += 1;

    buckets.set(key, current);
  }

  const flaky: ClassifiedTest[] = [];
  const consistentFailures: ClassifiedTest[] = [];

  for (const bucket of buckets.values()) {
    const total = bucket.passes + bucket.failures;
    const entry: ClassifiedTest = { ...bucket, total, failureRate: bucket.failures / total };

    if (bucket.passes > 0 && bucket.failures > 0) flaky.push(entry);
    else if (bucket.failures > 0) consistentFailures.push(entry);
  }

  flaky.sort((a, b) => b.failureRate - a.failureRate || a.name.localeCompare(b.name));
  consistentFailures.sort((a, b) => b.failures - a.failures || a.name.localeCompare(b.name));

  return { flaky, consistentFailures, totalTests: buckets.size, undated };
}

/** A table's cell: a test's title may hold a `|`, which would end it. */
const cell = (text: string): string => text.replaceAll('|', String.raw`\|`);

/** Formats a `FlakyReport` as a concise Markdown summary. */
export function formatFlakyReport(report: FlakyReport): string {
  const lines = [`## Flaky test report (${String(report.totalTests)} tests compared)`];

  if (report.undated > 0)
    lines.push(
      '',
      `${String(report.undated)} results left out: their commit is not known. If they all ran on one, name it with \`--revision <sha>\`.`,
    );

  if (report.totalTests === 0) {
    lines.push('', 'Nothing to compare.');
  } else if (report.flaky.length === 0) {
    lines.push('', 'No flaky tests detected.');
  } else {
    lines.push(
      '',
      '### Flaky tests',
      '',
      '| Test | Revision | Platform | Failures | Total | Failure rate |',
      '| --- | --- | --- | ---: | ---: | ---: |',
    );

    for (const item of report.flaky) {
      lines.push(
        `| ${cell(item.name)} | \`${item.revision}\` | ${item.platform} | ${String(item.failures)} | ${String(item.total)} | ${(item.failureRate * 100).toFixed(1)}% |`,
      );
    }
  }

  if (report.consistentFailures.length > 0) {
    lines.push(
      '',
      '### Consistently failing tests',
      '',
      '| Test | Revision | Platform | Failures | Total |',
      '| --- | --- | --- | ---: | ---: |',
    );

    for (const item of report.consistentFailures) {
      lines.push(
        `| ${cell(item.name)} | \`${item.revision}\` | ${item.platform} | ${String(item.failures)} | ${String(item.total)} |`,
      );
    }
  }

  return lines.join('\n');
}

function readLabel(parsed: object, labelName: string): string | undefined {
  const labels: unknown = Reflect.get(parsed, 'labels');

  if (!Array.isArray(labels)) return undefined;

  for (const item of labels) {
    if (typeof item !== 'object' || item === null) continue;

    const name: unknown = Reflect.get(item, 'name');
    const value: unknown = Reflect.get(item, 'value');

    if (name === labelName && typeof value === 'string') return value;
  }

  return undefined;
}

/**
 * Reads Allure `*-result.json` files from one or more directories.
 *
 * @param dirs - The directories; one that does not exist holds nothing.
 * @param fallbackRevision - The commit of the results that name none, when the caller knows it.
 * @returns One outcome per file.
 */
export function readAllureResults(dirs: readonly string[], fallbackRevision?: string): readonly TestOutcome[] {
  const outcomes: TestOutcome[] = [];

  for (const dir of dirs) {
    if (!existsSync(dir)) continue;

    for (const file of readdirSync(dir)) {
      if (!file.endsWith('-result.json')) continue;

      const parsed: unknown = JSON.parse(readFileSync(join(dir, file), 'utf8'));

      if (typeof parsed !== 'object' || parsed === null) continue;

      const fullName: unknown = Reflect.get(parsed, 'fullName');
      const name: unknown = Reflect.get(parsed, 'name');
      const status: unknown = Reflect.get(parsed, 'status');
      const revision = readLabel(parsed, 'revision') ?? readLabel(parsed, 'commit') ?? fallbackRevision;

      const resolvedName =
        typeof fullName === 'string' && fullName.length > 0
          ? fullName
          : typeof name === 'string' && name.length > 0
            ? name
            : file;

      const node = readLabel(parsed, 'node');
      const platform = [readLabel(parsed, 'os'), node === undefined ? undefined : `Node ${node}`];

      outcomes.push({
        name: resolvedName,
        revision,
        platform: platform.filter((part) => part !== undefined).join(', '),
        status: normalizeStatus(status),
      });
    }
  }

  return outcomes;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const dirs: string[] = [];
  let revision = process.env['GITHUB_SHA'];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (arg === '--revision' && args[i + 1] !== undefined) {
      revision = args[i + 1] ?? revision;
      i += 1;
    } else if (arg !== undefined) {
      dirs.push(arg);
    }
  }

  const targetDirs = dirs.length > 0 ? dirs : ['allure-results'];
  const report = classifyTests(readAllureResults(targetDirs, revision));

  process.stdout.write(`${formatFlakyReport(report)}\n`);

  if (report.totalTests === 0) process.exitCode = 1;
}
