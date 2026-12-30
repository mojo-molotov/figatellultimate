/**
 * Gitflow, checked: the branches a pull request may join, by their names.
 *
 *     feature/<name> ─┐ (squash)
 *     fix/<name> ─────┴──> train/<date> ────────────┬──> dev ──> batch/<date> ───────┐ (merge commit)
 *     dependabot/… ──────> train/dependabot-<date> ─┘     ^      release/<version> ──┼──> main
 *     wagon/<name> ──────> the train it starts from       │      changeset-release/* ┤      │
 *                                                         │      hotfix/<name> ──────┘      │
 *                                                         └───────── merge commit <─────────┘
 *
 * Key design decisions:
 *     - Squash merges for `feature/<name>`, `fix/<name>`, `wagon/<name>` and `dependabot/…` keep `dev` at one commit
 *       per pull request, and a merge commit for `train/<date>` keeps those it carries apart. Merge commits for
 *       `batch/<date>`, `release/<version>`, `changeset-release/*`, `hotfix/<name>` and `main` back-merges keep a
 *       shared history between `main` and `dev`, avoiding false conflicts on subsequent batches and releases.
 *     - `main` holds what is stable, published or not: it is fed by batches named by their date (which also trigger
 *       Vercel previews), and publishing is a decision of its own, on a release branch. Rejected: feeding `main` by
 *       releases alone, which asks for a version number each time `dev` is ready, or pushing `dev` straight to `main`,
 *       which would skip the batch preview.
 *     - Pull requests join `dev` on a `train/<date>`, which is tested and reviewed whole: each merge into `dev` starts
 *       its CI and every report it touches, and each review costs its passes; a train has them once. Rejected:
 *       GitHub's merge queue, which a repository owned by a person cannot have.
 *     - Dependabot's updates have trains of their own, `train/dependabot-<date>`: an update that breaks something holds
 *       up no work of ours, and a fault met on `dev` is known to come from an update or from our code.
 *     - `wagon/<name>` is work done on a train already open, a finding of its review above all: it starts from the
 *       train, so it holds the other passengers' commits, and must never reach `dev` by itself. A name of its own lets
 *       this check refuse it there. Rejected: `fix/<name>` for both, which says neither where a branch starts nor
 *       where it goes. A batch has no such branch: it carries no change of its own, and starts again from `dev`.
 *     - The check reads names only, in CI, where nobody can skip it. The `pre-push` hook (`.husky/pre-push`) refuses a
 *       direct push to `main`, `dev` or a train sooner, on the machine.
 *     - A fork's branch keeps the name its author gave it: the squash leaves none of it in `dev`, and a red check on a
 *       name closed a good first contribution. Only the names that mean something here are refused.
 *     - `dev` is the repository's default branch: GitHub takes Dependabot's configuration and the weekly workflows
 *       from that branch, and would read them in the last batch's state on `main`.
 *
 * Invariants, checked by `__tests__/gitflow.test.ts`, for this repository's own branches unless a fork is named:
 *     - Only `batch/*`, `release/*`, `changeset-release/*` and `hotfix/*` reach `main`; `dev` never joins directly.
 *     - Only `feature/*`, `fix/*`, `dependabot/*`, `train/*` and `main` reach `dev`; any other branch is refused.
 *     - A train takes `feature/*`, `fix/*` and `wagon/*` alone, a Dependabot train `dependabot/*` and `wagon/*` alone,
 *       and neither reaches `main`.
 *     - A `wagon/*` joins a train, and nothing else.
 *     - A fork's branch joins `dev` and an ordinary train alone, never under a reserved name, whatever its case.
 *
 * Limitations:
 *     - A feature's pull request targets `dev` until it boards, so that its CI runs: this check lets it join `dev`,
 *       and `tooling/train-notice.ts` tells its author that it takes a train.
 *     - A wagon is known by its name, not by the train it started from: opened against the other kind of train, it
 *       would bring its passengers there. The review of that train sees them.
 *     - GitHub runs no check when a pull request changes target: `tooling/train.ts`, which boards, runs this one.
 *     - Nothing checks that a release or hotfix on `main` was merged back into `dev` before the next batch, nor which
 *       merge method (squash vs merge commit) was selected on GitHub.
 */
const NAME = '[a-z0-9]+(?:[.-][a-z0-9]+)*';

const FEATURE = new RegExp(`^feature/${NAME}$`);
const FIX = new RegExp(`^fix/${NAME}$`);
const WAGON = new RegExp(`^wagon/${NAME}$`);
const BATCH = /^batch\/\d{4}-\d{2}-\d{2}(?:-\d+)?$/;
const TRAIN = /^train\/\d{4}-\d{2}-\d{2}(?:-\d+)?$/;
const DEPENDABOT_TRAIN = /^train\/dependabot-\d{4}-\d{2}-\d{2}(?:-\d+)?$/;
const RELEASE = /^release\/\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/;
const HOTFIX = new RegExp(`^hotfix/${NAME}$`);
const CHANGESET_RELEASE = new RegExp(`^changeset-release/${NAME}$`);
const DEPENDABOT = /^dependabot\//;
const MAIN = /^main$/;

