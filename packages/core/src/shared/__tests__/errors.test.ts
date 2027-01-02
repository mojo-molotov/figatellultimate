import { describe, expect, it } from 'vitest';

import {
  attachErrorCode,
  createError,
  createRangeError,
  createTypeError,
  DIAGNOSTICS_DOCS_URL,
  diagnosticDocUrl,
  ERROR_CODES,
  errorDocUrl,
  ERRORS_DOCS_URL,
  FigatellultimateError,
  formatCodedMessage,
  isCodedError,
  isErrorCode,
} from '../errors.js';

describe('errors', () => {
  it('registers unique kebab-case error codes with published documentation URLs', () => {
    expect(ERROR_CODES.length).toBeGreaterThan(20);
    expect(new Set(ERROR_CODES).size).toBe(ERROR_CODES.length);

    for (const code of ERROR_CODES) {
      expect(code).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(isErrorCode(code)).toBe(true);
      expect(errorDocUrl(code)).toBe(`${ERRORS_DOCS_URL}#${code}`);
      expect(diagnosticDocUrl(code)).toBe(`${ERRORS_DOCS_URL}#${code}`);
    }

    expect(isErrorCode('not-a-code')).toBe(false);
    expect(diagnosticDocUrl('invalid-name')).toBe(`${DIAGNOSTICS_DOCS_URL}#invalid-name`);
  });

  it('creates coded Error, TypeError and RangeError instances preserving prototype, cause and message prefix', () => {
    const cause = new Error('root cause');
    const err = createError('missing-listing-index', 'Missing listing index.', { cause });
    const typeErr = createTypeError('invalid-source-path', 'Use a relative POSIX path.');
    const rangeErr = createRangeError('invalid-batch-size', 'Use a positive integer.');

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(FigatellultimateError);
    expect(err.code).toBe('missing-listing-index');
    expect(err.docsUrl).toBe(`${ERRORS_DOCS_URL}#missing-listing-index`);
    expect(err.cause).toBe(cause);
    expect(err.message).toBe(
      `Missing listing index. [missing-listing-index] (${ERRORS_DOCS_URL}#missing-listing-index)`,
    );

    expect(typeErr).toBeInstanceOf(TypeError);
    expect(typeErr.code).toBe('invalid-source-path');
    expect(typeErr.docsUrl).toBe(`${ERRORS_DOCS_URL}#invalid-source-path`);
    expect(typeErr.message).toContain('Use a relative POSIX path.');
    expect(typeErr.message).toContain('[invalid-source-path]');

    expect(rangeErr).toBeInstanceOf(RangeError);
    expect(rangeErr.code).toBe('invalid-batch-size');
    expect(rangeErr.docsUrl).toBe(`${ERRORS_DOCS_URL}#invalid-batch-size`);
    expect(rangeErr.message).toContain('Use a positive integer.');
    expect(rangeErr.message).toContain('[invalid-batch-size]');

    expect(isCodedError(err)).toBe(true);
    expect(isCodedError(typeErr)).toBe(true);
    expect(isCodedError(rangeErr)).toBe(true);
    expect(isCodedError(new Error('plain'))).toBe(false);
    expect(isCodedError(Object.assign(new Error('unknown'), { code: 'unknown-code', docsUrl: 'x' }))).toBe(false);
    expect(isCodedError('not an error')).toBe(false);
  });

  it('formats coded messages idempotently and defines immutable code metadata', () => {
    const once = formatCodedMessage('invalid-config', 'Missing locales.');

    expect(formatCodedMessage('invalid-config', once)).toBe(once);

    const attached = attachErrorCode(new Error('Already formatted.'), 'invalid-config');

    expect(Object.getOwnPropertyDescriptor(attached, 'code')?.writable).toBe(false);
    expect(Object.getOwnPropertyDescriptor(attached, 'docsUrl')?.writable).toBe(false);
  });
});
