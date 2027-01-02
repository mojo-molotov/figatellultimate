/**
 * List unsettled `Done when` boxes in closed issues. Reads piped JSON on stdin or queries GitHub directly when nothing
 * is piped in (`pnpm issue:audit`). Moved (`moved to #<n>: why`) and declined (`declined: why`) boxes count as settled
 * via `tooling/evidence-check.ts`; open, incomplete strikethrough, self-moved, and refused (`- [x] ~~text~~`) boxes
 * are reported.
 *
 *     pnpm issue:audit
 *     gh issue list --state closed --limit 300 --json number,state,body | pnpm issue:audit
 */
import { readFileSync } from 'node:fs';
import { isatty } from 'node:tty';

import * as v from 'valibot';

import { extractDoneWhenBoxes } from './evidence-check.ts';
import { read, runGh, type Gh } from './train.ts';

const auditedIssueSchema = v.object({
  number: v.pipe(v.number(), v.integer(), v.minValue(1)),
  state: v.picklist(['OPEN', 'CLOSED']),
  body: v.string(),
  stateReason: v.optional(v.nullable(v.string())),
});

const snapshotSchema = v.array(auditedIssueSchema);

/** One issue record accepted by `auditClosedIssues`. */
export type AuditedIssue = v.InferOutput<typeof auditedIssueSchema>;

/** Audit entry for a closed issue that still has unsettled `Done when` boxes. */
export interface IssueAuditEntry {
  readonly number: number;
  readonly unchecked: readonly string[];
}

/**
 * Returns closed issues that still contain unsettled `Done when` boxes (open, incomplete strikethrough, self-moved,
 * or refused). Moved and declined boxes with reasons count as settled.
 *
 * @param issues - Issue records to audit, in input order.
 * @returns Closed issues with at least one unsettled box.
 *
 * @example
 * auditClosedIssues([{ number: 1, state: 'CLOSED', body: '## Done when\n- [ ] Pending' }]);
 */
export function auditClosedIssues(issues: readonly AuditedIssue[]): readonly IssueAuditEntry[] {
  return issues
    .filter(({ state, stateReason }) => state === 'CLOSED' && stateReason !== 'not_planned')
    .map(({ number, body }) => {
      const boxes = extractDoneWhenBoxes(body, { includeLegacyHeadings: true, allSections: true });
      const unsettled = boxes.filter((box) => !box.settled || box.movedTo === number);

      return { number, unchecked: unsettled.map((box) => box.rawText) };
    })
    .filter(({ unchecked }) => unchecked.length > 0);
}

/**
 * Fetches all closed non-PR issues from GitHub via paginated REST API.
 *
 * @param gh - Runs GitHub's command line: injectable seam for offline tests.
 * @returns Closed issue records ready for `auditClosedIssues`.
 *
 * @example
 * fetchClosedIssues();
 */
export function fetchClosedIssues(gh: Gh = runGh): readonly AuditedIssue[] {
  const raw = read(gh, [
    'api',
    '--paginate',
    'repos/{owner}/{repo}/issues?state=closed&per_page=100',
    '--jq',
    '.[] | select(.pull_request == null) | {number, state: (.state | ascii_upcase), body: (.body // ""), stateReason: (.state_reason // null)}',
  ]);

  return raw
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
    .map((line) => v.parse(auditedIssueSchema, JSON.parse(line)));
}

/**
 * Runs the issue audit against piped JSON input or live GitHub closed issues when no input is piped.
 *
 * @param options - Piped `input` string (skips network) or injectable `gh` client.
 * @returns Audited closed issues with unsettled boxes.
 */
export function runIssueAudit(
  options: { readonly input?: string | undefined; readonly gh?: Gh | undefined } = {},
): readonly IssueAuditEntry[] {
  const issues =
    options.input !== undefined
      ? v.parse(snapshotSchema, JSON.parse(options.input))
      : fetchClosedIssues(options.gh ?? runGh);

  return auditClosedIssues(issues);
}

if (import.meta.main) {
  if (process.argv.length > 2) {
    process.stderr.write(
      'Usage: pnpm issue:audit (or: gh issue list --state closed --limit 300 --json number,state,body | pnpm issue:audit)\n',
    );
    process.exitCode = 2;
  } else if (isatty(0)) {
    try {
      const report = runIssueAudit();

      process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    } catch (error) {
      process.stderr.write(
        `Cannot audit closed issues from GitHub: ${error instanceof Error ? error.message : String(error)}\n`,
      );
      process.exitCode = 2;
    }
  } else {
    try {
      const report = runIssueAudit({ input: readFileSync(0, 'utf8') });

      process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    } catch (error) {
      if (!(error instanceof SyntaxError) && !v.isValiError(error)) throw error;

      process.stderr.write('Cannot audit snapshot. Expected an array of issues with number, state and body.\n');
      process.exitCode = 2;
    }
  }
}
