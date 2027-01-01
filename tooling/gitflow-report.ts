/**
 * The Gitflow report's data (`pnpm gitflow:report`): what each train and each batch carried, how it was reviewed, and
 * what is on its way to `dev` and `main`, read from the pull requests, the history and CI's runs.
 *
 *     gh graphql ──> pull requests ──┐
 *     git log    ──> commits ────────┼──> gitflowFacts ──┬──> files/gitflow.json  what the dashboard draws
 *     gh api     ──> CI's runs ──────┘                   └──> report.md           the figures alone
 *
 * Key design decisions:
 *     - The history is rebuilt at each run, nothing is kept from the last one: GitHub and git hold it whole, and a
 *       stored copy could disagree with them. CI's runs are the exception, GitHub deletes them after some months.
 *     - A passenger is a pull request that joined a train's branch: neither a title nor a list written by hand says it.
 *     - A batch carries the pull requests whose commit its merge brought to `main`, as git counts them.
 *     - What cannot be known is `null`, never zero: a pull request whose commit is on no branch read here, a train
 *       whose runs are gone, a review told in sentences rather than in its table. An answer GitHub refuses stops the
 *       report: a page built without it would say that nothing is there. One it fails to give (a 5xx) is asked for
 *       again: everything here is read, so asking twice changes nothing. What writes to GitHub never does.
 *     - It informs and never fails on what it finds: a merge by the wrong method is past, and shown.
 *     - Only numbers go to the Markdown page: titles and branch names are written by others, and the dashboard alone
 *       shows them, as text.
 *
 * Invariants, checked by `__tests__/gitflow-report.test.ts`:
 *     - Every merged pull request has the train and the batch that carried it, or none.
 *     - A review without its table is said unreadable, never empty.
 *     - A pull request that joined `dev` alone only stands out once trains exist.
 *     - What waits aboard a train is on its way before the train has a pull request.
 *
 * Limitation: a branch renamed after its merge, or a train whose pull request was opened from another branch, is not
 * linked to its passengers.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { isTrain } from './gitflow.ts';
import { fixesIn, isAnswered, reviewTable } from './train-merge.ts';
import { checksOf, read, runGh, type Gh } from './train.ts';

/** What a pull request is in the flow, by its branch. */
export type Kind = 'change' | 'wagon' | 'update' | 'train' | 'batch' | 'release' | 'hotfix' | 'back-merge';

/** A check of a pull request's last commit. */
interface Check {
  readonly name: string;
  readonly state: 'passed' | 'failed' | 'pending';
}

/** A pull request, as GitHub gives it. */
export interface Pull {
  readonly number: number;
  readonly title: string;
  readonly head: string;
  /** From a fork, a branch's name says nothing: its `main` is not ours. */
  readonly fork: boolean;
  readonly base: string;
  readonly state: 'open' | 'merged' | 'closed';
  readonly isDraft: boolean;
  /** `null` while GitHub works it out. */
  readonly hasConflict: boolean | null;
  readonly openedAt: string;
  readonly mergedAt: string | null;
  /** When it left, merged or not. */
  readonly closedAt: string | null;
  /** The commit that merged it. */
  readonly sha: string | null;
  readonly additions: number;
  readonly deletions: number;
  readonly files: number;
  readonly issues: readonly number[];
  readonly body: string;
  /** Reviews left on GitHub itself. */
  readonly reviewsOnGitHub: number;
  /** Read for an open one only. */
  readonly checks: readonly Check[];
}

/** What git knows of the merges. */
export interface History {
  /** Each commit's count of parents and the files it changed, against its first parent. */
  readonly commits: ReadonlyMap<string, { readonly parents: number; readonly files: readonly string[] }>;
  /** The commits that each merge into `main` brought, by its own. */
  readonly brought: ReadonlyMap<string, ReadonlySet<string>>;
  readonly dev: ReadonlySet<string>;
  /** On `dev`, not on `main`. */
  readonly waiting: ReadonlySet<string>;
}

/** CI's runs on a train's branch that came to an end; a train GitHub has none for is left out. */
export type Runs = ReadonlyMap<string, { readonly total: number; readonly failed: number }>;

/** A review: its passes, or why there is none to show. */
export type Review =
  | {
      readonly state: 'read';
      readonly passes: readonly {
        readonly pass: string;
        readonly head: string;
        /** `null` when the table does not say. */
        readonly findings: number | null;
        readonly fixedBy: string;
        readonly lesson: string;
      }[];
    }
  | { readonly state: 'unreadable' | 'none' };

