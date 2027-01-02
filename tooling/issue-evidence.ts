/**
 * Generate an evidence checklist from a live GitHub issue and PR, render the reviewed checklist, and optionally
 * populate criteria via `--set` and dual-post/update both PR and issue threads (`pnpm issue:evidence`).
 *
 *     node tooling/issue-evidence.ts <issue> <pr> [checklist.json]
 *     pnpm issue:evidence <issue> <pr> --set <index>:<kind>:<true|false>:<evidence>... [--post] [--update-existing]
 *
 * Key design decisions:
 *     - Evidence belongs to one pair of issue and PR numbers, one head commit, and the exact ordered criteria.
 *     - Deterministic exit codes: `0` when all criteria are verified (and posted when `--post`); `1` when criteria
 *       still need human review; `2` on invalid arguments, head/criteria drift, or GitHub CLI failure.
 *
 * Invariants, checked by `__tests__/evidence-check.test.ts`:
 *     - Criteria text, issue, PR, and head SHA cannot drift silently when populating via `--set` or checklist JSON.
 *     - `--post` writes to both PR and issue threads, and `--update-existing` patches matching comments in place.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { creditedHandles, externalHandles } from './contributor-credit.ts';
import { checkDoneWhenEvidence, classifyDoneWhenCriteria, extractDoneWhenCriteria } from './evidence-check.ts';
import { read, runGh, type Gh } from './train.ts';

const target = v.object({
  issue: v.number(),
  pr: v.number(),
  head: v.string(),
});

const checklist = v.object({
  ...target.entries,
  items: v.array(
    v.object({
      criterion: v.string(),
      kind: v.picklist(['test', 'command', 'file', 'screenshot', 'human']),
      verified: v.boolean(),
      evidence: v.string(),
    }),
  ),
});

type Review = v.InferOutput<typeof target> & { readonly body: string };

/** Every item starts pending, including criteria already checked off in the issue. */
export function evidenceTemplate({ issue, pr, head, body }: Review): v.InferOutput<typeof checklist> {
  const criteria = extractDoneWhenCriteria(body);

  if (!criteria.length) throw new Error('No Done when bullets found. Return the issue to triage.');

  return {
    issue,
    pr,
    head,
    items: criteria.map((criterion) => ({ criterion, kind: 'human', verified: false, evidence: '' })),
  };
}

/** Stop on changed scope or revision. Render unverified items separately for human review. */
export function evidenceMarkdown(review: Review, input: unknown) {
  const expected = evidenceTemplate(review);
  const proof = v.parse(checklist, input);

  if (
    proof.issue !== expected.issue ||
    proof.pr !== expected.pr ||
    proof.head !== expected.head ||
    proof.items.length !== expected.items.length ||
    proof.items.some((item, index) => item.criterion !== expected.items[index]?.criterion)
  ) {
    throw new Error('Issue, PR, head or criteria changed. Generate a fresh checklist and verify the evidence again.');
  }

  const rows = proof.items.map((row, index) => ({ index, evidence: row.verified ? row.evidence.trim() : '' }));
  const classifications = classifyDoneWhenCriteria(review.body);
  const result = checkDoneWhenEvidence(review.body, rows);
  const verified: string[] = [];
  const pending: string[] = [];

  for (const [index, row] of proof.items.entries()) {
    const box = classifications[index];

    if (box?.state === 'refused') {
      pending.push(`- ${row.criterion} **(refused)**: Cannot be checked and struck through at once`);
      continue;
    }

    if (box?.state === 'moved' || box?.state === 'declined') {
      const detail =
        row.evidence.trim() ||
        (box.state === 'moved' && box.movedTo !== undefined
          ? `moved to #${String(box.movedTo)}: ${box.reason ?? ''}`
          : `declined: ${box.reason ?? ''}`);

      verified.push(`- ${row.criterion} **(${box.state})**: ${detail}`);
      continue;
    }

    const line = `- ${row.criterion} **(${row.kind})**: ${row.evidence.trim() || 'Evidence required'}`;

    if (rows[index]?.evidence) verified.push(line);
    else pending.push(line);
  }

  const lines = [
    `## Verification for issue #${String(review.issue)} and PR #${String(review.pr)}`,
    '',
    `Reviewed commit \`${review.head}\``,
    '',
    result.ok ? 'All criteria verified.' : 'Keep the issue open.',
  ];

  if (verified.length) lines.push('', '### Verified', ...verified);

  if (pending.length) lines.push('', '### Human review required', ...pending);

  return { ok: result.ok, markdown: lines.join('\n') + '\n' };
}

