/** What a branch can run on the machine of whoever checks it out (`../git-hooks.ts`). */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, it, onTestFinished } from 'vitest';

import { areHooksOurs, installHooks } from '../git-hooks.ts';

function folder(): string {
  const root = mkdtempSync(join(tmpdir(), 'git-hooks-'));

  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true });
  });

  return root;
}

it('checks out a branch without running what it brings, and runs our own hooks @allure.label.tag:security', () => {
  const root = folder();

  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: root, stdio: 'pipe' });

  const ran = (name: string): boolean => {
    const mark = join(root, '.git', name);
    const isThere = existsSync(mark);

    rmSync(mark, { force: true });

    return isThere;
  };

  const checkOut = (): boolean => {
    git('switch', '--quiet', 'stranger');
    git('-c', 'core.hooksPath=/dev/null', 'switch', '--quiet', 'ours');

    return ran('stranger');
  };

  git('init', '--quiet', '--initial-branch=ours');
  mkdirSync(join(root, '.husky/_'), { recursive: true });
  writeFileSync(join(root, '.husky/pre-commit'), 'touch "$(git rev-parse --git-common-dir)/ours"\n');
  git('add', '.');
  git('commit', '--quiet', '--message=ours');
  git('switch', '--quiet', '--create=stranger');

  for (const path of ['.husky/post-checkout', '.husky/_/post-checkout'])
    writeFileSync(join(root, path), '#!/bin/sh\ntouch .git/stranger\n', { mode: 0o755 });

  git('add', '.');
  git('update-index', '--chmod=+x', '.husky/_/post-checkout');
  git('commit', '--quiet', '--message=theirs');
  git('switch', '--quiet', 'ours');

  // With hooks read from the working tree, it runs: without this, the test would prove nothing.
  git('config', 'core.hooksPath', '.husky/_');
  expect(checkOut()).toBe(true);
  expect(areHooksOurs(root)).toBe(false);

  installHooks(root);
  expect(checkOut()).toBe(false);
  expect(areHooksOurs(root)).toBe(true);

  git('commit', '--quiet', '--allow-empty', '--message=again');
  expect(ran('ours')).toBe(true);

  const linked = join(folder(), 'linked');

  git('worktree', 'add', '--quiet', '-b', 'linked', linked);
  installHooks(linked);
  git('-C', linked, 'commit', '--quiet', '--allow-empty', '--message=linked');
  expect(ran('ours')).toBe(true);
});

it('leaves an install outside a clone alone', () => {
  expect(installHooks(folder())).toBeUndefined();
});
