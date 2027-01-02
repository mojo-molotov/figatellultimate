/**
 * Path parsing: a source path to an entry descriptor, against its collection's grammar. Only orchestration here;
 * the steps live in `parse/`: `shape` (assigning folders to the grammar), `checks` (names, `index` position),
 * `describe` (key and route).
 *
 * Key design decisions:
 *     - One rule, one implementation: nothing else turns a path into segments, a key or a route.
 *     - Every problem of a path is reported at once (`combine`), not only the first.
 *     - In free-depth grammars, the first folder is a locale only when it is a declared one; in fixed-depth ones, a
 *       folder at the locale position that is not a declared locale is an `unknown-locale` error (`drafts/` is
 *       never taken for a locale).
 *
 * Invariants, checked by `parse.test.ts`:
 *     - Problems are stacked, never reported one at a time.
 *     - `index` yields the folder's URL in every collection.
 */
import type { Collection } from '../declarations/collection.js';
import type { EntryDescriptor } from './descriptor.js';
import type { WarningDiagnostic } from '../shared/diagnostics.js';
import { createTypeError } from '../shared/errors.js';
import type { Locales } from '../declarations/locales.js';
import { checkIndexPosition, checkName } from './parse/checks.js';
import { DEFAULT_EXTENSIONS, extensionOf, type Context, type ErrorDiagnostic } from './parse/context.js';
import { describe } from './parse/describe.js';
import { shapeFixed, shapeFree } from './parse/shape.js';
import { combine, map, type Result } from '../shared/result.js';

type ParseResult = Result<EntryDescriptor, ErrorDiagnostic, WarningDiagnostic>;

function assertSourcePath(sourcePath: string, extensions: readonly string[]): void {
  const valid =
    extensionOf(sourcePath, extensions) !== undefined &&
    !sourcePath.startsWith('/') &&
    !sourcePath.includes('\\') &&
    sourcePath.split('/').every((part) => part !== '' && part !== '.' && part !== '..');

  if (!valid) {
    throw createTypeError(
      'invalid-source-path',
      `parseEntryPath expects a relative POSIX path ending with ${extensions.join(' or ')}, received "${sourcePath}". Use forward slashes without leading "/" or ".." segments.`,
    );
  }
}

/**
 * Turns a source path into an entry descriptor: the single place doing it.
 *
 * @param collectionName - The collection's name.
 * @param collection - Its declaration.
 * @param locales - The locale declaration.
 * @param sourcePath - The file's POSIX path relative to the collection's root, e.g. `en/docs/setup.mdx`.
 * @param extensions - The extensions of a content file (`extensions` of the config); default `.mdx` only.
 * @returns The descriptor (locale, segments, slug, key, route, reservation), or every problem of the path at once
 *   (locale, names, `index` position, depth). Global checks (collisions, ugly index, unused reservations) are
 *   `analyze`'s.
 * @throws {TypeError} When `sourcePath` is not a relative POSIX path with one of the extensions: a broken caller
 *   contract.
 *
 * @example
 * parseEntryPath('blog', blog, locales, 'release-notes/core/en/v0-1-0.mdx');
 * // ok: { locale: 'en', segments: { category: 'release-notes', subcategory: 'core' }, slug: 'v0-1-0', key: … }
 */
export function parseEntryPath(
  collectionName: string,
  collection: Collection,
  locales: Locales,
  sourcePath: string,
  extensions: readonly string[] = DEFAULT_EXTENSIONS,
): ParseResult {
  assertSourcePath(sourcePath, extensions);
  const ctx: Context = { collectionName, collection, locales, sourcePath, extensions };
  const parts = sourcePath.slice(0, -(extensionOf(sourcePath, extensions) ?? '').length).split('/');
  const slug = parts.at(-1) ?? '';
  const folders = parts.slice(0, -1);
  const isFree = collection.grammar.some((part) => part.kind === 'rest');

  const shape = isFree ? shapeFree(ctx, folders, slug) : shapeFixed(ctx, folders, slug);

  // Independent checks, all reported together (`combine`), in the reading order of the path.
  const checked = combine([
    shape.assignment,
    shape.locale,
    ...shape.names.map(({ name, part }) => checkName(ctx, name, part)),
    checkIndexPosition(ctx, shape.indexUnder),
  ]);

  return map(checked, ([assignment]) => describe(ctx, assignment));
}
