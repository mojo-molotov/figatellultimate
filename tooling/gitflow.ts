/**
 * Gitflow, checked: the branches a pull request may join, by their names.
 *
 *     feature/<name> ──┐ squash
 *     dependabot/…   ──┴──────────> develop ──> release/<version> ──┐ merge commit
 *                                      ^                            ├──> main
 *                                      │        hotfix/<name>     ──┘      │
 *                                      └──────────── main <────────────────┘ merge commit
 *
 * Key design decisions:
 *     - `main` comes back to `develop` by a pull request of its own, rather than merging each release or hotfix twice:
 *       one merge carries whatever `main` gained, and the two branches share their history.
 *     - The check reads names only, in CI, where nobody can skip it. The `pre-push` hook (`.husky/pre-push`) refuses a
 *       direct push to `main` or `develop` sooner, on the machine.
 *     - Dependabot joins `develop`, its target branch. Its security updates ignore that setting and always aim at the
 *       default branch, so `main` takes them as it takes a hotfix.
 *
 * Invariants, checked by `__tests__/gitflow.test.ts`:
 *     - Only `release/*`, `hotfix/*` and Dependabot's security updates reach `main`.
 *     - A branch that is none of gitflow's is refused, whatever it targets.
 *
 * Limitations:
 *     - The merge method is not checked: a release squashed into `main` loses the history it shares with `develop`.
 */
const NAME = '[a-z0-9]+(?:[.-][a-z0-9]+)*';

const FEATURE = new RegExp(`^feature/${NAME}$`);
const RELEASE = /^release\/\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/;
const HOTFIX = new RegExp(`^hotfix/${NAME}$`);
const DEPENDABOT = /^dependabot\//;

const JOINS: Readonly<Record<string, readonly RegExp[]>> = {
  develop: [FEATURE, DEPENDABOT, /^main$/],
  main: [RELEASE, HOTFIX, DEPENDABOT],
};

/**
 * Why a pull request does not follow gitflow.
 *
 * @param head - The branch to merge.
 * @param base - The branch it targets.
 * @returns What is wrong and how to fix it, `undefined` when the pull request follows gitflow.
 *
 * @example
 * gitflowProblem('feature/series', 'develop'); // undefined
 * gitflowProblem('feature/series', 'main'); // '"feature/series" cannot join "main": …'
 */
export function gitflowProblem(head: string, base: string): string | undefined {
  const joining = JOINS[base];

  if (joining === undefined) return `"${base}" takes no pull request: target "develop", or "main" for a release.`;

  if (joining.some((pattern) => pattern.test(head))) return undefined;

  if (base === 'main' && FEATURE.test(head))
    return `"${head}" cannot join "main": a feature joins "develop" (gh pr edit --base develop).`;

  return base === 'main'
    ? `"${head}" cannot join "main": only release/<version> and hotfix/<name> do.`
    : `"${head}" cannot join "develop": name the branch feature/<name>, in lowercase letters, digits and hyphens.`;
}

if (import.meta.main) {
  const [head, base] = process.argv.slice(2);

  if (head === undefined || base === undefined) {
    process.stderr.write('Usage: node tooling/gitflow.ts <branch to merge> <branch it targets>\n');
    process.exitCode = 2;
  } else {
    const problem = gitflowProblem(head, base);

    if (problem !== undefined) {
      process.stderr.write(`${problem}\n`);
      process.exitCode = 1;
    }
  }
}
