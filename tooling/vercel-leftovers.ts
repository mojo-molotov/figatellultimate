/**
 * The Vercel deployments a merged Dependabot pull request leaves behind: lists them, and deletes them on request.
 *
 *     pnpm vercel:leftovers <pull request>            list
 *     pnpm vercel:leftovers <pull request> --delete   then delete
 *
 * Key design decisions:
 *     - It goes through the `vercel` command, signed in on the machine: no token is read nor asked for.
 *     - What protects a deployment wins over what condemns it, and any doubt keeps it: a production target, the
 *       deployment production serves, the project's latest one, another branch, another pull request.
 *
 * Invariants, checked by `__tests__/vercel-leftovers.test.ts`:
 *     - A production deployment and the project's latest deployment are never listed, whatever their branch says.
 */
import { execFileSync } from 'node:child_process';

import * as v from 'valibot';

const PROJECT = 'figatellultimate';

const Deployment = v.object({
  uid: v.string(),
  url: v.optional(v.string(), ''),
  created: v.number(),
  target: v.nullish(v.string()),
  meta: v.optional(v.object({ githubCommitRef: v.optional(v.string()), githubPrId: v.optional(v.string()) }), {}),
});

const Page = v.object({
  deployments: v.array(Deployment),
  pagination: v.optional(v.object({ next: v.nullish(v.number()) })),
});

const Project = v.object({ targets: v.object({ production: v.object({ id: v.string() }) }) });

const PullRequest = v.object({
  number: v.number(),
  headRefName: v.string(),
  state: v.string(),
  author: v.object({ login: v.string() }),
});

/** A deployment, as Vercel lists it. */
export type VercelDeployment = v.InferOutput<typeof Deployment>;

/**
 * The deployments that belong to a Dependabot pull request alone.
 *
 * @param deployments - Every deployment of the project.
 * @param pull - The pull request: its number and its branch.
 * @param production - The id of the deployment production serves.
 * @returns The ones to delete, none when the branch is not Dependabot's.
 *
 * @example
 * leftoversOf(deployments, { number: 44, branch: 'dependabot/npm_and_yarn/next-16.5.0' }, 'dpl_served');
 */
export function leftoversOf(
  deployments: readonly VercelDeployment[],
  pull: { readonly number: number; readonly branch: string },
  production: string,
): readonly VercelDeployment[] {
  if (!pull.branch.startsWith('dependabot/')) return [];

  const latest = Math.max(...deployments.map(({ created }) => created));

  return deployments.filter(
    ({ uid, target, created, meta }) =>
      uid !== production &&
      created !== latest &&
      (target === null || target === undefined) &&
      meta.githubCommitRef === pull.branch &&
      meta.githubPrId === String(pull.number),
  );
}

const VERCEL_VERSION = '69.6.0';
const DEPENDABOT_LOGINS = new Set(['app/dependabot', 'dependabot[bot]']);

/** True only for Dependabot's actual GitHub bot logins (never arbitrary usernames containing "dependabot"). */
export const isDependabotAuthor = (login: string): boolean => DEPENDABOT_LOGINS.has(login);

const run = (command: string, args: readonly string[]): string =>
  execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });

const vercel = (...args: readonly string[]): string =>
  run('npx', ['--yes', `vercel@${VERCEL_VERSION}`, 'api', ...args, '--raw']);

/** Every deployment of the project, page after page. */
function allDeployments(): readonly VercelDeployment[] {
  const all: VercelDeployment[] = [];
  let until: number | null | undefined;

  do {
    const before = typeof until === 'number' ? ['-q', `until=${String(until)}`] : [];
    const answer = vercel('/v7/deployments', '-q', `projectId=${PROJECT}`, '-q', 'limit=100', ...before);
    const page = v.parse(Page, JSON.parse(answer));

    all.push(...page.deployments);
    until = page.pagination?.next;
  } while (typeof until === 'number');

  return all;
}

if (import.meta.main) {
  const [number = '', flag] = process.argv.slice(2);

  if (!/^\d+$/.test(number) || (flag !== undefined && flag !== '--delete')) {
    process.stderr.write('Usage: pnpm vercel:leftovers <pull request number> [--delete]\n');
    process.exitCode = 2;
  } else {
    const view = run('gh', ['pr', 'view', number, '--json', 'number,headRefName,state,author']);
    const pull = v.parse(PullRequest, JSON.parse(view));

    if (pull.state !== 'MERGED' || !isDependabotAuthor(pull.author.login)) {
      process.stderr.write(`#${number} is not a merged pull request of Dependabot: nothing is deleted.\n`);
      process.exitCode = 1;
    } else {
      const { targets } = v.parse(Project, JSON.parse(vercel(`/v9/projects/${PROJECT}`)));

      const leftovers = leftoversOf(
        allDeployments(),
        { number: pull.number, branch: pull.headRefName },
        targets.production.id,
      );

      if (leftovers.length === 0) process.stdout.write(`#${number}: no deployment left.\n`);

      for (const { uid, url } of leftovers) {
        if (flag === '--delete') vercel(`/v13/deployments/${uid}`, '-X', 'DELETE', '--dangerously-skip-permissions');

        process.stdout.write(`#${number}: ${flag === '--delete' ? 'deleted' : 'would delete'} ${uid} ${url}\n`);
      }
    }
  }
}
