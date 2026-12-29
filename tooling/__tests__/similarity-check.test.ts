import { describe, expect, it } from 'vitest';

import { issueCandidates } from '../../.claude/skills/backlog-authoring/scripts/issue-overlap.mts';
import {
  checkSourceOverlap,
  formatOverlapReport,
  type OverlapOptions,
  type OverlapReport,
} from '../../.claude/skills/backlog-authoring/scripts/similarity-check.mts';

describe('similarity-check', () => {
  it('flags verbatim or overly similar multi-word passages', () => {
    const source = 'Typed filesystem driven content management makes static generation reliable and predictable.';
    const draft = 'Typed filesystem driven content management makes static generation reliable and predictable.';
    const options: OverlapOptions = { shingleSize: 5, threshold: 0.25 };
    const report: OverlapReport = checkSourceOverlap(draft, source, options);

    expect(report.ratio).toBe(1);
    expect(report.flagged).toBe(true);
    expect(report.matchedShingles.length).toBeGreaterThan(0);
    expect(formatOverlapReport(report)).toContain('FLAGGED: 100.0%');
  });

  it('passes unrelated prose and handles short or invalid inputs', () => {
    const clean = checkSourceOverlap(
      'Writing fresh documentation in plain language helps contributors move quickly.',
      'Binary serialization formats minimize disk usage during archival backups.',
    );

    const short = checkSourceOverlap('too short', 'also short');

    expect(clean.ratio).toBe(0);
    expect(clean.flagged).toBe(false);
    expect(short.ratio).toBe(0);
    expect(() => checkSourceOverlap('a b c', 'a b c', { shingleSize: 1 })).toThrow(RangeError);
  });
});

it('shortlists open and closed issue matches with reasons and excludes the source', () => {
  const source = {
    number: 1,
    title: 'Archive display',
    state: 'open',
    html_url: 'https://example.org/1',
    body: '### Scope\nRestore archive lists\n### Evidence\nMissing archive rows\n### Done when\n- Returning readers see every page',
  } as const;

  const closed = { ...source, number: 2, html_url: 'https://example.org/2', state: 'closed' } as const;

  const related = {
    ...source,
    number: 3,
    html_url: 'https://example.org/3',
    title: 'History test',
    body: '## Scope\nMissing archive rows',
  };

  const unrelated = { ...source, number: 4, title: 'Colors', body: null };
  const candidates = issueCandidates([source, related, unrelated, closed], 1);

  expect(candidates.map((c) => c.url)).toEqual([closed.html_url, related.html_url]);
  expect(candidates[0]?.signals.map((s) => s.field)).toEqual(['title', 'scope', 'symptoms', 'criteria']);
  expect(candidates[1]?.signals[0]?.phrases).toContain('missing archive');
  expect(issueCandidates([closed], '## Scope\nRestore archive lists')).toHaveLength(1);
  expect(() => issueCandidates([], 1)).toThrow();
});
