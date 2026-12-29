/**
 * Says whether a person must read a pull request before it boards a train, and why:
 *
 *     node tooling/pr-trust.ts <pull request> [<pull request> ...]
 *
 *     GitHub (gh) ──> author, commits, approvals ──> reasons ──┬─ none ─────────────────────> nothing to do
 *                                                              ├─ approved at this head ────> a person has read it
 *                                                              └─ otherwise ────────────────> `train.ts` refuses
 *
 * Key design decisions:
 *     - Trust lifts the approval, never the checks: a friend's account can be stolen, so their commits are held to the
 *       same signatures, and what their pull request changes is read like anyone's.
 *     - Who else is trusted is each machine's choice, in its own git configuration (`TRUST_KEY`): no pull request can
 *       add its author there, and the list grows one person at a time.
 *     - An account is its number on GitHub, never its name: a login can be given up, then taken by someone else, and
 *       git lets anyone write any author on a commit.
 *     - A commit counts as ours when the signature is a maintainer's, or when GitHub signed what a known account did
 *       there. "Verified" alone proves only that the signer signed: they may have written another author's name.
 *     - The approval is GitHub's own, for the head that boards: a push after it asks for another.
 *     - What a stranger writes (a name, a title) is never repeated here: it would reach a public comment and the
 *       agents that read this output. Only a login, whose letters GitHub limits, and the start of a SHA are.
 *     - The reasons accuse nobody: the author reads them in a public comment. That the code may be malicious
 *       is said to the maintainer, in the terminal.
 *     - No dependency: `train-notice.yml` runs this file and installs none.
 *
 * Invariants, checked by `__tests__/pr-trust.test.ts`:
 *     - What GitHub does not describe is refused, never trusted.
 *     - Only a maintainer's approval counts, and only for the current head. An account trusted on one machine
 *       approves nothing.
 *
 * Limitations:
 *     - Local agents use the maintainer's account, so their approval would look like a person's: only the gitflow
 *       skill forbids it to them.
 *     - A merge made by hand on GitHub does not come through here.
 *     - GitHub signs what is done on its site: a stolen session, unlike a stolen token that pushes, may pass for its
 *       owner. Only reading the change finds that one.
 *     - It judges who wrote the code, never the code: reading that is the `agent-code-review` skill's.
 */
import { execFileSync, spawnSync } from 'node:child_process';

/** An account whose name is worth borrowing. */
interface Account {
  /** Its number on GitHub, which nobody else can take. */
  readonly id: string;
  readonly login: string;
  /** The other names its commits bear. */
  readonly names: readonly string[];
  /** Whether its approval counts: a person who maintains this repository. */
  readonly approves: boolean;
}

/** The accounts whose work boards without another person's approval, once its commits are proved to be theirs. */
const KNOWN: readonly Account[] = [
  { id: '254146703', login: 'mojo-molotov', names: ['Igor Casanova', 'Игорь Казанова'], approves: true },
  { id: '336250076', login: 'kokatrix-wq', names: [], approves: true },
  { id: '49699333', login: 'dependabot', names: ['dependabot[bot]'], approves: false },
];

/** Where a machine keeps the numbers of the other accounts it trusts. */
const TRUST_KEY = 'figatellultimate.trusted';

/** Nobody but the accounts above. */
const NOBODY: ReadonlySet<string> = new Set();

/** GitHub gives no more commits at once. */
const MAX_COMMITS = 100;

/** A commit of a pull request, as GitHub describes it. */
export interface Commit {
  readonly sha: string;
  /** The account its author's address belongs to; empty when there is none. */
  readonly authorId: string;
  readonly authorName: string;
  /** Whether GitHub verified its signature. */
  readonly verified: boolean;
  /** The account that signed; empty when there is none. */
  readonly signerId: string;
  /** Whether GitHub signed it, for a change made on its site. */
  readonly byGitHub: boolean;
}