/** A pull request in the flow. */
export interface Step {
  readonly number: number;
  readonly title: string;
  readonly head: string;
  readonly base: string;
  readonly kind: Kind;
  readonly type: 'feature' | 'fix' | 'docs' | 'tooling' | 'other';
  readonly state: 'open' | 'merged';
  readonly openedAt: string;
  readonly mergedAt: string | null;
  /** The commit that merged it into its base. */
  readonly commit: string | null;
  readonly method: 'squash' | 'merge' | null;
  readonly files: number;
  readonly additions: number;
  readonly deletions: number;
  readonly packages: readonly string[] | null;
  readonly issues: readonly number[];
  readonly review: Review;
  readonly reviewsOnGitHub: number;
  /** The train it boarded. */
  readonly train: number | null;
  /** The branch of the train it is aboard, while that train has no pull request yet. */
  readonly aboard: string | null;
  /** The batch, the release or the hotfix that took it to `main`. */
  readonly batch: number | null;
  /** A change on `dev`, not on `main`; never a train nor a back-merge, which only carry the others there. */
  readonly isWaiting: boolean;
  /** CI's runs, for a train. */
  readonly runs: { readonly total: number; readonly failed: number } | null;
  /** What an open one lacks to go on. */
  readonly lacks: readonly string[];
}

/** Something the flow does not expect. */
interface Oddity {
  readonly number: number;
  readonly what: string;
}

/** A pull request closed without a merge: refused, replaced or given up. */
interface Refused {
  readonly number: number;
  readonly title: string;
  readonly closedAt: string;
}

/** Everything the dashboard draws. */
export interface GitflowFacts {
  /** The oldest first: merged ones by their merge, then the open ones. */
  readonly steps: readonly Step[];
  readonly oddities: readonly Oddity[];
  /** The latest first; apart from the steps, so that no figure counts one. */
  readonly refused: readonly Refused[];
  /** The merges into `dev` that trains spared: their passengers, wagons aside, less one per train. */
  readonly spared: number;
}

/** What a pull request is, by its branch. */
function kindOf(head: string, fork: boolean): Kind {
  if (fork) return 'change';

  if (isTrain(head)) return 'train';

  if (head === 'main') return 'back-merge';

  switch (head.split('/')[0]) {
    case 'wagon':
      return 'wagon';

    case 'dependabot':
      return 'update';

    case 'batch':
      return 'batch';

    case 'release':
    case 'changeset-release':
      return 'release';

    case 'hotfix':
      return 'hotfix';

    default:
      return 'change';
  }
}

/** What a pull request changes, by its Conventional Commit title: the tooling whatever the type. */
function typeOf(title: string): Step['type'] {
  const [, type = '', scope = ''] = /^(\w+)(?:\(([^)]*)\))?!?:/.exec(title) ?? [];

  if (scope === 'tooling' || ['ci', 'build', 'test', 'chore'].includes(type)) return 'tooling';

  return type === 'feat' ? 'feature' : type === 'fix' || type === 'docs' ? type : 'other';
}

function reviewOf(body: string): Review {
  const table = reviewTable(body);

  if (table === 'no section') return { state: 'none' };

  if (table === 'no table') return { state: 'unreadable' };

  return {
    state: 'read',
    passes: table.map(([pass = '', head = '', findings = '', , fixedBy = '', lesson = '']) => ({
      pass,
      head: head.replaceAll('`', ''),
      findings: /^\d+\b/.test(findings) ? Number.parseInt(findings, 10) : null,
      fixedBy,
      lesson: lesson.replaceAll('`', ''),
    })),
  };
}

/** What the review of a train or a hotfix still needs, as `tooling/train-merge.ts` will ask. */
function reviewLacks(review: Review, base: 'dev' | 'main'): readonly string[] {
  const passes = review.state === 'read' ? review.passes : [];
  const reads = passes.filter(({ pass }) => pass.toLowerCase() !== 'proof');

  if (reads.length === 0) return ['a review'];

  const unanswered = passes.filter(
    ({ findings, fixedBy }) => findings !== 0 && fixesIn(fixedBy, base).length === 0 && !isAnswered(fixedBy),
  );

  if (unanswered.length > 0) return [`an answer to pass ${unanswered.map(({ pass }) => pass).join(', ')}`];

  const proved = passes.filter((pass) => !reads.includes(pass)).flatMap(({ fixedBy }) => fixesIn(fixedBy, base));
  const unread = fixesIn(reads[0]?.fixedBy ?? '', base).filter((fix) => !proved.includes(fix));

  // A pass that was only answered changed nothing to read again.
  return reads.length === 1 && unread.length > 0 ? ['a second pass'] : [];
}

