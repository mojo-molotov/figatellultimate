/**
 * Settles an unmet `Done when` box on a GitHub issue (`pnpm issue:settle`), either by moving it to a follow-up issue
 * created immediately or by declining it with a reason. Always leaves the settled box unticked and struck through.
 *
 *     pnpm issue:settle <issue>
 *     pnpm issue:settle <issue> <box> --move "<title>" --why "<reason>" [--done "<already done>"]
 *     pnpm issue:settle <issue> <box> --decline "<reason>"
 *
 *     read issue ──> on --move: find existing follow-up or create new (copy milestone & labels, never assignee)
 *                ──> re-read issue ──┬─ body changed meanwhile ──> stop & report follow-up issue number
 *                                    └─ unchanged ──> strike through box unticked & PATCH issue body
 *
 * Key design decisions:
 *     - Creates the follow-up issue BEFORE editing the original so no box is ever moved to a nonexistent number.
 *     - Checks recent issues for `Related to #<n>` + matching title/box before creating, making retries after a
 *       concurrent-edit failure idempotent (never creates a duplicate follow-up issue).
 *     - Copies milestone and labels to the follow-up issue, never assignees.
 *
 * Invariants, checked by `__tests__/issue-settle.test.ts`:
 *     - Settled boxes are always unticked (`- [ ] ~~text~~ ...`), including when settling a refused `- [x] ~~text~~`.
 *     - A concurrent edit between the initial read and the PATCH aborts without overwriting the issue and reports
 *       which follow-up issue exists.
 *     - Running the same `--move` command again after a partial failure reuses the created issue without duplicating.
 */
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { extractDoneWhenBoxes, type DoneWhenBox } from './evidence-check.ts';
import { read, runGh, type Gh } from './train.ts';

const USAGE = [
  'Usage:',
  '  pnpm issue:settle <issue>',
  '  pnpm issue:settle <issue> <box> --move "<title>" --why "<reason>" [--done "<already done>"]',
  '  pnpm issue:settle <issue> <box> --decline "<reason>"',
].join('\n');

const ghIssueSchema = v.object({
  number: v.number(),
  title: v.string(),
  body: v.nullish(v.string(), ''),
  state: v.string(),
  pull_request: v.optional(v.unknown()),
  labels: v.array(v.object({ name: v.string() })),
  milestone: v.nullable(v.object({ number: v.number(), title: v.string() })),
});

const candidateIssueSchema = v.array(
  v.object({
    number: v.number(),
    title: v.string(),
    body: v.nullish(v.string(), ''),
  }),
);

/** Parsed CLI request for `settleIssue`. */
export type SettleRequest =
  | { readonly action: 'list'; readonly issue: number }
  | {
      readonly action: 'move';
      readonly issue: number;
      readonly box: number;
      readonly title: string;
      readonly why: string;
      readonly done?: string | undefined;
    }
  | {
      readonly action: 'decline';
      readonly issue: number;
      readonly box: number;
      readonly reason: string;
    };

/** Result returned by `settleIssue`. */
export interface SettleOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly message: string;
  readonly createdIssue?: number | undefined;
  readonly reusedIssue?: number | undefined;
}

/**
 * Formats an issue's `Done when` boxes as a numbered list with each box's current state.
 *
 * @param issueNumber - Issue number for the header.
 * @param boxes - Classified `Done when` boxes from `extractDoneWhenBoxes`.
 * @returns Human-readable listing.
 */
export function formatBoxList(issueNumber: number, boxes: readonly DoneWhenBox[]): string {
  if (boxes.length === 0) return `Issue #${String(issueNumber)} has no Done when boxes.`;

  const lines = [`Issue #${String(issueNumber)} Done when boxes:`];

  for (const box of boxes) {
    const label = box.state === 'moved' && box.movedTo !== undefined ? `moved -> #${String(box.movedTo)}` : box.state;

    lines.push(`  ${String(box.number)}. [${label}] ${box.text}`);
  }

  return lines.join('\n');
}