/** A private reminder only. Unavailable comment or commit history must never block the evidence report. */
export function creditReminder({ issue, pr }: Pick<Review, 'issue' | 'pr'>, gh: Gh = runGh): string {
  try {
    const rows = (path: string, query: string) =>
      read(gh, ['api', '--paginate', `repos/{owner}/{repo}/${path}?per_page=100`, '--jq', query])
        .split(/\r?\n/)
        .filter(Boolean);

    const commenters = externalHandles(
      rows(`issues/${String(issue)}/comments`, '.[] | select(.user.type != "Bot") | .user.login'),
    );

    if (!commenters.length) return '';

    const trailers = rows(`pulls/${String(pr)}/commits`, '.[] | .commit.message | @json')
      .map((row) => v.parse(v.string(), JSON.parse(row)))
      .filter((message) => /(?:Reviewed|Suggested|Reported)-by:/i.test(message))
      .map((input) =>
        execFileSync('git', ['-c', 'trailer.separators=:#', 'interpret-trailers', '--parse'], {
          input,
          encoding: 'utf8',
        }),
      )
      .join('\n');

    const credited = new Set(creditedHandles(trailers).map((handle) => handle.toLowerCase()));
    const missing = commenters.filter((handle) => !credited.has(handle.toLowerCase()));

    return missing.length ? `Consider credit for ${missing.join(', ')}.` : '';
  } catch {
    return '';
  }
}

function readReview(issue: string, pr: string): Review {
  if (!/^[1-9]\d*$/.test(issue) || !/^[1-9]\d*$/.test(pr)) throw new Error('Expected positive issue and PR numbers.');

  const get = (kind: string, n: string, fields: string): unknown =>
    JSON.parse(execFileSync('gh', [kind, 'view', n, '--json', fields], { encoding: 'utf8' }));

  const item = v.parse(v.object({ number: v.number(), body: v.string() }), get('issue', issue, 'number,body'));
  const pull = v.parse(v.object({ number: v.number(), headRefOid: v.string() }), get('pr', pr, 'number,headRefOid'));

  return { issue: item.number, body: item.body, pr: pull.number, head: pull.headRefOid };
}

const KINDS = ['test', 'command', 'file', 'screenshot', 'human'] as const;
const commentEntrySchema = v.object({ id: v.number(), body: v.string(), html_url: v.optional(v.string(), '') });

/**
 * Applies repeatable `--set <1-based-index>:<kind>:<true|false>:<evidence>` entries onto an `evidenceTemplate`
 * without letting callers mutate immutable `issue`, `pr`, `head`, or `criterion` fields.
 *
 * @param template - Fresh template produced by `evidenceTemplate`.
 * @param setArgs - Raw `--set` flag values.
 * @returns Updated checklist ready for `evidenceMarkdown`.
 * @throws When any `--set` entry has invalid syntax, out-of-range index, unknown kind, or invalid boolean.
 *
 * @example
 * applySetFlags(template, ['1:command:true:pnpm check exited 0']);
 */
export function applySetFlags(
  template: v.InferOutput<typeof checklist>,
  setArgs: readonly string[],
): v.InferOutput<typeof checklist> {
  const items = template.items.map((item) => ({ ...item }));

  for (const raw of setArgs) {
    const match = /^([1-9]\d*):([a-z]+):(true|false):([\s\S]+)$/.exec(raw);

    if (match === null)
      throw new Error(`Invalid --set "${raw}": expected <1-based-index>:<kind>:<true|false>:<evidence>.`);

    const [, rawIndex = '', rawKind = '', rawVerified = '', evidence = ''] = match;
    const index = Number.parseInt(rawIndex, 10) - 1;

    if (index < 0 || index >= items.length)
      throw new Error(`Invalid --set index ${rawIndex}: expected 1..${String(items.length)}.`);

    const kind = KINDS.find((candidate) => candidate === rawKind);

    if (kind === undefined) throw new Error(`Invalid --set kind "${rawKind}": expected one of ${KINDS.join(', ')}.`);

    const existing = items[index];

    if (existing !== undefined) {
      items[index] = {
        criterion: existing.criterion,
        kind,
        verified: rawVerified === 'true',
        evidence: evidence.trim(),
      };
    }
  }

  return { ...template, items };
}