/** Who made a pull request, and who approved it. */
export interface Origin {
  readonly head: string;
  readonly authorId: string;
  readonly login: string;
  /** The name its author shows. */
  readonly name: string;
  /** How many commits it has, those GitHub did not list included. */
  readonly total: number;
  readonly commits: readonly Commit[];
  /** The last opinion of each reviewer, and the commit it was given on. */
  readonly reviews: readonly { readonly reviewerId: string; readonly state: string; readonly sha: string }[];
}

/** What to do with a pull request. */
export interface Trust {
  /** Why a person must read it; none when nobody has to. */
  readonly reasons: readonly string[];
  /** Whether a maintainer approved the current head. */
  readonly approved: boolean;
}

/** Runs `gh` with these arguments and gives what it prints; throws when it fails. */
export type GhText = (args: readonly string[]) => string;

const runGh: GhText = (args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/** A name without what the eye skips: case, accents, punctuation, and the digits that pass for letters. */
const fold = (name: string): string =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]/gu, '')
    .replaceAll('0', 'o')
    .replaceAll(/[1i]/g, 'l');

/** How many letters to add, remove or replace to go from one text to the other. */
function distance(from: string, to: string): number {
  let row = Array.from({ length: to.length + 1 }, (_, index) => index);

  for (const [line, letter] of Array.from(from).entries()) {
    const next = [line + 1];

    for (const [column, other] of Array.from(to).entries())
      next.push(
        Math.min((next[column] ?? 0) + 1, (row[column + 1] ?? 0) + 1, (row[column] ?? 0) + (letter === other ? 0 : 1)),
      );

    row = next;
  }

  return row.at(-1) ?? 0;
}

/** The known account that this name, borne by another account, would pass for. */
const resembled = (id: string, name: string): Account | undefined =>
  KNOWN.find(
    (account) =>
      account.id !== id && [account.login, ...account.names].some((known) => distance(fold(name), fold(known)) <= 1),
  );

const knownOf = (id: string): Account | undefined => KNOWN.find((account) => account.id === id);

/** What is wrong with a commit; nothing when a trusted account vouches for it, or a stranger for their own work. */
function commitProblem(
  { sha, authorId, authorName, verified, signerId, byGitHub }: Commit,
  isOurs: boolean,
  isTrusted: (id: string) => boolean,
): string | undefined {
  const isSigned = verified && isTrusted(byGitHub ? authorId : signerId);

  if (isSigned) return undefined;

  const commit = `Commit ${sha.slice(0, 9)}`;
  const claimed = knownOf(authorId) ?? resembled(authorId, authorName);
  const proved = verified && claimed !== undefined && (byGitHub ? authorId : signerId) === claimed.id;

  if (claimed !== undefined && !proved)
    return `${commit} bears the name of ${claimed.login}, and no signature of theirs proves it: ask them elsewhere than in the pull request.`;

  if (!verified) return `${commit} has no verified signature: nothing proves who wrote it.`;

  // In a stranger's pull request, their own signature is in order: its author is a reason already.
  return isOurs ? `${commit} is signed for an account nobody trusts here.` : undefined;
}

/**
 * Why a person must read a pull request, and whether a maintainer did.
 *
 * @param origin - The pull request, as `originOf` reads it.
 * @param local - The numbers of the accounts that this machine trusts as well.
 * @returns Every reason, and whether the current head is approved.
 *
 * @example
 * trustOf({ ...origin, login: 'someone', authorId: '1' }).reasons; // ['Its author, someone, is not a known …']
 */
export function trustOf(
  { head, authorId, login, name, total, commits, reviews }: Origin,
  local: ReadonlySet<string> = NOBODY,
): Trust {
  const reasons: string[] = [];
  const isTrusted = (id: string): boolean => knownOf(id) !== undefined || (id !== '' && local.has(id));
  const isOurs = isTrusted(authorId);

  if (!isOurs) {
    reasons.push(`Its author, ${login}, is not a known contributor.`);

    const model =
      knownOf(authorId) === undefined ? (resembled(authorId, login) ?? resembled(authorId, name)) : undefined;

    if (model !== undefined)
      reasons.push(`${login} is another account than ${model.login}, under a name that looks like theirs.`);
  }

  if (commits.length < total)
    reasons.push(`Only ${String(commits.length)} of its ${String(total)} commits could be checked.`);

  reasons.push(
    ...commits.map((commit) => commitProblem(commit, isOurs, isTrusted)).filter((problem) => problem !== undefined),
  );

  return {
    reasons,
    approved: reviews.some(
      ({ reviewerId, state, sha }) =>
        knownOf(reviewerId)?.approves === true && reviewerId !== authorId && state === 'APPROVED' && sha === head,
    ),
  };
}

