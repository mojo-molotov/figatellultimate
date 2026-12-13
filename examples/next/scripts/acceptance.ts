/** Records executed acceptance criteria and presents the same results to the terminal and the Example app report. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/** Repeated assertions of one criterion, with failures carrying their original context. */
export interface AcceptanceCriterion {
  readonly area: string;
  readonly criterion: string;
  readonly checks: number;
  readonly problems: readonly string[];
  readonly skipped?: string | undefined;
  readonly blocked?: string | undefined;
}

/** One acceptance script's results, including the criteria reached before an interruption. */
export interface AcceptanceResults {
  readonly criteria: readonly AcceptanceCriterion[];
}

type Criterion = Omit<AcceptanceCriterion, 'checks' | 'problems' | 'skipped' | 'blocked'> & {
  checks: number;
  problems: string[];
  skipped?: string | undefined;
  blocked?: string | undefined;
};

/** The same status labels used by the terminal and the published report. */
export const acceptanceStatus = (criterion: AcceptanceCriterion): string =>
  criterion.blocked !== undefined
    ? 'Blocked'
    : criterion.skipped !== undefined
      ? 'Skipped'
      : criterion.problems.length > 0
        ? 'Failed'
        : 'Passed';

/** The recorder and output used by an acceptance suite. */
export interface AcceptanceSuite {
  readonly group: (area: string, criterion: string) => void;
  readonly check: (condition: boolean, problem: string) => void;
  readonly skip: (area: string, criterion: string, reason: string) => void;
  readonly block: (area: string, criterion: string, reason: string) => void;
  readonly results: () => AcceptanceResults;
  readonly finish: (report: string | undefined) => void;
}

/**
 * Collects a criterion only when an assertion executes or the script explicitly skips it.
 *
 * @returns The suite's recorder and console/JSON output.
 * @example
 * const suite = createAcceptanceSuite();
 * suite.group('Metadata', 'Canonical URL');
 * suite.check(href === expected, 'The canonical URL is wrong');
 * suite.finish(process.env.EXAMPLE_VERIFY_REPORT);
 */
export function createAcceptanceSuite(): AcceptanceSuite {
  const groups = new Map<string, Criterion>();

  const select = (area: string, criterion: string): Criterion => {
    const key = JSON.stringify([area, criterion]);
    const existing = groups.get(key);

    if (existing !== undefined) return existing;

    const group: Criterion = { area, criterion, checks: 0, problems: [] };

    groups.set(key, group);

    return group;
  };

  let current = select('Setup', 'Suite prerequisites');

  const results = (): AcceptanceResults => ({
    criteria: [...groups.values()].filter(
      ({ checks, skipped, blocked }) => checks > 0 || skipped !== undefined || blocked !== undefined,
    ),
  });

  return {
    group(area, criterion) {
      current = select(area, criterion);
    },
    check(condition, problem) {
      current.checks += 1;

      if (!condition) current.problems.push(problem);
    },
    skip(area, criterion, reason) {
      select(area, criterion).skipped = reason;
    },
    block(area, criterion, reason) {
      select(area, criterion).blocked = reason;
    },
    results,
    finish(report) {
      const { criteria } = results();

      if (report) {
        mkdirSync(dirname(report), { recursive: true });
        writeFileSync(report, `${JSON.stringify({ criteria } satisfies AcceptanceResults, null, 2)}\n`);
      }

      console.table(
        criteria.map((criterion) => ({
          Area: criterion.area,
          Criterion: criterion.criterion,
          Checks: criterion.checks,
          Result: acceptanceStatus(criterion),
        })),
      );
      const checks = criteria.reduce((total, criterion) => total + criterion.checks, 0);

      console.log(`${String(checks)} assertions across ${String(criteria.length)} criteria.`);

      const failures = criteria.flatMap(({ criterion, problems }) =>
        problems.map((problem) => `  - ${criterion}: ${problem}`),
      );

      const blocked = criteria.filter((criterion) => criterion.blocked !== undefined);

      if (failures.length > 0) {
        console.error(`✖ ${String(failures.length)} problem(s):\n${failures.join('\n')}`);
        process.exitCode = 1;
      }

      if (blocked.length > 0) {
        console.error(`✖ ${String(blocked.length)} blocked criterion(s).`);
        process.exitCode = 1;
      }

      for (const { criterion, skipped, blocked } of criteria) {
        if (skipped !== undefined) console.log(`Skipped ${criterion}: ${skipped}`);

        if (blocked !== undefined) console.log(`Blocked ${criterion}: ${blocked}`);
      }
    },
  };
}
