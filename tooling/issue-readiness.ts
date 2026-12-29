/**
 * Check a GitHub issue before pickup. The CLI reads one REST issue from stdin and never writes to GitHub.
 * Reviewers still decide whether the outcomes are measurable and the premise holds on dev.
 */
import { readFileSync } from 'node:fs';
import { isatty } from 'node:tty';

import * as v from 'valibot';

import { extractDoneWhenCriteria } from './evidence-check.ts';
import { issueProse } from './issue-text.ts';

/** Confirmed metadata, separate from suggestions in the issue form. */
export interface ReadyIssueInput {
  readonly number: number;
  readonly title: string;
  readonly body: string;
  readonly labels: readonly string[];
  readonly milestone: string | null;
  readonly openBlockers: number;
}

/** All reasons for returning an issue to triage, in review order. */
export interface IssueReadinessReport {
  readonly number: number;
  readonly ready: boolean;
  readonly missing: readonly string[];
}

function substantive(text: string): boolean {
  return !/^(?:_?no response_?|tbd|todo|n\/a|\.{3}|…|-|\[ \])?[.]?$/i.test(text.trim());
}

/** Check authored level-two headings and GitHub form level-three headings. */
export function checkIssueReadiness(issue: ReadyIssueInput): IssueReadinessReport {
  const labels = new Set(issue.labels);
  const missing: string[] = [];

  if (!issue.title.trim()) missing.push('Non-empty title required');

  if (labels.has('tracking')) missing.push('Tracking issue: select a sub-issue');

  if (labels.has('needs-triage')) missing.push('Complete review before removing needs-triage');

  if (labels.has('state:blocked')) missing.push('Resolve state:blocked');

  if (issue.openBlockers > 0) missing.push(`Resolve ${String(issue.openBlockers)} open blocking dependencies`);

  if (!issue.milestone?.trim()) missing.push('Assign a milestone');

  const effort = issue.labels.filter((label) => label.startsWith('effort:'));

  if (effort.length !== 1 || !/^effort:(?:XS|S|M|L|XL)$/.test(effort[0] ?? ''))
    missing.push('Confirm one effort label (XS, S, M, L or XL)');

  const body = issueProse(issue.body).replace(/\r\n?/g, '\n');

  const sections = body.split(/^(?=#{1,6}[ \t]+)/m).flatMap((part) => {
    const heading = /^(#{1,6})[ \t]+(.*)/.exec(part);

    if (!heading) return [];

    return [
      {
        depth: heading[1]?.length ?? 0,
        name: heading[2]?.trim().toLowerCase(),
        text: part.slice(heading[0].length).trim(),
      },
    ];
  });

  // A deeper heading can introduce scope details, but another form field always ends the scope.
  let scopeDepth = 0;
  let hasScope = false;

  for (const { depth, name, text } of sections) {
    if (scopeDepth === 0) {
      if (name !== 'scope') continue;

      scopeDepth = depth;
    } else if (
      depth <= scopeDepth ||
      /^(scope|evidence|environment|area|done when|notes)(?:[ \t]+#+)?$/.test(name ?? '')
    )
      break;

    if (
      text
        .split('\n')
        .some((line) => substantive(line.trim().replace(/^(?:[-*+]|\d{1,9}[.)])(?:\s+|$)(?:\[[ xX]\]\s*)?/, '')))
    ) {
      hasScope = true;
      break;
    }
  }

  if (!hasScope) missing.push('Write a non-empty Scope section');

  const done = sections.find(({ name }) => name === 'done when')?.text ?? '';
  const items = extractDoneWhenCriteria('## Done when\n' + done);

  if (items.length === 0 || items.some((item) => !substantive(item)))
    missing.push('Write a testable bullet for each outcome under Done when');

  return Object.freeze({ number: issue.number, ready: missing.length === 0, missing: Object.freeze(missing) });
}

const apiIssue = v.object({
  number: v.number(),
  title: v.string(),
  body: v.nullable(v.string()),
  state: v.literal('open'),
  labels: v.array(v.object({ name: v.string() })),
  milestone: v.nullable(v.object({ title: v.string() })),
  issue_dependencies_summary: v.object({ blocked_by: v.pipe(v.number(), v.integer(), v.minValue(0)) }),
});

/** Reject incomplete API responses so missing blocker information cannot count as zero. */
export function inspectGitHubIssue(input: unknown): IssueReadinessReport {
  const issue = v.parse(apiIssue, input);

  if (typeof input === 'object' && input !== null && 'pull_request' in input) throw new Error('Expected an issue');

  return checkIssueReadiness({
    number: issue.number,
    title: issue.title,
    body: issue.body ?? '',
    labels: issue.labels.map((label) => label.name),
    milestone: issue.milestone?.title ?? null,
    openBlockers: issue.issue_dependencies_summary.blocked_by,
  });
}

if (import.meta.main) {
  if (process.argv.slice(2).length > 0 || isatty(0)) {
    process.stderr.write('Usage: gh api repos/{owner}/{repo}/issues/<n> | node tooling/issue-readiness.ts\n');
    process.exitCode = 2;
  } else {
    try {
      const result = inspectGitHubIssue(JSON.parse(readFileSync(0, 'utf8')));

      process.stdout.write(JSON.stringify({ ...result, route: result.ready ? 'review' : 'triage' }, null, 2) + '\n');

      if (!result.ready) process.exitCode = 1;
    } catch (error) {
      if (!(error instanceof SyntaxError) && !v.isValiError(error)) throw error;

      process.stderr.write(
        'Cannot verify an open issue. Supply a GitHub REST issue with labels, milestone and dependency summary. Return to triage.\n',
      );
      process.exitCode = 2;
    }
  }
}
