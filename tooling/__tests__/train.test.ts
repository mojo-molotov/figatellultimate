/** What a train takes and refuses (`../train.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { boardingProblems, MAX_FILES, MAX_PASSENGERS, REQUIRED_CHECKS, type Boarding, type Check } from '../train.ts';

const some = (count: number, prefix: string): string[] =>
  Array.from({ length: count }, (_, index) => `${prefix}${String(index)}`);

const green: readonly Check[] = [
  ...REQUIRED_CHECKS.map((job) => ({ name: `${job}any)`, bucket: 'pass' })),
  { name: 'Publish the report', bucket: 'skipping' },
];

const ready: Boarding = {
  head: 'fix/feed',
  train: 'train/2026-12-22',
  checks: green,
  read: true,
  files: ['a.ts'],
  passengers: ['feature/series'],
  trainFiles: ['b.ts'],
};

describe('boardingProblems', () => {
  it.each<[string, Partial<Boarding>]>([
    ['a green pull request on a train with room', {}],
    ['the last one that fits', { passengers: some(MAX_PASSENGERS - 1, 'fix/f') }],
    ['one of any size on an empty train', { passengers: [], trainFiles: [], files: some(MAX_FILES * 3, 'a') }],
    [
      'one more update of a long week',
      {
        head: 'dependabot/npm_and_yarn/knip-6.56.0',
        train: 'train/dependabot-2026-12-22',
        passengers: some(MAX_PASSENGERS, 'dependabot/docker/d'),
      },
    ],
    ['a wagon on a full train', { head: 'wagon/review', passengers: some(MAX_PASSENGERS, 'fix/f') }],
    ['one more when wagons fill the list', { passengers: ['fix/one', ...some(MAX_PASSENGERS, 'wagon/w')] }],
    ['files that both change, counted once', { files: some(MAX_FILES, 'a'), trainFiles: some(MAX_FILES, 'a') }],
    ['files nobody reads', { files: ['pnpm-lock.yaml', ...some(MAX_FILES, '.changeset/c')] }],
  ])('lets %s board', (_, change) => {
    expect(boardingProblems({ ...ready, ...change })).toEqual([]);
  });

  it.each<[string, Partial<Boarding>, string]>([
    ['a branch gitflow refuses', { head: 'series' }, 'a train takes feature/<name>'],
    ['an update on an ordinary train', { head: 'dependabot/npm_and_yarn/knip-6.56.0' }, 'their own trains'],
    ['a check still running', { checks: [...green, { name: 'Example', bucket: 'pending' }] }, 'Example: pending'],
    ['a failed check', { checks: [...green, { name: 'Example', bucket: 'fail' }] }, 'Example: fail'],
    ['a pull request without any check', { checks: [] }, 'Gitflow, Checks, Security scan, Test.'],
    [
      'one whose CI never ran, though another check is green',
      { checks: [{ name: 'Vercel', bucket: 'pass' }] },
      'Gitflow',
    ],
    [
      'one whose tests alone did not run',
      { checks: green.filter(({ name }) => !name.startsWith('Test')) },
      'head: Test.',
    ],
    [
      'an update whose head nobody says to have read',
      { head: 'dependabot/docker/qlty', train: 'train/dependabot-2026-12-22', read: false },
      'give its SHA',
    ],
    [
      'a wagon whose checks are red',
      { head: 'wagon/review', checks: [...green, { name: 'Example', bucket: 'fail' }] },
      'fail',
    ],
    ['one more than a train carries', { passengers: some(MAX_PASSENGERS, 'fix/f') }, 'the next train'],
    ['more files than a review reads well', { trainFiles: some(MAX_FILES, 'a') }, 'the next train'],
  ])('refuses %s, saying what to do', (_, change, advice) => {
    const problems = boardingProblems({ ...ready, ...change });

    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(advice);
  });

  it('requires jobs that the CI of a pull request has', () => {
    const ci = readFileSync(join(import.meta.dirname, '..', '..', '.github', 'workflows', 'ci.yml'), 'utf8');

    for (const job of REQUIRED_CHECKS) expect(ci).toContain(`\n    name: ${job}`);
  });
});
