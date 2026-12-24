/** What a branch can run on the machine of whoever checks it out (`../git-hooks.ts`). */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, it, onTestFinished } from 'vitest';

import { onlyOurs } from '../git-hooks.ts';

const HUSKY = join(import.meta.dirname, '../../node_modules/husky/bin.js');

it('checks out a branch without running what it brings @allure.label.tag:security', () => {
  const root = mkdtempSync(join(tmpdir(), 'git-hooks-'));

  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true });
  });

  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root, stdio: 'pipe' });

  const checkOut = (): boolean => {
    git('switch', '--quiet', 'stranger');
    git('-c', 'core.hooksPath=/dev/null', 'switch', '--quiet', 'ours');

    const ran = existsSync(join(root, '.git/ran'));

    rmSync(join(root, '.git/ran'), { force: true });

    return ran;
  };

  git('init', '--quiet', '--initial-branch=ours');
  mkdirSync(join(root, '.husky'));
  writeFileSync(join(root, '.husky/pre-commit'), 'true\n');
  git('add', '.');
  git('commit', '--quiet', '--message=ours');
  git('switch', '--quiet', '--create=stranger');
  writeFileSync(join(root, '.husky/post-checkout'), 'touch .git/ran\n');
  git('add', '.');
  git('commit', '--quiet', '--message=theirs');
  git('switch', '--quiet', 'ours');

  execFileSync(process.execPath, [HUSKY], { cwd: root, stdio: 'pipe' });

  // husky alone runs it: without this, the test would prove nothing.
  expect(checkOut()).toBe(true);

  expect(onlyOurs(join(root, '.husky'))).toContain('post-checkout');
  expect(checkOut()).toBe(false);
  expect(readdirSync(join(root, '.husky/_'))).toContain('pre-commit');
});

it('leaves an install outside a clone alone', () => {
  expect(onlyOurs(join(tmpdir(), 'no-such-husky'))).toEqual([]);
});