function lacksOf(pull: Pull, kind: Kind, review: Review): readonly string[] {
  const named = (state: Check['state']): readonly string[] =>
    pull.checks.filter((check) => check.state === state).map(({ name }) => name);

  const pending = named('pending').length;

  return [
    ...(pull.isDraft ? ['to be marked ready for review'] : []),
    ...(pull.hasConflict === true ? ['its conflicts resolved'] : []),
    ...(pull.hasConflict === null ? ['a check for conflicts'] : []),
    ...named('failed').map((name) => `${name} to pass`),
    ...(pending > 0 ? [`${String(pending)} ${pending === 1 ? 'check' : 'checks'} to finish`] : []),
    ...(pull.checks.length === 0 ? ['its checks to run'] : []),
    ...(kind === 'train' ? reviewLacks(review, 'dev') : kind === 'hotfix' ? reviewLacks(review, 'main') : []),
  ];
}

/** How each kind joins: what is alone squashes, what carries others keeps their commits. */
const METHOD = {
  change: 'squash',
  wagon: 'squash',
  update: 'squash',
  train: 'merge',
  batch: 'merge',
  release: 'merge',
  hotfix: 'merge',
  'back-merge': 'merge',
} as const satisfies Record<Kind, 'squash' | 'merge'>;

/**
 * Tells the flow from its sources: each pull request with what carried it, and what stands out.
 *
 * @param pulls - Every pull request, in any order.
 * @param history - What git knows of their merges.
 * @param runs - CI's runs, by train branch.
 * @returns The steps, the oddities, what was refused and the merges spared.
 *
 * @example
 * gitflowFacts(pulls, history, new Map()).steps.filter(({ kind }) => kind === 'train');
 */