/**
 * Builds the Markdown body for a follow-up issue created by `--move`.
 *
 * @param sourceIssue - Original issue number and title.
 * @param box - Box being moved.
 * @param allBoxes - All boxes of the original issue (used to summarize what is already done when `--done` is omitted).
 * @param reason - Why the original issue closed without this box.
 * @param alreadyDone - Optional explicit summary of completed work.
 * @returns Ready-to-file issue Markdown body with `Scope`, `Done when`, and `Related to #<n>`.
 */
export function buildFollowUpBody(
  sourceIssue: { readonly number: number; readonly title: string },
  box: DoneWhenBox,
  allBoxes: readonly DoneWhenBox[],
  reason: string,
  alreadyDone?: string,
): string {
  const metBoxes = allBoxes.filter((candidate) => candidate.state === 'met');

  const doneSummary =
    alreadyDone !== undefined && alreadyDone.trim() !== ''
      ? alreadyDone.trim()
      : metBoxes.length > 0
        ? metBoxes.map((met) => `- ${met.text}`).join('\n')
        : `Completed work from #${String(sourceIssue.number)} (${sourceIssue.title}) landed; this follow-up covers the remaining box.`;

  return [
    '## Scope',
    '',
    `Follow-up from #${String(sourceIssue.number)}: ${reason.trim()}`,
    '',
    '### Already done',
    '',
    doneSummary,
    '',
    `### Why #${String(sourceIssue.number)} closed without this`,
    '',
    reason.trim(),
    '',
    '## Done when',
    '',
    `- [ ] ${box.text}`,
    '',
    '## Notes',
    '',
    `- Related to #${String(sourceIssue.number)}`,
  ].join('\n');
}

/**
 * Rewrites one `Done when` box (single-line or multi-line) in `body` as an unticked struck-through line.
 *
 * @param body - Original Markdown issue body.
 * @param box - Target box with `startLine`, `endLine`, `prefix`, and cleaned `text`.
 * @param settlement - Target issue number and reason (`move`) or reason (`decline`).
 * @returns Updated issue body with the original line-ending style preserved.
 */
export function rewriteBoxInBody(
  body: string,
  box: DoneWhenBox,
  settlement:
    | { readonly mode: 'move'; readonly movedTo: number; readonly reason: string }
    | { readonly mode: 'decline'; readonly reason: string },
): string {
  const eol = body.includes('\r\n') ? '\r\n' : '\n';
  const lines = body.split(/\r?\n/);

  const suffix =
    settlement.mode === 'move'
      ? `moved to #${String(settlement.movedTo)}: ${settlement.reason.trim()}`
      : `declined: ${settlement.reason.trim()}`;

  const replacement = `${box.prefix}[ ] ~~${box.text}~~ ${suffix}`;

  return [...lines.slice(0, box.startLine), replacement, ...lines.slice(box.endLine + 1)].join(eol);
}

/**
 * Searches candidate issues for an existing follow-up created for the same source issue and box/title.
 *
 * @param candidates - Existing repository issues (non-PR).
 * @param sourceIssueNumber - Original issue number referenced by `Related to #<n>`.
 * @param targetTitle - Requested follow-up title.
 * @param boxText - Cleaned text of the box being moved.
 * @returns Matching follow-up issue number, or `undefined` when none exists.
 */
export function findExistingFollowUp(
  candidates: readonly { readonly number: number; readonly title: string; readonly body: string }[],
  sourceIssueNumber: number,
  targetTitle: string,
  boxText: string,
): number | undefined {
  const related = new RegExp(`\\bRelated to #${String(sourceIssueNumber)}(?!\\d)`, 'i');
  const normalizedTitle = targetTitle.trim().toLowerCase();
  const normalizedBox = boxText.trim().toLowerCase();

  for (const candidate of candidates) {
    if (candidate.number === sourceIssueNumber) continue;

    if (!related.test(candidate.body)) continue;

    if (candidate.title.trim().toLowerCase() === normalizedTitle) return candidate.number;

    const candidateBoxes = extractDoneWhenBoxes(candidate.body);

    if (candidateBoxes.some((box) => box.text.trim().toLowerCase() === normalizedBox)) return candidate.number;
  }

  return undefined;
}

