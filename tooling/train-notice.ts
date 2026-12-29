/**
 * Tells the author of a pull request to `dev` that it arrives on a train, and marks what does arrive by one:
 *
 *     CI green ──> train-notice.yml ──> the open pull requests to dev on that commit ──┬─ a train, main ──> a status
 *                                                                                      └─ any other ──────> a comment
 *
 * Key design decisions:
 *     - A comment, never a red check: nothing is wrong with a pull request that waits for its train, and a failure
 *       would tell its author the opposite.
 *     - It comes once CI is green, when the merge button invites to skip the train, and says nothing that a later push
 *       makes false: written once, it is only edited when its text changes here.
 *     - The status `ARRIVAL` is given to trains and to the back-merge of `main` alone. Required on `dev`, GitHub shows
 *       it as expected, in yellow, on any other pull request, and holds the merge. Rejected: a pending status on those,
 *       which `gh pr checks --watch` would wait for without end.
 *     - The workflow runs `dev`'s copy of this file after CI, and is given a commit's SHA alone: the pull request, a
 *       fork's included, is looked up on GitHub, its code never checked out. Rejected: `pull_request_target`, which
 *       the .claude/rules/workflows-and-secrets.md skill refuses.
 *     - A pull request that a person must read (`pr-trust.ts`) says so in the same comment, with the reasons, and is
 *       still no red check. A push that changes them edits the comment, once its CI is green.
 *     - No dependency: that workflow installs none.
 *
 * Invariants, checked by `__tests__/train-notice.test.ts`:
 *     - A fork's branch gets no arrival, whatever its name: anyone can call theirs `main` or `train/<date>`.
 *     - A pull request has one comment at most, and one written by a person is never edited.
 *
 * Limitations:
 *     - The merge is held only because `dev` requires `ARRIVAL`, a setting of the repository: without it the comment
 *       explains, and nothing prevents.
 */
import { execFileSync } from 'node:child_process';

import { isTrain } from './gitflow.ts';
import { originOf, rowsOf, trustOf, type GhText as Gh } from './pr-trust.ts';

/** The status of what may join `dev`: named to read well both while GitHub waits for it and once it is there. */
export const ARRIVAL = 'Joins dev on a train';

const MARKER = '<!-- train-notice -->';
const GUIDE = 'https://github.com/mojo-molotov/figatellultimate/blob/dev/CONTRIBUTING.md#gitflow-and-branches';

/** What the author reads. */
export const NOTICE = `${MARKER}
**This pull request joins \`dev\` on a train, not by its own merge button.** There is nothing for you to do.

Once its checks are green, a maintainer moves it to a \`train/<date>\` branch, alone or with others. The train is reviewed whole, then merged into \`dev\`.

Maintainers: please board it with \`node tooling/train.ts\` rather than merge it here. [How our branches work](${GUIDE}).`;

const runGh: Gh = (args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/**
 * What the author reads when a person must read their pull request first.
 *
 * @param reasons - Why, as `trustOf` gives them.
 * @returns The whole comment; `NOTICE` alone without a reason.
 */
export const noticeOf = (reasons: readonly string[]): string =>
  reasons.length === 0
    ? NOTICE
    : `${NOTICE}

**A maintainer must read it before it boards**, and approve its last commit on GitHub. A new contributor's pull request always goes through this, and so does a commit whose author nothing proves:

${reasons.map((reason) => `- ${reason}`).join('\n')}`;

/**
 * Comments on the pull requests to `dev` whose head is this commit, or marks the commit when it arrives by train.
 *
 * @param sha - The commit whose CI is green.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns A line per pull request, saying what was done.
 * @throws When the SHA is not a full one, or when GitHub refuses a call.
 *
 * @example
 * notify('0d11dcae44268c245d820a78e5bbc680c5a366c3'); // ['#872: told']
 */
export function notify(sha: string, gh: Gh = runGh): readonly string[] {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`"${sha}" is not the full SHA of a commit.`);

  const pulls = rowsOf(
    gh([
      'api',
      '--paginate',
      'repos/{owner}/{repo}/pulls?state=open&base=dev&per_page=100',
      '--jq',
      `.[] | select(.head.sha == "${sha}") | [.number, .head.ref, .head.repo.full_name == .base.repo.full_name] | tojson`,
    ]),
  );

  return pulls.map(([number = '', head = '', own]) => {
    if (own === 'true' && (isTrain(head) || head === 'main')) {
      gh([
        'api',
        `repos/{owner}/{repo}/statuses/${sha}`,
        '-f',
        'state=success',
        '-f',
        `context=${ARRIVAL}`,
        '-f',
        `target_url=${GUIDE}`,
        '--silent',
      ]);

      return `#${number}: arrives`;
    }

    const comments = `repos/{owner}/{repo}/issues/${number}/comments`;

    const [written] = rowsOf(
      gh([
        'api',
        '--paginate',
        `${comments}?per_page=100`,
        '--jq',
        `.[] | select(.user.login == "github-actions[bot]" and (.body | startswith("${MARKER}"))) | [.id, .body] | tojson`,
      ]),
    );

    const notice = noticeOf(trustOf(originOf(number, gh)).reasons);

    if (written === undefined) {
      gh(['api', comments, '-f', `body=${notice}`, '--silent']);

      return `#${number}: told`;
    }

    const [id = '', body] = written;

    if (body === notice) return `#${number}: told already`;

    gh(['api', '-X', 'PATCH', `repos/{owner}/{repo}/issues/comments/${id}`, '-f', `body=${notice}`, '--silent']);

    return `#${number}: told again`;
  });
}

if (import.meta.main) {
  const [sha] = process.argv.slice(2);

  if (sha === undefined) {
    process.stderr.write('Usage: node tooling/train-notice.ts <SHA of the commit whose CI is green>\n');
    process.exitCode = 2;
  } else process.stdout.write(`${notify(sha).join('\n') || 'No open pull request to dev on this commit.'}\n`);
}
