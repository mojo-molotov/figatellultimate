/** The canonical page-number grammar shared by listing paths and query strings. */

/**
 * Parses a canonical page number.
 *
 * @param raw - The URL's raw page value.
 * @returns A safe positive integer, or `undefined` for zero, a leading zero or an unsafe integer.
 *
 * @example
 * pageNumberOf('2'); // 2
 * pageNumberOf('02'); // undefined
 */
export function pageNumberOf(raw: string | undefined): number | undefined {
  if (raw === undefined || !/^[1-9]\d*$/.test(raw)) return undefined;

  const page = Number(raw);

  return Number.isSafeInteger(page) ? page : undefined;
}
