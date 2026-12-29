/** What a batch, a hotfix and a version pull request need to join `main` (`../main-merge.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { evaluateBatchPreflight, renderBatchPrBody } from '../batch-preflight.ts';
import { formatNotGreenLine, type MacosProofReceipt } from '../macos-local-proof.ts';
import { BATCH_WORKFLOWS, mergeToMain, READY, type MacosLocalSeam } from '../main-merge.ts';
import { COLUMNS } from '../train-merge.ts';
import { REQUIRED_CHECKS } from '../train.ts';

const HEAD = 'b'.repeat(40);
const OLDER = 'a'.repeat(40);
const FIX = { sha: 'c'.repeat(40), subject: 'fix: what the review found', committedAt: '2026-01-06T00:00:00Z' };
const SKILLS = ['test-integrity'];

const recordComment = (
  pass: string,
  head: string,
  findings: number,
  verdict = findings === 0 ? 'pass' : 'needs-fixes',
) =>
  `<!-- review-record/v1\npass: ${pass}\nhead: ${head}\nreviewer: antigravity\nfindings: ${String(findings)}\nverdict: ${verdict}\n-->\nPass ${pass} review.`;

const table = (...passes: readonly string[]): string =>
  ['## Review', '', `| ${COLUMNS.join(' | ')} |`, '| --- | --- | --- | --- | --- | --- |', ...passes].join('\n');

const BATCH_BODY = '## Tests reviewed\n\nIn #885: two merged, none removed.';
const READ = `| 1 | \`${HEAD}\` | 0 | | | |`;

interface Changed {
  readonly filename: string;
  readonly status: string;
  readonly patch?: string | null;
}

const BUMP = '@@ -1,5 +1,5 @@\n {\n-  "version": "0.1.0",\n+  "version": "0.2.0",\n   "type": "module",';

const manifest = (patch: string | null): Changed => ({
  filename: 'packages/cli/package.json',
  status: 'modified',
  patch,
});

const MERGED_MAIN = { sha: 'd'.repeat(40), subject: "Merge branch 'main' into hotfix/blank-page" };

interface Situation {
  readonly head?: string;
  readonly base?: string;
  readonly body?: string;
  readonly bucket?: string;
  readonly fork?: boolean;
  /** Commits `dev` does not hold. */
  readonly added?: readonly { readonly sha: string; readonly subject: string }[];
  /** A hotfix's commits since `OLDER`. */
  readonly since?: readonly { readonly sha: string; readonly subject: string; readonly committedAt?: string }[];
  /** PR issue comments for hotfix review records and post-pass follow-ups. */
  readonly comments?: readonly { readonly body: string; readonly at: string }[];
  /** PR review bodies for hotfix review records and post-pass follow-ups. */
  readonly reviews?: readonly { readonly body: string; readonly at: string }[];
  /** Issue numbers that resolve as valid issues (not pull requests) when referenced by follow-up answers. */
  readonly issues?: readonly string[];
  /** How a workflow stands on the head; green when it is not said. */
  readonly runs?: Readonly<
    Record<string, readonly (readonly [status: string, conclusion: string | null, id?: number])[]>
  >;
  /** Jobs returned for `/actions/runs/<id>/jobs`, keyed by run ID. */
  readonly jobs?: Readonly<
    Record<
      string,
      readonly {
        readonly id: number;
        readonly completed_at?: string;
        readonly run_attempt?: number;
        readonly name: string;
        readonly status: string;
        readonly conclusion: string | null;
        readonly steps?: readonly {
          readonly name?: string;
          readonly status: string;
          readonly conclusion: string | null;
        }[];
      }[]
    >
  >;
  /** Annotations returned for `/check-runs/<id>/annotations`, keyed by job ID. */
  readonly annotations?: Readonly<Record<string, readonly { readonly message: string }[]>>;
  readonly files?: readonly Changed[];
  /** The trains a batch brings, numbered from 50 on: the "Lesson" of each pass of their review. */
  readonly trains?: readonly (readonly string[])[];
  /** The head that was read; the one to merge when it is not said. */
  readonly seen?: string;
}

