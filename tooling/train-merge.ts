/**
 * Merges a train into `dev`, or says what its review still lacks:
 *
 *     node tooling/train-merge.ts <pull request>
 *     node tooling/train-merge.ts --check <pull request>
 *
 *     its description, "## Review" ──> reviewProblems (with SHA-pinned PR comments) ──┐
 *     its checks ──────────────────> checkProblems ───────────────────────────────────┴─ none ──> status + merge
 *
 * Key design decisions:
 *     - The lesson of a review is asked for where nobody can skip it, at the merge: a review that only fixes its
 *       findings teaches nothing, and a rule that nothing checks had been forgotten. `isLearned` accepts skill names,
 *       `rule: <name>` (`.claude/rules/<name>.md`), `test: <path>` (existing test file), or `none: <reason>`.
 *     - A lesson may wait (`later: <the lesson>`), soft-capped at 3 unresolved merged trains since `main`, and
 *       `main-merge.ts` refuses a batch while any `later:` lesson remains unencoded.
 *     - Every non-proof pass row in `## Review` must correspond to an immutable SHA-pinned `review-record/v1` PR
 *       comment or review body, closing the `reviews=0, comments=0` loophole.
 *     - `--check <pull request>` validates the review read-only so CI can enforce `Review answered` deterministically
 *       without merging.
 *     - Two passes are enough, and the last one's fixes merge without another: each more pass read only the fixes of
 *       the one before, and held finished work back for hours. So the commits since are compared with those fixes.
 *     - A proof stands for what it names, and for the branch it joins merged in, never for all that boarded before it:
 *       written after a merge of `dev`, it would have let through a feature that no pass had read.
 *     - `main`, merged back into `dev`, brings commits already reviewed: its checks are enough. A hotfix is read before
 *       it joins `main`, by the same rules (`main-merge.ts`).
 *
 * Invariants, checked by `__tests__/train-merge.test.ts`:
 *     - Every commit aboard was read by a pass, fixes a finding of the last one, or is proved by a command.
 *     - Every non-proof pass in a train's `## Review` table has a matching SHA-pinned `review-record/v1` comment.
 *     - The fixes that any pass asked for are aboard, and those of a first pass are read by a second.
 *     - Each pass that found something names a skill, `rule: <name>`, `test: <path>`, `none: <reason>`, or (within the
 *       3-train debt cap on a train) `later: <lesson>`.
 *     - A train that another session claimed (`work-claims.ts`) is that session's to merge.
 *     - Nothing is written on GitHub while a reason to wait remains, and `--check` never writes to GitHub.
 *
 *     - After the last pinned pass, report every PR comment and submitted review. A heading such as "Two fixes
 *       left before the merge" or "To fix" starts a numbered or bulleted list. In the description write one
 *       line per point in order, e.g. "- issuecomment-<id>/1: #<issue>" or
 *       "- pullrequestreview-<id>/2: <commit SHA>".
 *       A commit must be aboard and dated after the comment. This convention cannot interpret arbitrary prose,
 *       prove that the fix addresses the finding, or order events within a second.
 *
 * Limitations:
 *     - GitHub's button waits for pinned `Review answered` (`integration_id: 15368`) on the `dev` ruleset
 *       (`.github/branch-protection/dev.json`).
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString as markdownText } from 'mdast-util-to-string';
import * as v from 'valibot';

import { extractDoneWhenBoxes } from './evidence-check.ts';
import { isTrain } from './gitflow.ts';
import { ARRIVAL } from './train-notice.ts';
import { checkProblems, checksOf, read, runGh, type Check, type Gh } from './train.ts';
import { claimProblems, sessionOf } from './work-claims.ts';

/** The status of a head whose review is answered. */
export const REVIEWED = 'Review answered';

/** Maximum merged trains since `main` allowed to carry unresolved `later:` lessons before blocking another deferral. */
export const LATER_DEBT_CAP = 3;

/** The columns of the review's table, in order. */
export const COLUMNS = ['Pass', 'Head read', 'Findings', 'Concerns', 'Fixed by', 'Lesson'] as const;

const REPO_ROOT = join(import.meta.dirname, '..');
const SAFE_TEST_PATH = /^(?!\/)(?!.*\.\.)[a-zA-Z0-9._/-]+\.test\.(?:ts|tsx|mts)$/;

/** Machine-readable metadata parsed from an immutable SHA-pinned `review-record/v1` PR comment or review. */
interface ReviewRecord {
  readonly ref?: string;
  readonly pass: string;
  readonly head: string;
  readonly reviewer: string;
  readonly findings: number;
  readonly verdict: string;
}

/** Optional validation context passed to `isLearned` and `reviewProblems`. */
interface LessonContext {
  readonly rules?: readonly string[] | undefined;
  readonly hasFile?: ((path: string) => boolean) | undefined;
}

