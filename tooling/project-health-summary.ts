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
