/** What a train needs to join `dev`, and what the command does with GitHub's answers (`../train-merge.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { COLUMNS, mergeTrain, REVIEWED, reviewProblems, startReport, type Commit } from '../train-merge.ts';
import { ARRIVAL } from '../train-notice.ts';
import { REQUIRED_CHECKS } from '../train.ts';

const HEAD = 'b'.repeat(40);
const OLDER = 'a'.repeat(12);
const SKILLS = ['commits', 'honest-errors', 'test-integrity'];

const line = (cells: readonly string[]): string => `| ${cells.join(' | ')} |`;

/** A train's description whose review has these passes. */
const body = (...passes: readonly (readonly string[])[]): string =>
  ['What it carries.', '', '## Review', '', line(COLUMNS), line(COLUMNS.map(() => '---')), ...passes.map(line), '']
    .concat('- #1: one remark.', '')
    .join('\r\n');

const found = ['1', `\`${OLDER}\``, '3', '#1', '#4', 'honest-errors, test-integrity'];
const FIX: Commit = { sha: 'c'.repeat(40), subject: 'fix: one thing (#4)' };
const FEATURE: Commit = { sha: 'd'.repeat(40), subject: 'feat: another (#9)' };
const DEV: Commit = { sha: 'e'.repeat(40), subject: "Merge branch 'dev' into train/2026-12-22" };
/** What boarded since `OLDER`: the fix that `found` names. */
const since = (): readonly Commit[] => [FIX];
const clean = ['2', `\`${HEAD.slice(0, 12)}\``, '0', '', '', ''];
const nothing = ['1', `\`${OLDER}\``, '0', '', '', ''];

/** A line proving by a command the fixes it names, on the train as it stood at `read`. */
const proof = (fixes = '', read = HEAD): readonly string[] => [
  'proof',
  `\`${read}\``,
  '0',
  '`git grep old`',
  fixes,
  '',
];

