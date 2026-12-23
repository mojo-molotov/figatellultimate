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
 *     - The table is read, never the text around it: a sentence saying that all is answered proves nothing.
 *     - The status `REVIEWED` is given by this command alone, just before it merges. Required on `dev`, GitHub's own
 *       button waits for it, in yellow. Rejected: a workflow started by each edit of the description, which would hold
 *       the right to write statuses for what a command already knows.
 *     - Two passes are enough, and the last one's fixes merge without another: each more pass read only the fixes of
 *       the one before, and held finished work back for hours. So the commits since are compared with those fixes.
 *     - A proof stands for what it names, and for `dev` merged in, never for all that boarded before it: written after
 *       a merge of `dev`, it would have let through a feature that no pass had read.
 *     - `main`, merged back into `dev`, brings commits already reviewed: its checks are enough.
 *
 * Invariants, checked by `__tests__/train-merge.test.ts`:
 *     - Every commit aboard was read by a pass, fixes a finding of the last one, or is proved by a command.
 *     - The fixes that any pass asked for are aboard, and those of a first pass are read by a second.
 *     - Each pass that found something names a skill that exists, or says why nothing could be learned.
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

/** The pull requests a "Fixed by" cell names, those an answer mentions aside. */
const fixesIn = (cell: string): readonly string[] =>
  [...(cell.split(/\banswered:/i)[0] ?? '').matchAll(/#(\d+)/g)].map(([, number = '']) => number);

/** The head a line of the table says was read, by 12 characters of its SHA at least. */
const headOf = ([, read = '']: readonly string[]): string | undefined => /^`?([0-9a-f]{12,40})`?$/.exec(read)?.[1];

/** The pull request a squashed commit comes from, as GitHub ends its subject. */
const boardedBy = ({ subject }: Commit): string | undefined => /\(#(\d+)\)$/.exec(subject)?.[1];

/** Whether a commit merges `dev` into the train, as `gh pr update-branch` and Git name it. */
const mergesDev = ({ subject }: Commit): boolean =>
  /^Merge (?:remote-tracking )?branch '(?:origin\/)?dev'/.test(subject);

/**
 * What the review of a train still lacks.
 *
 * @param body - The description of its pull request.
 * @param head - The full SHA to merge.
 * @param skills - The names of the repository's skills.
 * @param since - Gives the train's own commits between a head that was read and the one to merge.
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
): readonly string[] {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => /^## Review\s*$/.test(line));

  if (start === -1) return ['Its description has no "## Review" section: review it (the gitflow skill).'];

  const section = lines.slice(start + 1);
  const next = section.findIndex((line) => /^##? /.test(line));
  const rows = (next === -1 ? section : section.slice(0, next)).map(cellsOf);
  const header = rows.findIndex((cells) => cells.join('|') === COLUMNS.join('|'));

  if (header === -1)
    return [`Its "## Review" section has no table: a line per pass, under ${COLUMNS.join(', ')} (the gitflow skill).`];

  const after = rows.slice(header + 2);
  const end = after.findIndex((cells) => cells.length === 0);
  const passes = end === -1 ? after : after.slice(0, end);
  const isProof = ([pass = '']: readonly string[]): boolean => pass.toLowerCase() === 'proof';
  const boardedSince = (read: string): readonly Commit[] => (head.startsWith(read) ? [] : since(read));
  const problems: string[] = [];

  if (passes.every(isProof)) problems.push('Its review has no pass: a proof only stands for the one that confirms.');

  for (const [index, cells] of passes.entries()) {
    const [pass = '', , findings = '', concerns = '', fixed = '', lesson = ''] = cells;
    const name = `Pass ${pass || String(index + 1)}`;
    const answered = /\banswered:\s*\S/i.test(fixed);

    if (isProof(cells) && !/`[^`]+`/.test(concerns))
      problems.push(`${name} gives no command: write under "Concerns" the one that shows the fault is nowhere left.`);

    if (!/^\d+\b/.test(findings)) problems.push(`${name} does not say how many findings it had.`);
    else if (Number.parseInt(findings, 10) > 0) {
      if (!/#\d+/.test(fixed) && !answered)
        problems.push(`${name} has findings neither fixed nor answered: "Fixed by" takes #<n>, or "answered: <why>".`);

      const read = headOf(cells);
      const boarded = read === undefined ? [] : boardedSince(read).map(boardedBy);
      const missing = fixesIn(fixed).filter((fix) => !boarded.includes(fix));

      if (missing.length > 0)
        problems.push(`${name} has a fix that is not aboard: ${missing.map((fix) => `#${fix}`).join(', ')}.`);

      const named = lesson.split(',').map((part) => part.replaceAll('`', '').trim());

      if (!named.every((part) => skills.includes(part)) && !/^none:\s*\S/i.test(lesson))
        problems.push(
          `${name} names no skill it changed: "Lesson" takes their names alone, or "none: <why it is one-off>".`,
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
      : [{ fixes: fixesIn(cells[4] ?? ''), later: new Set(boardedSince(proved).map(({ sha }) => sha)) }];
  });

  const isProved = (commit: Commit): boolean =>
    proofs.some(
      ({ fixes, later }) => !later.has(commit.sha) && (mergesDev(commit) || fixes.includes(boardedBy(commit) ?? '')),
    );

  const fixes = fixesIn(last[4] ?? '');
  const boarded = boardedSince(read).filter((commit) => !isProved(commit));
  const unread = boarded.filter((commit) => !fixes.includes(boardedBy(commit) ?? ''));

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

const viewOf = (gh: Gh, number: string): v.InferOutput<typeof pullRequest> =>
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

/** The commits that one reference holds and another does not, which GitHub lists up to 250, and how the two stand. */
function commitsBetween(gh: Gh, from: string, to: string): { status: string; commits: readonly Commit[] } {
  const { status, total, commits } = v.parse(
    comparison,
    JSON.parse(
      read(gh, [
        'api',
        `repos/{owner}/{repo}/compare/${from}...${to}`,
        '--jq',
        '{status, total: .total_commits, commits: [.commits[] | {sha, subject: (.commit.message | split("\\n")[0])}]}',
      ]),
    ),
  );

  if (total !== commits.length) throw new Error(`${String(total)} commits since ${from}: review its head`);

  return { status, commits };
}

/** What boarded a train since a head that was read, `dev`'s own commits aside: each was read on its train. */
function boardedAfter(gh: Gh, read: string, head: string): readonly Commit[] {
  const { status, commits } = commitsBetween(gh, read, head);

  if (status !== 'ahead') throw new Error(`a pass read ${read}, which it does not hold: review its head`);

  const own = new Set(commitsBetween(gh, 'dev', head).commits.map(({ sha }) => sha));

  return commits.filter(({ sha }) => own.has(sha));
}

/** Whether `tooling/train-notice.ts` marked the head: a merge just after CI had left three trains without it. */
const arrivalProblems = (checks: readonly Check[]): readonly string[] =>
  checks.some(({ name, bucket }) => name === ARRIVAL && bucket === 'pass')
    ? []
    : [`GitHub has not marked it "${ARRIVAL}", which takes a minute after its CI: run this again.`];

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
  const { state, baseRefName, headRefName, headRefOid, isCrossRepository, body } = viewOf(gh, number);

  if (state !== 'OPEN') return [`It is ${state.toLowerCase()} already.`];

  if (baseRefName !== 'dev') return [`It targets ${baseRefName}: this command merges into dev alone.`];

  if (isCrossRepository || (!isTrain(headRefName) && headRefName !== 'main'))
    return [`${headRefName} boards a train: node tooling/train.ts ${number} train/<date>`];

  const checks = checksOf(gh, number);
  const late = checkProblems(checks);

  const problems = [
    ...(headRefName === 'main'
      ? []
      : reviewProblems(body, headRefOid, skills, (last) => boardedAfter(gh, last, headRefOid))),
    ...(late.length > 0 ? late : arrivalProblems(checks)),
  ];

  if (problems.length > 0) return problems;

  read(gh, [
    'api',
    `repos/{owner}/{repo}/statuses/${headRefOid}`,
    '-f',
    'state=success',
    '-f',
    `context=${REVIEWED}`,
    '--silent',
  ]);

  const merged = gh(['pr', 'merge', number, '--merge', '--match-head-commit', headRefOid]);

  // An answer gets lost: only the pull request says whether it merged.
  const now = viewOf(gh, number).state;

  if (now === 'MERGED') return [];

  return [
    merged.status === 0
      ? `GitHub accepted the merge, and it is still ${now.toLowerCase()}: look at it.`
      : `GitHub refused the merge: ${merged.stderr.trim()}. The status just given may take a moment to count: run this again.`,
  ];
}

if (import.meta.main) {
  const [number] = process.argv.slice(2);

  if (number === undefined || !/^\d+$/.test(number)) {
    process.stderr.write('Usage: node tooling/train-merge.ts <pull request>\n');
    process.exitCode = 2;
  } else {
    try {
      const skills = readdirSync(join(import.meta.dirname, '../.claude/skills'), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map(({ name }) => name);

      const problems = mergeTrain(number, skills);

      for (const problem of problems) process.stderr.write(`#${number} does not merge: ${problem}\n`);

      if (problems.length > 0) process.exitCode = 1;
      else process.stdout.write(`#${number} is in dev.\n`);
    } catch (error) {
      process.stderr.write(`#${number} may not be merged: ${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    }
  }
}