/** Additional review verification options for `reviewProblems`. */
interface ReviewOptions extends LessonContext {
  readonly records?: readonly ReviewRecord[] | undefined;
  readonly laterDebtTrains?: number | undefined;
}

const defaultRuleNames = (): readonly string[] => {
  const dir = join(REPO_ROOT, '.claude', 'rules');

  if (!existsSync(dir)) return [];

  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name.slice(0, -3));
};

const defaultHasFile = (path: string): boolean => existsSync(join(REPO_ROOT, path));

/**
 * Extracts immutable `review-record/v1` metadata blocks from PR comment and review bodies.
 *
 * @param bodies - Raw Markdown bodies of PR comments and GitHub reviews.
 * @returns Parsed `ReviewRecord` entries in order; malformed blocks are ignored.
 *
 * @example
 * reviewRecordsIn(['<!-- review-record/v1\npass: 1\nhead: aaaaaaaaaaaa\nreviewer: antigravity\nfindings: 0\nverdict: pass\n-->']);
 */
export function reviewRecordsIn(bodies: readonly string[]): readonly ReviewRecord[] {
  const records: ReviewRecord[] = [];

  for (const raw of bodies) {
    const body = raw.replace(/^[ \t]*`{3,}[^\n]*\n[\s\S]*?^[ \t]*`{3,}[ \t]*$/gm, '');

    for (const match of body.matchAll(/<!--\s*review-record\/v1\r?\n([\s\S]*?)-->/g)) {
      const fields = new Map<string, string>();

      for (const line of (match[1] ?? '').split(/\r?\n/)) {
        const entry = /^\s*([a-z-]+)\s*:\s*([^#\r\n]+)/i.exec(line);

        if (entry?.[1] !== undefined && entry[2] !== undefined) fields.set(entry[1].toLowerCase(), entry[2].trim());
      }

      const pass = fields.get('pass') ?? '';
      const head = (fields.get('head') ?? '').replaceAll('`', '').toLowerCase();
      const reviewer = fields.get('reviewer') ?? '';
      const rawFindings = fields.get('findings') ?? '';
      const verdict = (fields.get('verdict') ?? '').replaceAll('`', '').toLowerCase();

      if (
        pass === '' ||
        !/^[0-9a-f]{12,40}$/.test(head) ||
        reviewer === '' ||
        !/^\d+$/.test(rawFindings) ||
        verdict === ''
      )
        continue;

      records.push({
        pass,
        head,
        reviewer,
        findings: Number.parseInt(rawFindings, 10),
        verdict,
      });
    }
  }

  return records;
}

/** A commit aboard a train, by the first line of its message. */
export interface Commit {
  readonly sha: string;
  readonly subject: string;
  readonly committedAt?: string | undefined;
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
 * Whether a "Lesson" cell says that something was learned in a skill, `.claude/rules/<name>.md` (`rule: <name>`),
 * existing test file (`test: <path>`), or why nothing could be (`none: <why>`).
 *
 * @param cell - The cell's text.
 * @param skills - The names of the repository's skills.
 * @param context - Optional rule names and file-existence seam for tests.
 * @returns Whether every part is a valid skill/rule/test encoding, or `none:` with a reason, with nothing deferred.
 *
 * @example
 * isLearned('`commits`, rule: tests', ['commits'], { rules: ['tests'] }); // true
 */
export function isLearned(cell: string, skills: readonly string[], context: LessonContext = {}): boolean {
  if (/\blater:/i.test(cell)) return false;

  if (/^none:\s*\S/i.test(cell.trim())) return true;

  const rules = context.rules ?? defaultRuleNames();
  const hasFile = context.hasFile ?? defaultHasFile;

  const parts = cell
    .split(',')
    .map((part) => part.replaceAll('`', '').trim())
    .filter((part) => part !== '');

  if (parts.length === 0) return false;

  return parts.every((part) => {
    if (skills.includes(part)) return true;

    if (/^[a-z0-9-]+$/.test(part) && hasFile(`.claude/skills/${part}/SKILL.md`)) return true;

    const ruleMatch = /^rule:\s*([a-z0-9-]+)(?:\.md)?$/i.exec(part);

    if (ruleMatch?.[1] !== undefined)
      return rules.includes(ruleMatch[1]) || hasFile(`.claude/rules/${ruleMatch[1]}.md`);

    const testMatch = /^test:\s*(\S+)$/i.exec(part);

    if (testMatch?.[1] !== undefined) return SAFE_TEST_PATH.test(testMatch[1]) && hasFile(testMatch[1]);

    return false;
  });
}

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

const isProof = ([pass = '']: readonly string[]): boolean => pass.toLowerCase() === 'proof';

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
 * @param options - Optional SHA-pinned review records, rule names, file-existence seam, and unresolved `later:` debt count.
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
  options: ReviewOptions = {},
): readonly string[] {
  const passes = reviewTable(body);

  if (passes === 'no section') return ['Its description has no "## Review" section: review it (the gitflow skill).'];

  if (passes === 'no table')
    return [`Its "## Review" section has no table: a line per pass, under ${COLUMNS.join(', ')} (the gitflow skill).`];

  const boardedSince = (read: string): readonly Commit[] => (head.startsWith(read) ? [] : since(read));
  const problems: string[] = [];

  if (passes.every(isProof)) problems.push('Its review has no pass: a proof only stands for the one that confirms.');

  const remaining = [...(options.records ?? [])];
  const counts = new Map<string, number>();

  for (const record of remaining) {
    const key = record.pass.toLowerCase();
    const previous = counts.get(key);

    const allowed =
      record.findings === 0 ? ['pass'] : ['pass', 'needs-fixes', 'changes-requested', 'changes requested', 'fail'];

    if (!allowed.includes(record.verdict))
      problems.push(
        `Pass ${record.pass} has verdict "${record.verdict}" for ${String(record.findings)} findings in ${record.ref ?? 'review-record/v1'}. Expected ${allowed.join(' or ')}.`,
      );

    if (previous !== undefined && previous !== record.findings)
      problems.push(`Pass ${record.pass} has conflicting finding counts in ${record.ref ?? 'review-record/v1'}.`);

    counts.set(key, record.findings);
  }

  let addsLaterDebt = false;

  for (const [index, cells] of passes.entries()) {
    const [pass = '', , findings = '', concerns = '', fixed = '', lesson = ''] = cells;
    const name = `Pass ${pass || String(index + 1)}`;

    if (isProof(cells) && !/`[^`]+`/.test(concerns))
      problems.push(`${name} gives no command: write under "Concerns" the one that shows the fault is nowhere left.`);

    const hasFindingsCount = /^\d+\b/.test(findings);
    const findingsCount = hasFindingsCount ? Number.parseInt(findings, 10) : null;

    if (!hasFindingsCount) problems.push(`${name} does not say how many findings it had.`);
    else if (findingsCount !== null && findingsCount > 0) {
      if (fixesIn(fixed, base).length === 0 && !isAnswered(fixed))
        problems.push(
          `${name} has findings neither fixed nor answered: "Fixed by" takes ${FIX[base].asked}, or "answered: <why>".`,
        );

      const read = headOf(cells);
      const boarded = read === undefined ? [] : boardedSince(read);
      const missing = fixesIn(fixed, base).filter((fix) => !boarded.some((commit) => isAmong([fix], commit)));

      if (missing.length > 0) problems.push(`${name} has a fix that is not aboard: ${missing.join(', ')}.`);

      const deferred = keptIn(lesson);

      if (deferred.length > 0) addsLaterDebt = true;

      if (!isLearned(lesson, skills, options) && !(base === 'dev' && deferred.length > 0))
        problems.push(
          `${name} names no skill, rule, or test it changed: "Lesson" takes skill names, "rule: <name>", "test: <path>", or "none: <why it is one-off>"${base === 'dev' ? ', or "later: <the lesson>" for a lot of reviews' : ''}.`,
        );
    }

    if (!isProof(cells) && options.records !== undefined) {
      const read = headOf(cells);

      const matched = remaining.findIndex(
        (record) =>
          read !== undefined &&
          record.pass.toLowerCase() === (pass || String(index + 1)).toLowerCase() &&
          (record.head.startsWith(read) || read.startsWith(record.head)) &&
          record.findings === findingsCount,
      );

      if (matched >= 0) remaining.splice(matched, 1);
      else
        problems.push(
          `${name} lacks a matching immutable SHA-pinned \`review-record/v1\` PR comment for head \`${read ?? 'unknown'}\` (${findingsCount === null ? '?' : String(findingsCount)} finding(s)).`,
        );
    }
  }

  for (const record of remaining)
    problems.push(
      `Pass ${record.pass} in ${record.ref ?? 'review-record/v1'} has no matching row for ${record.head} (${String(record.findings)} findings).`,
    );

  if (
    base === 'dev' &&
    addsLaterDebt &&
    options.laterDebtTrains !== undefined &&
    options.laterDebtTrains >= LATER_DEBT_CAP
  ) {
    problems.push(
      `Unresolved \`later:\` lesson debt already spans ${String(options.laterDebtTrains)} merged trains (cap ${String(LATER_DEBT_CAP)}): encode pending lessons in a skill, \`rule: <name>\`, or \`test: <path>\` before deferring another.`,
    );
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
  assignees: v.optional(v.array(v.object({ login: v.string() }))),
});

