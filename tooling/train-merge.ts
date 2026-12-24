/**
 * Merges a train into `dev`, or says what its review still lacks:
 *
 *     node tooling/train-merge.ts <pull request>
 *
 *     its description, "## Review" ──> reviewProblems ──┐
 *     its checks ──────────────────> checkProblems ─────┴─ none ──> a status on its head ──> merge commit, pinned
 *
 * Key design decisions:
 *     - The lesson of a review is asked for where nobody can skip it, at the merge: a review that only fixes its
 *       findings teaches nothing, and a rule that nothing checks had been forgotten.
 *     - A lesson may wait (`later: <the lesson>`): when many reviews follow one another, they are gone through in lots,
 *       where what comes back shows. `main-merge.ts` is the net: it refuses a batch while one is in no skill.
 *     - The table is read, never the text around it: a sentence saying that all is answered proves nothing.
 *     - The status `REVIEWED` is given by this command alone, just before it merges. Required on `dev`, GitHub's own
 *       button waits for it, in yellow. Rejected: a workflow started by each edit of the description, which would hold
 *       the right to write statuses for what a command already knows.
 *     - Two passes are enough, and the last one's fixes merge without another: each more pass read only the fixes of
 *       the one before, and held finished work back for hours. So the commits since are compared with those fixes.
 *     - A proof stands for what it names, and for the branch it joins merged in, never for all that boarded before it:
 *       written after a merge of `dev`, it would have let through a feature that no pass had read.
 *     - `main`, merged back into `dev`, brings commits already reviewed: its checks are enough. A hotfix is read before
 *       it joins `main`, by the same rules (`main-merge.ts`).
 *
 * Invariants, checked by `__tests__/train-merge.test.ts`:
 *     - Every commit aboard was read by a pass, fixes a finding of the last one, or is proved by a command.
 *     - The fixes that any pass asked for are aboard, and those of a first pass are read by a second.
 *     - Each pass that found something names a skill that exists, says why nothing could be learned, or, on a train,
 *       what waits to be written.
 *     - Nothing is written on GitHub while a reason to wait remains.
 *
 * Limitations:
 *     - It reads what the table says: that a pass took place, that a command proves a fix, or that the skill named
 *       holds the lesson, stays a matter of honesty.
 *     - GitHub's button waits for `REVIEWED` only because `dev` requires it, a setting of the repository.
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import * as v from 'valibot';

import { isTrain } from './gitflow.ts';
import { ARRIVAL } from './train-notice.ts';
import { checkProblems, checksOf, read, runGh, type Check, type Gh } from './train.ts';

/** The status of a head whose review is answered. */
export const REVIEWED = 'Review answered';

/** The columns of the review's table, in order. */
export const COLUMNS = ['Pass', 'Head read', 'Findings', 'Concerns', 'Fixed by', 'Lesson'] as const;

/** A commit aboard a train, by the first line of its message. */
export interface Commit {
  readonly sha: string;
  readonly subject: string;
}

/** The cells of a table's line; none when it is not one. */
const cellsOf = (line: string): readonly string[] =>
  /^\s*\|.*\|\s*$/.test(line)
    ? line
        .trim()
        .slice(1, -1)
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim())
    : [];

/**
 * The table of a review, under "## Review" in a pull request's description.
 *
 * @param body - The description.
 * @returns The cells of each pass; `no section` or `no table` when there is nothing to read.
 *
 * @example
 * reviewTable('## Review\n\nUnder way.'); // 'no table'
 */
