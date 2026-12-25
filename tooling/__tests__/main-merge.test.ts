/** What a batch, a hotfix and a version pull request need to join `main` (`../main-merge.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { BATCH_WORKFLOWS, mergeToMain, READY } from '../main-merge.ts';
import { COLUMNS } from '../train-merge.ts';
import { REQUIRED_CHECKS } from '../train.ts';

const HEAD = 'b'.repeat(40);
const OLDER = 'a'.repeat(40);
const FIX = { sha: 'c'.repeat(40), subject: 'fix: what the review found' };
const SKILLS = ['test-integrity'];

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
  readonly since?: readonly { readonly sha: string; readonly subject: string }[];
  /** How a workflow stands on the head; green when it is not said. */
  readonly runs?: Readonly<Record<string, readonly (readonly [status: string, conclusion: string | null])[]>>;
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
  files = [],
  since = [FIX],
  trains = [],
}: Situation = {}) {
  const writes: string[] = [];

  return {
    writes,
    gh: (args: readonly string[]) => {
      const ok = (value: unknown) => ({ status: 0, stdout: JSON.stringify(value), stderr: '' });
      const call = args.join(' ');

      if (call.startsWith('pr checks')) return ok(REQUIRED_CHECKS.map((job) => ({ name: `${job}any)`, bucket })));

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

      if (workflow !== '')
        return ok(
          (runs[workflow] ?? [['completed', 'success']]).map(([status, conclusion]) => ({ status, conclusion })),
        );

      writes.push(call);

      return { status: 0, stdout: '', stderr: '' };
    },
  };
}

describe('mergeToMain', () => {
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
        body: table(READ.replace(HEAD, OLDER), `| proof | \`${HEAD}\` | 0 | \`git diff main\` | | |`),
      },
    ],
    [
      'a hotfix whose last review names the commit that fixes it',
      {
        head: 'hotfix/blank-page',
        body: table(
          `| 1 | \`${OLDER}\` | 0 | | | |`,
          `| 2 | \`${OLDER}\` | 1 | a date | \`${FIX.sha.slice(0, 12)}\` | test-integrity |`,
        ),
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
    ['a hotfix read before its last commit', { head: 'hotfix/a', body: table(READ.replace(HEAD, OLDER)) }, FIX.subject],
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