/** GitHub with one pull request to `main`. */
function github({
  head = 'batch/2026-12-23',
  base = 'main',
  body = BATCH_BODY,
  bucket = 'pass',
  fork = false,
  added = [],
  runs = {},
  jobs = {},
  annotations = {},
  files = [],
  since = [FIX],
  comments,
  reviews = [],
  issues = [],
  trains = [],
}: Situation = {}) {
  const writes: string[] = [];

  const defaultComments =
    comments ?? (head.startsWith('hotfix/') ? [{ body: recordComment('1', HEAD, 0), at: '2026-01-01T00:00:00Z' }] : []);

  return {
    writes,
    gh: (args: readonly string[]) => {
      const ok = (value: unknown) => ({ status: 0, stdout: JSON.stringify(value), stderr: '' });
      const call = args.join(' ');

      if (call.startsWith('pr checks')) return ok(REQUIRED_CHECKS.map((job) => ({ name: `${job}any)`, bucket })));

      if (call.includes('/issues/7/comments'))
        return {
          status: 0,
          stdout: defaultComments
            .map((entry, index) => `${JSON.stringify({ ...entry, ref: `issuecomment-${String(index + 1)}` })}\n`)
            .join(''),
          stderr: '',
        };

      if (call.includes('/pulls/7/reviews'))
        return {
          status: 0,
          stdout: reviews
            .map((entry, index) => `${JSON.stringify({ ...entry, ref: `pullrequestreview-${String(index + 1)}` })}\n`)
            .join(''),
          stderr: '',
        };

      const [, issueNumber = ''] = /\/issues\/(\d+)$/.exec(call.split(' --jq')[0] ?? '') ?? [];

      if (issueNumber !== '')
        return issues.includes(issueNumber)
          ? { status: 0, stdout: 'true\n', stderr: '' }
          : { status: 1, stdout: '', stderr: 'not found' };

      // As GitHub does: every file page by page, a line each, `null` for a patch it does not show (a large one, a
      // binary file), and no more than 100 through `pr view`.
      if (call.startsWith('api --paginate') && call.includes('/pulls/7/files'))
        return {
          status: 0,
          stdout: files.map((file) => `${JSON.stringify({ patch: null, ...file })}\n`).join(''),
          stderr: '',
        };

      const lessons = trains[Number(/^pr view (\d+)/.exec(call)?.[1]) - 50];

      if (call.startsWith('pr view'))
        return ok({
          state: writes.some((write) => write.startsWith('pr merge')) ? 'MERGED' : 'OPEN',
          baseRefName: base,
          headRefName: head,
          headRefOid: HEAD,
          isCrossRepository: fork,
          body:
            lessons === undefined
              ? body
              : table(...lessons.map((lesson) => `| 1 | \`${OLDER}\` | 2 | #4 | #5 | ${lesson} |`)),
        });

      if (call.includes(`/compare/dev...${HEAD}`)) return ok({ status: 'ahead', total: added.length, commits: added });

      // Page by page, a line each.
      if (call.includes(`/compare/main...${HEAD}`) && head.startsWith('batch/')) {
        const commits = [
          FIX,
          { sha: 'e'.repeat(40), subject: 'Merge pull request #49 from someone/feature/one' },
          ...trains.map((_, at) => ({
            sha: String(at).repeat(40),
            subject: `Merge pull request #${String(50 + at)} from someone/train/2026-12-2${String(at)}`,
          })),
        ];

        return {
          status: 0,
          stdout: commits
            .map((commit) => `${JSON.stringify({ status: 'ahead', total: commits.length, commits: [commit] })}\n`)
            .join(''),
          stderr: '',
        };
      }

      if (call.includes(`/compare/${OLDER}...${HEAD}`) || call.includes(`/compare/main...${HEAD}`))
        return ok({ status: 'ahead', total: since.length, commits: since });

      const [, workflow = ''] = /workflows\/([^/]+)\/runs\?head_sha=b{40}/.exec(call) ?? [];

      // Split paginated output into one page per record to exercise both page boundaries.
      const pages = (rows: readonly unknown[]) =>
        args.includes('--paginate')
          ? { status: 0, stdout: rows.map((row) => JSON.stringify([row])).join('\n'), stderr: '' }
          : ok(rows);

      if (workflow !== '')
        return pages(
          (runs[workflow] ?? [['completed', 'success']]).map(([status, conclusion, id]) => ({
            id: id ?? 9000,
            status,
            conclusion,
          })),
        );

      const [, runId = ''] = /actions\/runs\/(\d+)\/jobs/.exec(call) ?? [];

      if (runId !== '') {
        const rows = jobs[runId] ?? [];
        const latest = Math.max(1, ...rows.map((job) => job.run_attempt ?? 1));

        return pages(
          rows
            .filter((job) => call.includes('filter=all') || (job.run_attempt ?? 1) === latest)
            .map((job) => ({ completed_at: '2026-12-25T17:00:00Z', ...job })),
        );
      }

      const [, checkRunId = ''] = /check-runs\/(\d+)\/annotations/.exec(call) ?? [];

      if (checkRunId !== '') return ok(annotations[checkRunId] ?? []);

      writes.push(call);

      return { status: 0, stdout: '', stderr: '' };
    },
  };
}