/** The lines `--jq` writes, each a JSON array of texts whose shape the filter fixes. */
export function rowsOf(output: string): string[][] {
  return output
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => {
      const row: unknown = JSON.parse(line);

      return Array.isArray(row) ? row.map(String) : [];
    });
}

const QUERY = `query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      headRefOid
      author { login ... on User { databaseId name } ... on Bot { databaseId } }
      latestOpinionatedReviews(first: 100) {
        nodes { state author { ... on User { databaseId } } commit { oid } }
      }
      commits(first: ${String(MAX_COMMITS)}) {
        totalCount
        nodes {
          commit {
            oid
            author { name user { databaseId } }
            signature { isValid wasSignedByGitHub signer { databaseId } }
          }
        }
      }
    }
  }
}`;

const ROWS = `.data.repository.pullRequest
  | ["pull", .headRefOid, .author.databaseId // "", .author.login // "ghost", .author.name // "", .commits.totalCount],
    (.latestOpinionatedReviews.nodes[] | ["review", .author.databaseId // "", .state, .commit.oid // ""]),
    (.commits.nodes[].commit | ["commit", .oid, .author.user.databaseId // "", .author.name // "",
      .signature.isValid == true, .signature.signer.databaseId // "", .signature.wasSignedByGitHub == true])
  | tojson`;

/**
 * Reads who made a pull request on GitHub, without its code.
 *
 * @param number - The pull request's.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns Its author, its commits and its reviews.
 * @throws When GitHub cannot be read, or does not describe it.
 */
export function originOf(number: string, gh: GhText = runGh): Origin {
  const rows = rowsOf(
    gh([
      'api',
      'graphql',
      '-F',
      'owner={owner}',
      '-F',
      'name={repo}',
      '-F',
      `number=${number}`,
      '-f',
      `query=${QUERY}`,
      '--jq',
      ROWS,
    ]),
  );

  const [, head = '', authorId = '', login = '', name = '', total = ''] = rows.find(([kind]) => kind === 'pull') ?? [];

  if (!/^[0-9a-f]{40}$/.test(head) || !/^\d+$/.test(total))
    throw new Error(`GitHub did not say who made #${number}: nothing about it can be trusted.`);

  return {
    head,
    authorId,
    login,
    name,
    total: Number(total),
    commits: rows
      .filter(([kind]) => kind === 'commit')
      .map(([, sha = '', writer = '', writerName = '', verified, signerId = '', byGitHub]) => ({
        sha,
        authorId: writer,
        authorName: writerName,
        verified: verified === 'true',
        signerId,
        byGitHub: byGitHub === 'true',
      })),
    reviews: rows
      .filter(([kind]) => kind === 'review')
      .map(([, reviewerId = '', state = '', sha = '']) => ({ reviewerId, state, sha })),
  };
}

/**
 * The accounts this machine trusts besides those of this file.
 *
 * @returns Their numbers; none when its git configuration names nobody.
 */
const trustedHere = (): ReadonlySet<string> =>
  new Set(
    spawnSync('git', ['config', '--get-all', TRUST_KEY], { encoding: 'utf8' })
      .stdout.split(/\r?\n/)
      .filter((id) => /^\d+$/.test(id)),
  );

