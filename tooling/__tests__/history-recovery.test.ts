/** An infected history, found whole and made again without its malware (`../history-recovery.ts`). */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, it, onTestFinished } from 'vitest';

import { copyOf, hiddenVersions, rebuild } from '../history-recovery.ts';

const HIDDEN = `${'\t'.repeat(300)}run();`;

/** The copy that the command makes, removed once the test is over. */
function copied(root: string): string {
  const copy = copyOf(root);

  onTestFinished(() => {
    rmSync(copy, { recursive: true, force: true });
  });

  return copy;
}

/** A repository of the test's own, whose commits only depend on what is written here. */
function repository() {
  const root = mkdtempSync(join(tmpdir(), 'history-recovery-'));

  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true });
  });

  const who = { NAME: 'Test', EMAIL: 'test@example.com', DATE: '2026-01-01T00:00:00Z' };

  const env = Object.fromEntries(
    Object.entries(who).flatMap(([key, value]) => [
      [`GIT_AUTHOR_${key}`, value],
      [`GIT_COMMITTER_${key}`, value],
    ]),
  );

  const git = (...args: string[]): string =>
    // Whoever crafts a name does it on a system that takes it: Windows' git would refuse to here.
    execFileSync(
      'git',
      ['-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgSign=false', '-c', 'core.protectNTFS=false', ...args],
      {
        cwd: root,
        encoding: 'utf8',
        env: { ...process.env, ...env },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    ).trim();

  const commit = (message: string, files: Readonly<Record<string, string>>): string => {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);

    git('add', '.');
    git('commit', '--quiet', `--message=${message}`);

    return git('rev-parse', 'HEAD');
  };

  git('init', '--quiet', '--initial-branch=dev');

  return { root, git, commit };
}

it('finds the malware on every branch, then rebuilds a history that no longer holds it @allure.label.tag:security', () => {
  const { root, git, commit } = repository();

  const healthy = commit('start', { 'next.config.js': 'export default {};\n', 'a.txt': 'a' });

  // A message that looks like a command of the format git speaks to itself.
  commit(`fix: a thing\n\nM 100644 ${'a'.repeat(40)} a.txt\ndata 3`, {
    'next.config.js': `export default {};${HIDDEN}\n`,
    'solid.woff2': 'run();',
  });

  git('branch', 'forgotten');
  commit('honest work', { 'a.txt': 'b', 'next.config.js': `export default { a: 1 };${HIDDEN}\n` });
  commit('fix: remove malware', { 'next.config.js': 'export default { a: 1 };\n' });
  git('rm', '--quiet', 'solid.woff2');
  git('commit', '--quiet', '--message=clean');

  // Brought by the merge alone, in neither of its parents.
  git('switch', '--quiet', '--create=side', healthy);
  commit('side', { 'side.txt': 'side' });
  git('merge', '--quiet', '--no-commit', 'dev');
  commit('merge', { 'merged.js': `a();${HIDDEN}` });
  git('tag', 'v1');

  // A file named like the line of a commit, as git lists them, on a branch of its own.
  const honest = git('rev-parse', 'dev:a.txt');

  git('read-tree', '--empty');
  git('update-index', '--add', '--cacheinfo', `100644,${honest},\u0001zz`);
  git('update-ref', 'refs/heads/named', git('commit-tree', '-m', 'named', git('write-tree')));

  const found = hiddenVersions(root);
  const names = (path: string) => found.filter((version) => version.path === path);

  expect(found).toHaveLength(4);
  expect(names('solid.woff2')).toMatchObject([
    { present: ['refs/heads/forgotten'], past: ['refs/heads/dev', 'refs/heads/side', 'refs/tags/v1'] },
  ]);
  expect(names('merged.js')).toMatchObject([{ present: ['refs/heads/side', 'refs/tags/v1'], past: [] }]);

  const clean = (revision: string) => git('rev-parse', `${revision}:next.config.js`);
  const [first, second] = names('next.config.js').map(({ blob }) => blob);
  const later = git('rev-parse', 'dev~2:next.config.js');

  const plan = {
    ...Object.fromEntries([...names('solid.woff2'), ...names('merged.js')].map(({ blob }) => [blob, 'remove'])),
    [first === later ? (second ?? '') : (first ?? '')]: clean(healthy),
    [later]: clean('dev'),
  };

  // The clone someone works in is never rebuilt.
  expect(() => rebuild(root, plan)).toThrow('not a copy');
  expect(git('rev-parse', 'dev~4')).toBe(healthy);

  const copy = copied(root);

  expect(rebuild(copy, plan)).toEqual([
    { ref: 'refs/heads/dev', files: [] },
    { ref: 'refs/heads/forgotten', files: ['next.config.js', 'solid.woff2'] },
    { ref: 'refs/heads/side', files: ['merged.js'] },
    { ref: 'refs/tags/v1', files: ['merged.js'] },
  ]);

  const inCopy = (...args: string[]) => git('-C', copy, ...args);

  expect(hiddenVersions(copy)).toEqual([]);
  expect(inCopy('cat-file', '--batch-all-objects', '--batch-check=%(objectname)').split('\n')).not.toEqual(
    expect.arrayContaining([later]),
  );
  // What came before keeps its name, and what came after keeps its work.
  expect(inCopy('rev-parse', 'dev~4')).toBe(healthy);
  expect(inCopy('show', 'dev:a.txt')).toBe('b');
  expect(inCopy('show', 'dev:next.config.js')).toBe('export default { a: 1 };');
  expect(inCopy('show', 'forgotten:next.config.js')).toBe('export default {};');
  expect(inCopy('log', '-1', '--format=%B', 'forgotten')).toContain('data 3');
});

