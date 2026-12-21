import { describe, expect, it } from 'vitest';

import {
  formatLessonProposalMarkdown,
  validateLessonProposals,
  type LessonProposal,
  type LessonValidation,
} from '../lesson-record.ts';

describe('lesson-record', () => {
  it('validates complete lesson proposals and formats PR-ready Markdown', () => {
    const proposals: readonly LessonProposal[] = [
      {
        issue: 320,
        skill: 'code-comments',
        evidence: 'PR #651 failed blank-line lint after Prettier rewrap',
        change: 'Remind contributors to run Prettier before eslint --fix.',
      },
    ];

    const validation: LessonValidation = validateLessonProposals(proposals);

    expect(validation.ok).toBe(true);
    expect(validation.issues).toEqual([]);

    const md = formatLessonProposalMarkdown(proposals);

    expect(md).toContain('**`code-comments`** (from #320)');
    expect(md).toContain('PR #651 failed blank-line lint');
    expect(formatLessonProposalMarkdown([])).toContain('No skill updates proposed');
  });

  it('rejects proposals missing issue number, skill, evidence, or change text', () => {
    const validation = validateLessonProposals([{ issue: 0, skill: ' ', evidence: '', change: '' }]);

    expect(validation.ok).toBe(false);
    expect(validation.issues).toHaveLength(4);
  });
});
