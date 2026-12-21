/**
 * Pure post-issue lesson proposal validator and formatter: ensures every proposed skill improvement links concrete
 * evidence from the issue/PR that motivated it and stays explicitly reviewable rather than applied silently.
 *
 *     LessonProposal[] ──> validateLessonProposals ──> frozen LessonValidation
 *                      └─> formatLessonProposalMarkdown ──> PR-ready Markdown proposal
 *
 * Invariants, checked by `tooling/__tests__/lesson-record.test.ts`:
 *     - Missing skill name, blank evidence, blank change description, or non-positive issue number always fail.
 *     - Returned validation results and lists are frozen and inputs are never mutated.
 */

/** One reviewable post-issue skill improvement proposal. */
export interface LessonProposal {
  readonly issue: number;
  readonly skill: string;
  readonly evidence: string;
  readonly change: string;
}

/** Frozen validation report returned by `validateLessonProposals`. */
export interface LessonValidation {
  readonly issues: readonly string[];
  readonly ok: boolean;
}

/** Validates a batch of post-issue lesson proposals. */
export function validateLessonProposals(proposals: readonly LessonProposal[]): LessonValidation {
  const issues: string[] = [];

  for (const [index, proposal] of proposals.entries()) {
    if (!Number.isInteger(proposal.issue) || proposal.issue <= 0) {
      issues.push(`Proposal #${String(index)}: issue number must be a positive integer.`);
    }

    if (proposal.skill.trim() === '') {
      issues.push(`Proposal #${String(index)}: target skill name must not be empty.`);
    }

    if (proposal.evidence.trim() === '') {
      issues.push(`Proposal #${String(index)}: concrete evidence link or summary is required.`);
    }

    if (proposal.change.trim() === '') {
      issues.push(`Proposal #${String(index)}: proposed change description must not be empty.`);
    }
  }

  return Object.freeze({
    issues: Object.freeze(issues),
    ok: issues.length === 0,
  });
}

/** Formats validated lesson proposals as a concise Markdown PR section. */
export function formatLessonProposalMarkdown(proposals: readonly LessonProposal[]): string {
  const lines: string[] = ['## Proposed skill lessons', ''];

  if (proposals.length === 0) {
    lines.push('No skill updates proposed from this issue.', '');

    return lines.join('\n');
  }

  for (const proposal of proposals) {
    lines.push(`- **\`${proposal.skill}\`** (from #${String(proposal.issue)}): ${proposal.change}`);
    lines.push(`  - Evidence: ${proposal.evidence}`);
  }

  lines.push('');

  return lines.join('\n');
}