describe('reviewProblems', () => {
  it.each<[string, readonly (readonly string[])[]]>([
    ['a pass that finds, one that confirms', [found, clean]],
    ['a single pass that finds nothing', [clean]],
    [
      'findings of the head itself, answered',
      [['1', `\`${HEAD}\``, '1', '#1', 'answered: a known limit', 'none: a slip']],
    ],
    [
      'a last pass whose fixes are aboard',
      [
        ['1', `\`${OLDER}\``, '0', '', '', ''],
        ['2', ...found.slice(1)],
      ],
    ],
    [
      'an answer that names another pull request',
      [['1', `\`${HEAD}\``, '1', '#1', 'answered: a limit #9 lifts', 'none: a slip']],
    ],
    ['a fix of prose proved by a command', [found, proof('#4')]],
    ['a lesson kept for a lot of reviews', [[...found.slice(0, 5), 'later: compare what is read back'], clean]],
    ['a fix given with the head of its wagon', [[...found.slice(0, 4), '#4 (38025c309535)', 'commits'], clean]],
  ])('accepts %s', (_, passes) => {
    expect(reviewProblems(body(...passes), HEAD, SKILLS, since)).toEqual([]);
  });

  it.each<[string, string, string]>([
    ['no section', 'What it carries.', 'no "## Review"'],
    ['a section without its table', '## Review\n\nUnder way.', 'no table'],
    ['a table under another heading', body(clean).replace('## Review', '## Reviewers'), 'no "## Review"'],
    ['a table without a pass', body(), 'no pass'],
    ['a review of an older head', body([...clean.slice(0, 1), `\`${OLDER}\``, ...clean.slice(2)]), 'Nobody read'],
    ['a head too short to be one', body(['1', '`bbbb`', '0', '', '', '']), 'Nobody read'],
    ['the fixes of a single pass', body(found), 'a second one'],
    ['a fix of the last pass left behind', body(clean, [...found.slice(0, 4), '#4, #5', 'none: a slip']), 'aboard: #5'],
    [
      'a fix of the first pass left behind',
      body([...found.slice(0, 4), '#4, #9', 'honest-errors'], clean),
      'aboard: #9',
    ],
    ['a commit the last pass did not ask for', body(clean, [...found.slice(0, 4), '#5', 'none: a slip']), '(#4)'],
    ['findings nobody counted', body(['1', `\`${HEAD}\``, 'some', '#1', '#4', 'none: a slip']), 'how many findings'],
    ['findings left open', body([...found.slice(0, 4), '', 'honest-errors'], clean), 'neither fixed nor answered'],
    ['findings said to be under way', body([...found.slice(0, 4), 'soon', 'honest-errors'], clean), 'neither fixed'],
    [
      'an answer without its reason',
      body([...found.slice(0, 4), 'answered:', 'honest-errors'], clean),
      'neither fixed',
    ],
    [
      'a lesson kept without being said, after a one-off',
      body([...found.slice(0, 5), 'none: a slip; later:'], clean),
      'names no skill',
    ],
    ['a lesson kept without being said', body([...found.slice(0, 5), 'later:'], clean), 'names no skill'],
    ['no lesson', body([...found.slice(0, 5), ''], clean), 'names no skill'],
    ['a lesson in no skill of ours', body([...found.slice(0, 5), 'be careful'], clean), 'names no skill'],
    [
      'a lesson that only holds the name of a skill',
      body([...found.slice(0, 5), 'care with commits'], clean),
      'no skill',
    ],
    ['a one-off without its reason', body([...found.slice(0, 5), 'none'], clean), 'names no skill'],
    ['a fix that is not aboard', body(['1', `\`${HEAD}\``, '1', '#1', '#4', 'none: a slip']), 'is not aboard'],
    ['a proof without its command', body(found, ['proof', `\`${HEAD}\``, '0', 'looked', '#4', '']), 'no command'],
    ['a proof without any review', body(proof('#4')), 'no pass'],
    ['a first pass whose fixes no proof names', body(found, proof()), 'a second one'],
  ])('refuses %s', (_, text, reason) => {
    expect(reviewProblems(text, HEAD, SKILLS, since).join('\n')).toContain(reason);
  });

  it.each<[string, readonly Commit[], readonly (readonly string[])[], string | undefined]>([
    ['takes dev merged in, proved', [DEV], [nothing, proof()], undefined],
    ['refuses dev merged in, unproved', [DEV], [nothing], "Merge branch 'dev'"],
    ['refuses dev merged in after the proof', [FIX, DEV], [found, proof('#4', FIX.sha)], "Merge branch 'dev'"],
    ['refuses what boarded before a proof that does not name it', [FEATURE, DEV], [nothing, proof()], '(#9)'],
    ['refuses it after a fix that is proved', [FIX, FEATURE], [found, proof('#4')], '(#9)'],
  ])('%s', (_, commits, passes, reason) => {
    const after = (read: string) => commits.slice(commits.findIndex(({ sha }) => sha === read) + 1);
    const problems = reviewProblems(body(...passes), HEAD, SKILLS, after);

    if (reason === undefined) expect(problems).toEqual([]);
    else expect(problems.join('\n')).toContain(reason);
  });
});

/** A commit of `dev`, that its merge brought aboard: read on the train that took it there. */
const OTHER: Commit = { sha: 'f'.repeat(40), subject: 'feat: from another train (#3)' };