export function gitflowFacts(pulls: readonly Pull[], history: History, runs: Runs): GitflowFacts {
  const shown = pulls.filter(({ state }) => state !== 'closed');
  const trains = new Map(shown.filter(({ head }) => isTrain(head)).map(({ head, number }) => [head, number]));

  // A closed train's passengers are not on their way.
  const known = new Set(pulls.map(({ head }) => head));

  const carriers = shown.flatMap(({ number, base, sha }) => {
    const brought = base === 'main' && sha !== null ? history.brought.get(sha) : undefined;

    return brought === undefined ? [] : [{ number, sha, brought }];
  });

  const steps = shown
    .map((pull): Step => {
      const { number, sha, base, body } = pull;
      const kind = kindOf(pull.head, pull.fork);
      const commit = sha === null ? undefined : history.commits.get(sha);
      const review = reviewOf(body);
      const carrier = carriers.find((batch) => sha !== null && batch.sha !== sha && batch.brought.has(sha));

      return {
        number,
        title: pull.title,
        head: pull.head,
        base,
        kind,
        type: typeOf(pull.title),
        state: pull.state === 'open' ? 'open' : 'merged',
        openedAt: pull.openedAt,
        mergedAt: pull.mergedAt,
        commit: sha,
        method: commit === undefined ? null : commit.parents > 1 ? 'merge' : 'squash',
        files: pull.files,
        additions: pull.additions,
        deletions: pull.deletions,
        packages:
          commit === undefined
            ? null
            : [...new Set(commit.files.flatMap((file) => /^packages\/([^/]+)\//.exec(file)?.[1] ?? []))].sort(),
        issues: pull.issues,
        review,
        reviewsOnGitHub: pull.reviewsOnGitHub,
        train: (pull.state === 'merged' ? trains.get(base) : undefined) ?? null,
        aboard:
          pull.state === 'merged' &&
          isTrain(base) &&
          !known.has(base) &&
          sha !== null &&
          // Its branch is still there: deleted without a pull request, it takes nothing to `dev`.
          history.commits.has(sha) &&
          !history.dev.has(sha)
            ? base
            : null,
        batch: carrier?.number ?? null,
        isWaiting: sha !== null && history.waiting.has(sha) && kind !== 'train' && kind !== 'back-merge',
        runs: kind === 'train' ? (runs.get(pull.head) ?? null) : null,
        lacks: pull.state === 'open' ? lacksOf(pull, kind, review) : [],
      };
    })
    .sort(
      (a, b) =>
        Number(a.mergedAt === null) - Number(b.mergedAt === null) ||
        Date.parse(a.mergedAt ?? a.openedAt) - Date.parse(b.mergedAt ?? b.openedAt),
    );

  const merged = steps.filter(({ state }) => state === 'merged');
  const firstTrain = merged.find(({ kind }) => kind === 'train')?.mergedAt ?? null;
  const shaOf = new Map(shown.map(({ number, sha }) => [number, sha]));

  const oddities = merged.flatMap((step): Oddity[] => {
    const { number, kind, base, method, review, runs: ran, mergedAt } = step;
    const sha = shaOf.get(number) ?? null;
    const found: string[] = [];

    if (kind === 'train' && review.state === 'none') found.push('Merged without a recorded review.');

    if (
      base === 'dev' &&
      (kind === 'change' || kind === 'update') &&
      firstTrain !== null &&
      (mergedAt ?? '') > firstTrain
    )
      found.push('Merged into dev without a train.');

    if (method !== null && method !== METHOD[kind])
      found.push(
        `Merged into ${base} with a ${method === 'merge' ? 'merge commit instead of a squash' : 'squash instead of a merge commit'}.`,
      );

    if ((kind === 'release' || kind === 'hotfix') && base === 'main' && sha !== null && !history.dev.has(sha))
      found.push('Not merged back into dev.');

    if (ran !== null && ran.failed > 0) {
      const wagons = steps.filter((other) => other.train === number && other.kind === 'wagon').length;

      found.push(
        `CI failed in ${String(ran.failed)} of ${String(ran.total)} ${ran.total === 1 ? 'run' : 'runs'}, ${wagons === 0 ? 'no wagon' : wagons === 1 ? '1 wagon' : `${String(wagons)} wagons`} added.`,
      );
    }

    return found.map((what) => ({ number, what }));
  });

  const spared = merged
    .filter(({ kind }) => kind === 'train')
    .map(({ number }) => merged.filter(({ train, kind }) => train === number && kind !== 'wagon').length)
    .reduce((total, passengers) => total + Math.max(0, passengers - 1), 0);

  const refused = pulls
    .flatMap(({ number, title, state, closedAt }) =>
      state === 'closed' && closedAt !== null ? [{ number, title, closedAt }] : [],
    )
    .sort((a, b) => Date.parse(b.closedAt) - Date.parse(a.closedAt));

  return { steps, oddities: oddities.reverse(), refused, spared };
}

/** The report's page without a dashboard: its figures, in Markdown. */
export function gitflowMarkdown({ steps, oddities, spared }: GitflowFacts): string {
  const count = (test: (step: Step) => boolean): string => String(steps.filter(test).length);

  return [
    '# Gitflow',
    '',
    '| Figure | Count |',
    '| --- | ---: |',
    `| Trains merged into dev | ${count(({ kind, state }) => kind === 'train' && state === 'merged')} |`,
    `| Batches merged into main | ${count(({ kind, state }) => kind === 'batch' && state === 'merged')} |`,
    `| Merges into dev avoided thanks to trains | ${String(spared)} |`,
    `| Changes on dev, not on main | ${count(({ isWaiting }) => isWaiting)} |`,
    `| Open pull requests | ${count(({ state }) => state === 'open')} |`,
    `| Exceptions | ${String(oddities.length)} |`,
    '',
  ].join('\n');
}

// --- Reading GitHub and git --------------------------------------------------------------------------------------

const count = v.pipe(v.number(), v.integer());
const nodesOf = <T extends v.GenericSchema>(node: T) => v.object({ nodes: v.array(node) });

const mergeableSchema = v.picklist(['MERGEABLE', 'CONFLICTING', 'UNKNOWN']);

const pullSchema = v.object({
  number: count,
  title: v.string(),
  body: v.string(),
  state: v.picklist(['OPEN', 'MERGED', 'CLOSED']),
  isDraft: v.boolean(),
  mergeable: mergeableSchema,
  headRefName: v.string(),
  isCrossRepository: v.boolean(),
  baseRefName: v.string(),
  createdAt: v.string(),
  mergedAt: v.nullable(v.string()),
  closedAt: v.nullable(v.string()),
  additions: count,
  deletions: count,
  changedFiles: count,
  mergeCommit: v.nullable(v.object({ oid: v.string() })),
  closingIssuesReferences: nodesOf(v.object({ number: count })),
  reviews: v.object({ totalCount: count }),
});

const page = v.object({
  data: v.object({
    repository: v.object({
      pullRequests: v.object({
        pageInfo: v.object({ hasNextPage: v.boolean(), endCursor: v.nullable(v.string()) }),
        nodes: v.array(pullSchema),
      }),
    }),
  }),
});

const QUERY = `query($owner: String!, $name: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    pullRequests(first: 100, after: $after, orderBy: { field: CREATED_AT, direction: ASC }) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number title body state isDraft mergeable headRefName isCrossRepository baseRefName createdAt mergedAt closedAt additions
        deletions changedFiles mergeCommit { oid } closingIssuesReferences(first: 20) { nodes { number } }
        reviews { totalCount }
      }
    }
  }
}`;

/** The checks of an open pull request, those that did not run aside; none when GitHub has none yet. */
const checksRun = (gh: Gh, number: number): readonly Check[] =>
  checksOf(gh, String(number))
    .filter(({ bucket }) => bucket !== 'skipping')
    .map(({ name, bucket }) => ({
      name,
      state: bucket === 'pass' ? 'passed' : bucket === 'pending' ? 'pending' : 'failed',
    }));

/** Holds this script still. */
const pause = (seconds: number): void => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, seconds * 1000);
};

/**
 * `gh`, asked again when GitHub stumbles: twice more, after 5 then 30 seconds. For what only reads.
 *
 * @param gh - Runs GitHub's command line.
 * @param wait - Waits that many seconds; a test gives its own.
 * @returns The same, whose last answer stands, a refusal being the first one.
 *
 * @example
 * readPulls(askingAgain(runGh));
 */
export function askingAgain(gh: Gh, wait: (seconds: number) => void = pause): Gh {
  return (args) => {
    let answer = gh(args);

    for (const seconds of [5, 30]) {
      if (answer.status === 0 || !/\bHTTP 5\d\d\b/.test(answer.stderr)) break;

      wait(seconds);
      answer = gh(args);
    }

    return answer;
  };
}

/** GitHub works a conflict out when it is asked for, and says `UNKNOWN` until then: an open one is asked again, once. */
function conflictOf(gh: Gh, number: number, mergeable: v.InferOutput<typeof mergeableSchema>): boolean | null {
  const known =
    mergeable === 'UNKNOWN'
      ? v.parse(
          mergeableSchema,
          read(gh, ['pr', 'view', String(number), '--json', 'mergeable', '--jq', '.mergeable']).trim(),
        )
      : mergeable;

  return known === 'UNKNOWN' ? null : known === 'CONFLICTING';
}

/**
 * Reads every pull request.
 *
 * @param gh - Runs GitHub's command line.
 * @returns Them all, the oldest first, the checks and the conflicts of the open ones read.
 * @throws When GitHub does not answer.
 *
 * @example
 * readPulls(runGh).filter(({ state }) => state === 'open');
 */
export function readPulls(gh: Gh): readonly Pull[] {
  const pulls: Pull[] = [];
  let after: string | null = null;

  do {
    const { pullRequests }: v.InferOutput<typeof page>['data']['repository'] = v.parse(
      page,
      JSON.parse(
        read(gh, [
          'api',
          'graphql',
          '-F',
          'owner={owner}',
          '-F',
          'name={repo}',
          ...(after === null ? [] : ['-f', `after=${after}`]),
          '-f',
          `query=${QUERY}`,
        ]),
      ),
    ).data.repository;

    for (const node of pullRequests.nodes)
      pulls.push({
        number: node.number,
        title: node.title,
        head: node.headRefName,
        fork: node.isCrossRepository,
        base: node.baseRefName,
        state: node.state === 'OPEN' ? 'open' : node.state === 'MERGED' ? 'merged' : 'closed',
        isDraft: node.isDraft,
        hasConflict: node.state === 'OPEN' && conflictOf(gh, node.number, node.mergeable),
        openedAt: node.createdAt,
        mergedAt: node.mergedAt,
        closedAt: node.closedAt,
        sha: node.mergeCommit?.oid ?? null,
        additions: node.additions,
        deletions: node.deletions,
        files: node.changedFiles,
        issues: node.closingIssuesReferences.nodes.map(({ number }) => number),
        body: node.body,
        reviewsOnGitHub: node.reviews.totalCount,
        checks: node.state === 'OPEN' ? checksRun(gh, node.number) : [],
      });

    after = pullRequests.pageInfo.hasNextPage ? pullRequests.pageInfo.endCursor : null;
  } while (after !== null);

  return pulls;
}

const git = (...args: readonly string[]): string =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

const commitsIn = (...range: readonly string[]): ReadonlySet<string> =>
  new Set(
    git('rev-list', ...range)
      .split('\n')
      .filter(Boolean),
  );

/**
 * Decode the raw names and parent counts in the report’s Git history.
 * @param log - Output of the history command below.
 * @returns Commits indexed by object ID.
 */
export function historyCommits(log: string): History['commits'] {
  // The format starts each header with an extra NUL. No path can be empty or contain NUL.
  return new Map(
    log
      .slice(1)
      .split('\0\0')
      .filter(Boolean)
      .map((entry) => {
        const [head = '', ...names] = entry.split('\0');
        const [sha = '', ...parents] = head.trim().split(' ');

        // Git adds one newline before the first path, which can itself start with a newline.
        if (names[0]?.startsWith('\n')) names[0] = names[0].slice(1);

        return [sha, { parents: parents.length, files: names.filter(Boolean) }] as const;
      }),
  );
}

function readHistory(pulls: readonly Pull[]): History {
  const log = git(
    'log',
    '-z',
    '--format=%x00%H %P',
    '--name-only',
    '--diff-merges=first-parent',
    'origin/main',
    'origin/dev',
    '--glob=refs/remotes/origin/train/*',
  );

  const commits = historyCommits(log);

  const merges = pulls.flatMap(({ base, sha }) => (base === 'main' && sha !== null && commits.has(sha) ? [sha] : []));

  return {
    commits,
    brought: new Map(merges.map((sha) => [sha, commitsIn(`${sha}^1..${sha}`)])),
    dev: commitsIn('origin/dev'),
    waiting: commitsIn('origin/main..origin/dev'),
  };
}

const runsSchema = v.object({ workflow_runs: v.array(v.object({ conclusion: v.nullable(v.string()) })) });

/** How many runs passed or failed: one cancelled by the next push, or still running, says neither. */
export function endedRuns(conclusions: readonly (string | null)[]) {
  const failed = conclusions.filter((one) => one === 'failure' || one === 'timed_out').length;

  return { total: failed + conclusions.filter((one) => one === 'success').length, failed };
}

function readRuns(gh: Gh, pulls: readonly Pull[]): Runs {
  const trains = [
    ...new Set(pulls.filter(({ head, state }) => isTrain(head) && state !== 'closed').map(({ head }) => head)),
  ];

  return new Map(
    trains.flatMap((branch) => {
      const query = new URLSearchParams({ branch, per_page: '100' }).toString();

      const { workflow_runs: ran } = v.parse(
        runsSchema,
        JSON.parse(read(gh, ['api', `repos/{owner}/{repo}/actions/workflows/ci.yml/runs?${query}`])),
      );

      const ended = endedRuns(ran.map(({ conclusion }) => conclusion));

      return ended.total === 0 ? [] : [[branch, ended] as const];
    }),
  );
}

if (import.meta.main) {
  // On a machine, the branches last fetched may be a week behind the pull requests GitHub tells of.
  git('fetch', '--quiet', '--prune', 'origin');

  const { values } = parseArgs({ options: { out: { type: 'string', default: '.tmp/gitflow-report' } } });
  const gh = askingAgain(runGh);
  const pulls = readPulls(gh);
  const facts = gitflowFacts(pulls, readHistory(pulls), readRuns(gh, pulls));
  const files = join(values.out, 'files');

  mkdirSync(files, { recursive: true });
  writeFileSync(join(files, 'gitflow.json'), JSON.stringify(facts));
  writeFileSync(join(values.out, 'report.md'), gitflowMarkdown(facts));
  process.stdout.write(`${gitflowMarkdown(facts)}\nReport: ${values.out}\n`);
}
