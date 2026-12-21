/**
 * Generate an evidence checklist from a live GitHub issue and PR, then render the reviewed checklist.
 * Evidence belongs to one pair of issue and PR numbers, one head commit and the exact ordered criteria.
 * This command only reads GitHub. See issue-delivery for publishing the same report to both threads.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import * as v from 'valibot';

import { checkDoneWhenEvidence, extractDoneWhenCriteria } from './evidence-check.ts';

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
  const result = checkDoneWhenEvidence(review.body, rows);
  const verified: string[] = [];
  const pending: string[] = [];

  for (const [index, row] of proof.items.entries()) {
    const line = `- ${row.criterion} **(${row.kind})** — ${row.evidence.trim() || 'Evidence required'}`;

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

function readReview(issue: string, pr: string): Review {
  if (!/^[1-9]\d*$/.test(issue) || !/^[1-9]\d*$/.test(pr)) throw new Error('Expected positive issue and PR numbers.');

  const get = (kind: string, n: string, fields: string): unknown =>
    JSON.parse(execFileSync('gh', [kind, 'view', n, '--json', fields], { encoding: 'utf8' }));

  const item = v.parse(v.object({ number: v.number(), body: v.string() }), get('issue', issue, 'number,body'));
  const pull = v.parse(v.object({ number: v.number(), headRefOid: v.string() }), get('pr', pr, 'number,headRefOid'));

  return { issue: item.number, body: item.body, pr: pull.number, head: pull.headRefOid };
}

if (import.meta.main) {
  try {
    const [issue, pr, file, ...extra] = process.argv.slice(2);

    if (!issue || !pr || extra.length)
      throw new Error('Usage: node tooling/issue-evidence.ts ISSUE PR [checklist.json]');

    const review = readReview(issue, pr);

    if (file === undefined) process.stdout.write(JSON.stringify(evidenceTemplate(review), null, 2) + '\n');
    else {
      const result = evidenceMarkdown(review, JSON.parse(readFileSync(file, 'utf8')));

      process.stdout.write(result.markdown);

      if (!result.ok) process.exitCode = 1;
    }
  } catch (error) {
    process.stderr.write((error instanceof Error ? error.message : 'Unable to verify evidence') + '\n');
    process.exitCode = 2;
  }
}
