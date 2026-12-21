/**
 * Pure health signal aggregator for GitHub Projects: combines CI, release and user-testing check signals into a
 * frozen summary status and Markdown snippet without mutating GitHub state.
 *
 *     HealthSignal[] ──> summarizeProjectSignals ──> frozen ProjectSignalSummary
 *                                                └─> formatProjectSignalsMarkdown
 *
 * Invariants, checked by `tooling/__tests__/project-health-summary.test.ts`:
 *     - Any `failing` signal makes overall status `failing`; otherwise any `pending` or `unknown` makes it `degraded`.
 *     - Returned summary and signals are frozen and inputs are never mutated.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** State of a single operational health signal. */
export type HealthSignalStatus = 'passing' | 'pending' | 'failing' | 'unknown';

/** One CI, release or user-testing health signal. */
export interface HealthSignal {
  readonly area: 'ci' | 'release' | 'user-testing';
  readonly name: string;
  readonly status: HealthSignalStatus;
  readonly url?: string | undefined;
}

/** Frozen overall summary returned by `summarizeProjectSignals`. */
export interface ProjectSignalSummary {
  readonly overall: 'healthy' | 'degraded' | 'failing';
  readonly signals: readonly HealthSignal[];
}

/** Aggregates individual health signals into an overall status without mutating inputs. */
export function summarizeProjectSignals(signals: readonly HealthSignal[]): ProjectSignalSummary {
  const frozen = signals.map((signal) => Object.freeze({ ...signal }));
  const hasFailing = frozen.some((signal) => signal.status === 'failing');
  const hasDegraded = frozen.some((signal) => signal.status === 'pending' || signal.status === 'unknown');
  const overall = hasFailing ? 'failing' : hasDegraded ? 'degraded' : 'healthy';

  return Object.freeze({
    overall,
    signals: Object.freeze(frozen),
  });
}

/** Formats a `ProjectSignalSummary` as concise Markdown suitable for a project status update. */
export function formatProjectSignalsMarkdown(summary: ProjectSignalSummary): string {
  const lines: string[] = [`# Operational health: \`${summary.overall}\``, ''];

  for (const signal of summary.signals) {
    const label = signal.url === undefined ? signal.name : `[${signal.name}](${signal.url})`;

    lines.push(`- **${signal.area}** / ${label}: \`${signal.status}\``);
  }

  lines.push('');

  return lines.join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON array of `HealthSignal` objects without type assertions. */
export function parseHealthSignals(raw: unknown): readonly HealthSignal[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Expected health signals to be a JSON array.');
  }

  const out: HealthSignal[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) {
      throw new TypeError(`Expected health signal at index ${String(index)} to be an object.`);
    }

    const area = item['area'];
    const name = item['name'];
    const status = item['status'];
    const url = item['url'];

    if (
      (area !== 'ci' && area !== 'release' && area !== 'user-testing') ||
      typeof name !== 'string' ||
      (status !== 'passing' && status !== 'pending' && status !== 'failing' && status !== 'unknown') ||
      (url !== undefined && typeof url !== 'string')
    ) {
      throw new TypeError(`Invalid health signal at index ${String(index)}.`);
    }

    out.push(Object.freeze({ area, name, status, ...(url === undefined ? {} : { url }) }));
  }

  return Object.freeze(out);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      input: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (values.input === undefined || values.input.trim() === '') {
    process.stderr.write(
      'Usage: node tooling/project-health-summary.ts --input <signals.json> [--format markdown|json]\n',
    );
    process.exitCode = 1;

    return;
  }

  const signals = parseHealthSignals(JSON.parse(readFileSync(values.input, 'utf8')));
  const summary = summarizeProjectSignals(signals);

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(summary, null, 2)}\n` : formatProjectSignalsMarkdown(summary),
  );

  if (summary.overall === 'failing') process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
