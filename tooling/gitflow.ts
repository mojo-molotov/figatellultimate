/**
 * Gitflow, checked: the branches a pull request may join, by their names. Every merge is a squash.
 *
 *     feature/<name> ──┐
 *     dependabot/…   ──┴──> dev ── its content, on top of main ──> release/<version> ──┐
 *                            ^                                                         ├──> main
 *                            │                                     hotfix/<name>     ──┘      │
 *                            └──────────── feature/<name>, the same fix picked <──────────────┘
 *
 * Key design decisions:
 *     - Squash merges only, the repository's one merge method: a commit per pull request, on both branches. `main` and
 *       `dev` then share no history git could merge by, so neither ever joins the other: a release starts from `main`
 *       and takes the content of `dev` whole, and what `main` gained is picked into `dev` by a feature branch.
 *     - The check reads names only, in CI, where nobody can skip it. The `pre-push` hook (`.husky/pre-push`) refuses a
 *       direct push to `main` or `dev` sooner, on the machine.
 *     - Dependabot joins `dev`, its target branch. Its security updates ignore that setting and always aim at the
 *       default branch, so `main` takes them as it takes a hotfix.
 *
 * Invariants, checked by `__tests__/gitflow.test.ts`:
 *     - Only `release/*`, `hotfix/*` and Dependabot's branches reach `main`; `main` and `dev` never join each other.
 *     - A branch that is none of gitflow's is refused, whatever it targets.
 *
 * Limitations:
 *     - Nothing checks that a hotfix was picked into `dev`: a release that forgot it would take it away from `main`.
 */
const NAME = '[a-z0-9]+(?:[.-][a-z0-9]+)*';

const FEATURE = new RegExp(`^feature/${NAME}$`);
const RELEASE = /^release\/\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/;
const HOTFIX = new RegExp(`^hotfix/${NAME}$`);
const DEPENDABOT = /^dependabot\//;

const JOINS: Readonly<Record<string, readonly RegExp[]>> = {
  dev: [FEATURE, DEPENDABOT],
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
 * gitflowProblem('feature/series', 'dev'); // undefined
 * gitflowProblem('feature/series', 'main'); // '"feature/series" cannot join "main": …'
 */
export function gitflowProblem(head: string, base: string): string | undefined {
  const joining = JOINS[base];

  if (joining === undefined) return `"${base}" takes no pull request: target "dev", or "main" for a release.`;

  if (joining.some((pattern) => pattern.test(head))) return undefined;

  if (base === 'main' && FEATURE.test(head))
    return `"${head}" cannot join "main": a feature joins "dev" (gh pr edit --base dev).`;

  return base === 'main'
    ? `"${head}" cannot join "main": only release/<version> and hotfix/<name> do.`
    : `"${head}" cannot join "dev": name the branch feature/<name>, in lowercase letters, digits and hyphens.`;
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