describe('mergeToMain', () => {
  it('refuses the unedited preflight draft until every test, lesson and workflow has a reason', () => {
    const file = 'packages/core/src/__tests__/a.test.ts';

    const draft = renderBatchPrBody(
      evaluateBatchPreflight({
        headSha: HEAD,
        mainIsAncestor: true,
        workflows: [{ workflow: 'security.yml', state: 'failure' }],
        pendingLessons: [{ train: '50', lessons: ['quote paths'] }],
        changedTestFiles: [file],
        subjects: ['fix: one'],
        openPrs: [],
      }),
    );

    const reviewed = draft.replace('(review pending)', 'checked the new assertion');
    const explained = draft.replace('(replace with reason or local-proof)', 'unavailable runner');

    const partialLesson = reviewed
      .replace('(replace with reason or local-proof)', 'unavailable runner')
      .replace('<skill|rule|test|none>', 'none:');

    const caseVariant = draft
      .replace('(review pending)', '(Review pending)')
      .replace('(replace with reason or local-proof)', '(Replace with reason or local-proof)');

    for (const [body, missing] of [
      [draft, [file, '#50', 'security.yml']],
      [reviewed, ['#50', 'security.yml']],
      [explained, [file, '#50']],
      [partialLesson, ['#50']],
      [caseVariant, [file, '#50', 'security.yml']],
    ] as const) {
      const { gh, writes } = github({
        body,
        runs: { 'security.yml': [['completed', 'failure']] },
        trains: [['later: quote paths']],
      });

      const errors = mergeToMain('7', HEAD, SKILLS, gh).join('\n');

      for (const name of missing) expect(errors).toContain(name);

      expect(writes).toEqual([]);
    }

    const { gh } = github({
      body: reviewed
        .replace('<skill|rule|test|none> (pending: quote paths)', 'test-integrity')
        .replace('(replace with reason or local-proof)', 'unavailable runner'),
      runs: { 'security.yml': [['completed', 'failure']] },
      trains: [['later: quote paths']],
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh)).toEqual([]);
  });

  it.each<[string, Situation]>([
    ['a batch whose workflows are green, without reading its code again', {}],
    [
      'a batch merged knowing what is not green',
      {
        runs: { 'macos.yml': [['queued', null]] },
        body: `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`: GitHub gives no runner`,
      },
    ],
    [
      'a workflow green once started again',
      {
        runs: {
          'browsers.yml': [
            ['completed', 'success'],
            ['completed', 'failure'],
          ],
        },
      },
    ],
    [
      'a batch whose workflow is set aside without a bullet',
      {
        runs: { 'macos.yml': [['queued', null]] },
        body: `${BATCH_BODY}\n\n## Not green\n\n\`macos.yml\`: GitHub gives no runner`,
      },
    ],
    [
      'a batch whose trains kept lessons, now written',
      {
        trains: [
          ['later: count what is left', 'none: a slip; later: quote the paths'],
          ['test-integrity'],
          ['later: x'],
        ],
        body: `${BATCH_BODY}\n\n## Lessons\n\n- #50: \`test-integrity\`\n- #50: test-integrity\n- #52: none: a name typed wrong`,
      },
    ],
    ['a hotfix that was read', { head: 'hotfix/blank-page', body: table(READ) }],
    [
      'a hotfix that took main in since, proved by a command',
      {
        head: 'hotfix/blank-page',
        since: [MERGED_MAIN],
        comments: [{ body: recordComment('1', OLDER, 0), at: '2026-01-01T00:00:00Z' }],
        body: table(READ.replace(HEAD, OLDER), `| proof | \`${HEAD}\` | 0 | \`git diff main\` | | |`),
      },
    ],
    [
      'a hotfix whose last review names the commit that fixes it',
      {
        head: 'hotfix/blank-page',
        comments: [
          { body: recordComment('1', OLDER, 0), at: '2026-01-01T00:00:00Z' },
          { body: recordComment('2', OLDER, 1), at: '2026-01-02T00:00:00Z' },
        ],
        body: table(
          `| 1 | \`${OLDER}\` | 0 | | | |`,
          `| 2 | \`${OLDER}\` | 1 | a date | \`${FIX.sha.slice(0, 12)}\` | test-integrity |`,
        ),
      },
    ],
    [
      'a hotfix whose post-pass follow-up comment is answered by a later hotfix commit and an issue',
      {
        head: 'hotfix/blank-page',
        comments: [
          { body: recordComment('1', HEAD, 0), at: '2026-01-01T00:00:00Z' },
          { body: '## To fix\n1. First\n2. Second', at: '2026-01-05T00:00:00Z' },
        ],
        issues: ['42'],
        body: `${table(READ)}\n\n- issuecomment-2/1: ${FIX.sha.slice(0, 12)}\n- issuecomment-2/2: #42`,
      },
    ],
    [
      'a version pull request',
      {
        head: 'changeset-release/main',
        body: '',
        files: [
          { filename: '.changeset/a.md', status: 'removed' },
          { filename: 'packages/cli/CHANGELOG.md', status: 'added' },
          manifest(BUMP),
        ],
      },
    ],
  ])('marks and merges %s', (_, situation) => {
    const { gh, writes } = github(situation);

    expect(mergeToMain('7', HEAD.slice(0, 12), SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
    expect(writes[0]).toContain(`statuses/${HEAD}`);
    expect(writes[0]).toContain(`context=${READY}`);
    expect(writes[1]).toBe(`pr merge 7 --merge --match-head-commit ${HEAD}`);
  });

  it.each<[string, Situation, string]>([
    ['a hotfix nobody read', { head: 'hotfix/blank-page', body: 'It is urgent.' }, '## Review'],
    [
      'a hotfix whose review table has no matching review-record/v1 comment',
      { head: 'hotfix/blank-page', body: table(READ), comments: [] },
      'review-record/v1',
    ],
    [
      'a hotfix with an unanswered follow-up comment after the last pass',
      {
        head: 'hotfix/blank-page',
        body: table(READ),
        comments: [
          { body: recordComment('1', HEAD, 0), at: '2026-01-01T00:00:00Z' },
          { body: 'To fix: guard empty frontmatter.', at: '2026-01-05T00:00:00Z' },
        ],
      },
      'Unanswered #issuecomment-2',
    ],
    [
      'a hotfix read before its last commit',
      {
        head: 'hotfix/a',
        comments: [{ body: recordComment('1', OLDER, 0), at: '2026-01-01T00:00:00Z' }],
        body: table(READ.replace(HEAD, OLDER)),
      },
      FIX.subject,
    ],
    ['a batch with a commit of its own', { added: [FIX] }, FIX.subject],
    ['a batch whose tests nobody went through', { body: '## Tests reviewed\n\n## Not green' }, 'Tests reviewed'],
    ['a batch whose train kept a lesson', { trains: [['later: count']] }, 'Train #50 kept 1'],
    [
      'a batch whose train kept a lesson beside a one-off',
      { trains: [['none: a slip; later: count']] },
      'Train #50 kept 1',
    ],
    [
      'a batch that answers one of the two lessons of a train',
      { trains: [['later: count', 'later: quote']], body: `${BATCH_BODY}\n\n## Lessons\n\n- #50: test-integrity` },
      '1 written',
    ],
    [
      'a batch that names no skill for a lesson kept',
      { trains: [['later: count']], body: `${BATCH_BODY}\n\n## Lessons\n\n- #50: done` },
      'Train #50 kept 1',
    ],
    [
      'a hotfix that keeps its lesson for later',
      {
        head: 'hotfix/a',
        comments: [
          { body: recordComment('1', OLDER, 1), at: '2026-01-01T00:00:00Z' },
          { body: recordComment('2', HEAD, 0), at: '2026-01-02T00:00:00Z' },
        ],
        body: table(`| 1 | \`${OLDER}\` | 1 | a date | \`${FIX.sha.slice(0, 12)}\` | later: dates |`, READ),
      },
      'names no skill',
    ],
    ['a workflow that never ran on it', { runs: { 'security.yml': [] } }, 'security.yml: not run'],
    ['a workflow still running', { runs: { 'example.yml': [['in_progress', null]] } }, 'example.yml: in_progress'],
    [
      'a workflow red since it was started again',
      {
        runs: {
          'browsers.yml': [
            ['completed', 'failure'],
            ['completed', 'success'],
          ],
        },
      },
      'browsers.yml: failure',
    ],
    [
      'a workflow set aside without a reason',
      { runs: { 'macos.yml': [['queued', null]] }, body: `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`:` },
      'macos.yml: queued',
    ],
    [
      'a version pull request whose code comes after a hundred changesets',
      {
        head: 'release/0.2.0',
        files: [
          ...Array.from({ length: 100 }, (_, at) => ({ filename: `.changeset/a${String(at)}.md`, status: 'removed' })),
          { filename: 'packages/cli/src/main.ts', status: 'modified' },
        ],
      },
      'packages/cli/src/main.ts',
    ],
    [
      'a version that brings a script along',
      { head: 'release/0.2.0', files: [manifest(`${BUMP}\n+  "scripts": { "postinstall": "node a.js" },`)] },
      'packages/cli/package.json',
    ],
    [
      'a manifest GitHub does not show',
      { head: 'release/0.2.0', files: [manifest(null)] },
      'packages/cli/package.json',
    ],
    [
      'a changeset it adds',
      { head: 'release/0.2.0', files: [{ filename: '.changeset/late.md', status: 'added' }] },
      '.changeset/late.md',
    ],
    [
      'the settings of the changesets',
      { head: 'release/0.2.0', files: [{ filename: '.changeset/config.json', status: 'modified', patch: BUMP }] },
      '.changeset/config.json',
    ],
    ['a head pushed since it was read', { seen: OLDER }, 'read what came since'],
    ['a head too short to be one', { seen: HEAD.slice(0, 7) }, '12 characters'],
    ['a check still running', { bucket: 'pending' }, 'pending'],
    ['a pull request to dev', { base: 'dev' }, 'targets dev'],
    ['a branch that does not join main', { head: 'feature/series' }, 'feature/series'],
    ['a fork that calls its branch a batch', { fork: true }, 'batch/2026-12-23'],
  ])('changes nothing for %s', (_, situation, reason) => {
    const { gh, writes } = github(situation);

    expect(mergeToMain('7', situation.seen ?? HEAD, SKILLS, gh).join('\n')).toContain(reason);
    expect(writes).toEqual([]);
  });
});

it('the gitflow skill’s page on main starts the workflows a batch waits for, and names what its description holds', () => {
  const page = readFileSync(join(import.meta.dirname, '../../.claude/skills/gitflow/references/main.md'), 'utf8');

  for (const said of [...BATCH_WORKFLOWS, '## Tests reviewed', '## Lessons', '## Not green'])
    expect(page).toContain(`\`${said}\``);
});

describe('mergeToMain verified local macOS fallback (Policy A2)', () => {
  const RECEIPT: MacosProofReceipt = {
    schema: 'macos-local-proof/v1',
    sha: HEAD,
    runId: '9001',
    platform: 'darwin-arm64',
    nodeVersion: '26.15.1',
    nodeMajor: 26,
    cleanBefore: true,
    cleanAfter: true,
    steps: { typecheck: 0, test: 0, build: 0, 'test:cli': 0 },
    completedAt: '2026-12-25T18:00:00.000Z',
  };

  const PROOF_LINE = formatNotGreenLine(RECEIPT);
  const INFRA_NOTE = [{ message: 'The job was not acquired by Runner of type hosted due to capacity constraints.' }];
  const seam = (receipt: unknown = RECEIPT): MacosLocalSeam => ({ readReceipt: () => receipt });

  const failed = {
    id: 1,
    name: 'Test (macOS, Node 24)',
    status: 'completed',
    conclusion: 'failure',
    completed_at: '2026-12-25T16:00:00Z',
    steps: [{ name: 'Run all package tests', status: 'completed', conclusion: 'failure' }],
  };

  const stalledJob = { id: 2, name: failed.name, status: 'completed', conclusion: 'cancelled', steps: [] };
  const aside = `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`: waiting for a runner`;

  it.each(['queued', 'in_progress', 'completed'])('retains a real failure when the rerun is %s', (status) => {
    const { gh, writes } = github({
      runs: {
        'macos.yml': [
          [status, status === 'completed' ? 'cancelled' : null, 9001],
          ['completed', 'failure', 9000],
        ],
      },
      jobs: { '9000': [failed], '9001': [stalledJob] },
      annotations: { '2': INFRA_NOTE },
      body:
        status === 'completed'
          ? `${BATCH_BODY}\n\n## Not green\n\n${PROOF_LINE}\n- \`macos-node-24\`: no runner`
          : aside,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh, seam()).join('\n')).toContain(failed.name);
    expect(writes).toEqual([]);
  });

  it('reads earlier attempts even when the last attempt only stalled', () => {
    const { gh, writes } = github({
      runs: { 'macos.yml': [['completed', 'cancelled', 9001]] },
      jobs: { '9001': [failed, { ...stalledJob, run_attempt: 2 }] },
      body: aside,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh).join('\n')).toContain(failed.name);
    expect(writes).toEqual([]);
  });

  it.each([
    ['Test (macOS, Node 26)', '2026-12-25T17:00:00Z', false],
    [failed.name, '2026-12-25T15:00:00Z', false],
    [failed.name, '2026-12-25T17:00:00Z', true],
  ] as const)('checks a green run against the same job and time (%s at %s)', (name, completed_at, cleared) => {
    const { gh, writes } = github({
      runs: {
        'macos.yml': [
          ['completed', 'success', 9001],
          ['completed', 'failure', 9000],
        ],
      },
      jobs: { '9000': [failed], '9001': [{ id: 3, name, status: 'completed', conclusion: 'success', completed_at }] },
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh)).toHaveLength(cleared ? 0 : 1);
    expect(writes).toHaveLength(cleared ? 2 : 0);
  });

  it('accepts a later successful attempt on the same job even when another leg stalls', () => {
    const { gh, writes } = github({
      runs: { 'macos.yml': [['completed', 'cancelled', 9001]] },
      jobs: {
        '9001': [
          { id: 3, name: failed.name, status: 'completed', conclusion: 'success', run_attempt: 2 },
          { ...stalledJob, name: 'Test (macOS, Node 26)', run_attempt: 2 },
          failed,
        ],
      },
      body: aside,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
  });

  it('allows repeated zero-step stalls to be set aside', () => {
    const { gh, writes } = github({
      runs: {
        'macos.yml': [
          ['completed', 'cancelled', 9001],
          ['completed', 'cancelled', 9000],
        ],
      },
      jobs: {
        '9000': [stalledJob],
        '9001': [{ ...stalledJob, id: 3, steps: [{ status: 'queued', conclusion: null }] }],
      },
      body: aside,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
  });

  it('accepts local Node 26 proof when only macOS Node 26 stalled on runner acquisition and Node 24 passed', () => {
    const { gh, writes } = github({
      runs: { 'macos.yml': [['completed', 'cancelled', 9001]] },
      jobs: {
        '9001': [
          { id: 1, name: 'Test (macOS, Node 24)', status: 'completed', conclusion: 'success', steps: [] },
          { id: 2, name: 'Test (macOS, Node 26)', status: 'completed', conclusion: 'cancelled', steps: [] },
        ],
      },
      annotations: { '2': INFRA_NOTE },
      body: `${BATCH_BODY}\n\n## Not green\n\n${PROOF_LINE}`,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh, seam())).toEqual([]);
    expect(writes).toHaveLength(2);
  });

  it('accepts local Node 26 proof when both Node 24 and 26 stalled and macos-node-24 is explicitly acknowledged', () => {
    const { gh, writes } = github({
      runs: { 'macos.yml': [['completed', 'failure', 9001]] },
      jobs: {
        '9001': [
          { id: 1, name: 'Test (macOS, Node 24)', status: 'completed', conclusion: 'failure', steps: [] },
          { id: 2, name: 'Test (macOS, Node 26)', status: 'completed', conclusion: 'cancelled', steps: [] },
        ],
      },
      annotations: { '1': INFRA_NOTE, '2': INFRA_NOTE },
      body: `${BATCH_BODY}\n\n## Not green\n\n${PROOF_LINE}\n- \`macos-node-24\`: runner acquisition stalled; Node 24 passed on Linux and Windows`,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh, seam())).toEqual([]);
    expect(writes).toHaveLength(2);
  });

  it('refuses when both Node 24 and 26 stalled and macos-node-24 has no separate acknowledgment', () => {
    const { gh, writes } = github({
      runs: { 'macos.yml': [['completed', 'cancelled', 9001]] },
      jobs: {
        '9001': [
          { id: 1, name: 'Test (macOS, Node 24)', status: 'completed', conclusion: 'cancelled', steps: [] },
          { id: 2, name: 'Test (macOS, Node 26)', status: 'completed', conclusion: 'cancelled', steps: [] },
        ],
      },
      annotations: { '1': INFRA_NOTE, '2': INFRA_NOTE },
      body: `${BATCH_BODY}\n\n## Not green\n\n${PROOF_LINE}`,
    });

    expect(mergeToMain('7', HEAD, SKILLS, gh, seam()).join('\n')).toContain('`macos-node-24`');
    expect(writes).toEqual([]);
  });

  it('hard-refuses both local-proof and free-text Not green when any macOS job executed a real test or build step', () => {
    const failedRun = {
      runs: { 'macos.yml': [['completed', 'failure', 9001]] } as const,
      jobs: {
        '9001': [
          {
            id: 2,
            name: 'Test (macOS, Node 26)',
            status: 'completed',
            conclusion: 'failure',
            steps: [{ name: 'Run all package tests', status: 'completed', conclusion: 'failure' }],
          },
        ],
      },
    };

    const withProof = github({ ...failedRun, body: `${BATCH_BODY}\n\n## Not green\n\n${PROOF_LINE}` });

    expect(mergeToMain('7', HEAD, SKILLS, withProof.gh, seam()).join('\n')).toContain(
      'strictly forbidden for real test or build failures',
    );
    expect(withProof.writes).toEqual([]);

    const withProse = github({
      ...failedRun,
      body: `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`: runner stalled`,
    });

    expect(mergeToMain('7', HEAD, SKILLS, withProse.gh, seam()).join('\n')).toContain(
      'failed a real test or build step',
    );
    expect(withProse.writes).toEqual([]);
  });

  it('refuses cancelled jobs without infra annotations, non-Node jobs, duplicate entries, run=local, and receipt mismatches', () => {
    const stalled = {
      runs: { 'macos.yml': [['completed', 'cancelled', 9001]] } as const,
      jobs: {
        '9001': [{ id: 2, name: 'Test (macOS, Node 26)', status: 'completed', conclusion: 'cancelled', steps: [] }],
      },
      annotations: { '2': INFRA_NOTE },
      body: `${BATCH_BODY}\n\n## Not green\n\n${PROOF_LINE}`,
    };

    const manualCancel = github({ ...stalled, annotations: {} });

    expect(mergeToMain('7', HEAD, SKILLS, manualCancel.gh, seam()).join('\n')).toContain('infra annotation');
    expect(manualCancel.writes).toEqual([]);

    const nonNodeJob = github({
      ...stalled,
      jobs: {
        '9001': [{ id: 2, name: 'Publish the report', status: 'completed', conclusion: 'cancelled', steps: [] }],
      },
    });

    expect(mergeToMain('7', HEAD, SKILLS, nonNodeJob.gh, seam()).join('\n')).toContain('not a Node test matrix leg');
    expect(nonNodeJob.writes).toEqual([]);

    const duplicate = github({
      ...stalled,
      body: `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`: first\n${PROOF_LINE}`,
    });

    expect(mergeToMain('7', HEAD, SKILLS, duplicate.gh, seam()).join('\n')).toContain('Multiple `macos.yml`');
    expect(duplicate.writes).toEqual([]);

    const runLocal = github({
      ...stalled,
      body: `${BATCH_BODY}\n\n## Not green\n\n${formatNotGreenLine({ ...RECEIPT, runId: null })}`,
    });

    expect(mergeToMain('7', HEAD, SKILLS, runLocal.gh, seam({ ...RECEIPT, runId: null })).join('\n')).toContain(
      'never `run=local`',
    );
    expect(runLocal.writes).toEqual([]);

    const missing = github(stalled);

    expect(mergeToMain('7', HEAD, SKILLS, missing.gh, seam(null)).join('\n')).toContain('Missing or invalid');
    expect(missing.writes).toEqual([]);

    const dirty = github(stalled);

    expect(mergeToMain('7', HEAD, SKILLS, dirty.gh, seam({ ...RECEIPT, cleanAfter: false })).join('\n')).toContain(
      'dirty working tree',
    );
    expect(dirty.writes).toEqual([]);

    const wrongReceiptRun = github(stalled);

    expect(
      mergeToMain('7', HEAD, SKILLS, wrongReceiptRun.gh, seam({ ...RECEIPT, runId: '8888' })).join('\n'),
    ).toContain('does not match latest run 9001');
    expect(wrongReceiptRun.writes).toEqual([]);

    const wrongPatchVersion = github(stalled);

    expect(
      mergeToMain('7', HEAD, SKILLS, wrongPatchVersion.gh, seam({ ...RECEIPT, nodeVersion: '26.0.0' })).join('\n'),
    ).toContain('platform or Node version');
    expect(wrongPatchVersion.writes).toEqual([]);

    const wrongRun = github({ ...stalled, runs: { 'macos.yml': [['completed', 'cancelled', 9999]] } });

    expect(mergeToMain('7', HEAD, SKILLS, wrongRun.gh, seam()).join('\n')).toContain('latest run on head is 9999');
    expect(wrongRun.writes).toEqual([]);
  });
});