/** GitHub with one pull request; `after` is what it says once the merge was asked. */
function github(
  change: {
    head?: string;
    base?: string;
    body?: string;
    bucket?: string;
    arrival?: string;
    compared?: string;
    merge?: number;
    after?: string;
  } = {},
) {
  const { head = 'train/2026-12-22', base = 'dev', bucket = 'pass', arrival = ARRIVAL } = change;
  const { compared = 'ahead', merge = 0, after = 'MERGED' } = change;
  const writes: string[] = [];

  return {
    writes,
    gh: (args: readonly string[]) => {
      const ok = (stdout: string) => ({ status: 0, stdout, stderr: '' });
      const call = args.join(' ');

      if (call.startsWith('pr checks'))
        return ok(
          JSON.stringify([...REQUIRED_CHECKS.map((job) => `${job}any)`), arrival].map((name) => ({ name, bucket }))),
        );

      if (call.includes(`/compare/${OLDER}...${HEAD}`))
        return ok(JSON.stringify({ status: compared, total: 2, commits: [OTHER, FIX] }));

      if (call.includes(`/compare/dev...${HEAD}`))
        return ok(JSON.stringify({ status: 'diverged', total: 1, commits: [FIX] }));

      if (call.startsWith('pr view'))
        return ok(
          JSON.stringify({
            state: writes.some((write) => write.startsWith('pr merge')) ? after : 'OPEN',
            baseRefName: base,
            headRefName: head,
            headRefOid: HEAD,
            isCrossRepository: false,
            body: change.body ?? body(found, clean),
          }),
        );

      writes.push(call);

      return call.startsWith('pr merge') ? { status: merge, stdout: '', stderr: 'not mergeable' } : ok('');
    },
  };
}

describe('mergeTrain', () => {
  it('marks the head as reviewed, then merges that head and no other', () => {
    const { gh, writes } = github();

    expect(mergeTrain('7', SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
    expect(writes[0]).toContain(`statuses/${HEAD}`);
    expect(writes[0]).toContain(`context=${REVIEWED}`);
    expect(writes[1]).toBe(`pr merge 7 --merge --match-head-commit ${HEAD}`);
  });

  it('merges the fixes of the last pass without another one', () => {
    const twice = body(['1', `\`${OLDER}\``, '0', '', '', ''], ['2', ...found.slice(1)]);
    const { gh, writes } = github({ body: twice });

    expect(mergeTrain('7', SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
    expect(() => mergeTrain('7', SKILLS, github({ body: twice, compared: 'diverged' }).gh)).toThrow('does not hold');
  });

  it('asks no review section of main, which brings commits already reviewed', () => {
    const { gh, writes } = github({ head: 'main', body: '' });

    expect(mergeTrain('7', SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
  });

  it.each<[string, Parameters<typeof github>[0], string]>([
    ['an unanswered review', { body: 'Under way.' }, '## Review'],
    ['a check still running', { bucket: 'pending' }, 'pending'],
    ['a train GitHub has not marked yet', { arrival: 'Vercel' }, ARRIVAL],
    ['a pull request that takes no train', { head: 'feature/series' }, 'boards a train'],
    ['a train to another branch', { base: 'main' }, 'targets main'],
  ])('changes nothing for %s', (_, change, reason) => {
    const { gh, writes } = github(change);

    expect(mergeTrain('7', SKILLS, gh).join('\n')).toContain(reason);
    expect(writes).toEqual([]);
  });

  it('starts the report a merge made out of date, and only notes that it did not', () => {
    const calls: string[] = [];

    const answer = (status: number) => (args: readonly string[]) => {
      calls.push(args.join(' '));

      return { status, stdout: '', stderr: 'no such workflow\n' };
    };

    expect(startReport(answer(0))).toBe('');
    expect(startReport(answer(1))).toMatch(/not started.*no such workflow$/);
    expect(new Set(calls)).toEqual(new Set(['workflow run gitflow.yml --ref dev']));
  });

  it('takes neither a refusal nor a success at its word', () => {
    expect(mergeTrain('7', SKILLS, github({ merge: 1 }).gh)).toEqual([]);
    expect(mergeTrain('7', SKILLS, github({ merge: 0, after: 'OPEN' }).gh).join('\n')).toContain('still open');
    expect(mergeTrain('7', SKILLS, github({ merge: 1, after: 'OPEN' }).gh).join('\n')).toContain('not mergeable');
  });
});

it('the gitflow skill shows the table the command reads', () => {
  const skill = readFileSync(join(import.meta.dirname, '../../.claude/skills/gitflow/SKILL.md'), 'utf8');

  expect(skill).toContain(line(COLUMNS));
});
