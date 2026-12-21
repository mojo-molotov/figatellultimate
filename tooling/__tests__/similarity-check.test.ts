import { describe, expect, it } from 'vitest';

import {
  checkSourceOverlap,
  formatOverlapReport,
  type OverlapOptions,
  type OverlapReport,
} from '../similarity-check.ts';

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