function fetchIssue(gh: Gh, issueNumber: number): v.InferOutput<typeof ghIssueSchema> {
  return v.parse(ghIssueSchema, JSON.parse(read(gh, ['api', `repos/{owner}/{repo}/issues/${String(issueNumber)}`])));
}

function isExistingIssue(gh: Gh, targetNumber: number): boolean {
  const result = gh(['api', `repos/{owner}/{repo}/issues/${String(targetNumber)}`, '--jq', '.pull_request == null']);

  return result.status === 0 && result.stdout.trim() === 'true';
}

/**
 * Lists or settles a `Done when` box on a GitHub issue.
 *
 * @param request - Parsed action (`list`, `move`, or `decline`).
 * @param gh - Runs GitHub's command line: injectable seam for offline tests.
 * @returns Exit code (`0` settled/listed, `1` concurrent edit conflict, `2` invalid target/request) and message.
 *
 * @example
 * settleIssue({ action: 'list', issue: 12 });
 */
export function settleIssue(request: SettleRequest, gh: Gh = runGh): SettleOutcome {
  const current = fetchIssue(gh, request.issue);

  if (current.pull_request !== undefined) {
    return { exitCode: 2, message: `#${String(request.issue)} is a pull request, not an issue.` };
  }

  const originalBody = current.body;
  const boxes = extractDoneWhenBoxes(originalBody);

  if (request.action === 'list') {
    return { exitCode: 0, message: formatBoxList(request.issue, boxes) };
  }

  const targetBox = boxes.find((box) => box.number === request.box);

  if (targetBox === undefined) {
    return {
      exitCode: 2,
      message: `Issue #${String(request.issue)} has ${String(boxes.length)} Done when box(es); box ${String(request.box)} does not exist.`,
    };
  }

  if (request.action === 'decline') {
    const reason = request.reason.trim();

    if (reason === '') return { exitCode: 2, message: 'A non-empty --decline reason is required.' };

    if (targetBox.state === 'declined' && targetBox.reason === reason) {
      return { exitCode: 0, message: `Box ${String(request.box)} of #${String(request.issue)} is already declined.` };
    }

    const latest = fetchIssue(gh, request.issue);

    if (latest.body !== originalBody) {
      return {
        exitCode: 1,
        message: `Issue #${String(request.issue)} was edited meanwhile; stopped without changing it. Run the command again to settle box ${String(request.box)}.`,
      };
    }

    const updatedBody = rewriteBoxInBody(originalBody, targetBox, { mode: 'decline', reason });

    read(gh, [
      'api',
      '-X',
      'PATCH',
      `repos/{owner}/{repo}/issues/${String(request.issue)}`,
      '-f',
      `body=${updatedBody}`,
      '--jq',
      '.number',
    ]);

    return { exitCode: 0, message: `Settled box ${String(request.box)} of #${String(request.issue)} as declined.` };
  }

  const title = request.title.trim();
  const why = request.why.trim();

  if (title === '' || why === '') {
    return { exitCode: 2, message: 'Both --move "<title>" and --why "<reason>" must be non-empty.' };
  }

  if (
    targetBox.state === 'moved' &&
    targetBox.movedTo !== undefined &&
    targetBox.movedTo !== request.issue &&
    isExistingIssue(gh, targetBox.movedTo)
  ) {
    return {
      exitCode: 0,
      reusedIssue: targetBox.movedTo,
      message: `Box ${String(request.box)} of #${String(request.issue)} is already moved to #${String(targetBox.movedTo)}.`,
    };
  }

  const recent = v.parse(
    candidateIssueSchema,
    JSON.parse(
      read(gh, [
        'api',
        'repos/{owner}/{repo}/issues?state=all&sort=created&direction=desc&per_page=100',
        '--jq',
        '[.[] | select(.pull_request == null) | {number, title, body: (.body // "")}]',
      ]),
    ),
  );

  const existingNumber = findExistingFollowUp(recent, request.issue, title, targetBox.text);
  let followUpNumber: number;
  let reused: boolean;

  if (existingNumber !== undefined) {
    followUpNumber = existingNumber;
    reused = true;
  } else {
    const followUpBody = buildFollowUpBody(
      { number: request.issue, title: current.title },
      targetBox,
      boxes,
      why,
      request.done,
    );

    const createArgs = [
      'api',
      '-X',
      'POST',
      'repos/{owner}/{repo}/issues',
      '-f',
      `title=${title}`,
      '-f',
      `body=${followUpBody}`,
      ...(current.milestone === null ? [] : ['-F', `milestone=${String(current.milestone.number)}`]),
      ...current.labels.flatMap(({ name }) => ['-f', `labels[]=${name}`]),
      '--jq',
      '.number',
    ];

    followUpNumber = v.parse(v.number(), JSON.parse(read(gh, createArgs)));
    reused = false;
  }

  const latest = fetchIssue(gh, request.issue);

  if (latest.body !== originalBody) {
    return {
      exitCode: 1,
      ...(reused ? { reusedIssue: followUpNumber } : { createdIssue: followUpNumber }),
      message: `Issue #${String(request.issue)} was edited meanwhile; stopped without changing it. Follow-up issue #${String(followUpNumber)} ${reused ? 'already exists' : 'was created'}. Run the same command again to finish settling box ${String(request.box)} without creating a duplicate.`,
    };
  }

  const updatedBody = rewriteBoxInBody(originalBody, targetBox, {
    mode: 'move',
    movedTo: followUpNumber,
    reason: why,
  });

  read(gh, [
    'api',
    '-X',
    'PATCH',
    `repos/{owner}/{repo}/issues/${String(request.issue)}`,
    '-f',
    `body=${updatedBody}`,
    '--jq',
    '.number',
  ]);

  return {
    exitCode: 0,
    ...(reused ? { reusedIssue: followUpNumber } : { createdIssue: followUpNumber }),
    message: `${reused ? 'Reused' : 'Created'} follow-up issue #${String(followUpNumber)} and settled box ${String(request.box)} of #${String(request.issue)}.`,
  };
}

