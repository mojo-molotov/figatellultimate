import { describe, expect, it } from 'vitest';

import {
  checkErrorDocsCoverage,
  errorDocUrlOf,
  formatErrorDiagnostic,
  parseErrorCatalog,
  validateErrorCatalog,
  type ErrorCatalogIssue,
  type ErrorCatalogValidation,
  type ErrorCodeEntry,
} from '../error-codes.ts';

describe('error-codes catalog helpers', () => {
  it('validates a clean catalog and formats actionable diagnostics with doc URLs', () => {
    const entry: ErrorCodeEntry = {
      code: 'FIG-0001',
      what: 'Missing frontmatter title.',
      why: 'Every published page requires a title for metadata and navigation.',
      fix: 'Add a non-empty "title" field to the MDX frontmatter.',
    };

    const validation: ErrorCatalogValidation = validateErrorCatalog([entry]);

    expect(validation.ok).toBe(true);
    expect(validation.issues).toEqual([]);
    expect(errorDocUrlOf('FIG-0001')).toBe('https://figatellultimate.vercel.app/en/errors#fig-0001');

    const message = formatErrorDiagnostic(entry);

    expect(message).toContain('[FIG-0001]');
    expect(message).toContain('Why:');
    expect(message).toContain('Fix:');
    expect(message).toContain('#fig-0001');
  });

  it('reports malformed codes, duplicates, and blank explanation fields', () => {
    const validation: ErrorCatalogValidation = validateErrorCatalog([
      { code: 'BAD', what: '', why: 'Reason', fix: 'Fix' },
      { code: 'FIG-0002', what: 'One', why: 'Two', fix: 'Three' },
      { code: 'FIG-0002', what: 'Dup', why: '', fix: '' },
    ]);

    const issues: readonly ErrorCatalogIssue[] = validation.issues;

    expect(validation.ok).toBe(false);
    expect(issues.some((i) => i.reason.includes('FIG-XXXX'))).toBe(true);
    expect(issues.some((i) => i.reason.includes('Duplicate'))).toBe(true);
    expect(issues.some((i) => i.reason.includes('"what"'))).toBe(true);
    expect(issues.some((i) => i.reason.includes('"why"'))).toBe(true);
    expect(issues.some((i) => i.reason.includes('"fix"'))).toBe(true);
  });

  it('reports cataloged error codes missing from the reference documentation', () => {
    const entries: readonly ErrorCodeEntry[] = [
      { code: 'FIG-0001', what: 'One', why: 'Why', fix: 'Fix' },
      { code: 'FIG-0002', what: 'Two', why: 'Why', fix: 'Fix' },
    ];

    const missing = checkErrorDocsCoverage(entries, '# Errors\n\n## FIG-0001\n\nExplained here.\n');

    expect(missing).toEqual(['FIG-0002']);
  });

  it('parses valid error catalogs and rejects malformed payloads', () => {
    const parsed = parseErrorCatalog([{ code: 'FIG-0001', what: 'a', why: 'b', fix: 'c' }]);

    expect(parsed).toHaveLength(1);
    expect(() => parseErrorCatalog({})).toThrow(TypeError);
    expect(() => parseErrorCatalog([{ code: 1, what: 'a', why: 'b', fix: 'c' }])).toThrow(TypeError);
  });
});
