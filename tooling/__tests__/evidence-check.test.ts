import { applySetFlags, creditReminder, evidenceMarkdown, evidenceTemplate, postEvidence } from '../issue-evidence.ts';
import { describe, expect, it } from 'vitest';

import {
  checkDoneWhenEvidence,
  extractDoneWhenCriteria,
  type CriterionEvidence,
  type EvidenceCheckReport,
} from '../evidence-check.ts';

describe('evidence-check', () => {
  it('keeps evidence indexes tied to the first Done when section', () => {
    const body = '## Acceptance criteria\n- [ ] Old\n## Done when\n- [x] First\n## Done when\n- [ ] Later';

    expect(extractDoneWhenCriteria(body)).toEqual(['First']);
  });

  it('extracts Done when bullets and passes when every criterion has evidence', () => {
    const body = '## Scope\n\nDo work.\n\n## Done when\n\n- [x] CLI exits 0.\n- Tests pass.\n\n## Notes\n\nNone.';

    const evidences: readonly CriterionEvidence[] = [
      { index: 0, evidence: 'node tooling/cli.ts exited 0' },
      { index: 1, evidence: 'vitest run passed 10/10' },
    ];

    const report: EvidenceCheckReport = checkDoneWhenEvidence(body, evidences);

    expect(extractDoneWhenCriteria(body)).toEqual(['CLI exits 0.', 'Tests pass.']);
    expect(report.ok).toBe(true);
    expect(report.missing).toEqual([]);
  });

  it('reports criteria lacking evidence and fails when no criteria exist', () => {
    const body = '## Done when\n\n- First check.\n- Second check.\n';
    const report = checkDoneWhenEvidence(body, [{ index: 0, evidence: 'verified' }]);
    const empty = checkDoneWhenEvidence('## Scope\n\nNo criteria.\n', []);

    expect(report.ok).toBe(false);
    expect(report.missing).toEqual(['Second check.']);
    expect(empty.ok).toBe(false);
  });
});