/**
 * Publishes a rendered verification report to both the PR and issue threads, updating existing matching verification
 * comments in place when `updateExisting` is set.
 *
 * @param review - Target issue and PR numbers.
 * @param markdown - Rendered verification report from `evidenceMarkdown`.
 * @param options - Whether to patch existing matching comments in place.
 * @param gh - Runs `gh` CLI commands: injectable seam for offline unit testing.
 * @returns Posted or updated URLs for both the PR and issue threads.
 *
 * @example
 * postEvidence({ issue: 12, pr: 34 }, markdown, { updateExisting: true });
 */
export function postEvidence(
  review: { readonly issue: number; readonly pr: number },
  markdown: string,
  options: { readonly updateExisting?: boolean | undefined } = {},
  gh: Gh = runGh,
): { readonly prUrl: string; readonly issueUrl: string } {
  const heading = `## Verification for issue #${String(review.issue)} and PR #${String(review.pr)}`;

  const publishOne = (kind: 'pr' | 'issue', number: number): string => {
    if (options.updateExisting === true) {
      const comments = read(gh, [
        'api',
        '--paginate',
        `repos/{owner}/{repo}/issues/${String(number)}/comments?per_page=100`,
        '--jq',
        '.[] | {id, body, html_url}',
      ])
        .split(/\r?\n/)
        .filter((line) => line.trim() !== '')
        .map((line) => v.parse(commentEntrySchema, JSON.parse(line)));

      const existing = [...comments].reverse().find(({ body }) => body.startsWith(heading));

      if (existing !== undefined) {
        const updated = read(gh, [
          'api',
          '-X',
          'PATCH',
          `repos/{owner}/{repo}/issues/comments/${String(existing.id)}`,
          '-f',
          `body=${markdown}`,
          '--jq',
          '.html_url',
        ]).trim();

        return updated || existing.html_url;
      }
    }

    return read(gh, [kind, 'comment', String(number), '--body', markdown]).trim();
  };

  const prUrl = publishOne('pr', review.pr);
  const issueUrl = publishOne('issue', review.issue);

  return { prUrl, issueUrl };
}

if (import.meta.main) {
  try {
    const { positionals, values } = parseArgs({
      allowPositionals: true,
      options: {
        set: { type: 'string', multiple: true },
        post: { type: 'boolean' },
        'update-existing': { type: 'boolean' },
      },
    });

    const [issue, pr, file, ...extra] = positionals;

    if (!issue || !pr || extra.length > 0 || (file !== undefined && values.set !== undefined))
      throw new Error(
        'Usage: pnpm issue:evidence ISSUE PR [checklist.json] [--set <index>:<kind>:<true|false>:<evidence>]... [--post] [--update-existing]',
      );

    const review = readReview(issue, pr);
    const reminder = creditReminder(review);

    if (reminder) process.stderr.write(`${reminder}\n`);

    if (file === undefined && values.set === undefined) {
      if (values.post === true) throw new Error('--post requires either checklist.json or --set entries.');

      process.stdout.write(`${JSON.stringify(evidenceTemplate(review), null, 2)}\n`);
    } else {
      const payload: unknown =
        file !== undefined
          ? JSON.parse(readFileSync(file, 'utf8'))
          : applySetFlags(evidenceTemplate(review), values.set ?? []);

      const result = evidenceMarkdown(review, payload);

      process.stdout.write(result.markdown);

      if (values.post === true) {
        const { prUrl, issueUrl } = postEvidence(review, result.markdown, {
          updateExisting: values['update-existing'],
        });

        process.stdout.write(`Posted PR: ${prUrl}\nPosted issue: ${issueUrl}\n`);
      }

      if (!result.ok) process.exitCode = 1;
    }
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : 'Unable to verify evidence'}\n`);
    process.exitCode = 2;
  }
}
