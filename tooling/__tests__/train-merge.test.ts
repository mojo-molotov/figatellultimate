/** What a train needs to join `dev`, and what the command does with GitHub's answers (`../train-merge.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  checkTrainReview,
  closingIssueProblems,
  COLUMNS,
  isLearned,
  LATER_DEBT_CAP,
  mergeTrain,
  REVIEWED,
  reviewProblems,
  reviewRecordsIn,
  startReport,
  type Commit,
} from '../train-merge.ts';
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

const recordComment = (
  pass: string,
  head: string,
  findings: number,
  verdict = findings === 0 ? 'pass' : 'needs-fixes',
): string =>
  `<!-- review-record/v1\npass: ${pass}\nhead: ${head}\nreviewer: antigravity\nfindings: ${String(findings)}\nverdict: ${verdict}\n-->\nPass ${pass} review.`;

/** GitHub with one pull request; `after` is what it says once the merge was asked. */
function github(
  change: {
    head?: string;
    base?: string;
    body?: string;
    comments?: readonly { readonly body: string; readonly at?: string; readonly ref?: string }[];
    reviews?: readonly { readonly body: string; readonly at?: string }[];
    bucket?: string;
    arrival?: string;
    compared?: string;
    merge?: number;
    after?: string;
    mergedTrains?: readonly (readonly [number: number, lesson: string])[];
    assignees?: readonly { readonly login: string }[];
    closingIssues?: readonly ({ readonly number: number; readonly body: string | null } | null)[];
    closingIssuesTotalCount?: number;
    closingIssuesHasNextPage?: boolean;
    closingIssuesError?: string;
    movedTargets?: Readonly<Record<number, 'issue' | 'pr' | 'error'>>;
  } = {},
) {
  const { head = 'train/2026-12-22', base = 'dev', bucket = 'pass', arrival = ARRIVAL } = change;
  const { compared = 'ahead', merge = 0, after = 'MERGED', mergedTrains = [], closingIssues = [] } = change;
  const writes: string[] = [];

  const defaultComments = [{ body: recordComment('1', OLDER, 3) }, { body: recordComment('2', HEAD.slice(0, 12), 0) }];

  return {
    writes,
    gh: (args: readonly string[]) => {
      const ok = (stdout: string) => ({ status: 0, stdout, stderr: '' });
      const call = args.join(' ');

      if (call.startsWith('api graphql')) {
        if (change.closingIssuesError !== undefined) {
          return { status: 1, stdout: '', stderr: change.closingIssuesError };
        }

        return ok(
          JSON.stringify({
            data: {
              repository: {
                pullRequest: {
                  closingIssuesReferences: {
                    pageInfo: { hasNextPage: change.closingIssuesHasNextPage ?? false },
                    totalCount: change.closingIssuesTotalCount ?? closingIssues.length,
                    nodes: closingIssues,
                  },
                },
              },
            },
          }),
        );
      }

      if (change.movedTargets !== undefined) {
        const targetMatch = /^api repos\/\{owner\}\/\{repo\}\/issues\/(\d+) --jq \.pull_request == null$/.exec(call);

        if (targetMatch?.[1] !== undefined) {
          const targetStatus = change.movedTargets[Number.parseInt(targetMatch[1], 10)];

          if (targetStatus === 'issue') return ok('true\n');

          if (targetStatus === 'pr') return ok('false\n');

          if (targetStatus === 'error') return { status: 1, stdout: '', stderr: 'HTTP 404' };
        }
      }

      if (call.startsWith('pr checks'))
        return ok(
          JSON.stringify([...REQUIRED_CHECKS.map((job) => `${job}any)`), arrival].map((name) => ({ name, bucket }))),
        );

      if (call.includes('/compare/main...dev'))
        return ok(
          JSON.stringify({
            status: 'ahead',
            total: mergedTrains.length,
            commits: mergedTrains.map(([num]) => ({
              sha: String(num).padStart(40, '0'),
              subject: `Merge pull request #${String(num)} from owner/train/2026-12-22-${String(num)}`,
            })),
          }),
        );

      if (call.includes(`/compare/${OLDER}...${HEAD}`))
        return ok(JSON.stringify({ status: compared, total: 2, commits: [OTHER, FIX] }));

      if (call.includes(`/compare/dev...${HEAD}`))
        return ok(
          JSON.stringify({ status: 'diverged', total: 1, commits: [{ ...FIX, committedAt: '2026-01-03T00:00:00Z' }] }),
        );

      const priorTrain = mergedTrains.find(([num]) => call.startsWith(`pr view ${String(num)} `));

      if (priorTrain !== undefined)
        return ok(
          JSON.stringify({
            state: 'MERGED',
            baseRefName: 'dev',
            headRefName: `train/2026-12-22-${String(priorTrain[0])}`,
            headRefOid: HEAD,
            isCrossRepository: false,
            body: body(['1', `\`${OLDER}\``, '1', '#1', '#4', priorTrain[1]]),
          }),
        );

      if (call.includes('/issues/88 ')) return ok('true');

      if (call.includes('/issues/89 ')) return ok('false');

      if (call.includes('/issues/7/comments'))
        return ok(
          (change.comments ?? defaultComments)
            .map((entry, index) =>
              JSON.stringify({
                id: index + 1,
                association: 'OWNER',
                ref: 'issuecomment-' + String(index + 1),
                at: '2026-01-01T00:00:00Z',
                ...entry,
              }),
            )
            .join('\n'),
        );

      if (call.includes('/pulls/7/reviews'))
        return ok(
          (change.reviews ?? [])
            .map((entry, index) =>
              JSON.stringify({ ref: 'pullrequestreview-' + String(index + 1), at: '2026-01-01T00:00:00Z', ...entry }),
            )
            .join('\n'),
        );

      if (call.startsWith('pr view'))
        return ok(
          JSON.stringify({
            state: writes.some((write) => write.startsWith('pr merge')) ? after : 'OPEN',
            baseRefName: base,
            headRefName: head,
            headRefOid: HEAD,
            isCrossRepository: false,
            body: change.body ?? body(found, clean),
            ...(change.assignees === undefined ? {} : { assignees: change.assignees }),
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

    const comments = [{ body: recordComment('1', OLDER, 0) }, { body: recordComment('2', OLDER, 3) }];

    const { gh, writes } = github({ body: twice, comments });

    expect(mergeTrain('7', SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
    expect(() => mergeTrain('7', SKILLS, github({ body: twice, comments, compared: 'diverged' }).gh)).toThrow(
      'does not hold',
    );
  });

  it('holds a reviewed train with a fix aboard until both later findings have destinations', () => {
    const twice = body(nothing, ['2', ...found.slice(1)]);

    const comments = [
      { body: recordComment('1', OLDER, 0) },
      { body: recordComment('2', OLDER, 3) },
      {
        ref: 'issuecomment-42',
        at: '2026-01-04T00:00:00Z',
        body: 'Checked the fix.\n**Two fixes left before the merge**\n\n1. Empty rectangle\n2. Placeholder ink',
      },
    ];

    const blocked = github({ body: twice, comments });

    expect(mergeTrain('7', SKILLS, blocked.gh).join(' ')).toContain('issuecomment-42');
    expect(blocked.writes).toEqual([]);

    const partial = twice + '\n- issuecomment-42/1: #88\n';
    const answered = partial + '- issuecomment-42/2: ' + FIX.sha;

    expect(checkTrainReview('7', SKILLS, github({ body: partial, comments }).gh).join(' ')).toContain(
      'issuecomment-42/2',
    );
    expect(checkTrainReview('7', SKILLS, github({ body: answered, comments }).gh).join(' ')).toContain(
      'issuecomment-42/2',
    );
    expect(
      checkTrainReview('7', SKILLS, github({ body: partial + '- issuecomment-42/2: #89', comments }).gh).join(' '),
    ).toContain('issuecomment-42/2');
    expect(mergeTrain('7', SKILLS, github({ body: partial + '- issuecomment-42/2: #88', comments }).gh)).toEqual([]);

    const earlier = comments.map((entry) => ({
      ...entry,
      at: entry.ref ? '2026-01-02T00:00:00Z' : '2026-01-01T00:00:00Z',
    }));

    expect(checkTrainReview('7', SKILLS, github({ body: answered, comments: earlier }).gh)).toEqual([]);
    expect(
      mergeTrain(
        '7',
        SKILLS,
        github({
          body: twice,
          comments: [...comments.slice(0, 2), { body: 'Checked. Nothing left.', at: '2026-01-04T00:00:00Z' }],
        }).gh,
      ),
    ).toEqual([]);
  });

  it('counts top-level findings under formatted review headings and ignores other sections', () => {
    const reviews = [
      {
        at: '2026-01-05T00:00:00Z',
        body: [
          '```example```',
          '### **Two fixes left before the merge**',
          '**Both apply to mobile.**',
          '1. First',
          '   - Example',
          '   **Why it matters**',
          '2. Second',
          '  ## Already verified',
          '- Clean',
          '~~~',
          '## To fix',
          '- Example',
          '~~~',
        ].join('\n'),
      },
    ];

    const description = body(found, clean);
    const problems = checkTrainReview('7', SKILLS, github({ body: description, reviews }).gh);

    expect(problems).toHaveLength(2);
    expect(problems[1]).toContain('pullrequestreview-1/2');

    for (const fence of ['~~~', '```']) {
      const example = [description, fence, '- pullrequestreview-1/1: #88', fence + fence].join('\n');

      expect(checkTrainReview('7', SKILLS, github({ body: example, reviews }).gh)).toEqual(problems);
    }

    expect(
      checkTrainReview(
        '7',
        SKILLS,
        github({
          reviews: [
            {
              at: '2026-01-05T00:00:00Z',
              body: 'No fixes left.\nTo fix this I changed the parser.\nChanges requested earlier are resolved.',
            },
          ],
        }).gh,
      ),
    ).toEqual([]);

    const followUps = checkTrainReview(
      '7',
      SKILLS,
      github({
        reviews: [
          {
            at: '2026-01-05T00:00:00Z',
            body: [
              '## Two fixes left before the merge',
              '1. First',
              '2. Second',
              '',
              '**Already verified:**',
              '- Clean',
              '- Tested locally',
              '',
              'To fix: handle escaped brackets.',
            ].join('\n'),
          },
        ],
      }).gh,
    ).join('\n');

    expect(followUps).toContain('pullrequestreview-1/3');
    expect(followUps).not.toContain('pullrequestreview-1/4');

    const cases: readonly (readonly [string, string, number])[] = [
      ['numbered list of three under To fix', '## To fix\n\n1. First\n2. Second\n3. Third', 3],
      [
        'numbered list interrupted by a paragraph and a code block',
        [
          '## To fix',
          '',
          '1. First',
          '',
          'Explanation between items.',
          '',
          '2. Second',
          '',
          '```ts',
          'fix();',
          '```',
          '',
          '3. Third',
        ].join('\n'),
        3,
      ],
      [
        'two subheadings under To fix',
        ['## To fix', '', '### First finding', '', '- Detail one', '', '### Second finding', '', 'More context.'].join(
          '\n',
        ),
        2,
      ],
      ['Remaining findings: none.', 'Remaining findings: none.', 0],
      ['Findings left: 0', 'Findings left: 0', 0],
      ['To fix: nothing.', 'To fix: nothing.', 0],
      ['To fix heading followed by None.', '## To fix\n\nNone.', 0],
      ['To fix heading followed by Nothing.', '## To fix\n\nNothing.', 0],
      ['To fix heading followed by 0', '## To fix\n\n0', 0],
      ['single-newline empty follow-up', 'To fix:\nNone.', 0],
      [
        'prose finding followed by later None. paragraph is not cancelled',
        '## To fix\n\nGuard empty frontmatter in load.ts.\n\nOther blockers:\n\nNone.',
        1,
      ],
      [
        'code-block finding followed by later None. paragraph is not cancelled',
        '## To fix\n\n```ts\nfix();\n```\n\nNone.',
        1,
      ],
      [
        'single-newline prose finding followed by None. is not cancelled',
        'To fix:\nGuard empty frontmatter.\n\nNone.',
        1,
      ],
      [
        'heading with inline colon text still counts following ordered list',
        '## To fix: two items\n\n1. First\n2. Second',
        2,
      ],
      [
        'paragraph with inline colon text still counts immediate bullet list',
        'Changes requested: please fix before merge\n\n- First\n- Second',
        2,
      ],
      ['heading with inline colon text still counts subheadings', '## To fix: two items\n\n### First\n\n### Second', 2],
      [
        'inline paragraph finding does not swallow a later unrelated section list',
        'To fix: handle escaped brackets.\n\n**Already verified:**\n- Clean\n- Tested locally',
        1,
      ],
      [
        'unrelated ordered list starting at 1. does not attach to a completed ordered list',
        '## Two fixes left before the merge\n1. First\n2. Second\n\n**Already verified:**\n1. Clean\n2. Tested locally',
        2,
      ],
      ['thematic break closes an open follow-up section', '## To fix\n\n1. First\n\n---\n\n2. Second', 1],
    ];

    for (const [label, commentBody, expectedCount] of cases) {
      const actual = checkTrainReview(
        '7',
        SKILLS,
        github({ reviews: [{ at: '2026-01-05T00:00:00Z', body: commentBody }] }).gh,
      );

      expect(actual, label).toHaveLength(expectedCount);
    }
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
    ['an unassigned train PR', { assignees: [] }, 'no assignee'],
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
  const skill = readFileSync(join(import.meta.dirname, '../../.claude/skills/gitflow/references/train.md'), 'utf8');

  expect(skill).toContain(line(COLUMNS));
});

describe('SHA-pinned review records, broadened isLearned, later-debt cap, and --check mode', () => {
  it.each(['changes-requested', 'fail', 'needs-fixes', 'clean', 'unexpected'])(
    'rejects a zero-finding verdict of %s',
    (verdict) => {
      const { gh, writes } = github({
        comments: [{ body: recordComment('1', OLDER, 3) }, { body: recordComment('2', HEAD, 0, verdict) }],
      });

      const problems = mergeTrain('7', SKILLS, gh).join('\n');

      expect(problems).toContain('Pass 2');
      expect(problems).toContain(verdict);
      expect(problems).toContain('issuecomment-2');
      expect(writes).toEqual([]);
    },
  );

  it.each(['needs-fixes', 'changes-requested', 'changes requested', 'fail', 'pass', 'Needs-Fixes', '`Pass`'])(
    'accepts %s on a pass with answered findings',
    (verdict) => {
      const { gh } = github({
        comments: [{ body: recordComment('1', OLDER, 3, verdict) }, { body: recordComment('2', HEAD, 0, '`PASS`') }],
      });

      expect(checkTrainReview('7', SKILLS, gh)).toEqual([]);
    },
  );

  it('rejects an unknown verdict on a pass with answered findings', () => {
    const { gh } = github({
      comments: [{ body: recordComment('1', OLDER, 3, 'unknown') }, { body: recordComment('2', HEAD, 0) }],
    });

    const problems = checkTrainReview('7', SKILLS, gh);

    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('Pass 1');
    expect(problems[0]).toContain('unknown');
    expect(problems[0]).toContain('issuecomment-1');
  });

  it('parses valid review-record/v1 blocks, ignores fenced examples, and refuses trains missing matching SHA-pinned PR comments', () => {
    const fencedExample = `\`\`\`yaml\n${recordComment('9', HEAD.slice(0, 12), 0)}\n\`\`\``;
    const parsed = reviewRecordsIn([recordComment('1', OLDER, 3), fencedExample, '<!-- review-record/v1\nbroken\n-->']);

    expect(parsed).toEqual([{ pass: '1', head: OLDER, reviewer: 'antigravity', findings: 3, verdict: 'needs-fixes' }]);

    const noComments = github({ comments: [] });

    expect(mergeTrain('7', SKILLS, noComments.gh).join('\n')).toContain('review-record/v1');
    expect(noComments.writes).toEqual([]);

    const wrongSha = github({
      comments: [{ body: recordComment('1', 'd'.repeat(12), 3) }, { body: recordComment('2', HEAD.slice(0, 12), 0) }],
    });

    expect(mergeTrain('7', SKILLS, wrongSha.gh).join('\n')).toContain('Pass 1 lacks a matching immutable SHA-pinned');
    expect(wrongSha.writes).toEqual([]);

    const comments = [{ body: recordComment('1', OLDER, 3) }, { body: recordComment('2', HEAD, 0) }];

    for (const extra of [recordComment('3', HEAD, 1), recordComment('1', OLDER, 2)]) {
      const unlisted = github({ comments: [...comments, { body: extra, ref: 'issuecomment-42' }] });

      expect(checkTrainReview('7', SKILLS, unlisted.gh).join('\n')).toContain('issuecomment-42');
      expect(mergeTrain('7', SKILLS, unlisted.gh).join('\n')).toContain('issuecomment-42');
      expect(unlisted.writes).toEqual([]);
    }

    const contradictory = github({
      body: body(found, nothing, clean),
      comments: [...comments, { body: recordComment('1', OLDER, 0) }],
    });

    expect(checkTrainReview('7', SKILLS, contradictory.gh).join('\n')).toContain('conflicting finding counts');

    const repeated = github({ body: body(found, clean, clean), comments });

    expect(checkTrainReview('7', SKILLS, repeated.gh).join('\n')).toContain('Pass 2 lacks a matching');

    const viaReviewBody = github({
      comments: [{ body: recordComment('1', OLDER, 3) }],
      reviews: [{ body: recordComment('2', HEAD.slice(0, 12), 0) }],
    });

    expect(checkTrainReview('7', SKILLS, viaReviewBody.gh)).toEqual([]);
    expect(viaReviewBody.writes).toEqual([]);
  });

  it('accepts rule: <name> and existing test: <path> in isLearned() while rejecting missing rules/tests or traversal', () => {
    const ctx = {
      rules: ['tests', 'cross-platform'],
      hasFile: (path: string) => path === 'tooling/__tests__/a.test.ts',
    };

    expect(isLearned('rule: tests', SKILLS, ctx)).toBe(true);
    expect(isLearned('rule: cross-platform.md, test: tooling/__tests__/a.test.ts', SKILLS, ctx)).toBe(true);
    expect(isLearned('`commits`, rule: tests', SKILLS, ctx)).toBe(true);
    expect(isLearned('rule: nonexistent', SKILLS, ctx)).toBe(false);
    expect(isLearned('test: tooling/__tests__/missing.test.ts', SKILLS, ctx)).toBe(false);
    expect(isLearned('test: ../escape.test.ts', SKILLS, ctx)).toBe(false);
    expect(isLearned('test: tooling/not-a-test.ts', SKILLS, ctx)).toBe(false);
    expect(isLearned('rule: tests; later: defer more', SKILLS, ctx)).toBe(false);
  });

  it('enforces the 3-train later: lesson debt soft cap across merged trains since main', () => {
    const deferredBody = body([...found.slice(0, 5), 'later: consolidate rule'], clean);

    const underCap = github({
      body: deferredBody,
      mergedTrains: [
        [101, 'later: one'],
        [102, 'later: two'],
      ],
    });

    expect(LATER_DEBT_CAP).toBe(3);
    expect(checkTrainReview('7', SKILLS, underCap.gh)).toEqual([]);

    const atCap = github({
      body: deferredBody,
      mergedTrains: [
        [101, 'later: one'],
        [102, 'later: two'],
        [103, 'later: three'],
      ],
    });

    expect(checkTrainReview('7', SKILLS, atCap.gh).join('\n')).toContain('debt already spans 3 merged trains');
    expect(mergeTrain('7', SKILLS, atCap.gh).join('\n')).toContain('debt already spans 3 merged trains');
    expect(atCap.writes).toEqual([]);
  });

  it('resolves brand-new test, rule, and skill paths added on the train head even when checking out dev', () => {
    const newLessonBody = body(
      [...found.slice(0, 5), 'test: tooling/__tests__/brand-new.test.ts, rule: brand-new-rule, brand-new-skill'],
      clean,
    );

    const { gh: baseGh } = github({ body: newLessonBody });

    const headFiles = new Set([
      'tooling/__tests__/brand-new.test.ts',
      '.claude/rules/brand-new-rule.md',
      '.claude/skills/brand-new-skill/SKILL.md',
    ]);

    const gh = (args: readonly string[]) => {
      const call = args.join(' ');
      const match = /contents\/([^?]+)\?ref=b{40}/.exec(call);

      if (match?.[1] !== undefined) {
        const path = decodeURIComponent(match[1]);

        return headFiles.has(path)
          ? { status: 0, stdout: 'file\n', stderr: '' }
          : { status: 1, stdout: '', stderr: '404' };
      }

      return baseGh(args);
    };

    expect(checkTrainReview('7', SKILLS, gh)).toEqual([]);

    const missingLessonBody = body([...found.slice(0, 5), 'test: tooling/__tests__/missing-on-head.test.ts'], clean);
    const { gh: missingBaseGh } = github({ body: missingLessonBody });

    expect(
      checkTrainReview('7', SKILLS, (args) =>
        args.join(' ').includes('contents/') ? { status: 1, stdout: '', stderr: '404' } : missingBaseGh(args),
      ).join('\n'),
    ).toContain('names no skill, rule, or test it changed');

    expect(
      checkTrainReview('7', SKILLS, (args) =>
        args.join(' ').includes('contents/') ? { status: 0, stdout: 'symlink\n', stderr: '' } : missingBaseGh(args),
      ).join('\n'),
    ).toContain('names no skill, rule, or test it changed');
  });
});

describe('closing issue boxes gate', () => {
  it('allows a train whose closing issues have only met, declined, and validly moved boxes', () => {
    const { gh, writes } = github({
      closingIssues: [
        {
          number: 50,
          body: [
            '## Done when',
            '- [x] Core behavior verified',
            '- [ ] ~~Extra machine~~ moved to #51: only Linux ran',
            '- [ ] ~~Legacy flag~~ declined: dropped from scope',
          ].join('\n'),
        },
      ],
      movedTargets: { 51: 'issue' },
    });

    expect(checkTrainReview('7', SKILLS, gh)).toEqual([]);
    expect(mergeTrain('7', SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
  });

  it('refuses open, incomplete-strikethrough, and refused boxes with one line per box and the settle command', () => {
    const blocked = github({
      closingIssues: [
        {
          number: 50,
          body: [
            '## Done when',
            '- [ ] Open criterion',
            '  spanning two lines',
            '- [ ] ~~Struck with no reason~~',
            '- [x] ~~Checked and struck~~',
          ].join('\n'),
        },
      ],
    });

    const checkProblemsList = checkTrainReview('7', SKILLS, blocked.gh);
    const mergeProblemsList = mergeTrain('7', SKILLS, blocked.gh);

    expect(checkProblemsList).toHaveLength(3);
    expect(mergeProblemsList).toEqual(checkProblemsList);
    expect(checkProblemsList[0]).toContain('Issue #50 box 1 is open');
    expect(checkProblemsList[0]).toContain('Open criterion spanning two lines');
    expect(checkProblemsList[0]).toContain('pnpm issue:settle 50 1 --move');
    expect(checkProblemsList[1]).toContain('Issue #50 box 2 is open');
    expect(checkProblemsList[1]).toContain('pnpm issue:settle 50 2 --move');
    expect(checkProblemsList[2]).toContain('Issue #50 box 3 is refused');
    expect(checkProblemsList[2]).toContain('pnpm issue:settle 50 3 --move');
    expect(blocked.writes).toEqual([]);
  });

  it('refuses moved links targeting self, a pull request, or an unreadable issue', () => {
    const badLinks = github({
      closingIssues: [
        {
          number: 50,
          body: [
            '## Done when',
            '- [ ] ~~Self link~~ moved to #50: cycle',
            '- [ ] ~~PR link~~ moved to #52: points at PR',
            '- [ ] ~~Missing link~~ moved to #53: 404',
          ].join('\n'),
        },
      ],
      movedTargets: { 52: 'pr', 53: 'error' },
    });

    const problems = closingIssueProblems(badLinks.gh, '7');

    expect(problems).toHaveLength(3);
    expect(problems[0]).toContain('moves to itself (#50');
    expect(problems[1]).toContain('pull request #52');
    expect(problems[2]).toContain('unreadable or missing issue #53');
    expect(mergeTrain('7', SKILLS, badLinks.gh)).toEqual(problems);
    expect(badLinks.writes).toEqual([]);
  });

  it('fails closed when closing issues cannot be read, contain a null node, or exceed 50 issues', () => {
    const unreadable = github({ closingIssuesError: 'HTTP 502 Bad Gateway' });

    expect(checkTrainReview('7', SKILLS, unreadable.gh).join('\n')).toContain('Cannot read issues closed by #7');
    expect(mergeTrain('7', SKILLS, unreadable.gh).join('\n')).toContain('HTTP 502');
    expect(unreadable.writes).toEqual([]);

    const nullNode = github({ closingIssues: [null] });

    expect(closingIssueProblems(nullNode.gh, '7').join('\n')).toContain('GitHub returned null');

    const tooMany = github({ closingIssuesTotalCount: 51, closingIssuesHasNextPage: true });

    expect(checkTrainReview('7', SKILLS, tooMany.gh).join('\n')).toContain('more than 50');
    expect(mergeTrain('7', SKILLS, tooMany.gh).join('\n')).toContain('51 issues');
    expect(tooMany.writes).toEqual([]);
  });
});