describe('reviewing the current issue against a PR head', () => {
  const body =
    '### Done when\r\n- [ ] CLI exits 0.\r\n- Screen reader announces results.\r\n### Notes\r\n- Future work.';

  const review = { issue: 12, pr: 34, head: 'a'.repeat(40), body };

  it('lists manual checks and missing proof without clearing the issue for closure', () => {
    const plan = evidenceTemplate(review);

    expect(plan.items.map((row) => row.criterion)).toEqual(['CLI exits 0.', 'Screen reader announces results.']);
    const pending = evidenceMarkdown(review, plan);

    expect(pending.ok).toBe(false);
    expect(pending.markdown).toContain('Human review');

    const proof = {
      ...plan,
      items: plan.items.map((row, i) => ({
        ...row,
        kind: i === 0 ? 'command' : 'human',
        evidence: i === 0 ? 'sample --quiet exited 0' : 'VoiceOver announced results on Safari',
        verified: i === 0,
      })),
    };

    const partial = evidenceMarkdown(review, proof);

    expect(partial.ok).toBe(false);
    expect(partial.markdown).toContain('sample --quiet exited 0');
    expect(partial.markdown).toContain('Screen reader announces results.');

    const complete = evidenceMarkdown(review, {
      ...proof,
      items: proof.items.map((row) => ({ ...row, verified: true })),
    });

    expect(complete.ok).toBe(true);
    expect(complete.markdown).not.toContain('\u2014');
    expect(complete.markdown).toContain(review.head);
    expect(complete.markdown).toContain('**(human)**: VoiceOver announced results on Safari');
    expect(complete.markdown).not.toContain('Closes #');
  });
  it('keeps wrapped criteria and excludes examples in comments or code fences', () => {
    const source =
      '## Done when\n- One outcome\n  with a second line.\n<!--\n- Hidden\n-->\n```md\n- Example\n```\n1. Another outcome.';

    expect(extractDoneWhenCriteria('## Done when\n- Read<!-- note -->me\n<!-- Draft\n- Hidden')).toEqual(['Read me']);
    expect(extractDoneWhenCriteria(source)).toEqual(['One outcome with a second line.', 'Another outcome.']);
  });

  it('rejects stale criteria, stale commits, mismatched targets and empty proofs', () => {
    const plan = evidenceTemplate(review);

    for (const changed of [{ issue: 1 }, { pr: 2 }, { head: 'b'.repeat(40) }, { body: body.replace('CLI', 'Tool') }]) {
      expect(() => evidenceMarkdown({ ...review, ...changed }, plan)).toThrow();
    }

    expect(() => evidenceMarkdown(review, { ...plan, items: [] })).toThrow();
    expect(
      evidenceMarkdown(review, {
        ...plan,
        items: plan.items.map((row) => ({ ...row, verified: true, evidence: '  ' })),
      }).ok,
    ).toBe(false);
    expect(() => evidenceTemplate({ ...review, body: '## Scope\nSomething' })).toThrow();
  });

  it('populates criteria via --set flags without letting callers drift criteria or accept invalid indices/kinds', () => {
    const plan = evidenceTemplate(review);

    const filled = applySetFlags(plan, ['1:command:true:pnpm check exited 0', '2:human:true:Verified with VoiceOver']);

    expect(evidenceMarkdown(review, filled).ok).toBe(true);
    expect(() => applySetFlags(plan, ['0:command:true:bad'])).toThrow();
    expect(() => applySetFlags(plan, ['3:command:true:out of range'])).toThrow();
    expect(() => applySetFlags(plan, ['1:unknown:true:bad kind'])).toThrow();
  });

  it('dual-posts verification reports to both PR and issue threads and patches in place with --update-existing', () => {
    const calls: string[] = [];

    const createGh = (args: readonly string[]) => {
      calls.push(args.join(' '));

      return { status: 0, stdout: `https://github.com/o/r/issues/${args[2] ?? ''}#comment-1\n`, stderr: '' };
    };

    const posted = postEvidence({ issue: 12, pr: 34 }, '## Verification for issue #12 and PR #34\n', {}, createGh);

    expect(posted.prUrl).toContain('34');
    expect(posted.issueUrl).toContain('12');
    expect(calls[0]).toContain('pr comment 34');
    expect(calls[1]).toContain('issue comment 12');

    const patchCalls: string[] = [];

    const updateGh = (args: readonly string[]) => {
      const joined = args.join(' ');

      patchCalls.push(joined);

      if (joined.includes('/issues/34/comments'))
        return {
          status: 0,
          stdout: [
            JSON.stringify({ id: 699, body: 'unrelated comment', html_url: 'https://other' }),
            JSON.stringify({ id: 700, body: '## Verification for issue #12 and PR #34\nold', html_url: 'https://pr' }),
          ].join('\n'),
          stderr: '',
        };

      if (joined.includes('/issues/12/comments'))
        return {
          status: 0,
          stdout: JSON.stringify({
            id: 800,
            body: '## Verification for issue #12 and PR #34\nold',
            html_url: 'https://issue',
          }),
          stderr: '',
        };

      return { status: 0, stdout: 'https://updated\n', stderr: '' };
    };

    const updated = postEvidence(
      { issue: 12, pr: 34 },
      '## Verification for issue #12 and PR #34\nnew',
      { updateExisting: true },
      updateGh,
    );

    expect(updated).toEqual({ prUrl: 'https://updated', issueUrl: 'https://updated' });
    expect(patchCalls.some((call) => call.includes('PATCH repos/{owner}/{repo}/issues/comments/700'))).toBe(true);
    expect(patchCalls.some((call) => call.includes('PATCH repos/{owner}/{repo}/issues/comments/800'))).toBe(true);
  });
});

describe('issue feedback credit', () => {
  it.each([
    ['Reviewed-by: @Ada', 'Consider credit for @Ben.'],
    ['Refs #12\nReviewed-by: @Ada', 'Consider credit for @Ben.'],
    ['Suggested-by: @ada\nReported-by: @Ben\nCloses #12', ''],
    ['Reviewed-by: @Ada\n\nA paragraph follows.', 'Consider credit for @Ada, @Ben.'],
  ])('checks actual trailers in %j', (message, expected) => {
    const reminder = creditReminder({ issue: 12, pr: 34 }, (args) => {
      const commits = args.includes('repos/{owner}/{repo}/pulls/34/commits?per_page=100');

      return {
        status: 0,
        stdout: commits ? JSON.stringify('Fix\n\n' + message) : 'mojo-molotov\nAda\nhelper[bot]\nBen\nada\n',
        stderr: '',
      };
    });

    expect(reminder).toBe(expected);
  });

  it('keeps evidence available when the optional lookup fails', () => {
    expect(creditReminder({ issue: 12, pr: 34 }, () => ({ status: 1, stdout: '', stderr: 'offline' }))).toBe('');
  });
});