/** Names that open a door here. Any case: GitHub's workflow expressions compare without it. */
const RESERVED = /^(?:train|wagon|dependabot|batch|release|changeset-release|hotfix)\//i;

const JOINS: Readonly<Record<string, readonly RegExp[]>> = {
  dev: [FEATURE, FIX, DEPENDABOT, TRAIN, DEPENDABOT_TRAIN, MAIN],
  main: [BATCH, RELEASE, CHANGESET_RELEASE, HOTFIX],
};

/** What a train carries to `dev`. */
const PASSENGERS: readonly RegExp[] = [FEATURE, FIX, WAGON];

/** What a Dependabot train carries. */
const UPDATES: readonly RegExp[] = [DEPENDABOT, WAGON];

/**
 * Whether a branch is a train of Dependabot's updates.
 *
 * @param branch - Its name.
 * @returns `true` for `train/dependabot-<date>`.
 *
 * @example
 * isDependabotTrain('train/dependabot-2026-12-22'); // true
 */
export const isDependabotTrain = (branch: string): boolean => DEPENDABOT_TRAIN.test(branch);

/**
 * Whether a branch is a train, of our work or of Dependabot's updates.
 *
 * @param branch - Its name.
 * @returns `true` for `train/<date>` and `train/dependabot-<date>`.
 *
 * @example
 * isTrain('train/2026-12-22'); // true
 */
export const isTrain = (branch: string): boolean => TRAIN.test(branch) || isDependabotTrain(branch);

/**
 * Why a pull request does not follow gitflow.
 *
 * @param head - The branch to merge.
 * @param base - The branch it targets.
 * @param fork - Whether the branch is in someone else's copy of the repository.
 * @returns What is wrong and how to fix it, `undefined` when the pull request follows gitflow.
 *
 * @example
 * gitflowProblem('feature/series', 'dev'); // undefined
 * gitflowProblem('feature/series', 'main'); // '"feature/series" cannot join "main": …'
 * gitflowProblem('patch-1', 'dev', true); // undefined
 */
export function gitflowProblem(head: string, base: string, fork = false): string | undefined {
  if (fork) {
    if (base !== 'dev' && !TRAIN.test(base))
      return `"${head}" cannot join "${base}": a fork's pull request targets "dev" (gh pr edit --base dev).`;

    return RESERVED.test(head)
      ? `"${head}" cannot join "${base}": this repository uses that prefix for its own branches. Any other name will do.`
      : undefined;
  }

  const joining = TRAIN.test(base) ? PASSENGERS : isDependabotTrain(base) ? UPDATES : JOINS[base];

  if (joining === undefined) return `"${base}" takes no pull request: target "dev", or "main" for a batch.`;

  if (joining.some((pattern) => pattern.test(head))) return undefined;

  if (WAGON.test(head))
    return `"${head}" cannot join "${base}": it starts from a train and holds its passengers, so it joins that train alone (gh pr edit --base train/<date>).`;

  if (isDependabotTrain(base))
    return `"${head}" cannot join "${base}": a Dependabot train takes dependabot/… and wagon/<name> alone; target "dev", then a train/<date>.`;

  if (TRAIN.test(base) && DEPENDABOT.test(head))
    return `"${head}" cannot join "${base}": Dependabot's updates have their own trains, train/dependabot-<date>.`;

  if (TRAIN.test(base))
    return `"${head}" cannot join "${base}": a train takes feature/<name>, fix/<name> and wagon/<name> alone; target "dev".`;

  if (base === 'main' && FEATURE.test(head))
    return `"${head}" cannot join "main": a feature joins "dev" (gh pr edit --base dev).`;

  return base === 'main'
    ? `"${head}" cannot join "main": only batch/<date>, release/<version>, changeset-release/* and hotfix/<name> do.`
    : `"${head}" cannot join "dev": name the branch feature/<name> or fix/<name>, in lowercase letters, digits and hyphens, or back-merge from "main".`;
}

if (import.meta.main) {
  const [head, base, option] = process.argv.slice(2);

  if (head === undefined || base === undefined || (option !== undefined && option !== '--fork')) {
    process.stderr.write('Usage: node tooling/gitflow.ts <branch to merge> <branch it targets> [--fork]\n');
    process.exitCode = 2;
  } else {
    const problem = gitflowProblem(head, base, option === '--fork');

    if (problem !== undefined) {
      process.stderr.write(`${problem}\n`);
      process.exitCode = 1;
    }
  }
}
