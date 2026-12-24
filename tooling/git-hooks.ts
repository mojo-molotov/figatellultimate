/**
 * Leaves git only the hooks this repository has, once husky has written its own: the `prepare` step of an install.
 *
 *     husky ──writes──> .husky/_/<every hook of git> ──onlyOurs──> .husky/_/{commit-msg,pre-commit,pre-push}
 *
 * Key design decisions:
 *     - husky writes a relay for every hook of git, and a relay runs `.husky/<hook>` of the branch just checked out:
 *       with `post-checkout`, `git switch` or `gh pr checkout` runs what a stranger's branch brings, before anyone read
 *       it. The relays of hooks we do not have serve nothing else. Rejected: hooks copied out of the working tree,
 *       which an update of the repository would no longer change.
 *
 * Invariants, checked by `__tests__/git-hooks.test.ts`:
 *     - Checking out a branch, or merging one, runs none of its files.
 *     - The hooks of the repository keep their relay.
 *
 * Limitations:
 *     - A commit or a push made from a stranger's branch runs its `.husky/`: read it before (`pnpm scan:agents
 *       pull/<n>` refuses a hook that is not ours, not a change in one of ours).
 *     - An older checkout is protected at its next `pnpm install`.
 */
import { existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

/** Every hook that git runs by itself when a branch is checked out, merged or rewritten, or that we do not use. */
const isHook = (name: string): boolean => /^(?:pre|post|commit|prepare|applypatch)-[a-z-]+$/.test(name);

/**
 * Removes the relays of the hooks that the repository does not have.
 *
 * @param husky - The repository's `.husky` folder.
 * @returns The names removed, none where husky wrote nothing (an install outside a clone).
 *
 * @example
 * onlyOurs('.husky'); // ['applypatch-msg', 'post-checkout', …]
 */
export function onlyOurs(husky: string): readonly string[] {
  const relays = join(husky, '_');

  if (!existsSync(relays)) return [];

  const useless = readdirSync(relays).filter((name) => isHook(name) && !existsSync(join(husky, name)));

  for (const name of useless) rmSync(join(relays, name));

  return useless;
}

if (import.meta.main) onlyOurs('.husky');
