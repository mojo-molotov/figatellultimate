import { describe, expect, it } from 'vitest';

import {
  findAvoidedTerms,
  formatCalibrationBrief,
  parseArticleCalibration,
  validateArticleCalibration,
  type ArticleCalibration,
  type AvoidedTermFinding,
  type CalibrationValidation,
} from '../../.claude/skills/docs-writing/scripts/article-calibration.mts';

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

  it('detects avoided terminology in drafted article prose with line numbers', () => {
    const calibration: ArticleCalibration = {
      language: 'en',
      tone: 'technical',
      readingLevel: 'intermediate',
      preferredTerms: {
        'frontmatter schema': ['metadata spec'],
      },
    };

    const findings: readonly AvoidedTermFinding[] = findAvoidedTerms(
      'First line.\nUse the Metadata Spec here.\nClean third line.',
      calibration,
    );

    expect(findings).toEqual([{ line: 2, avoided: 'metadata spec', preferred: 'frontmatter schema' }]);
  });

  it('parses valid calibration specs and rejects malformed payloads', () => {
    const parsed = parseArticleCalibration({
      language: 'fr',
      tone: 'clear',
      readingLevel: 'beginner',
      preferredTerms: { build: ['compilation'] },
    });

    expect(parsed.language).toBe('fr');
    expect(() => parseArticleCalibration([])).toThrow(TypeError);
    expect(() =>
      parseArticleCalibration({ language: 'fr', tone: 'x', readingLevel: 'y', preferredTerms: { a: [1] } }),
    ).toThrow(TypeError);
  });
});
