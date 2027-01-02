/**
 * Stable error codes and documentation links shared across figatellultimate packages.
 *
 * Key design decisions:
 *     - Every error thrown to users carries a stable kebab-case `code`, a `docsUrl` pointing at its published anchor
 *       on the documentation site, and a formatted message ending with `[<code>] (<docsUrl>)`.
 *     - `attachErrorCode`, `createTypeError` and `createRangeError` keep native error prototypes (`TypeError`,
 *       `RangeError`) intact so `instanceof` checks and message substring assertions continue to hold.
 *     - `FigatellultimateError` is the base class for domain error subclasses (`InvalidConfigError`,
 *       `InvalidLocalesError`, etc.), keeping their public constructors unchanged.
 *     - Diagnostic codes emitted by the CLI point to `/en/docs/diagnostics#<code>`, while codes shared with thrown
 *       errors (such as `invalid-config`) resolve to their canonical `/en/docs/errors#<code>` anchor.
 *
 * Invariants, checked by `errors.test.ts`:
 *     - Every code in `ERROR_CODES` is unique, kebab-case, and resolves to a valid published URL anchor.
 *     - `attachErrorCode`, `createError`, `createTypeError`, `createRangeError` and `FigatellultimateError` attach
 *       immutable `code` and `docsUrl` properties, preserve `instanceof`, and are idempotent on formatting.
 */

/** Base URL of the published diagnostic codes reference page. */
export const DIAGNOSTICS_DOCS_URL = 'https://figatellultimate.vercel.app/en/docs/diagnostics';

/** Base URL of the published runtime and configuration error codes reference page. */
export const ERRORS_DOCS_URL = 'https://figatellultimate.vercel.app/en/docs/errors';

/**
 * Every stable error code thrown across figatellultimate packages.
 *
 * Each code has a matching section anchor in both `docs/guides/diagnostics.md` and the published `/en/docs/errors`
 * reference page.
 */
export const ERROR_CODES = [
  'codegen-declaration-failed',
  'duplicate-document',
  'invalid-agent-identifier',
  'invalid-batch-size',
  'invalid-code-group',
  'invalid-collection',
  'invalid-config',
  'invalid-content-source',
  'invalid-faceted-collection',
  'invalid-filesystem-path',
  'invalid-listing-payload',
  'invalid-llms-document',
  'invalid-locales',
  'invalid-message-key',
  'invalid-scaffold-feature',
  'invalid-scaffold-plan',
  'invalid-search-options',
  'invalid-security-header',
  'invalid-shiki-language',
  'invalid-sitemap-options',
  'invalid-source-path',
  'invalid-taxonomy',
  'invalid-title-template',
  'invalid-url-options',
  'invalid-web-manifest',
  'listing-fetch-failed',
  'mismatched-url-builder',
  'missing-bibliography-entry',
  'missing-component-context',
  'missing-listing-index',
  'missing-next-intl',
  'missing-scaffold-versions',
  'next-build-failed',
  'stale-generated-code',
  'undeclared-collection',
  'undeclared-taxonomy',
  'unfinished-citation',
  'unlisted-code-language',
] as const;

/** Any stable error code thrown by a figatellultimate package. */
export type ErrorCode = (typeof ERROR_CODES)[number];

const ERROR_CODE_SET: ReadonlySet<string> = new Set<string>(ERROR_CODES);

/** An `Error` carrying a stable `code` and a published `docsUrl`. */
export interface CodedError extends Error {
  readonly code: ErrorCode;
  readonly docsUrl: string;
}

/**
 * Checks whether a string is a registered figatellultimate error code.
 *
 * @param value - Candidate code string.
 * @returns `true` when `value` is in `ERROR_CODES`.
 *
 * @example
 * isErrorCode('invalid-config'); // true
 */
export function isErrorCode(value: string): value is ErrorCode {
  return ERROR_CODE_SET.has(value);
}

/**
 * Builds the published documentation URL for a thrown error code.
 *
 * @param code - Stable error code from `ERROR_CODES`.
 * @returns Canonical URL with the code's fragment anchor.
 *
 * @example
 * errorDocUrl('invalid-config'); // 'https://figatellultimate.vercel.app/en/docs/errors#invalid-config'
 */
export function errorDocUrl(code: ErrorCode): string {
  return `${ERRORS_DOCS_URL}#${code}`;
}

/**
 * Builds the published documentation URL for any diagnostic or error code.
 *
 * Codes registered in `ERROR_CODES` resolve to the `/en/docs/errors` reference; all other diagnostic codes resolve to
 * `/en/docs/diagnostics`.
 *
 * @param code - Diagnostic or error code.
 * @returns Canonical URL with the code's fragment anchor.
 *
 * @example
 * diagnosticDocUrl('invalid-name'); // 'https://figatellultimate.vercel.app/en/docs/diagnostics#invalid-name'
 */