export function reviewTable(body: string): 'no section' | 'no table' | readonly (readonly string[])[] {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => /^## Review\s*$/.test(line));

  if (start === -1) return 'no section';

  const section = lines.slice(start + 1);
  const next = section.findIndex((line) => /^##? /.test(line));
  const rows = (next === -1 ? section : section.slice(0, next)).map(cellsOf);
  const header = rows.findIndex((cells) => cells.join('|') === COLUMNS.join('|'));

  if (header === -1) return 'no table';

  const after = rows.slice(header + 2);
  const end = after.findIndex((cells) => cells.length === 0);

  return end === -1 ? after : after.slice(0, end);
}

/** The branch a reviewed pull request joins: `dev` takes trains, `main` takes hotfixes. */
type Base = 'dev' | 'main';

/** How "Fixed by" names a fix: a wagon, squashed, by its pull request; a hotfix's own commit by its SHA. */
const FIX = {
  dev: { pattern: /#\d+/g, asked: '#<n>' },
  main: { pattern: /\b[0-9a-f]{12,40}\b/g, asked: "its commit's SHA, 12 characters at least" },
} as const satisfies Record<Base, { readonly pattern: RegExp; readonly asked: string }>;

/**
 * What a "Fixed by" cell names as fixes, an answer aside.
 *
 * @param cell - The cell's text.
 * @param base - The branch the pull request joins, which says how a fix is named.
 * @returns Each fix, as it is written.
 *
 * @example
 * fixesIn('0123456789ab, answered: the other is wrong', 'main'); // ['0123456789ab']
 */
export const fixesIn = (cell: string, base: Base): readonly string[] =>
  [...(cell.split(/\banswered:/i)[0] ?? '').matchAll(FIX[base].pattern)].map(([name]) => name);

/**
 * Whether a "Fixed by" cell says why a finding asks for no fix.
 *
 * @param cell - The cell's text.
 * @returns Whether it holds `answered:` and a reason.
 *
 * @example
 * isAnswered('answered: the case cannot happen'); // true
 */
export const isAnswered = (cell: string): boolean => /\banswered:\s*\S/i.test(cell);

/**
 * Whether a "Lesson" cell says that something was learned, or why nothing could be.
 *
 * @param cell - The cell's text.
 * @param skills - The names of the repository's skills.
 * @returns Whether it holds the names of skills alone, or `none:` and a reason, and keeps nothing for later.
 *
 * @example
 * isLearned('`commits`, gitflow', ['commits', 'gitflow']); // true
 */
export const isLearned = (cell: string, skills: readonly string[]): boolean =>
  !/\blater:/i.test(cell) &&
  (cell.split(',').every((part) => skills.includes(part.replaceAll('`', '').trim())) || /^none:\s*\S/i.test(cell));

/**
 * The lessons that a "Lesson" cell keeps for later.
 *
 * @param cell - The cell's text.
 * @returns What follows each `later:`, alone or after what was learned at once.
 *
 * @example
 * keptIn('later: a file that two sessions write'); // ['a file that two sessions write']
 */
export const keptIn = (cell: string): readonly string[] =>
  cell
    .split(/\blater:/i)
    .slice(1)
    .map((lesson) => lesson.trim().replace(/[;,]$/, ''))
    .filter((lesson) => lesson !== '');

/** The head a line of the table says was read, by 12 characters of its SHA at least. */
const headOf = ([, read = '']: readonly string[]): string | undefined => /^`?([0-9a-f]{12,40})`?$/.exec(read)?.[1];

/** Whether one of these fixes is the commit: the pull request it was squashed from, which ends its subject, or itself. */
const isAmong = (fixes: readonly string[], { sha, subject }: Commit): boolean =>
  fixes.some((fix) => (fix.startsWith('#') ? subject.endsWith(`(${fix})`) : sha.startsWith(fix)));

/** The branch whose merge a commit is, as `gh pr update-branch` and Git name it. */
const mergedIn = ({ subject }: Commit): string | undefined =>
  /^Merge (?:remote-tracking )?branch '(?:origin\/)?([^']+)'/.exec(subject)?.[1];

/**
 * What the review of a train or a hotfix still lacks.
 *
 * @param body - The description of its pull request.
 * @param head - The full SHA to merge.
 * @param skills - The names of the repository's skills.
 * @param since - Gives its own commits between a head that was read and the one to merge.
 * @param base - The branch it joins, whose merge into it a proof covers.
 * @returns Every reason to wait; none when the review is answered.
 *
 * @example
 * reviewProblems('## Review\n\nUnder way.', head, ['gitflow'], () => []); // ['Its "## Review" section has no table: …']
 */
