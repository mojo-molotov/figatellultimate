import { describe, expect, it } from 'vitest';

import {
  formatCalibrationBrief,
  validateArticleCalibration,
  type ArticleCalibration,
  type CalibrationValidation,
} from '../article-calibration.ts';

describe('article-calibration', () => {
  it('validates a complete calibration and formats a Markdown brief', () => {
    const calibration: ArticleCalibration = {
      language: 'en',
      tone: 'direct and technical',
      readingLevel: 'intermediate',
      preferredTerms: {
        'frontmatter schema': ['metadata spec'],
      },
    };

    const validation: CalibrationValidation = validateArticleCalibration(calibration);

    expect(validation.ok).toBe(true);
    expect(validation.issues).toEqual([]);

    const brief = formatCalibrationBrief(calibration);

    expect(brief).toContain('- **Language:** en');
    expect(brief).toContain('Prefer **frontmatter schema** (avoid: metadata spec)');
  });

  it('flags missing fields and self-contradicting terminology', () => {
    const validation: CalibrationValidation = validateArticleCalibration({
      language: ' ',
      tone: '',
      readingLevel: 'beginner',
      preferredTerms: {
        build: ['Build'],
        '': ['x'],
      },
    });

    expect(validation.ok).toBe(false);
    expect(validation.issues.some((i) => i.includes('"language"'))).toBe(true);
    expect(validation.issues.some((i) => i.includes('"tone"'))).toBe(true);
    expect(validation.issues.some((i) => i.includes('must not also be listed as avoided'))).toBe(true);
    expect(validation.issues.some((i) => i.includes('key must not be empty'))).toBe(true);
  });
});