export function diagnosticDocUrl(code: string): string {
  return isErrorCode(code) ? `${ERRORS_DOCS_URL}#${code}` : `${DIAGNOSTICS_DOCS_URL}#${code}`;
}

/**
 * Appends `[<code>] (<docsUrl>)` to an error message unless that suffix is already present.
 *
 * @param code - Stable error code.
 * @param message - Actionable explanation stating what happened, why, and how to fix it.
 * @returns Formatted message containing the code and documentation link.
 *
 * @example
 * formatCodedMessage('invalid-config', 'Missing locales.');
 * // 'Missing locales. [invalid-config] (https://figatellultimate.vercel.app/en/docs/errors#invalid-config)'
 */
export function formatCodedMessage(code: ErrorCode, message: string): string {
  const suffix = `[${code}] (${errorDocUrl(code)})`;

  return message.includes(suffix) ? message : `${message} ${suffix}`;
}

/**
 * Base class for figatellultimate domain errors carrying a stable code and documentation URL.
 */
export class FigatellultimateError extends Error implements CodedError {
  override readonly name: string = 'FigatellultimateError';
  readonly code: ErrorCode;
  readonly docsUrl: string;

  constructor(code: ErrorCode, message: string, options?: ErrorOptions) {
    super(formatCodedMessage(code, message), options);
    this.code = code;
    this.docsUrl = errorDocUrl(code);
  }
}

/**
 * Attaches an immutable `code` and `docsUrl` to an existing `Error` instance and appends them to its message.
 *
 * Preserves the original error prototype (`TypeError`, `RangeError`, etc.) for `instanceof` checks.
 *
 * @param error - Error instance to annotate.
 * @param code - Stable error code.
 * @returns The same error instance, typed as `CodedError`.
 *
 * @example
 * attachErrorCode(new TypeError('Bad value.'), 'invalid-source-path').code; // 'invalid-source-path'
 */
export function attachErrorCode<E extends Error>(error: E, code: ErrorCode): E & CodedError {
  const docsUrl = errorDocUrl(code);

  error.message = formatCodedMessage(code, error.message);

  const annotated: E & CodedError = Object.assign(error, { code, docsUrl });

  Object.defineProperties(annotated, {
    code: { value: code, enumerable: true, configurable: false, writable: false },
    docsUrl: { value: docsUrl, enumerable: true, configurable: false, writable: false },
  });

  return annotated;
}

/**
 * Creates a `FigatellultimateError` with a stable code and documentation link.
 *
 * @param code - Stable error code.
 * @param message - Actionable explanation stating what happened, why, and how to fix it.
 * @param options - Optional `ErrorOptions` (such as `{ cause }`).
 * @returns A coded `FigatellultimateError`.
 *
 * @example
 * createError('missing-listing-index', 'Declare index in folderPages.').code; // 'missing-listing-index'
 */
export function createError(code: ErrorCode, message: string, options?: ErrorOptions): FigatellultimateError {
  return new FigatellultimateError(code, message, options);
}

/**
 * Creates a `TypeError` annotated with a stable code and documentation link.
 *
 * @param code - Stable error code.
 * @param message - Actionable explanation stating what happened, why, and how to fix it.
 * @param options - Optional `ErrorOptions` (such as `{ cause }`).
 * @returns A coded `TypeError`.
 *
 * @example
 * createTypeError('invalid-source-path', 'Use a relative POSIX path.').code; // 'invalid-source-path'
 */
export function createTypeError(code: ErrorCode, message: string, options?: ErrorOptions): TypeError & CodedError {
  return attachErrorCode(new TypeError(message, options), code);
}

/**
 * Creates a `RangeError` annotated with a stable code and documentation link.
 *
 * @param code - Stable error code.
 * @param message - Actionable explanation stating what happened, why, and how to fix it.
 * @param options - Optional `ErrorOptions` (such as `{ cause }`).
 * @returns A coded `RangeError`.
 *
 * @example
 * createRangeError('invalid-batch-size', 'Use a positive integer.').code; // 'invalid-batch-size'
 */
export function createRangeError(code: ErrorCode, message: string, options?: ErrorOptions): RangeError & CodedError {
  return attachErrorCode(new RangeError(message, options), code);
}

/**
 * Checks whether an unknown thrown value is an `Error` carrying a registered figatellultimate `code` and `docsUrl`.
 *
 * @param error - Unknown caught value.
 * @returns `true` when `error` is a `CodedError`.
 *
 * @example
 * isCodedError(createError('invalid-config', 'Missing locales.')); // true
 */
export function isCodedError(error: unknown): error is CodedError {
  if (!(error instanceof Error)) return false;

  const code: unknown = Reflect.get(error, 'code');
  const docsUrl: unknown = Reflect.get(error, 'docsUrl');

  return typeof code === 'string' && isErrorCode(code) && typeof docsUrl === 'string' && docsUrl.length > 0;
}
