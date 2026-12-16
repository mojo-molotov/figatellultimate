/**
 * Gitflow, checked: the branches a pull request may join, by their names. Every merge is a squash.
 *
 *     feature/<name> ──┐
 *     dependabot/…   ──┴──> dev ── its content, on top of main ──> batch/<date> ───────┐
 *                            ^                                     release/<version> ──┼──> main
 *                            │                                     hotfix/<name> ──────┘      │
 *                            └──────────── feature/<name>, the same commit picked <───────────┘
 *
 * Key design decisions:
 *     - Squash merges only, the repository's one merge method: a commit per pull request, on both branches. `main` and
 *       `dev` then share no history git could merge by, so neither ever joins the other: a batch starts from `main`
 *       and takes the content of `dev` whole, and what `main` gained is picked into `dev` by a feature branch.
 *     - `main` holds what is stable, published or not: it is fed by batches named by their date, and publishing is a
 *       decision of its own, on a release branch. Rejected: feeding `main` by releases alone, which asks for a
 *       version number each time `dev` is ready.
 *     - The check reads names only, in CI, where nobody can skip it. The `pre-push` hook (`.husky/pre-push`) refuses a
 *       direct push to `main` or `dev` sooner, on the machine.
 *     - `dev` is the repository's default branch: GitHub takes Dependabot's configuration and the weekly workflows
 *       from that branch, and would read them in the last batch's state on `main`.
 *
 * Invariants, checked by `__tests__/gitflow.test.ts`:
 *     - Only `batch/*`, `release/*` and `hotfix/*` reach `main`; `main` and `dev` never join each other.
 *     - A branch that is none of gitflow's is refused, whatever it targets.
 *
 * Limitations:
 *     - Nothing checks that a hotfix was picked into `dev`: a batch that forgot it would take it away from `main`.
 */
const NAME = '[a-z0-9]+(?:[.-][a-z0-9]+)*';

const FEATURE = new RegExp(`^feature/${NAME}$`);
const BATCH = /^batch\/\d{4}-\d{2}-\d{2}(?:-\d+)?$/;
const RELEASE = /^release\/\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/;
const HOTFIX = new RegExp(`^hotfix/${NAME}$`);
const DEPENDABOT = /^dependabot\//;

const JOINS: Readonly<Record<string, readonly RegExp[]>> = {
  dev: [FEATURE, DEPENDABOT],
  main: [BATCH, RELEASE, HOTFIX],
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

  if (joining === undefined) return `"${base}" takes no pull request: target "dev", or "main" for a batch.`;

  if (joining.some((pattern) => pattern.test(head))) return undefined;

  if (base === 'main' && FEATURE.test(head))
    return `"${head}" cannot join "main": a feature joins "dev" (gh pr edit --base dev).`;

  return base === 'main'
    ? `"${head}" cannot join "main": only batch/<date>, release/<version> and hotfix/<name> do.`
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
