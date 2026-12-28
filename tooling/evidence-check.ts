/**
 * Pure `Done when` evidence checker: extracts testable bullets from an issue body and verifies that each criterion
 * is paired with concrete evidence before the issue is closed.
 *
 *     issueBody + evidence[] ──> checkDoneWhenEvidence ──> frozen EvidenceCheckReport
 *
 * Invariants, checked by `tooling/__tests__/evidence-check.test.ts`:
 *     - Every criterion without matching non-empty evidence appears in `missing`.
 *     - Returned report and arrays are frozen and inputs are never mutated.
 */

import { issueProse } from './issue-text.ts';

/** One evidence item linked to a `Done when` criterion (0-indexed). */
export interface CriterionEvidence {
  readonly index: number;
  readonly evidence: string;
}

/** Frozen verification result returned by `checkDoneWhenEvidence`. */
export interface EvidenceCheckReport {
  readonly criteria: readonly string[];
  readonly missing: readonly string[];
  readonly ok: boolean;
}

/** Extracts bullet items listed under the `## Done when` section of an issue body. */
export function extractDoneWhenCriteria(issueBody: string, selection: 'all' | 'unchecked' = 'all'): readonly string[] {
  const clean = issueProse(issueBody);

  // Historical audits also cover the older heading. Evidence checks still require Done when.
  const sections = clean
    .split(/^#{1,6}[ \t]+/m)
    .slice(1)
    .filter((part) => {
      const heading = part.split('\n')[0]?.trim().toLowerCase();

      return heading === 'done when' || (selection === 'unchecked' && heading === 'acceptance criteria');
    });

  const items: string[] = [];

  for (const section of sections) {
    let selected = false;

    for (const line of section.split(/\r?\n/)) {
      const match = /^\s*(?:[-*+]|\d+[.)])\s+(?:(\[[ xX]\])\s+)?(.+)$/.exec(line);

      if (match?.[2] !== undefined) {
        selected = selection === 'all' || match[1] === '[ ]';

        if (selected) items.push(match[2].trim());
      } else if (selected && /^\s+\S/.test(line)) {
        items[items.length - 1] = (items.at(-1) ?? '') + ' ' + line.trim();
      }
    }

    // Evidence indexes belong to the first Done when section.
    if (selection === 'all') break;
  }

  return Object.freeze(items);
}

/** Verifies that every extracted `Done when` criterion has non-empty evidence. */
export function checkDoneWhenEvidence(issueBody: string, evidences: readonly CriterionEvidence[]): EvidenceCheckReport {
  const criteria = extractDoneWhenCriteria(issueBody);
  const byIndex = new Map<number, string>(evidences.map((item) => [item.index, item.evidence.trim()]));
  const missing: string[] = [];

  for (const [index, criterion] of criteria.entries()) {
    const proof = byIndex.get(index) ?? '';

    if (proof === '') {
      missing.push(criterion);
    }
  }

  return Object.freeze({
    criteria,
    missing: Object.freeze(missing),
    ok: criteria.length > 0 && missing.length === 0,
  });
}