const ndjsonBody = v.object({
  body: v.nullish(v.string(), ''),
  at: v.string(),
  ref: v.pipe(v.string(), v.regex(/^(?:issuecomment|pullrequestreview)-[0-9]+$/)),
});

/** One PR issue comment or review body with timestamp and anchor reference. */
export type Discussion = v.InferOutput<typeof ndjsonBody>;

/**
 * Extracts immutable `review-record/v1` blocks from PR discussion entries with each entry's anchor reference.
 *
 * @param discussion - Issue comments and submitted reviews from `discussionOf`.
 * @returns Parsed review records tagged with their comment/review `ref`.
 *
 * @example
 * discussionRecords([{ body: '<!-- review-record/v1\npass: 1\nhead: aaaaaaaaaaaa\nreviewer: r\nfindings: 0\nverdict: pass\n-->', at: '2026-01-01T00:00:00Z', ref: 'issuecomment-1' }]);
 */
export const discussionRecords = (discussion: readonly Discussion[]): readonly ReviewRecord[] =>
  discussion.flatMap(({ body, ref }) => reviewRecordsIn([body]).map((record) => ({ ...record, ref })));

/**
 * What GitHub says of a pull request to merge.
 *
 * @param gh - Runs GitHub's command line.
 * @param number - The pull request's.
 * @returns Its state, its branches, its head, and its description.
 * @throws When GitHub cannot be read.
 *
 * @example
 * pullRequestOf(runGh, '874').state; // 'OPEN'
 */
