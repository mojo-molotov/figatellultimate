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