export function reviewProblems(
  body: string,
  head: string,
  skills: readonly string[],
  since: (read: string) => readonly Commit[],
  base: Base = 'dev',
): readonly string[] {
  const passes = reviewTable(body);

  if (passes === 'no section') return ['Its description has no "## Review" section: review it (the gitflow skill).'];

  if (passes === 'no table')
    return [`Its "## Review" section has no table: a line per pass, under ${COLUMNS.join(', ')} (the gitflow skill).`];

  const isProof = ([pass = '']: readonly string[]): boolean => pass.toLowerCase() === 'proof';
  const boardedSince = (read: string): readonly Commit[] => (head.startsWith(read) ? [] : since(read));
  const problems: string[] = [];

  if (passes.every(isProof)) problems.push('Its review has no pass: a proof only stands for the one that confirms.');

  for (const [index, cells] of passes.entries()) {
    const [pass = '', , findings = '', concerns = '', fixed = '', lesson = ''] = cells;
    const name = `Pass ${pass || String(index + 1)}`;

    if (isProof(cells) && !/`[^`]+`/.test(concerns))
      problems.push(`${name} gives no command: write under "Concerns" the one that shows the fault is nowhere left.`);

    if (!/^\d+\b/.test(findings)) problems.push(`${name} does not say how many findings it had.`);
    else if (Number.parseInt(findings, 10) > 0) {
      if (fixesIn(fixed, base).length === 0 && !isAnswered(fixed))
        problems.push(
          `${name} has findings neither fixed nor answered: "Fixed by" takes ${FIX[base].asked}, or "answered: <why>".`,
        );

      const read = headOf(cells);
      const boarded = read === undefined ? [] : boardedSince(read);
      const missing = fixesIn(fixed, base).filter((fix) => !boarded.some((commit) => isAmong([fix], commit)));

      if (missing.length > 0) problems.push(`${name} has a fix that is not aboard: ${missing.join(', ')}.`);

      if (!isLearned(lesson, skills) && !(base === 'dev' && keptIn(lesson).length > 0))
        problems.push(
          `${name} names no skill it changed: "Lesson" takes their names alone, or "none: <why it is one-off>"${base === 'dev' ? ', or "later: <the lesson>" for a lot of reviews' : ''}.`,
        );
    }
  }

  const reads = passes.filter((cells) => !isProof(cells));
  const last = reads.at(-1) ?? [];
  const read = headOf(last);

  if (read === undefined) return [...problems, 'Nobody read it: its last pass gives no head, 12 characters at least.'];

  const proofs = passes.filter(isProof).flatMap((cells) => {
    const proved = headOf(cells);

    return proved === undefined
      ? []
      : [{ fixes: fixesIn(cells[4] ?? '', base), later: new Set(boardedSince(proved).map(({ sha }) => sha)) }];
  });

  const isProved = (commit: Commit): boolean =>
    proofs.some(({ fixes, later }) => !later.has(commit.sha) && (mergedIn(commit) === base || isAmong(fixes, commit)));

  const fixes = fixesIn(last[4] ?? '', base);
  const boarded = boardedSince(read).filter((commit) => !isProved(commit));
  const unread = boarded.filter((commit) => !isAmong(fixes, commit));

  if (unread.length > 0)
    problems.push(
      `Nobody read what boarded since the last pass, which asked for none of it, and no proof names it: ${unread
        .map(({ subject }) => subject)
        .join('; ')}.`,
    );
  else if (boarded.length > 0 && reads.length < 2)
    problems.push('Nobody read the fixes of its first pass: a second one confirms them.');

  return problems;
}

const pullRequest = v.object({
  state: v.string(),
  baseRefName: v.string(),
  headRefName: v.string(),
  headRefOid: v.pipe(v.string(), v.length(40)),
  isCrossRepository: v.boolean(),
  body: v.string(),
});

/**
 * What GitHub says of a pull request to merge.
 *
 * @param gh - Runs GitHub's command line.
 * @param number - The pull request's.
 * @returns Its state, its branches, its head and its description.
 * @throws When GitHub cannot be read.
 *
 * @example
 * pullRequestOf(runGh, '874').state; // 'OPEN'
 */
export const pullRequestOf = (gh: Gh, number: string): v.InferOutput<typeof pullRequest> =>
  v.parse(
    pullRequest,
    JSON.parse(
      read(gh, ['pr', 'view', number, '--json', 'state,baseRefName,headRefName,headRefOid,isCrossRepository,body']),
    ),
  );

const comparison = v.object({
  status: v.string(),
  total: v.number(),
  commits: v.array(v.object({ sha: v.string(), subject: v.string() })),
});

/**
 * The commits that one reference holds and another does not, read page by page.
 *
 * @param gh - Runs GitHub's command line.
 * @param from - The reference that lacks them.
 * @param to - The one that holds them.
 * @returns The commits, the oldest first, and how the two references stand: `ahead`, `diverged`…
 * @throws When GitHub cannot be read, or holds back a part of the list.
 *
 * @example
 * commitsBetween(runGh, 'dev', head).commits; // [{ sha: '…', subject: 'fix: one thing' }]
 */
export function commitsBetween(
  gh: Gh,
  from: string,
  to: string,
): { readonly status: string; readonly commits: readonly Commit[] } {
  const [first, ...others] = read(gh, [
    'api',
    '--paginate',
    `repos/{owner}/{repo}/compare/${from}...${to}?per_page=100`,
    '--jq',
    '{status, total: .total_commits, commits: [.commits[] | {sha, subject: (.commit.message | split("\\n")[0])}]}',
  ])
    .trim()
    .split(/\r?\n/)
    .map((page) => v.parse(comparison, JSON.parse(page)));

  if (first === undefined) throw new Error(`GitHub says nothing of what came since ${from}`);

  const { status, total } = first;
  const commits = [first, ...others].flatMap((page) => page.commits);

  if (total !== commits.length) throw new Error(`${String(total)} commits since ${from}: review its head`);

  return { status, commits };
}

/**
 * A branch's own commits since a head that was read: those of the branch it joins are left aside, each was read on its
 * way there.
 *
 * @param gh - Runs GitHub's command line.
 * @param base - The branch it joins.
 * @param read - The head that a pass read.
 * @param head - The head to merge.
 * @returns The commits, the oldest first.
 * @throws When GitHub cannot be read, or when the branch does not hold what was read.
 *
 * @example
 * ownCommits(runGh, 'dev', '46e49cba7aef', head);
 */
export function ownCommits(gh: Gh, base: string, read: string, head: string): readonly Commit[] {
  const { status, commits } = commitsBetween(gh, read, head);

  if (status !== 'ahead') throw new Error(`a pass read ${read}, which it does not hold: review its head`);

  const own = new Set(commitsBetween(gh, base, head).commits.map(({ sha }) => sha));

  return commits.filter(({ sha }) => own.has(sha));
}

/** Whether `tooling/train-notice.ts` marked the head: a merge just after CI had left three trains without it. */
const arrivalProblems = (checks: readonly Check[]): readonly string[] =>
  checks.some(({ name, bucket }) => name === ARRIVAL && bucket === 'pass')
    ? []
    : [`GitHub has not marked it "${ARRIVAL}", which takes a minute after its CI: run this again.`];

/**
 * Gives a head its status, then merges it by a merge commit, and no other head.
 *
 * @param gh - Runs GitHub's command line.
 * @param number - The pull request's.
 * @param head - Its full SHA.
 * @param status - The status that the branch it joins waits for.
 * @returns Why it did not merge; nothing once it has.
 * @throws When GitHub refuses the status, or cannot be read.
 *
 * @example
 * markAndMerge(runGh, '874', head, REVIEWED); // []
 */
export function markAndMerge(gh: Gh, number: string, head: string, status: string): readonly string[] {
  read(gh, [
    'api',
    `repos/{owner}/{repo}/statuses/${head}`,
    '-f',
    'state=success',
    '-f',
    `context=${status}`,
    '--silent',
  ]);

  const merged = gh(['pr', 'merge', number, '--merge', '--match-head-commit', head]);

  // An answer gets lost: only the pull request says whether it merged.
  const now = pullRequestOf(gh, number).state;

  if (now === 'MERGED') return [];

  return [
    merged.status === 0
      ? `GitHub accepted the merge, and it is still ${now.toLowerCase()}: look at it.`
      : `GitHub refused the merge: ${merged.stderr.trim()}. The status just given may take a moment to count: run this again.`,
  ];
}

/**
 * Starts the workflow of the Gitflow report, which a merge has just made out of date.
 *
 * @param gh - Runs `gh`.
 * @returns What to say when it did not start, which undoes nothing of the merge; empty otherwise.
 *
 * @example
 * startReport(runGh); // ''
 */
export function startReport(gh: Gh): string {
  const { status, stderr } = gh(['workflow', 'run', 'gitflow.yml', '--ref', 'dev']);

  return status === 0 ? '' : `The Gitflow report was not started, its daily run will catch up: ${stderr.trim()}`;
}

/**
 * Runs a merge command: its arguments read, its answer written, its exit code set.
 *
 * @param usage - Its path and its arguments, the pull request first.
 * @param base - The branch it merges into.
 * @param merge - Merges a pull request, or says why not.
 *
 * @example
 * runMerge('tooling/train-merge.ts <pull request>', 'dev', ([number = ''], skills) => mergeTrain(number, skills));
 */
export function runMerge(
  usage: string,
  base: Base,
  merge: (args: readonly string[], skills: readonly string[]) => readonly string[],
): void {
  const args = process.argv.slice(2);
  const [number = ''] = args;

  if (!/^\d+$/.test(number) || args.length !== usage.split(' <').length - 1) {
    process.stderr.write(`Usage: node ${usage}\n`);
    process.exitCode = 2;

    return;
  }

  try {
    const skills = readdirSync(join(import.meta.dirname, '../.claude/skills'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map(({ name }) => name);

    const problems = merge(args, skills);

    for (const problem of problems) process.stderr.write(`#${number} does not merge: ${problem}\n`);

    if (problems.length > 0) {
      process.exitCode = 1;

      return;
    }

    const note = startReport(runGh);

    process.stdout.write(`#${number} is in ${base}.\n${note === '' ? '' : `${note}\n`}`);
  } catch (error) {
    process.stderr.write(`#${number} may not be merged: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}

/**
 * Merges a train, or the back-merge of `main`, into `dev`.
 *
 * @param number - The pull request's.
 * @param skills - The names of the repository's skills.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns Why it did not merge; nothing once it is in `dev`.
 * @throws When GitHub cannot be read, or refuses the status.
 *
 * @example
 * mergeTrain('874', ['gitflow']); // []
 */
export function mergeTrain(number: string, skills: readonly string[], gh: Gh = runGh): readonly string[] {
  const { state, baseRefName, headRefName, headRefOid, isCrossRepository, body } = pullRequestOf(gh, number);

  if (state !== 'OPEN') return [`It is ${state.toLowerCase()} already.`];

  if (baseRefName !== 'dev') return [`It targets ${baseRefName}: this command merges into dev alone.`];

  if (isCrossRepository || (!isTrain(headRefName) && headRefName !== 'main'))
    return [`${headRefName} boards a train: node tooling/train.ts ${number} train/<date>`];

  const checks = checksOf(gh, number);
  const late = checkProblems(checks);

  const problems = [
    ...(headRefName === 'main'
      ? []
      : reviewProblems(body, headRefOid, skills, (last) => ownCommits(gh, 'dev', last, headRefOid))),
    ...(late.length > 0 ? late : arrivalProblems(checks)),
  ];

  return problems.length > 0 ? problems : markAndMerge(gh, number, headRefOid, REVIEWED);
}

if (import.meta.main)
  runMerge('tooling/train-merge.ts <pull request>', 'dev', ([number = ''], skills) => mergeTrain(number, skills));