export const pullRequestOf = (gh: Gh, number: string): v.InferOutput<typeof pullRequest> =>
  v.parse(
    pullRequest,
    JSON.parse(
      read(gh, [
        'pr',
        'view',
        number,
        '--json',
        'state,baseRefName,headRefName,headRefOid,isCrossRepository,body,assignees',
      ]),
    ),
  );

/**
 * Fetches every PR issue-comment and review body with full pagination (avoids `gh pr view`'s 100-item cap).
 *
 * @param gh - Runs GitHub's command line.
 * @param number - The pull request's number.
 * @returns All issue comments and submitted review bodies with timestamps and anchor refs.
 *
 * @example
 * discussionOf(runGh, '874');
 */
export function discussionOf(gh: Gh, number: string): readonly Discussion[] {
  const parseLines = (raw: string): readonly Discussion[] =>
    raw
      .split(/\r?\n/)
      .filter((line) => line.trim() !== '')
      .map((line) => v.parse(ndjsonBody, JSON.parse(line)));

  const comments = parseLines(
    read(gh, [
      'api',
      '--paginate',
      `repos/{owner}/{repo}/issues/${number}/comments?per_page=100`,
      '--jq',
      '.[] | {body, at: .created_at, ref: (.html_url | split("#") | last)}',
    ]),
  );

  const reviews = parseLines(
    read(gh, [
      'api',
      '--paginate',
      `repos/{owner}/{repo}/pulls/${number}/reviews?per_page=100`,
      '--jq',
      '.[] | select(.submitted_at != null) | {body, at: .submitted_at, ref: (.html_url | split("#") | last)}',
    ]),
  );

  return [...comments, ...reviews];
}

