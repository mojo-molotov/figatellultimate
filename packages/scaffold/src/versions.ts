/**
 * The versions a scaffolded project installs, as the package was built with them (`dist/versions.json`, written by
 * the repository's `tooling/scaffold-versions.ts`).
 *
 * Key design decision: the table is read at run time from a file next to the built module instead of being bundled into
 * the code. It is then the table of the release that built it, and a test can pass its own table to `resolve`.
 *
 * Invariants, checked by `versions.test.ts`:
 *     - A missing table is an error naming the file.
 */
import { readFileSync } from 'node:fs';

import { FigatellultimateError } from '@figatellultimate/core';

/** The package was built without its versions table: a packaging error, never a user's. */
export class MissingVersionsError extends FigatellultimateError {
  override readonly name = 'MissingVersionsError';

  constructor(message: string, options?: ErrorOptions) {
    super('missing-scaffold-versions', message, options);
  }
}

/**
 * Reads the versions table the package was built with.
 *
 * @param url - Where the table is; the one next to the built module by default, a seam for tests.
 * @returns Each package's exact version, by name.
 * @throws {MissingVersionsError} When the table is missing or is not an object of versions.
 *
 * @example
 * resolve(catalog, input, readVersions());
 */
export function readVersions(url: URL = new URL('versions.json', import.meta.url)): Readonly<Record<string, string>> {
  let parsed: unknown;

  try {
    parsed = JSON.parse(readFileSync(url, 'utf8'));
  } catch (error) {
    throw new MissingVersionsError(`No versions table at ${url.href}: build the package first.`, { cause: error });
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new MissingVersionsError(`The versions table at ${url.href} is not an object.`);
  }

  const entries = Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string');

  return Object.freeze(Object.fromEntries(entries));
}
