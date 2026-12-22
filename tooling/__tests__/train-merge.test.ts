/** What a train needs to join `dev`, and what the command does with GitHub's answers (`../train-merge.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { COLUMNS, mergeTrain, REVIEWED, reviewProblems } from '../train-merge.ts';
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
/** What boarded since `OLDER`: the fix that `found` names. */
const since = (): readonly string[] => ['fix: one thing (#4)'];
const clean = ['2', `\`${HEAD.slice(0, 12)}\``, '0', '', '', ''];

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
    ['a fix of prose proved by a command', [found, ['proof', `\`${HEAD}\``, '0', '`git grep -n old`', '', '']]],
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
    ['no lesson', body([...found.slice(0, 5), ''], clean), 'names no skill'],
    ['a lesson in no skill of ours', body([...found.slice(0, 5), 'be careful'], clean), 'names no skill'],
    [
      'a lesson that only holds the name of a skill',
      body([...found.slice(0, 5), 'care with commits'], clean),
      'no skill',
    ],
    ['a one-off without its reason', body([...found.slice(0, 5), 'none'], clean), 'names no skill'],
    ['a fix that is not aboard', body(['1', `\`${HEAD}\``, '1', '#1', '#4', 'none: a slip']), 'is not aboard'],
    ['a proof without its command', body(found, ['proof', `\`${HEAD}\``, '0', 'looked', '', '']), 'no command'],
    ['a proof without any review', body(['proof', `\`${HEAD}\``, '0', '`git grep old`', '', '']), 'no pass'],
  ])('refuses %s', (_, text, reason) => {
    expect(reviewProblems(text, HEAD, SKILLS, since).join('\n')).toContain(reason);
  });
});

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
        return ok(JSON.stringify({ status: compared, total: since().length, subjects: since() }));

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