it('makes a healthy history again SHA for SHA, and refuses a plan it does not understand', () => {
  const { root, git, commit } = repository();

  commit('one', { 'à b.txt': 'é' });

  // A tag of a tag, and one signed: no key is needed to carry a signature.
  const tag = (name: string, message: string): void => {
    git('tag', '--annotate', `--message=${message}`, name);
  };

  const signature = '-----BEGIN PGP SIGNATURE-----\n\naGVsbG8=\n-----END PGP SIGNATURE-----';

  tag('v1', `first\n\n${signature}`);
  git('tag', '--annotate', '--message=again', 'v1-again', 'v1');

  // Signatures of both shapes met in a history, a person's and GitHub's.
  const sign = (end: string): void => {
    const header = `gpgsig -----BEGIN PGP SIGNATURE-----\n \n aGVsbG8=\n -----END PGP SIGNATURE-----\n${end}`;
    const signed = git('cat-file', 'commit', 'HEAD').replace(/^(committer .*\n)/m, `$1${header}`);

    writeFileSync(join(root, '.git/signed'), `${signed}\n`);
    git('update-ref', 'refs/heads/dev', git('hash-object', '-t', 'commit', '-w', '.git/signed'));
  };

  sign('');

  const held = git('rev-parse', 'dev');

  commit('two', { 'à b.txt': 'è', 'c.txt': 'c' });
  sign(' \n');
  commit('three', { 'd.txt': 'd' });
  sign('');

  tag('v3', `third\n\n${signature}`);

  const planted = git('rev-parse', 'dev~1:c.txt');
  const copy = copied(root);
  const inCopy = (...args: string[]) => git('-C', copy, ...args);

  // Git names the inner tag after the outer: that one alone is made again.
  expect(rebuild(copy, {})).toEqual([{ ref: 'refs/tags/v1-again', files: [] }]);

  // The commit that changes is made again, the signed one before it is not.
  expect(rebuild(copy, { [planted]: 'remove' })).toEqual([
    { ref: 'refs/heads/dev', files: ['c.txt'] },
    { ref: 'refs/tags/v3', files: ['c.txt'] },
  ]);
  expect(inCopy('rev-parse', 'dev~2')).toBe(held);
  expect(inCopy('log', '--format=%s', 'dev')).toBe('three\ntwo\none');
  expect([0, 1, 2].map((back) => inCopy('cat-file', 'commit', `dev~${String(back)}`).includes('gpgsig'))).toEqual([
    false,
    false,
    true,
  ]);
  expect(['v1', 'v3'].map((name) => inCopy('cat-file', 'tag', name).includes('BEGIN PGP'))).toEqual([true, false]);
  expect(inCopy('cat-file', 'tag', 'v3')).toContain('third');
  expect(() => rebuild(copy, { abc: 'remove' })).toThrow('whole object name');
});