// Ignore fenced examples both in a review and in the train description.
function prose(text: string): string {
  const lines: string[] = [];
  let fence: string | undefined;

  for (const line of text.split(/\r?\n/)) {
    if (fence === undefined) {
      fence = /^\s*(`{3,}(?=[^`]*$)|~{3,})/.exec(line)?.[1];

      if (fence === undefined) lines.push(line);
    } else if (line.trim().startsWith(fence) && /^(`+|~+)$/.test(line.trim())) {
      fence = undefined;
    }
  }

  return lines.join('\n');
}

const EMPTY_FOLLOW_UP = /^(?:none|nothing|0)(?:\s+(?:left|remaining|findings?|fixes?|points?))?\.?$/i;

const FOLLOW_UP_TRIGGER =
  /^(?!(?:no|zero|0)\b)(?:(?:\w+ )?(?:fix(?:es)?|findings?|points?) left(?: before (?:the )?merge)?|to fix|remaining (?:fixes|findings)|changes requested)(?:[:.]?$|:\s+(.+))$/i;

function pointsLeft(text: string): number {
  let total = 0;

  let section:
    | {
        readonly depth: number;
        readonly inlineParagraph: boolean;
        items: number;
        ordered: boolean | undefined;
        subDepth: number | undefined;
        pendingSlot: boolean;
        canCancel: boolean;
      }
    | undefined;

  for (const block of fromMarkdown(text).children) {
    if (block.type === 'list' && section !== undefined && section.subDepth === undefined) {
      const ordered = Boolean(block.ordered);

      if (section.items === 0) {
        // The first item fills the slot reserved for an unnumbered request.
        total += block.children.length - (section.pendingSlot ? 1 : 0);
        section.items = block.children.length;
        section.ordered = ordered;
        section.pendingSlot = false;
        section.canCancel = false;
        continue;
      }

      if (section.ordered === true && ordered && (block.start ?? 1) > 1) {
        total += block.children.length;
        section.items += block.children.length;
        continue;
      }

      section = undefined;
      continue;
    }

    if (block.type === 'thematicBreak') {
      section = undefined;
      continue;
    }

    if (block.type === 'heading') {
      if (section !== undefined && section.depth > 0 && block.depth > section.depth && section.items === 0) {
        if (section.subDepth === undefined) {
          section.subDepth = block.depth;

          if (!section.pendingSlot) total += 1;

          section.pendingSlot = false;
          section.canCancel = false;
          continue;
        }

        if (block.depth === section.subDepth) {
          total += 1;
          continue;
        }

        if (block.depth > section.subDepth) continue;
      }

      section = undefined;
    } else if (block.type === 'paragraph') {
      if (section !== undefined) {
        const trimmed = markdownText(block).trim();

        if (section.canCancel && EMPTY_FOLLOW_UP.test(trimmed)) {
          total -= 1;
          section = undefined;
          continue;
        }

        if (section.inlineParagraph && section.items === 0) section = undefined;
        else if (section.items > 0 && section.ordered !== true) section = undefined;
        else section.canCancel = false;
      }
    } else {
      if (section !== undefined) section.canCancel = false;

      continue;
    }

    for (const line of markdownText(block).split('\n')) {
      const title = line.trim();
      const match = FOLLOW_UP_TRIGGER.exec(title);

      if (!match) {
        if (section !== undefined && title !== '') {
          if (section.canCancel && EMPTY_FOLLOW_UP.test(title)) {
            total -= 1;
            section = undefined;
          } else {
            section.canCancel = false;
          }
        }

        continue;
      }

      const inline = match[1]?.trim();

      if (inline !== undefined) {
        if (EMPTY_FOLLOW_UP.test(inline)) {
          section = undefined;
          continue;
        }

        section = {
          depth: block.type === 'heading' ? block.depth : 0,
          inlineParagraph: block.type === 'paragraph',
          items: 0,
          ordered: undefined,
          subDepth: undefined,
          pendingSlot: true,
          canCancel: false,
        };
        total += 1;
        continue;
      }

      section = {
        depth: block.type === 'heading' ? block.depth : 0,
        inlineParagraph: false,
        items: 0,
        ordered: undefined,
        subDepth: undefined,
        pendingSlot: true,
        canCancel: true,
      };
      total += 1;
    }
  }

  return total;
}

/**
 * Checks that every follow-up point posted after the last review pass is answered by an issue or a later commit SHA.
 *
 * @param gh - Runs GitHub's command line.
 * @param body - The pull request's description.
 * @param head - The pull request's full head SHA.
 * @param discussion - All issue comments and submitted reviews from `discussionOf`.
 * @param base - The target branch (`dev` for trains, `main` for hotfixes).
 * @returns Every unanswered follow-up error; empty when all points are answered.
 *
 * @example
 * followUps(runGh, '', 'a'.repeat(40), [], 'dev'); // []
 */
export function followUps(
  gh: Gh,
  body: string,
  head: string,
  discussion: readonly Discussion[],
  base: Base = 'dev',
): string[] {
  const table = reviewTable(body);

  if (typeof table === 'string') return [];

  const pass = table.filter((row) => !isProof(row)).at(-1);

  if (!pass) return [];

  const readHead = headOf(pass);
  const ordered = [...discussion].sort((a, b) => a.at.localeCompare(b.at));

  const anchor = ordered.find((entry) =>
    reviewRecordsIn([entry.body]).some(
      (record) =>
        readHead !== undefined &&
        record.pass.toLowerCase() === (pass[0] || String(table.indexOf(pass) + 1)).toLowerCase() &&
        (record.head.startsWith(readHead) || readHead.startsWith(record.head)) &&
        record.findings === Number.parseInt(pass[2] ?? '', 10),
    ),
  );

  if (!anchor) return [];

  const answers = new Map(
    [
      ...prose(body).matchAll(
        /^- ((?:issuecomment|pullrequestreview)-\d+\/\d+): (#[1-9]\d*|[a-f0-9]{12,40})[ \t]*\r?$/gm,
      ),
    ].map((match) => [match[1], match[2]]),
  );

  const problems: string[] = [];
  let commits: readonly Commit[] | undefined;

  for (const entry of ordered.slice(ordered.indexOf(anchor) + 1)) {
    const count = pointsLeft(entry.body);

    process.stdout.write(`After pass ${anchor.ref}: #${entry.ref} (${String(count)} follow-up points).\n`);

    for (let index = 1; index <= count; index += 1) {
      const key = `${entry.ref}/${String(index)}`;
      const answer = answers.get(key);

      if (answer?.startsWith('#')) {
        const issue = answer.slice(1);

        const result = gh(['api', `repos/{owner}/{repo}/issues/${issue}`, '--jq', '.pull_request == null']);

        if (result.status === 0 && result.stdout.trim() === 'true') continue;
      } else if (answer) {
        commits ??= commitsBetween(gh, base, head).commits;
        const matches = commits.filter((commit) => commit.sha.startsWith(answer));

        if (matches.length === 1 && (matches[0]?.committedAt ?? '') > entry.at) continue;
      }

      problems.push(
        `Unanswered #${entry.ref}. Add "- ${key}: #<issue>" or a later ${base === 'main' ? 'hotfix' : 'train'} commit SHA in the description.`,
      );
    }
  }

  return problems;
}

