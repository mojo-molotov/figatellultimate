/**
 * Gives git the hooks of this repository, from a folder that no branch can write: the `prepare` step of an install.
 *
 *     git ──core.hooksPath──> .git/our-hooks/<name>, written here ──> .husky/<name> of the branch, for three names
 *
 * Key design decisions:
 *     - A hook that runs at a checkout would run what a stranger's branch brings before anyone read it, so git is
 *       given the three we have and no other. Rejected: husky, which points git at `.husky/_`, inside the working
 *       tree: a branch that commits its own `.husky/_/post-checkout` has it run by the very checkout that writes it.
 *     - What is written only starts the branch's `.husky/<name>`: a hook that changes needs no new install.
 *
 * Invariants, checked by `__tests__/git-hooks.test.ts`:
 *     - Checking out a branch runs none of its files, wherever it puts them.
 *     - The hooks of the repository run, from a linked worktree too.
 *
 * Limitations:
 *     - A commit or a push made from a stranger's branch runs its `.husky/`: read it before (`pnpm scan:agents
 *       pull/<n>` refuses a hook that is not ours, not a change in one of ours).
 *     - The setting is shared by every worktree of a clone. An install on a branch older than this file runs husky,
 *       which takes it back: `pnpm scan:agents pull/<n>` says so, and an install on `dev` puts it right.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** The hooks this repository has, in `.husky/`. */
const OURS = ['commit-msg', 'pre-commit', 'pre-push'] as const;

const starter = (name: string): string => `#!/bin/sh
[ -f .husky/${name} ] || exit 0
PATH="node_modules/.bin:$PATH" exec sh -e .husky/${name} "$@"
`;

const git = (root: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

const folderOf = (root: string): string =>
  join(resolve(root, git(root, 'rev-parse', '--git-common-dir')), 'our-hooks').replaceAll('\\', '/');

/**
 * Whether git reads its hooks where no branch can write.
 *
 * @param root - The checkout.
 * @returns `false` when another tool, or an older branch's install, changed the setting.
 * @throws Outside a checkout.
 *
 * @example
 * areHooksOurs(process.cwd());
 */
export const areHooksOurs = (root: string): boolean =>
  git(root, 'config', '--default', '', '--get', 'core.hooksPath') === folderOf(root);

/**
 * Writes the hooks beside git's own files, and tells git to read them there alone.
 *
 * @param root - The checkout. Nothing is done outside one: an archive, or a folder inside another repository.
 * @returns The folder git now reads, `undefined` when nothing was done.
 * @throws When git refuses its own configuration.
 *
 * @example
 * installHooks(process.cwd()); // '/home/me/figatellultimate/.git/our-hooks'
 */
export function installHooks(root: string): string | undefined {
  if (!existsSync(join(root, '.git'))) return undefined;

  const folder = folderOf(root);

  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder);

  for (const name of OURS) writeFileSync(join(folder, name), starter(name), { mode: 0o755 });

  git(root, 'config', 'core.hooksPath', folder);

  return folder;
}

if (import.meta.main) installHooks(process.cwd());
