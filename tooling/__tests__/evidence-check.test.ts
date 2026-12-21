import { evidenceMarkdown, evidenceTemplate } from '../issue-evidence.ts';
import { describe, expect, it } from 'vitest';

import {
  checkDoneWhenEvidence,
  extractDoneWhenCriteria,
  type CriterionEvidence,
  type EvidenceCheckReport,
} from '../evidence-check.ts';

describe('evidence-check', () => {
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
    expect(complete.markdown).toContain(review.head);
    expect(complete.markdown).toContain('VoiceOver announced results on Safari');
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
});