const comparison = v.object({
  status: v.string(),
  total: v.number(),
  commits: v.array(v.object({ sha: v.string(), subject: v.string(), committedAt: v.optional(v.string()) })),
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
    '{status, total: .total_commits, commits: [.commits[] | {sha, committedAt: .commit.committer.date, subject: (.commit.message | split("\\n")[0])}]}',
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

/** Counts merged trains on `dev` since `main` whose `## Review` table still carries a `later:` lesson. */
function unresolvedLaterDebtTrains(gh: Gh): number {
  const trains = commitsBetween(gh, 'main', 'dev').commits.flatMap(({ subject }) => {
    const [, number = '', branch = ''] = /^Merge pull request #(\d+) from [^/]+\/(\S+)$/.exec(subject) ?? [];

    return isTrain(branch) ? [number] : [];
  });

  let count = 0;

  for (const number of trains) {
    const passes = reviewTable(pullRequestOf(gh, number).body);

    if (typeof passes !== 'string' && passes.some((cells) => keptIn(cells[5] ?? '').length > 0)) count += 1;
  }

  return count;
}

const hasLaterLesson = (body: string): boolean => {
  const passes = reviewTable(body);

  return typeof passes !== 'string' && passes.some((cells) => keptIn(cells[5] ?? '').length > 0);
};

/**
 * Checks whether a repo-relative path exists at `head` via GitHub Contents API (covers files added by the PR).
 *
 * @param gh - Runs GitHub's command line.
 * @param head - The pull request's head SHA.
 * @returns A memoized predicate checking local disk first and then GitHub Contents API.
 *
 * @example
 * remoteHasFile(runGh, 'a'.repeat(40))('tooling/train-merge.ts');
 */
export function remoteHasFile(gh: Gh, head: string): (path: string) => boolean {
  const cache = new Map<string, boolean>();

  return (path: string): boolean => {
    if (defaultHasFile(path)) return true;

    const cached = cache.get(path);

    if (cached !== undefined) return cached;

    const encoded = path
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');

    const result = gh(['api', `repos/{owner}/{repo}/contents/${encoded}?ref=${head}`, '--jq', '.type']);
    const exists = result.status === 0 && result.stdout.trim() === 'file';

    cache.set(path, exists);

    return exists;
  };
}

const assignmentProblems = (
  number: string,
  headRefName: string,
  assignees?: readonly { readonly login: string }[],
): readonly string[] =>
  isTrain(headRefName) && assignees !== undefined && assignees.length === 0
    ? [`Its train PR has no assignee: assign the conductor (gh pr edit ${number} --add-assignee @me).`]
    : [];

const CLOSING_ISSUES_LIMIT = 50;

const CLOSING_ISSUES_QUERY =
  'query($owner: String!, $name: String!, $number: Int!) { repository(owner: $owner, name: $name) { pullRequest(number: $number) { closingIssuesReferences(first: 50) { pageInfo { hasNextPage } totalCount nodes { number body } } } } }';

const closingIssuesResponseSchema = v.object({
  errors: v.optional(v.array(v.object({ message: v.string() }))),
  data: v.optional(
    v.nullable(
      v.object({
        repository: v.nullable(
          v.object({
            pullRequest: v.nullable(
              v.object({
                closingIssuesReferences: v.object({
                  pageInfo: v.object({ hasNextPage: v.boolean() }),
                  totalCount: v.number(),
                  nodes: v.array(
                    v.nullable(
                      v.object({
                        number: v.number(),
                        body: v.nullish(v.string(), ''),
                      }),
                    ),
                  ),
                }),
              }),
            ),
          }),
        ),
      }),
    ),
  ),
});

const compactBoxLabel = (text: string): string => {
  const single = text.replace(/\s+/g, ' ').trim();

  return single.length > 80 ? `${single.slice(0, 77)}...` : single;
};

/**
 * Checks every issue that merging pull request `number` would close (via GraphQL `closingIssuesReferences`) and
 * refuses any open, incomplete-strikethrough, refused, or invalidly moved `Done when` box, as well as unreadable
 * issues or >50 closing issues.
 *
 * @param gh - Runs GitHub's command line.
 * @param number - The pull request's number.
 * @returns One problem line per unsettled box (with a ready-to-copy `pnpm issue:settle` command) or read/limit failure.
 *
 * @example
 * closingIssueProblems(runGh, '874');
 */
export function closingIssueProblems(gh: Gh, number: string): readonly string[] {
  const answer = gh([
    'api',
    'graphql',
    '-f',
    `query=${CLOSING_ISSUES_QUERY}`,
    '-F',
    'owner={owner}',
    '-F',
    'name={repo}',
    '-F',
    `number=${number}`,
  ]);

  if (answer.status !== 0) {
    return [
      `Cannot read issues closed by #${number}: ${answer.stderr.trim() || `gh exited ${String(answer.status ?? 1)}`}. Wait and run this again.`,
    ];
  }

  let parsed: v.InferOutput<typeof closingIssuesResponseSchema>;

  try {
    parsed = v.parse(closingIssuesResponseSchema, JSON.parse(answer.stdout));
  } catch (error) {
    return [
      `Cannot read issues closed by #${number}: ${error instanceof Error ? error.message : String(error)}. Wait and run this again.`,
    ];
  }

  if (parsed.errors !== undefined && parsed.errors.length > 0) {
    return [
      `Cannot read issues closed by #${number}: ${parsed.errors.map(({ message }) => message).join('; ')}. Wait and run this again.`,
    ];
  }

  const refs = parsed.data?.repository?.pullRequest?.closingIssuesReferences;

  if (refs === undefined) {
    return [`Cannot read issues closed by #${number}: GitHub returned no closingIssuesReferences.`];
  }

  if (refs.pageInfo.hasNextPage || refs.totalCount > CLOSING_ISSUES_LIMIT || refs.nodes.length > CLOSING_ISSUES_LIMIT) {
    const count = Math.max(refs.totalCount, refs.nodes.length);

    return [
      `Closes ${String(count)} issues (more than ${String(CLOSING_ISSUES_LIMIT)}): paginate closingIssuesReferences before merging.`,
    ];
  }

  const problems: string[] = [];
  const targetCache = new Map<number, 'issue' | 'pr' | 'unreadable'>();

  const inspectMovedTarget = (target: number): 'issue' | 'pr' | 'unreadable' => {
    const cached = targetCache.get(target);

    if (cached !== undefined) return cached;

    const result = gh(['api', `repos/{owner}/{repo}/issues/${String(target)}`, '--jq', '.pull_request == null']);

    const status =
      result.status !== 0
        ? 'unreadable'
        : result.stdout.trim() === 'true'
          ? 'issue'
          : result.stdout.trim() === 'false'
            ? 'pr'
            : 'unreadable';

    targetCache.set(target, status);

    return status;
  };

  for (const node of refs.nodes) {
    if (node === null) {
      problems.push(
        `Cannot read one of the issues closed by #${number} (GitHub returned null). Wait and run this again.`,
      );
      continue;
    }

    const boxes = extractDoneWhenBoxes(node.body);

    for (const box of boxes) {
      const cmd = `pnpm issue:settle ${String(node.number)} ${String(box.number)} --move "<title>" --why "<reason>"`;
      const label = compactBoxLabel(box.text);

      if (box.state === 'open' || box.state === 'struck') {
        problems.push(
          `Issue #${String(node.number)} box ${String(box.number)} is open ("${label}"): ${cmd} (or --decline "<reason>")`,
        );
      } else if (box.state === 'refused') {
        problems.push(
          `Issue #${String(node.number)} box ${String(box.number)} is refused (- [x] ~~...~~, "${label}"): ${cmd} (or --decline "<reason>")`,
        );
      } else if (box.state === 'moved' && box.movedTo !== undefined) {
        if (box.movedTo === node.number) {
          problems.push(
            `Issue #${String(node.number)} box ${String(box.number)} moves to itself (#${String(box.movedTo)}, "${label}"): ${cmd}`,
          );
        } else {
          const targetStatus = inspectMovedTarget(box.movedTo);

          if (targetStatus === 'pr') {
            problems.push(
              `Issue #${String(node.number)} box ${String(box.number)} moves to pull request #${String(box.movedTo)}, not an issue ("${label}"): ${cmd}`,
            );
          } else if (targetStatus === 'unreadable') {
            problems.push(
              `Issue #${String(node.number)} box ${String(box.number)} moves to unreadable or missing issue #${String(box.movedTo)} ("${label}"): ${cmd}`,
            );
          }
        }
      }
    }
  }

  return problems;
}

/**
 * Validates a train (or `main` back-merge) pull request's review table, SHA-pinned `review-record/v1` comments, and
 * `later:` debt cap strictly read-only, without mutating GitHub.
 *
 * @param number - The pull request's number.
 * @param skills - Names of the repository's skills.
 * @param gh - Runs GitHub's command line: injectable seam for tests.
 * @param context - Optional rule names, file-existence seam, and precomputed `laterDebtTrains`.
 * @returns Every reason the review is not answered; empty array when valid.
 *
 * @example
 * checkTrainReview('874', ['gitflow']);
 */
export function checkTrainReview(
  number: string,
  skills: readonly string[],
  gh: Gh = runGh,
  context: LessonContext & { readonly laterDebtTrains?: number | undefined } = {},
): readonly string[] {
  const { state, baseRefName, headRefName, headRefOid, isCrossRepository, body, assignees } = pullRequestOf(gh, number);

  if (state !== 'OPEN') return [`It is ${state.toLowerCase()} already.`];

  if (baseRefName !== 'dev') return [`It targets ${baseRefName}: this check validates pull requests to dev alone.`];

  if (isCrossRepository || (!isTrain(headRefName) && headRefName !== 'main'))
    return [`${headRefName} boards a train: node tooling/train.ts ${number} train/<date>`];

  if (headRefName === 'main') return closingIssueProblems(gh, number);

  const discussion = discussionOf(gh, number);
  const records = discussionRecords(discussion);
  const laterDebtTrains = context.laterDebtTrains ?? (hasLaterLesson(body) ? unresolvedLaterDebtTrains(gh) : 0);
  const hasFile = context.hasFile ?? remoteHasFile(gh, headRefOid);

  return [
    ...assignmentProblems(number, headRefName, assignees),
    ...closingIssueProblems(gh, number),
    ...followUps(gh, body, headRefOid, discussion),
    ...reviewProblems(body, headRefOid, skills, (last) => ownCommits(gh, 'dev', last, headRefOid), 'dev', {
      ...context,
      hasFile,
      records,
      laterDebtTrains,
    }),
  ];
}

/**
 * Merges a train, or the back-merge of `main`, into `dev`.
 *
 * @param number - The pull request's.
 * @param skills - The names of the repository's skills.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @param context - Optional rule names, file-existence seam, and precomputed `laterDebtTrains`.
 * @param session - This session, as `sessionOf` names it.
 * @returns Why it did not merge; nothing once it is in `dev`.
 * @throws When GitHub cannot be read, or refuses the status.
 *
 * @example
 * mergeTrain('874', ['gitflow']); // []
 */
export function mergeTrain(
  number: string,
  skills: readonly string[],
  gh: Gh = runGh,
  context: LessonContext & { readonly laterDebtTrains?: number | undefined } = {},
  session: string | undefined = sessionOf(process.env),
): readonly string[] {
  const { state, baseRefName, headRefName, headRefOid, isCrossRepository, body, assignees } = pullRequestOf(gh, number);

  if (state !== 'OPEN') return [`It is ${state.toLowerCase()} already.`];

  if (baseRefName !== 'dev') return [`It targets ${baseRefName}: this command merges into dev alone.`];

  if (isCrossRepository || (!isTrain(headRefName) && headRefName !== 'main'))
    return [`${headRefName} boards a train: node tooling/train.ts ${number} train/<date>`];

  const checks = checksOf(gh, number);
  const late = checkProblems(checks);
  const discussion = headRefName === 'main' ? [] : discussionOf(gh, number);
  const records = discussionRecords(discussion);
  const laterDebtTrains = context.laterDebtTrains ?? (hasLaterLesson(body) ? unresolvedLaterDebtTrains(gh) : 0);
  const hasFile = context.hasFile ?? remoteHasFile(gh, headRefOid);

  const problems = [
    ...claimProblems((args) => read(gh, args), number, session),
    ...assignmentProblems(number, headRefName, assignees),
    ...closingIssueProblems(gh, number),
    ...(headRefName === 'main'
      ? []
      : reviewProblems(body, headRefOid, skills, (last) => ownCommits(gh, 'dev', last, headRefOid), 'dev', {
          ...context,
          hasFile,
          records,
          laterDebtTrains,
        })),
    ...followUps(gh, body, headRefOid, discussion),
    ...(late.length > 0 ? late : arrivalProblems(checks)),
  ];

  return problems.length > 0 ? problems : markAndMerge(gh, number, headRefOid, REVIEWED);
}

if (import.meta.main) {
  const args = process.argv.slice(2);

  if (args[0] === '--check') {
    const number = args[1] ?? '';

    if (args.length !== 2 || !/^\d+$/.test(number)) {
      process.stderr.write('Usage: node tooling/train-merge.ts --check <pull request>\n');
      process.exitCode = 2;
    } else {
      try {
        const skills = readdirSync(join(REPO_ROOT, '.claude', 'skills'), { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map(({ name }) => name);

        const problems = checkTrainReview(number, skills);

        for (const problem of problems) process.stderr.write(`#${number} review not answered: ${problem}\n`);

        if (problems.length > 0) process.exitCode = 1;
        else process.stdout.write(`#${number} review answered.\n`);
      } catch (error) {
        process.stderr.write(
          `#${number} review check failed: ${error instanceof Error ? error.message : String(error)}\n`,
        );
        process.exitCode = 1;
      }
    }
  } else {
    runMerge('tooling/train-merge.ts <pull request>', 'dev', ([number = ''], skills) => mergeTrain(number, skills));
  }
}