/** Files that run by themselves, or that a build, an install, a commit or an agent obeys. */
const RUNS_EARLY: readonly RegExp[] = [
  /(?:^|\/)(?:package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|\.npmrc|\.pnpmfile\.\w+)$/i,
  /(?:^|\/)(?:vercel|netlify|turbo|action|pyproject|lefthook|mise|\.mcp)\.(?:json|toml|ya?ml)$/i,
  /(?:^|\/)\.(?:github|husky|devcontainer|vscode|claude|agents|codex|cursor|gemini)\//i,
  /(?:^|\/)(?:claude|agents|gemini|review|skill)\.md$/i,
  /(?:^|\/)(?:tooling|scripts)\//i,
  /\.(?:config|setup)\.[cm]?[jt]s$/i,
  /\.(?:sh|bash|zsh|ps1|bat|cmd)$/i,
];

/**
 * What to read first in a pull request, whoever made it: the attacks of 2026 changed one command there.
 *
 * @param files - The paths it changes.
 * @returns Those that something runs or obeys before anyone reads them. A path with characters ours never have is
 *   not repeated, only counted: it could carry a sentence for the agent that reads this.
 *
 * @example
 * readFirst(['packages/core/src/index.ts', 'examples/next/vercel.json']); // ['examples/next/vercel.json']
 */
export function readFirst(files: readonly string[]): readonly string[] {
  const isPlain = (file: string): boolean => /^[\w./@()[\]+-]+$/.test(file);
  const odd = files.filter((file) => !isPlain(file)).length;

  return [
    ...files.filter((file) => isPlain(file) && RUNS_EARLY.some((pattern) => pattern.test(file))),
    ...(odd === 0 ? [] : [`${String(odd)} more, with unusual characters in the path`]),
  ];
}

/**
 * Why a pull request may not board yet for want of a person's review.
 *
 * @param number - The pull request's.
 * @param head - The head that would board.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @param local - The numbers of the accounts that this machine trusts as well.
 * @returns Every reason, then what to do; none when nobody has to read it, or when a maintainer approved this head.
 * @throws When GitHub cannot be read.
 */
export function trustProblems(
  number: string,
  head: string,
  gh: GhText = runGh,
  local: ReadonlySet<string> = trustedHere(),
): readonly string[] {
  const origin = originOf(number, gh);

  if (origin.head !== head) return [`Its head is ${origin.head} now, not ${head}: start again.`];

  const { reasons, approved } = trustOf(origin, local);

  if (reasons.length === 0 || approved) return [];

  return [
    ...reasons,
    knownOf(origin.authorId) !== undefined || local.has(origin.authorId)
      ? 'Ask its author, elsewhere than on GitHub, whether these commits are theirs. If so, they sign them and push again, or another maintainer approves this head; if not, see SECURITY.md.'
      : `A person must read ${head} as potentially malicious (the agent-code-review skill), then approve it on GitHub themselves. An agent never approves.`,
  ];
}

if (import.meta.main) {
  const numbers = process.argv.slice(2);

  if (numbers.length === 0 || !numbers.every((number) => /^\d+$/.test(number))) {
    process.stderr.write('Usage: node tooling/pr-trust.ts <pull request> [<pull request> ...]\n');
    process.exitCode = 2;
  } else
    for (const number of numbers)
      try {
        const origin = originOf(number);
        const { reasons, approved } = trustOf(origin, trustedHere());

        const files = readFirst(
          runGh(['api', '--paginate', `repos/{owner}/{repo}/pulls/${number}/files`, '--jq', '.[].filename'])
            .split(/\r?\n/)
            .filter((file) => file !== ''),
        );

        const verdict =
          reasons.length === 0
            ? 'no review needed'
            : approved
              ? 'approved'
              : 'A PERSON MUST READ IT, as potentially malicious';

        process.stdout.write(`#${number} at ${origin.head}: ${verdict}\n`);

        for (const reason of reasons) process.stdout.write(`  - ${reason}\n`);

        if (files.length > 0) process.stdout.write(`  Read first, trusted author or not: ${files.join(', ')}\n`);

        if (reasons.length > 0 && !approved) process.exitCode = 1;
      } catch (error) {
        process.stderr.write(`#${number}: ${error instanceof Error ? error.message : String(error)}\n`);
        process.exitCode = 1;
      }
}
