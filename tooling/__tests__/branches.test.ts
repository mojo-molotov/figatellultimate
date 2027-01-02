/** The branches `pnpm branches` may delete: those a merged pull request holds whole, and no other. */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it, onTestFinished } from 'vitest';

import { type Branch, judgeBranches, planWorktreeCleanup, type Pull } from '../branches.ts';

const pull = (
  number: number,
  headRefName: string,
  state: Pull['state'],
  headRefOid = 'last',
  isCrossRepository = false,
  baseRefName = 'dev',
) => ({
  number,
  headRefName,
  baseRefName,
  headRefOid,
  state,
  isCrossRepository,
});

const branch = (name: string, sha = 'last', more: Partial<Branch> = {}): Branch => ({
  name,
  on: 'machine',
  sha,
  ...more,
});

// `last` comes after `first`; `more` came after both, once the pull request was merged.
const history = ['first', 'last', 'more'];
const holds = (head: string, commit: string) => history.indexOf(commit) <= history.indexOf(head);

const judge = (one: Branch, ...pulls: readonly Pull[]) =>
  judgeBranches([one], pulls, holds).map(({ verdict, why }) => [verdict, why]);

describe('judgeBranches', () => {
  it.each([
    ['merged whole', branch('fix/a'), [pull(4, 'fix/a', 'MERGED')], 'dead', 'merged by #4'],
    [
      'left behind its merged pull request',
      branch('fix/a', 'first'),
      [pull(4, 'fix/a', 'MERGED')],
      'dead',
      'merged by #4',
    ],
    [
      'reused after a first merge',
      branch('fix/a', 'more'),
      [pull(4, 'fix/a', 'MERGED'), pull(9, 'fix/a', 'MERGED', 'more')],
      'dead',
      'merged by #9',
    ],
    [
      'with a commit nobody merged',
      branch('fix/a', 'more'),
      [pull(4, 'fix/a', 'MERGED')],
      'look',
      'has commits that #4 did not merge',
    ],
    ['dropped', branch('fix/a'), [pull(4, 'fix/a', 'CLOSED')], 'look', '#4 was closed without being merged'],
    ['never published', branch('fix/a'), [pull(4, 'fix/b', 'MERGED')], 'look', 'no pull request'],
    ['named as a fork’s', branch('fix/a'), [pull(4, 'fix/a', 'MERGED', 'last', true)], 'look', 'no pull request'],
    [
      'checked out in a worktree',
      branch('fix/a', 'last', { worktree: '/w' }),
      [pull(4, 'fix/a', 'MERGED')],
      'look',
      'merged by #4, but checked out in /w',
    ],
  ])('judges a branch %s @allure.label.severity:critical', (_, one, pulls, verdict, why) => {
    expect(judge(one, ...pulls)).toEqual([[verdict, why]]);
  });

  it('says nothing of the branches that stay @allure.label.severity:critical', () => {
    const merged = ['main', 'dev', 'reports/allure'].map((name) => pull(4, name, 'MERGED'));

    for (const { headRefName } of merged) expect(judge(branch(headRefName), ...merged)).toEqual([]);

    expect(judge(branch('fix/a'), pull(4, 'fix/a', 'MERGED'), pull(9, 'fix/a', 'OPEN', 'more'))).toEqual([]);

    // A train merged into dev, which a late wagon still targets: deleting it would close the wagon's pull request.
    const wagon = pull(12, 'wagon/b', 'OPEN', 'w', false, 'train/x');

    expect(judge(branch('train/x'), pull(11, 'train/x', 'MERGED'), wagon)).toEqual([]);
  });
});

describe('planWorktreeCleanup', () => {
  it('marks only clean merged linked worktrees outside the current checkout as removable', () => {
    const verdicts = judgeBranches(
      [
        branch('fix/clean', 'last', { worktree: '/tmp/wt-clean' }),
        branch('fix/dirty', 'last', { worktree: '/tmp/wt-dirty' }),
        branch('fix/current', 'last', { worktree: '/repo' }),
      ],
      [pull(1, 'fix/clean', 'MERGED'), pull(2, 'fix/dirty', 'MERGED'), pull(3, 'fix/current', 'MERGED')],
      holds,
    );

    const plan = planWorktreeCleanup(verdicts, (path) => path === '/tmp/wt-clean', '/repo');

    expect(plan).toEqual([
      {
        branch: 'fix/clean',
        sha: 'last',
        worktree: '/tmp/wt-clean',
        removable: true,
        reason: 'clean merged worktree',
      },
      {
        branch: 'fix/dirty',
        sha: 'last',
        worktree: '/tmp/wt-dirty',
        removable: false,
        reason: 'worktree has uncommitted changes',
      },
      {
        branch: 'fix/current',
        sha: 'last',
        worktree: '/repo',
        removable: false,
        reason: 'current checkout',
      },
    ]);
  });
});

