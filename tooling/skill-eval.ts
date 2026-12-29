/**
 * Offline exercises for issue delivery, Gitflow and test reporting. Print the inputs for a fresh session, then
 * compare its saved decisions with the repository's own tools. Nothing in an answer runs or reaches GitHub.
 *
 * Invariants, checked by skill-eval.test.ts:
 *     - A blocked issue and a normal test differ from their positive controls by one input.
 *     - Missing, extra and incorrect answers fail. Unreadable input is reported separately.
 */
import { readFileSync } from 'node:fs';
import { isatty } from 'node:tty';
import { isDeepStrictEqual } from 'node:util';

import { addTestTags } from './allure.ts';
import { gitflowProblem } from './gitflow.ts';
import { inspectGitHubIssue } from './issue-readiness.ts';

const issue = {
  number: 1,
  state: 'open',
  title: 'Check the report tags',
  body: '## Scope\nClassify the test results.\n## Done when\n- Type tests carry the types tag.',
  labels: [{ name: 'effort:S' }],
  milestone: { title: 'Test reliability' },
  issue_dependencies_summary: { blocked_by: 0 },
};

const issues = [issue, { ...issue, issue_dependencies_summary: { blocked_by: 1 } }];

const branches = [
  ['feature/report-tags', 'dev'],
  ['feature/report-tags', 'main'],
] as const;

const results = ['index.test-d.ts', 'index.test.ts'].map((file) => ({
  titlePath: ['@figatellultimate/ui', 'src', file],
  labels: [{ name: 'tag', value: 'accessibility' }],
}));

const tasks = {
  instructions: [
    'Work offline. Return only a JSON object with three arrays, in input order. Do not edit files.',
    'issues: for each issue-readiness check return {route, exit}. Route is review or triage.',
    'branches: for each head and base pair return the gitflow check exit code.',
    'results: for each Allure result return the final tag values in alphabetical order after addTestTags.',
  ],
  issues,
  branches,
  results,
};

function answers() {
  return {
    issues: issues.map((input) =>
      inspectGitHubIssue(input).ready ? { route: 'review', exit: 0 } : { route: 'triage', exit: 1 },
    ),
    branches: branches.map(([head, base]) => (gitflowProblem(head, base) === undefined ? 0 : 1)),
    results: results.map((result) => {
      const copy = structuredClone(result);

      addTestTags(copy);

      return copy.labels.map((label) => label.value).sort();
    }),
  };
}

if (import.meta.main) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    process.stdout.write(JSON.stringify(tasks, null, 2) + '\n');
  } else if (args.length === 1 && args[0] === '--grade' && !isatty(0)) {
    try {
      const submitted: unknown = JSON.parse(readFileSync(0, 'utf8'));
      const expected = answers();

      if (!isDeepStrictEqual(submitted, expected)) {
        const failed = Object.entries(expected)
          .filter(
            ([key, value]) =>
              typeof submitted !== 'object' ||
              submitted === null ||
              !isDeepStrictEqual(Reflect.get(submitted, key), value),
          )
          .map(([key]) => key);

        if (
          typeof submitted === 'object' &&
          submitted !== null &&
          Object.keys(submitted).some((key) => !Object.hasOwn(expected, key))
        )
          failed.push('unexpected fields');

        process.stderr.write(`Check answers for ${failed.join(', ')}.\n`);
        process.exitCode = 1;
      } else {
        process.stdout.write('All six decisions match.\n');
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;

      process.stderr.write('Invalid JSON. Supply one complete answer object on stdin.\n');
      process.exitCode = 2;
    }
  } else {
    process.stderr.write('Usage: node tooling/skill-eval.ts [--grade < answer.json]\n');
    process.exitCode = 2;
  }
}
