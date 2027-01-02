/**
 * Local coded-error helper for `@figatellultimate/facets` (zero runtime dependency on `@figatellultimate/core`).
 *
 * Keeps the exact same `code`, `docsUrl` and `[<code>] (<docsUrl>)` message contract so `isCodedError` from
 * `@figatellultimate/core` recognizes every error thrown by this package.
 */

const ERRORS_DOCS_URL = 'https://figatellultimate.vercel.app/en/docs/errors';

/** Stable error codes thrown by `@figatellultimate/facets`. */
export type FacetsErrorCode =
  'invalid-batch-size' | 'invalid-faceted-collection' | 'listing-fetch-failed' | 'missing-component-context';

/**
 * Formats an error message with its stable code and published documentation URL.
 *
 * @param code - Stable error code.
 * @param message - Actionable error message.
 * @returns Message ending with `[<code>] (<docsUrl>)`.
 */
export function formatFacetsError(code: FacetsErrorCode, message: string): string {
  const suffix = `[${code}] (${ERRORS_DOCS_URL}#${code})`;

  return message.includes(suffix) ? message : `${message} ${suffix}`;
}

/**
 * Builds the published documentation URL for a facets error code.
 *
 * @param code - Stable error code.
 * @returns Canonical URL with fragment anchor.
 */
export function facetsErrorDocUrl(code: FacetsErrorCode): string {
  return `${ERRORS_DOCS_URL}#${code}`;
}

/**
 * Attaches an immutable `code` and `docsUrl` to an error instance while preserving its prototype.
 *
 * @param error - Error instance to annotate.
 * @param code - Stable error code.
 * @returns The annotated error instance.
 */
export function withFacetsErrorCode<E extends Error>(
  error: E,
  code: FacetsErrorCode,
): E & { readonly code: FacetsErrorCode; readonly docsUrl: string } {
  const docsUrl = facetsErrorDocUrl(code);

  error.message = formatFacetsError(code, error.message);

  const annotated: E & { readonly code: FacetsErrorCode; readonly docsUrl: string } = Object.assign(error, {
    code,
    docsUrl,
  });

  Object.defineProperties(annotated, {
    code: { value: code, enumerable: true, configurable: false, writable: false },
    docsUrl: { value: docsUrl, enumerable: true, configurable: false, writable: false },
  });

  return annotated;
}
