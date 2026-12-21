/**
 * Pure error-code catalog validator and diagnostic formatter: checks that user-facing error codes are unique, follow
 * the `FIG-XXXX` format, carry actionable `what`/`why`/`fix` explanations, and map to deterministic doc URLs.
 *
 *     definitions ──> validateErrorCatalog ──> frozen ErrorCatalogValidation
 *     definition  ──> formatErrorDiagnostic ──> structured English message with doc URL
 *
 * Invariants, checked by `tooling/__tests__/error-codes.test.ts`:
 *     - Duplicate codes, malformed codes, and blank explanation fields are all reported without throwing.
 *     - Every formatted diagnostic contains the code, what happened, why, how to fix, and the documentation URL.
 */

const ERROR_CODE_PATTERN = /^FIG-[0-9]{4}$/;

/** One cataloged user-facing error entry. */
export interface ErrorCodeEntry {
  readonly code: string;
  readonly what: string;
  readonly why: string;
  readonly fix: string;
}

/** Validation issue reported for an error code catalog. */
export interface ErrorCatalogIssue {
  readonly code: string;
  readonly reason: string;
}

/** Frozen result returned by `validateErrorCatalog`. */
export interface ErrorCatalogValidation {
  readonly issues: readonly ErrorCatalogIssue[];
  readonly ok: boolean;
}

/** Validates uniqueness, code format, and completeness of an error code catalog. */
export function validateErrorCatalog(entries: readonly ErrorCodeEntry[]): ErrorCatalogValidation {
  const seen = new Set<string>();
  const issues: ErrorCatalogIssue[] = [];

  for (const entry of entries) {
    if (!ERROR_CODE_PATTERN.test(entry.code)) {
      issues.push(Object.freeze({ code: entry.code, reason: 'Code must match FIG-XXXX (4 digits).' }));
    } else if (seen.has(entry.code)) {
      issues.push(Object.freeze({ code: entry.code, reason: 'Duplicate error code.' }));
    } else {
      seen.add(entry.code);
    }

    if (entry.what.trim() === '') {
      issues.push(Object.freeze({ code: entry.code, reason: 'Field "what" must not be empty.' }));
    }

    if (entry.why.trim() === '') {
      issues.push(Object.freeze({ code: entry.code, reason: 'Field "why" must not be empty.' }));
    }

    if (entry.fix.trim() === '') {
      issues.push(Object.freeze({ code: entry.code, reason: 'Field "fix" must not be empty.' }));
    }
  }

  return Object.freeze({
    issues: Object.freeze(issues),
    ok: issues.length === 0,
  });
}

/** Builds the canonical documentation URL for a cataloged error code. */
export function errorDocUrlOf(code: string, baseUrl = 'https://figatellultimate.vercel.app/en/errors'): string {
  return `${baseUrl.replace(/\/+$/, '')}#${code.toLowerCase()}`;
}

/** Formats an actionable diagnostic message carrying the error code and documentation link. */
export function formatErrorDiagnostic(entry: ErrorCodeEntry, baseUrl?: string): string {
  const docUrl = errorDocUrlOf(entry.code, baseUrl);

  return `[${entry.code}] ${entry.what.trim()} Why: ${entry.why.trim()} Fix: ${entry.fix.trim()} Docs: ${docUrl}`;
}

/** Checks that every cataloged error code has a matching section heading or anchor in the given Markdown doc. */
export function checkErrorDocsCoverage(entries: readonly ErrorCodeEntry[], docMarkdown: string): readonly string[] {
  const lowerDoc = docMarkdown.toLowerCase();
  const missing: string[] = [];

  for (const entry of entries) {
    const code = entry.code.toLowerCase();

    if (!lowerDoc.includes(`#${code}`) && !lowerDoc.includes(code)) {
      missing.push(entry.code);
    }
  }

  return Object.freeze(missing.sort());
}