it('keeps ignored notes, nested checkouts and a detached rebase when deleting merged branches', () => {
  const root = mkdtempSync(join(tmpdir(), 'branch cleanup '));

  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true });
  });

  const git = (cwd: string, ...args: string[]) =>
    execFileSync(
      'git',
      ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args],
      {
        cwd,
        encoding: 'utf8',
        stdio: 'pipe',
      },
    ).trim();

  git(root, 'init', '-b', 'dev');
  git(root, 'init', '--bare', join(root, 'origin.git'));
  git(root, 'remote', 'add', 'origin', join(root, 'origin.git'));
  writeFileSync(join(root, '.gitignore'), 'TODO.md\n.tmp/\nnode_modules/\n');
  writeFileSync(join(root, 'file'), 'base');
  git(root, 'add', '.gitignore', 'file');
  git(root, 'commit', '-m', 'base');

  const names = ['notes', 'nested', 'late', 'clean', 'rebasing'];

  for (const name of names) git(root, 'worktree', 'add', '-b', 'fix/' + name, join(root, '.tmp', name));

  const folder = (name: string) => join(root, '.tmp', name);
  const inner = join(folder('nested'), '.tmp', 'inner');

  mkdirSync(join(folder('clean'), 'node_modules'));
  writeFileSync(join(folder('clean'), 'node_modules', 'built'), 'generated');
  git(root, 'worktree', 'add', '--detach', inner);
  writeFileSync(join(inner, 'draft'), 'draft');
  writeFileSync(join(folder('notes'), 'TODO.md'), 'keep');
  writeFileSync(join(root, 'file'), 'dev');
  git(root, 'commit', '-am', 'dev');
  writeFileSync(join(folder('rebasing'), 'file'), 'branch');
  git(folder('rebasing'), 'commit', '-am', 'branch');

  const pulls = names.map((name, index) =>
    pull(index + 1, 'fix/' + name, 'MERGED', git(root, 'rev-parse', 'fix/' + name)),
  );

  expect(
    spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', 'rebase', 'dev'], {
      cwd: folder('rebasing'),
    }).status,
  ).toBe(1);
  expect(git(folder('rebasing'), 'rev-parse', '--abbrev-ref', 'HEAD')).toBe('HEAD');

  // Substitute only GitHub. Let Git return a clean status before the late note arrives.
  const preload = join(root, 'edge.mjs');

  writeFileSync(
    preload,
    `
    import child from 'node:child_process';
    import { syncBuiltinESMExports } from 'node:module';
    import { writeFileSync } from 'node:fs';
    import { join } from 'node:path';
    const spawn = child.spawnSync;
    child.spawnSync = (command,args,options) => {
      if (command === 'gh') return {status:0,stdout:JSON.stringify(${JSON.stringify(pulls)})};
      const result = spawn(command,args,options);
      if (command === 'git' && args.includes('status') && args[1].endsWith('late'))
        writeFileSync(join(args[1],'TODO.md'),'keep');
      return result;
    };
    syncBuiltinESMExports();
  `,
  );

  const output = execFileSync(
    process.execPath,
    [
      '--import',
      pathToFileURL(preload).href,
      join(import.meta.dirname, '..', 'branches.ts'),
      '--worktrees',
      '--delete',
    ],
    { cwd: root, encoding: 'utf8' },
  );

  expect(output).toContain('TODO.md');
  expect(output).toContain('inner');
  expect(output).toContain('rebase');
  expect(existsSync(join(inner, 'draft'))).toBe(true);
  expect(existsSync(folder('clean'))).toBe(false);

  for (const name of ['notes', 'late']) expect(existsSync(join(folder(name), 'TODO.md'))).toBe(true);

  expect(git(root, 'branch', '--list', 'fix/*', '--format=%(refname:short)').split('\n')).toEqual([
    'fix/late',
    'fix/nested',
    'fix/notes',
    'fix/rebasing',
  ]);
});