/**
 * Parses CLI arguments for `pnpm issue:settle`.
 *
 * @param args - Raw CLI arguments after the script path.
 * @returns Parsed `SettleRequest` or `undefined` when arguments are invalid.
 */
export function parseSettleArgs(args: readonly string[]): SettleRequest | undefined {
  try {
    const { positionals, values } = parseArgs({
      args: [...args],
      allowPositionals: true,
      options: {
        move: { type: 'string' },
        why: { type: 'string' },
        done: { type: 'string' },
        decline: { type: 'string' },
      },
    });

    const [rawIssue, rawBox, ...extra] = positionals;

    if (extra.length > 0 || rawIssue === undefined || !/^[1-9]\d*$/.test(rawIssue)) return undefined;

    const issue = Number.parseInt(rawIssue, 10);

    if (rawBox === undefined) {
      if (
        values.move !== undefined ||
        values.why !== undefined ||
        values.done !== undefined ||
        values.decline !== undefined
      ) {
        return undefined;
      }

      return { action: 'list', issue };
    }

    if (!/^[1-9]\d*$/.test(rawBox)) return undefined;

    const box = Number.parseInt(rawBox, 10);

    if (values.decline !== undefined) {
      if (values.move !== undefined || values.why !== undefined || values.done !== undefined) return undefined;

      if (values.decline.trim() === '') return undefined;

      return { action: 'decline', issue, box, reason: values.decline.trim() };
    }

    if (values.move !== undefined && values.why !== undefined) {
      if (values.move.trim() === '' || values.why.trim() === '') return undefined;

      return {
        action: 'move',
        issue,
        box,
        title: values.move.trim(),
        why: values.why.trim(),
        ...(values.done === undefined ? {} : { done: values.done.trim() }),
      };
    }

    return undefined;
  } catch {
    return undefined;
  }
}

if (import.meta.main) {
  const request = parseSettleArgs(process.argv.slice(2));

  if (request === undefined) {
    process.stderr.write(`${USAGE}\n`);
    process.exitCode = 2;
  } else {
    try {
      const outcome = settleIssue(request);

      (outcome.exitCode === 0 ? process.stdout : process.stderr).write(`${outcome.message}\n`);
      process.exitCode = outcome.exitCode;
    } catch (error) {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 2;
    }
  }
}
